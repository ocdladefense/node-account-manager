



export default class OrderSubmissionContext {


    #productLookupIds;


    entries = new Map();


    order;

    client;


    constructor({ client, order }) {
        this.client = client;
        this.order = order;
        this.#productLookupIds = order.getOrderItems().map(line => line.Product2Id);
    }



    async init() {

        let { records: [{ Id: standardPricebookId }] } = await this.client.query("SELECT Id FROM Pricebook2 WHERE IsStandard = true");
        this.order.setPricebook2Id(standardPricebookId);

        const soql = this.#productLookupIds.map(productId => `'${productId}'`).join(', ');

        const query = `SELECT Id, Product2Id, Pricebook2Id, UnitPrice, Product2.Name, Product2.ClickpdxCatalog__LineDescription__c FROM PricebookEntry WHERE Product2Id IN (${soql})`;





        const { records: pricebookEntries } = await this.client.query(query);


        for (const entry of pricebookEntries) {
            this.entries.set(entry.Product2Id, entry);
        }


        return this.entries;
    }




    hydrate(order) {

        let lines = order.getOrderItems().forEach(line => {
            const entry = this.entries.get(line.Product2Id);
            line.putAll({
                PricebookEntryId: entry.Id,
                Name: entry.Product2.Name,
                Description: entry.Product2.ClickpdxCatalog__LineDescription__c,
                Quantity: 1.0,
                UnitPrice: entry.UnitPrice
            });
        });

    }




    async saveCustomerProfileId(contactId, customerProfileId) {


        try {
            const contactUpdate = await this.client.update("Contact", {
                Id: contactId,
                AuthorizeDotNetCustomerProfileId__c: customerProfileId
            });

            console.log("Contact update status:", contactUpdate.status);

            if (!contactUpdate.ok) {
                console.log("Contact update error:", await contactUpdate.json());
            }
        } catch {
            console.warn("Unable to save customer profile ID to Contact.");
        }

    }


}
