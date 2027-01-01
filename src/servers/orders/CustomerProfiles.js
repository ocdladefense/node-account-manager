// Also returns an array of the customer's saved payment profiles

export async function getCustomerProfile(contactId) {

    const response = await fetch(
        "https://apitest.authorize.net/xml/v1/request.api",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                getCustomerProfileRequest: {
                    merchantAuthentication: {
                        name: process.env.AUTHORIZE_NET_API_LOGIN_ID,
                        transactionKey: process.env.AUTHORIZE_NET_TRANSACTION_KEY
                    },
                    merchantCustomerId: contactId
                }
            })
        }
    );

    return await response.json();
}
// Also








export async function savePaymentProfile(customerProfileId, transId) {

    if (!customerProfileId || !transId) {
        throw new Error("Customer profile and transaction IDs are required.");
    }

    const response = await fetch(
        "https://apitest.authorize.net/xml/v1/request.api",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                createCustomerProfileFromTransactionRequest: {
                    merchantAuthentication: {
                        name: process.env.AUTHORIZE_NET_API_LOGIN_ID,
                        transactionKey: process.env.AUTHORIZE_NET_TRANSACTION_KEY
                    },
                    transId: transId,
                    customerProfileId: customerProfileId
                }
            })
        }
    );

    const result = await response.json();

    if (result.messages?.resultCode === "Ok") {
        return result.customerPaymentProfileIdList?.[0];
    }

    console.warn("Payment profile was not saved:", result.messages);

    return null;
}
