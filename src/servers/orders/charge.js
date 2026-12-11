import AuthorizeNet from 'authorizenet';
import Order from "../../utils/Order.js";


const { APIContracts, APIControllers } = AuthorizeNet;


const AUTHORIZE_NET_API_LOGIN_ID = process.env.AUTHORIZE_NET_API_LOGIN_ID;
const AUTHORIZE_NET_TRANSACTION_KEY = process.env.AUTHORIZE_NET_TRANSACTION_KEY;



export default function chargeCreditCard(order, card) {
    var credentials = new APIContracts.MerchantAuthenticationType();
    credentials.setName(AUTHORIZE_NET_API_LOGIN_ID);
    credentials.setTransactionKey(AUTHORIZE_NET_TRANSACTION_KEY);







    const contact = order.getBillToContact();

    const customerProfile = new APIContracts.CustomerDataType();
    customerProfile.setEmail(contact.Email);

    if (contact.Id) {
        customerProfile.setId(contact.Id);
    }



    var creditCard = new APIContracts.CreditCardType();
    creditCard.setCardNumber(card.getCardNumber());
    creditCard.setExpirationDate(card.getExpirationDate());
    creditCard.setCardCode(card.getCardCode());




    // Tell Authorize.Net to create a CIM profile from this transaction
    const customerProfileConfig = new APIContracts.CustomerProfilePaymentType();
    customerProfileConfig.setCreateProfile(true);


    var paymentType = new APIContracts.PaymentType();
    paymentType.setCreditCard(creditCard);

    var orderDetails = new APIContracts.OrderType();
    orderDetails.setInvoiceNumber(order.getOrderNumber());
    orderDetails.setDescription(order.getDescription());

    var billTo = new APIContracts.CustomerAddressType();
    billTo.setFirstName(order.getBillToContact().FirstName);
    billTo.setLastName(order.getBillToContact().LastName);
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
    lineItems.setLineItem(Order.toAuthNetLineItems(order.getLineItems(), APIContracts));


    var body = new APIContracts.TransactionRequestType();
    body.setTransactionType(APIContracts.TransactionTypeEnum.AUTHCAPTURETRANSACTION);
    body.setOrder(orderDetails);
    body.setCustomer(customerProfile);
    body.setProfile(customerProfileConfig);
    body.setPayment(paymentType);
    body.setAmount(order.getTotalAmount());
    body.setLineItems(lineItems);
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
