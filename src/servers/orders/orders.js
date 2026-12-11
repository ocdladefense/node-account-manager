import express from "express";
import SalesforceRestApi from '@ocdla/salesforce/SalesforceRestApi.js';
import CompositeTreeRequest from '@ocdla/salesforce/request/CompositeTreeRequest.js';
import chargeCreditCard from './charge.js';
import Order from "../../utils/Order.js";
import CreditCard from "./CreditCard.js";


const router = express.Router();
const FORCE_PAYMENT_ERROR = false;


let client;


function logAll(obj) {
    console.dir(obj, { depth: null });
}

console.all = logAll;



// let cc = {
//     cardNumber: '4242424242424242',
//     expirationDate: '0842',
//     cardCode: '999'
// };

/**
 * contactIds - an array of contacts Ids selected from the AccountContacs component.
 * productId - a random product "active" and available on the Sandbox.
 * 
 * Goal - execute Salesforce REST api endpoint to create an single order, with one order product for each contactId in the array.
 */
router.post("/orders", async (req, res) => {
    let accountId = req.cookies.account_id;
    let orderLines = req.body.orderLines;
    let paymentMethodId = req.body.paymentMethodId;
    let creditCard = req.body.creditCard;
    let url = req.cookies.instance_url;
    let token = req.cookies.access_token;
    let contactId = req.cookies.contact_id;
    let transId, customerProfileId, paymentProfileId;
    let card = null;


    // Construct credit card using client-supplied information
    if (Order.isCreditCardOrder(paymentMethodId)) {
        card = new CreditCard(
            creditCard.cardNumber,
            creditCard.expirationDate,
            creditCard.cardCode
        );
    }




    client = new SalesforceRestApi(url, token);
    let order = new Order(accountId, contactId);
    order.addLines(Object.values(orderLines));
    order.setPaymentMethod(paymentMethodId);
    order.setOrigin();


    let { records: [{ Id: standardPricebookId }] } = await client.query("SELECT Id FROM Pricebook2 WHERE IsStandard = true");
    let pricebookEntries = await getPricebookEntries(Object.values(orderLines));


    order.setPricebook2Id(standardPricebookId);
    order.setPricebookEntries(pricebookEntries);

    let sfreq = new CompositeTreeRequest("Order");
    let body = order.toBody();
    sfreq.setBody(JSON.stringify(body));
    console.dir(body, { depth: null });



    console.log("PROCESSING ORDER");
    let resp = await client.send(sfreq);

    console.log("COMPOSITE RESPONSE");
    let respBody = await resp.json();
    console.dir(respBody, { depth: null });

    let newOrderId = respBody.results[0].id;


    // Now that the order and related records have been created, we can proceed with any additional processing.
    const { records: [orderInsert] } = await client.query(`SELECT OrderNumber, BillToContactId, BillToContact.FirstName, BillToContact.LastName, BillToContact.Email, TotalAmount FROM Order WHERE Id = '${newOrderId}'`);
    console.log("ORDER INFO:", orderInsert);

    order.setId(newOrderId);
    order.setOrderNumber(orderInsert.OrderNumber);
    order.setBillToContact({
        Id: orderInsert.BillToContactId,
        FirstName: orderInsert.BillToContact.FirstName,
        LastName: orderInsert.BillToContact.LastName,
        Email: orderInsert.BillToContact.Email
    });
    order.setTotalAmount(orderInsert.TotalAmount);





    if (order.isCreditCard()) {
        ({ transId, customerProfileId, paymentProfileId } = await chargeCreditCard(order, card).then((resp) => {
            let txResp = resp.getTransactionResponse();
            const profileResp = resp.getProfileResponse();
            console.dir(resp, { depth: null });


            let transId = txResp.getTransId();
            let customerProfileId = profileResp?.getCustomerProfileId();
            let paymentProfileId = profileResp?.getCustomerPaymentProfileIdList()?.getNumericString()?.[0];

            return { transId, customerProfileId, paymentProfileId };
            // Now we need to save the transactionId to the order in Salesforce, and activate the order.
        }));
    }


    let updateResp = await client.update("Order", {
        Id: newOrderId,
        Activate__c: true
    });

    console.dir(updateResp, { depth: null });


    return res.json({
        Id: order.getId(),
        OrderNumber: order.getOrderNumber(),
        PostingEntity__c: order.getPostingEntity(),
        TotalAmount: order.getTotalAmount(),
        transactionId: transId ?? null
    });
});





async function getPricebookEntries(orderLines) {

    const productIds = orderLines.map(line => line.productId);
    const entries = new Map();
    const soql = productIds.map(productId => `'${productId}'`).join(', ');
    const query = `SELECT Id, Product2Id, Pricebook2Id, UnitPrice, Product2.Name, Product2.ClickpdxCatalog__LineDescription__c FROM PricebookEntry WHERE Product2Id IN (${soql})`;



    const { records: pricebookEntries } = await client.query(query);


    for (const entry of pricebookEntries) {
        entries.set(entry.Product2Id, entry);
    }


    return entries;
}





function parseTransactionResponse(response) {



    if (response.getMessages().getResultCode() == APIContracts.MessageTypeEnum.OK) {
        if (response.getTransactionResponse().getMessages() != null) {
            console.log('Successfully created transaction with Transaction ID: ' + response.getTransactionResponse().getTransId());
            console.log('Response Code: ' + response.getTransactionResponse().getResponseCode());
            console.log('Message Code: ' + response.getTransactionResponse().getMessages().getMessage()[0].getCode());
            console.log('Description: ' + response.getTransactionResponse().getMessages().getMessage()[0].getDescription());
        }
        else {
            console.log('Failed Transaction.');
            if (response.getTransactionResponse().getErrors() != null) {
                console.log('Error Code: ' + response.getTransactionResponse().getErrors().getError()[0].getErrorCode());
                console.log('Error message: ' + response.getTransactionResponse().getErrors().getError()[0].getErrorText());
            }
        }
    }
    else {
        console.log('Failed Transaction. ');
        if (response.getTransactionResponse() != null && response.getTransactionResponse().getErrors() != null) {

            console.log('Error Code: ' + response.getTransactionResponse().getErrors().getError()[0].getErrorCode());
            console.log('Error message: ' + response.getTransactionResponse().getErrors().getError()[0].getErrorText());
        }
        else {
            console.log('Error Code: ' + response.getMessages().getMessage()[0].getCode());
            console.log('Error message: ' + response.getMessages().getMessage()[0].getText());
        }
    }


}

export default router;
