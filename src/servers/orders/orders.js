import express from "express";
import SalesforceRestApi from '@ocdla/salesforce/SalesforceRestApi.js';
import CompositeRequest from '@ocdla/salesforce/request/CompositeRequest.js';
import QueryRequest from '@ocdla/salesforce/request/QueryRequest.js';
import SObjectRequest from '@ocdla/salesforce/request/SObjectRequest.js';
import SObjectsRequest from '@ocdla/salesforce/request/SObjectsRequest.js';
import Order from "@ocdla/salesforce/SObject/Order.js";
import OrderSubmissionContext from "./OrderSubmissionContext.js";
import OrderItem from "@ocdla/salesforce/SObject/OrderItem.js";
import CreditCard from "./CreditCard.js";
import { getCustomerProfile } from "./CustomerProfiles.js";
import chargeCreditCard from "./charge.js";



const router = express.Router();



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
    let tx, customerProfileId, paymentProfileId;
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



    let q = `SELECT OrderNumber, BillToContact.Id, BillToContactId, BillToContact.FirstName, BillToContact.LastName, BillToContact.Email, BillToContact.AuthorizeDotNetCustomerProfileId__c, TotalAmount, Id FROM Order WHERE Id='@{refSObject1.id}'`;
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

    let { body: { records: [orderQuery] } } = await resp.getResponse("refQuery1");


    order.refresh(orderQuery);
    console.dir(order, { depth: null });


    if (order.isCreditCard()) {

        const existingCustomerProfile = await getCustomerProfile(order.BillToContact.Id);

        const existingCustomerProfileId = existingCustomerProfile.profile.customerProfileId;


        ({ tx, customerProfileId, paymentProfileId } = await chargeCreditCard(order, card, existingCustomerProfileId));


        // Save the customer profile ID and payment profile ID if they don't already exist
        // const saveCard = true; // Temporary for sandbox testing

        // if (saveCard && existingCustomerProfileId && !parsed.paymentProfileId) {
        //     try {
        //         parsed.paymentProfileId = await savePaymentProfile(existingCustomerProfileId, parsed.tx.TransactionResponseId);
        //     } catch {
        //         console.warn("Payment approved, but profile could not be saved.");
        //     }
        // }

        // return parsed;
    }


    let orderUpdate = {
        Id: order.getId(),
        Activate__c: true,
        Payment_Info__c: JSON.stringify(tx),
        PostingEntity__c: order.isCreditCard() ? "Receipt" : "Invoice",
    };

    let updateResp = await client.update("Order", orderUpdate);

    if (updateResp.ok) {
        order.refresh(orderUpdate);
    }


    if (customerProfileId && !order.BillToContact.AuthorizeDotNetCustomerProfileId__c) {
        await orderContext.saveCustomerProfileId(order.BillToContact.Id, customerProfileId);
    }



    console.dir(updateResp, { depth: null });


    res.json({ ...order, transactionId: tx?.TransactionResponseId });
});



export default router;
