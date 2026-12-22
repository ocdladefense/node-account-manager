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





export async function findCustomerProfileId(contactId) {

    const result = await getCustomerProfile(contactId);

    if (result.messages.resultCode === "Ok") {

        if (result.profile?.merchantCustomerId !== contactId) {
            throw new Error("Customer profile does not match billing contact.");
        }

        return result.profile.customerProfileId;
    }

    if (result.messages.message[0].code === "E00040") {
        return null;
    }

    throw new Error("Unable to retrieve customer profile.");
}




export async function saveCustomerProfileId(client, order, orderInsert, customerProfileId) {

    const storedProfileId =
        orderInsert.BillToContact?.AuthorizeDotNetCustomerProfileId__c;

    if (!storedProfileId) {
        try {
            const contactUpdate = await client.update("Contact", {
                Id: order.BillToContact.Id,
                AuthorizeDotNetCustomerProfileId__c: customerProfileId
            });

            console.log("Contact update status:", contactUpdate.status);

            if (!contactUpdate.ok) {
                console.log("Contact update error:", await contactUpdate.json());
            }
        } catch {
            console.warn("Unable to save customer profile ID to Contact.");
        }
    } else if (String(storedProfileId) !== String(customerProfileId)) {
        console.warn("Contact has a different customer profile ID.");
    }
}
