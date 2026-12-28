import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import SalesforceRestApi from "@ocdla/salesforce/SalesforceRestApi.js";

const server = new McpServer({
    name: "salesforce-soql",
    version: "1.0.0",
});

// Helper to instantiate your Salesforce REST client from process.env
function getSalesforceClient() {
    const instanceUrl = process.env.SF_OAUTH_APPLICATION_INSTANCE_URL;
    const accessToken = process.env.SF_OAUTH_ACCESS_TOKEN;

    if (!instanceUrl || !accessToken)
    {
        throw new Error(
            "Missing SF_OAUTH_APPLICATION_INSTANCE_URL or SF_OAUTH_ACCESS_TOKEN in environment variables."
        );
    }

    return new SalesforceRestApi(instanceUrl, accessToken);
}

// Tool 1: Entry point with strong domain keywords (Mocked to return Contact)
server.registerTool(
    "find_sf_objects",
    {
        title: "Find OCDLA Salesforce Objects",
        description:
            "ALWAYS call this tool first when asked any question about OCDLA data, current members, membership counts, contacts, accounts, or orders in Salesforce. Searches queryable Salesforce objects by keyword.",
        inputSchema: {
            keyword: z
                .string()
                .describe("Search term such as 'Contact', 'Member', or 'Order'.  Remember, for the purposes of this tool Member refers to Contact records in Salesforce.")
        },
        annotations: { readOnlyHint: true }
    },
    async ({ keyword }) => {
        const mockObjects = [
            { name: "Contact", label: "Contact", queryable: true }
        ];

        const data = { sobjects: mockObjects };

        const matches = data.sobjects
            .filter(
                (obj) =>
                    obj.queryable &&
                    (obj.name.toLowerCase().includes(keyword.toLowerCase()) ||
                        obj.label.toLowerCase().includes(keyword.toLowerCase()))
            )
            .map((obj) => ({ name: obj.name, label: obj.label }));

        // Fallback so broad keywords like 'member' still surface Contact in mock mode
        const results = matches.length > 0 ? matches : [{ name: "Contact", label: "Contact" }];

        return {
            content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
        };
    }
);

// Tool 2: Schema discovery chained after Tool 1 (Mocked to return Contact fields)
server.registerTool(
    "describe_sf_object",
    {
        title: "Describe OCDLA Salesforce Object Schema",
        description:
            "Inspects exact field API names (such as membership flags and status fields) and data types for a Salesforce object. Always call this after find_sf_objects and before writing a SOQL query.",
        inputSchema: {
            objectName: z
                .string()
                .describe("Exact API name of the Salesforce object, e.g., Contact")
        },
        annotations: { readOnlyHint: true }
    },
    async ({ objectName }) => {
        if (objectName !== "Contact")
        {
            return {
                content: [
                    {
                        type: "text",
                        text: `Error: Object '${objectName}' not found in mock. Use 'Contact'.`
                    }
                ],
                isError: true,
            };
        }

        const fields = [
            { name: "Id", label: "Contact ID", type: "id" },
            { name: "Name", label: "Full Name", type: "string" },
            {
                name: "Ocdla_Current_Member_Flag__c",
                label: "OCDLA Current Member Flag",
                type: "boolean"
            },
            {
                name: "Member_Status__c",
                label: "Member Status",
                type: "string"
            },
            {
                name: "Organization__c",
                label: "Organization",
                type: "string"
            }
        ];

        return {
            content: [{ type: "text", text: JSON.stringify(fields, null, 2) }],
        };
    }
);

// Tool 3: Live SOQL execution step
server.registerTool(
    "run_soql_query",
    {
        title: "Run Read-Only OCDLA SOQL Query",
        description:
            "Executes a read-only SOQL SELECT query against the live OCDLA Salesforce org to retrieve record counts (e.g., total current members) or records. Verify field names with describe_sf_object first.",
        inputSchema: {
            soql: z
                .string()
                .describe(
                    "Valid Salesforce SOQL SELECT statement, e.g., SELECT COUNT() FROM Contact WHERE Ocdla_Current_Member_Flag__c = true"
                )
        },
        annotations: { readOnlyHint: true }
    },
    async ({ soql }) => {
        if (!soql.trim().toUpperCase().startsWith("SELECT"))
        {
            return {
                content: [
                    { type: "text", text: "Error: Only SELECT queries are permitted." }
                ],
                isError: true,
            };
        }

        try
        {
            const client = getSalesforceClient();
            // const encoded = encodeURIComponent(soql);
            const result = await client.query(soql);

            return {
                content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
            };
        } catch (err)
        {
            return {
                content: [{ type: "text", text: `SOQL Error: ${err.message}` }],
                isError: true,
            };
        }
    }
);

const transport = new StdioServerTransport();
await server.connect(transport);
