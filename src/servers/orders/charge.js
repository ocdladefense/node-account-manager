import AuthorizeNet from 'authorizenet';
import Order from "@ocdla/salesforce/SObject/Order.js";
import { findCustomerProfileId, savePaymentProfile } from "./CustomerProfiles.js";


const { APIContracts, APIControllers } = AuthorizeNet;


const AUTHORIZE_NET_API_LOGIN_ID = process.env.AUTHORIZE_NET_API_LOGIN_ID;
const AUTHORIZE_NET_TRANSACTION_KEY = process.env.AUTHORIZE_NET_TRANSACTION_KEY;



export default function chargeCreditCard(order, card, createProfile = true) {
    var credentials = new APIContracts.MerchantAuthenticationType();
    credentials.setName(AUTHORIZE_NET_API_LOGIN_ID);
    credentials.setTransactionKey(AUTHORIZE_NET_TRANSACTION_KEY);


    const customerProfile = new APIContracts.CustomerDataType();
    customerProfile.setEmail(order.BillToContact.Email);
    if (order.BillToContact.Id) {
        customerProfile.setId(order.BillToContact.Id);
    }
    // errors expected, 
    // 
    // test by adding a random character in the email and/or ID


    var creditCard = new APIContracts.CreditCardType();
    creditCard.setCardNumber(card.getCardNumber());
    creditCard.setExpirationDate(card.getExpirationDate());
    creditCard.setCardCode(card.getCardCode());


    var paymentType = new APIContracts.PaymentType();
    paymentType.setCreditCard(creditCard);


    var orderDetails = new APIContracts.OrderType();
    orderDetails.setInvoiceNumber(order.OrderNumber);
    orderDetails.setDescription(order.getDescription());


    var billTo = new APIContracts.CustomerAddressType();
    billTo.setFirstName(order.FirstName);
    billTo.setLastName(order.LastName);
    // billTo.setCompany('Souveniropolis');
    // billTo.setAddress('14 Main Street');
    // billTo.setCity('Pecan Springs');
    // billTo.setState('TX');
    // billTo.setZip('44628');
    // billTo.setCountry('USA');


    var config1 = new APIContracts.SettingType();
    config1.setSettingName('duplicateWindow');
    config1.setSettingValue('120');


    var config2 = new APIContracts.SettingType();
    config2.setSettingName('recurringBilling');
    config2.setSettingValue('false');


    var configs = new APIContracts.ArrayOfSetting();
    configs.setSetting([config1, config2]);


    // finding a new home for this code, but leaving it here for now
    var lineItems = new APIContracts.ArrayOfLineItem();
    lineItems.setLineItem(Order.toAuthNetLineItems(order.getOrderItems(), APIContracts));


    var body = new APIContracts.TransactionRequestType();
    body.setTransactionType(APIContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION);
    body.setOrder(orderDetails);
    body.setCustomer(customerProfile);

    if (createProfile) {
        const customerProfileConfig = new APIContracts.CustomerProfilePaymentType();
        customerProfileConfig.setCreateProfile(true);
        body.setProfile(customerProfileConfig);
    }

    body.setPayment(paymentType);
    body.setAmount(order.TotalAmount);
    // body.setLineItems(lineItems);
    body.setBillTo(billTo);
    body.setTransactionSettings(configs);



    var req = new APIContracts.CreateTransactionRequest();
    req.setMerchantAuthentication(credentials);
    req.setTransactionRequest(body);

    var ctrl = new APIControllers.CreateTransactionController(req.getJSON());

    return new Promise((resolve, reject) => {
        ctrl.execute(function() {

            var resp = ctrl.getResponse();

            if (resp != null) {
                var response = new APIContracts.CreateTransactionResponse(resp);

                console.log(JSON.stringify(response, null, 2));

                resolve(response);
            }

            else {
                reject(new Error('Failed to create transaction'));
            }

        });
    });
}





export function parseTransactionResponse(response, order, existingCustomerProfileId) {

    const txResp = response.getTransactionResponse();
    const profileResp = response.getProfileResponse();

    if (!txResp || String(txResp.getResponseCode()) !== "1") {
        throw new Error("Payment was not approved.");
    }

    const transId = txResp.getTransId();
    const customerProfileId = existingCustomerProfileId
        ?? profileResp?.getCustomerProfileId();

    const paymentProfileId = profileResp
        ?.getCustomerPaymentProfileIdList()
        ?.getNumericString()?.[0];

    const txMessage = txResp.messages?.message?.[0];

    const paymentInfo = {
        TransactionResponseCode: txResp.getResponseCode(),
        TransactionResponseAuthorizationCode: txResp.getAuthCode(),
        TransactionResponseId: transId,
        TransactionResponseMessageCode: txMessage?.code,
        TransactionResponseDescription: txMessage?.description,
        AuthorizeDotNetCustomerProfileId__c: customerProfileId,
        OrderNumber: order.OrderNumber,
        OrderSummary: "",
        ApiEndpointName: "ApiEndpointSandbox"
    };

    return { transId, customerProfileId, paymentProfileId, paymentInfo };
}


export async function processCreditCardPayment(order, card) {

    const existingCustomerProfileId =
        await findCustomerProfileId(order.BillToContact.Id);

    const createProfile = !existingCustomerProfileId;

    const response = await chargeCreditCard(order, card, createProfile);

    const payment = parseTransactionResponse(
        response,
        order,
        existingCustomerProfileId
    );

    const saveCard = true; // Temporary for sandbox testing

    if (saveCard && existingCustomerProfileId && !payment.paymentProfileId) {
        try {
            payment.paymentProfileId = await savePaymentProfile(
                existingCustomerProfileId,
                payment.transId
            );
        } catch {
            console.warn("Payment approved, but profile could not be saved.");
        }
    }

    return payment;
}
