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

    return await response.json();
}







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
