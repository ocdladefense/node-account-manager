import express from "express";
import SalesforceRestApi from '@ocdla/salesforce/SalesforceRestApi.js';
import CompositeRequest from '@ocdla/salesforce/request/CompositeRequest.js';
import CompositeTreeRequest from '@ocdla/salesforce/request/CompositeTreeRequest.js';
import QueryRequest from '@ocdla/salesforce/request/QueryRequest.js';
import SObjectRequest from '@ocdla/salesforce/request/SObjectRequest.js';
import SObjectsRequest from '@ocdla/salesforce/request/SObjectsRequest.js';
import chargeCreditCard from './charge.js';
import Order from "@ocdla/salesforce/SObject/Order.js";
import OrderSubmissionContext from "../../utils/OrderSubmissionContext.js";
import OrderItem from "@ocdla/salesforce/SObject/OrderItem.js";
import CreditCard from "./CreditCard.js";


const router = express.Router();
const FORCE_PAYMENT_ERROR = false;





function logAll(obj) {
    console.dir(obj, { depth: null });
}

console.all = logAll;
// ?


/** 
 * Goal - execute Salesforce REST api endpoint to create an single order, with one order product for each contactId in the array.
 */
router.post("/orders", async (req, res) => {
    let accountId = req.cookies.account_id;
    let contactId = req.cookies.contact_id;
    let orderLines = Object.values(req.body.orderLines);
    let paymentMethodId = req.body.paymentMethodId;
    let creditCard = req.body.creditCard;
    let url = req.cookies.instance_url;
    let token = req.cookies.access_token;
    let transId, customerProfileId, paymentProfileId;
    let card;


    let client = new SalesforceRestApi(url, token);


    // Construct credit card using client-supplied information
    if (Order.isCreditCardOrder(paymentMethodId)) {
        card = new CreditCard(
            creditCard.cardNumber,
            creditCard.expirationDate,
            creditCard.cardCode
        );
    }



    let order = new Order(accountId, contactId);
    let lines = orderLines.map(line => {
        let l = new OrderItem();
        l.putAll({
            Product2Id: line.productId,
            UnitPrice: line.unitPrice,
            Contact__c: contactId
        });
        return l;
    });
    order.setPaymentMethod(paymentMethodId);
    order.addLines(lines);


    let orderContext = new OrderSubmissionContext({ client, order });
    await orderContext.init();
    orderContext.hydrate(order);



    let q = `SELECT OrderNumber, BillToContactId, BillToContact.FirstName, BillToContact.LastName, BillToContact.Email, TotalAmount, Id FROM Order WHERE Id='@{refSObject1.id}'`;
    // Composite request.  Use addSubrequest().
    let main = new CompositeRequest();

    let insert = new SObjectRequest("Order");
    insert.setSObject(order);

    let inserts = new SObjectsRequest();
    inserts.setSObjects(order.OrderItems);


    let query = new QueryRequest(q);
    main.addRequest(insert);
    main.addRequest(inserts);
    main.addRequest(query);


    let reqBody = main.getBody();
    console.log("COMPOSITE REQUEST BODY");
    console.dir(main, { depth: null });
    // ?



    let resp = await client.send(main);
    let respBody = await resp.deserialize();
    console.log("COMPOSITE RESPONSE");
    console.dir(respBody, { depth: null });

    let { body: { records: [orderInsert] } } = await resp.getResponse("refQuery1");


    order.refresh(orderInsert);
    console.dir(order, { depth: null });


    if (order.isCreditCard()) {
        ({ transId, customerProfileId, paymentProfileId } = await chargeCreditCard(order, card).then((resp) => {
            let txResp = resp.getTransactionResponse();
            const profileResp = resp.getProfileResponse();
            console.dir(resp, { depth: null });


            let transId = txResp.getTransId();
            let customerProfileId = profileResp?.getCustomerProfileId();
            // part of teh contact object in salesforce
            let paymentProfileId = profileResp?.getCustomerPaymentProfileIdList()?.getNumericString()?.[0];
            // this is what let's us store customer payment information securely in Authorize.net, and reference it later for future transactions.

            return { transId, customerProfileId, paymentProfileId };
            // Now we need to save the transactionId to the order in Salesforce, and activate the order.
        }));
    }



    // Does this happen even if the transaction fails?
    let updateResp = await client.update("Order", {
        Id: order.getId(),
        Activate__c: true
    });

    console.dir(updateResp, { depth: null });


    res.json({ ...order, transactionId: transId });
});



export default router;
