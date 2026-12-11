const DEFAULT_POSTING_ENTITY = "Invoice";
const DEFAULT_ORDER_ORIGIN = "Test Order";
const PAYMENT_METHOD_INVOICE = "invoice";





export default class Order {


    accountId;

    contactId;

    lines = [];

    pricebookEntries = null;

    paymentMethodId = null;

    pricebook2Id = null;

    status = "Draft";

    orderId;

    totalAmount;

    billToContact = {};

    orderNumber;

    origin = DEFAULT_ORDER_ORIGIN;

    postingEntity = DEFAULT_POSTING_ENTITY;




    constructor(accountId, contactId) {
        this.accountId = accountId;
        this.contactId = contactId;
        this.lines = [];
    }





    setId(orderId) {
        this.orderId = orderId;
    }

    getId() {
        return this.orderId;
    }




    setOrderNumber(orderNumber) {
        this.orderNumber = orderNumber;
    }

    getOrderNumber() {
        return this.orderNumber;
    }




    setBillToContact(contact) {
        this.billToContact = contact;
    }

    getBillToContact() {
        return this.billToContact;
    }




    setTotalAmount(totalAmount) {
        this.totalAmount = totalAmount;
    }

    getTotalAmount() {
        return this.totalAmount;
    }




    setOrigin(origin = DEFAULT_ORDER_ORIGIN) {
        this.origin = origin;
    }

    getOrigin() {
        return this.origin;
    }




    getPostingEntity() {
        return this.postingEntity;
    }








    // Prepare the body of the composite request for INSERTING this object.
    toBody() {



        let order = {
            AccountId: this.accountId,
            EffectiveDate: new Date().toISOString().split('T')[0],
            Status: "Draft",
            Pricebook2Id: this.pricebook2Id,
            BillToContactId: this.contactId,
            PostingEntity__c: this.postingEntity,
            Origin__c: this.origin
        };



        let lines = this.toOrderItems();

        order.OrderItems = {
            records: lines.map((line, index) => ({
                attributes: { type: "OrderItem", referenceId: "refItem" + (index + 1) },
                ...line
            }))
        };

        return {
            records: [{ attributes: { type: "Order", referenceId: "refOrder1" }, ...order }]
        };
    }


    getStatus() {
        return this.status;
    }



    setPaymentMethod(paymentMethodId) {
        this.paymentMethodId = paymentMethodId;

        if (this.paymentMethodId == PAYMENT_METHOD_INVOICE) {
            this.postingEntity = "Invoice";
        } else {
            this.postingEntity = "Receipt";
        }
    }


    setPricebook2Id(standardPricebookId) {
        this.pricebook2Id = standardPricebookId;
    }


    addLines(orderLines) {
        this.lines = this.lines || [];
        this.lines.push(...orderLines);
    }



    setPricebookEntries(pricebookEntries) {
        this.pricebookEntries = pricebookEntries;
    }


    toOrderItems() {

        return this.lines.map(line => {
            const pricebookEntry = this.pricebookEntries.get(line.productId);

            return {
                PricebookEntryId: pricebookEntry.Id,
                Quantity: 1,
                UnitPrice: line.UnitPrice,
                Contact__c: line.contactId,
                Description: pricebookEntry.Product2.ClickpdxCatalog__LineDescription__c
            };
        });

    }

    getDescription() {
        const productQuantities = new Map();

        for (const line of this.getLineItems()) {
            const quantity = productQuantities.get(line.name) ?? 0;
            productQuantities.set(line.name, quantity + line.quantity);
        }

        const description = [...productQuantities]
            .map(([name, quantity]) => `${quantity} x ${name}`)
            .join(", ")
            .slice(0, 255);

        return description;
    }




    static toAuthNetLineItems(orderLines, APIContracts) {
        const itemList = orderLines.map(line => {
            const item = new APIContracts.LineItemType();

            item.setItemId(line.id);
            item.setName(line.name.slice(0, 31));
            item.setDescription((line.description ?? "").slice(0, 255));
            item.setQuantity(line.quantity);
            item.setUnitPrice(line.unitPrice);

            return item;
        });

        return itemList;
    }


    getLineItems() {
        return Object.values(this.lines).map(line => {
            const product = this.pricebookEntries.get(line.productId).Product2;

            return {
                id: line.productId,
                quantity: 1,
                unitPrice: line.UnitPrice,
                name: product.Name,
                description: product.ClickpdxCatalog__LineDescription__c
            };
        })
    }




    extract(prop) {

        let vals = [];

        for (let orderLine of this.lines) {
            vals.push(orderLine[prop]);
        }
        return vals;
    }




    isCreditCard() {
        return Order.isCreditCardOrder(this.paymentMethodId);
    }


    static isCreditCardOrder(paymentMethodId) {
        return paymentMethodId !== PAYMENT_METHOD_INVOICE;
    }


    async getOrderInfo() {
        const soql = `SELECT Id, OrderNumber, TotalAmount FROM Order WHERE Id = '${this.orderId}'`;
        const resp = await client.query(soql);

        return resp.records?.[0];
    }

}



export function hashContactIds(arr) {
    // Join array with a separator to preserve string boundaries
    const combinedString = arr.join('|');
    let hash = 0;

    for (let i = 0; i < combinedString.length; i++) {
        const char = combinedString.charCodeAt(i);
        // Bitwise operations to generate the 32-bit integer hash
        hash = ((hash << 5) - hash) + char;
        hash |= 0; // Convert to a 32-bit integer
    }

    // Return an unsigned 32-bit integer string in base 36 (alphanumeric)
    return (hash >>> 0).toString(36).padStart(7, '0');
}



export function getOrderTotal(orderLines) {
    return Object.values(orderLines).reduce(
        (sum, item) => sum + item.UnitPrice,
        0
    );
}







export async function updateOrderStatus(orderId, response) {
    // For invoices Status will be Activated;
    // For all others, Status will be Posted Payment.

    const updateResp = await client.update("Order", { Id: orderId, Activate__c: true });
    // const updatedOrderResult = await updateResp.json();


    console.log("updateResp:", updateResp.status);

    if (!updateResp.ok) {
        throw new Error(`Failed to update Salesforce Order. Status: ${updateResp.status}`);
    }
}

