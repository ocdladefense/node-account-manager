import { useState, useEffect } from "react";
import DropMenu from "../../ui/form/DropMenu";



const defaultPaymentOption = [
    { Id: "new_card", Name: "+ Pay with New Card", type: "new_card" },
    { Id: "invoice", Name: "Bill via Invoice", type: "invoice" },
];

export default function SelectPaymentMethod({ setData }) {
    const [selectedOption, setSelectedOption] = useState(null);
    const [paymentOptions, setPaymentOptions] = useState(defaultPaymentOption);

    useEffect(() => {
        const fetchPaymentMethods = async () => {
            try {
                // Implement later
                // const resp = await fetch("/api/query/event-products?eventId=" + selectedEvent?.Id);
                // const data = await resp.json();

                // Authorize.net sandbox test payment method
                let data = {
                    records: [
                        {
                            Id: "card_4242",
                            Name: "Test Visa ending in 4242",
                            type: "saved_card",
                            cardNumber: "4242424242424242",
                            expirationDate: "0842",
                            cardCode: "999"
                        }
                    ]
                }

                // if (!resp.ok) {
                //     throw new Error(
                //         data.error || "Unable to retrieve event products."
                //     );
                // }

                setPaymentOptions((options) => {
                    return [...data.records, ...options];
                });

            } catch (error) {
                console.error(
                    "Error fetching payment method",
                    error
                );
            }
        };

        fetchPaymentMethods();
    }, []); // Should we rerun fetch payment methods if customer selects new payment?





    return (
        <div className="w-full flex flex-col items-center space-y-4">
            <input
                name="paymentMethodId"
                type="hidden"
                value={selectedOption?.Id || ""}
                readOnly
                form="batch-action"
            />


            <DropMenu
                label={selectedOption ? selectedOption.Name : "Choose a payment method."}
                entries={paymentOptions}
                handler={(option) => {
                    setSelectedOption(option);
                    console.log("Selected payment method:", option.Id);
                    setData(prev => ({
                        ...prev,
                        paymentMethodId: option.Id,
                        creditCard: option.Id === "card_4242" ? {
                            cardNumber: option.cardNumber,
                            expirationDate: option.expirationDate,
                            cardCode: option.cardCode
                        } : null
                    }));
                }}
                thingThatGetsDisplayed={(option) => option.Name}
            />




            {selectedOption?.type === "invoice" && (
                <div className="w-full max-w-sm p-3 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700 text-left">
                    An invoice for this registration will be billed directly to your account.
                </div>
            )}
        </div>
    );
}

