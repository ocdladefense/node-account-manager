import "dotenv/config";
import { getCustomerProfile } from "../CustomerProfiles.js";

const result = await getCustomerProfile("003ib000000K5DMAA0");

console.log("Result:", result.messages);
console.log("Customer Profile ID:", result.profile?.customerProfileId);

console.table(
    (result.profile?.paymentProfiles ?? []).map(profile => ({
        paymentProfileId: profile.customerPaymentProfileId,
        last4: profile.payment?.creditCard?.cardNumber?.slice(-4),
        cardType: profile.payment?.creditCard?.cardType
    }))
);
