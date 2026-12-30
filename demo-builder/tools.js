// Each job: where it sits in the demo, and the data it usually stores
export const jobs = {
  'CRM': ['hub', 'accounts, contacts, opportunities'], 'ERP': ['source', 'sales orders, invoices, inventory'], 'Customer support': ['source', 'tickets, customers, satisfaction scores'], 'IT service desk': ['hub', 'incidents, requests, changes'], 'E-commerce': ['source', 'orders, products, customers'], 'HR system': ['source', 'employees, positions, time off'], 'Project tracking': ['source', 'issues, projects, due dates'], 'Spreadsheet': ['source', 'exported rows, manual notes'], 'Database': ['source', 'tables, records'], 'Business app': ['source', ''], 'Main work app': ['hub', ''],
  'Integration': ['link', 'record updates, field mappings'], 'Data platform': ['data', 'unified profiles, data streams, calculated insights'], 'Data warehouse': ['data', 'tables, views, history'], 'AI agent': ['ai', 'instructions, allowed actions'], 'AI assistant': ['ai', 'instructions, documents'], 'Team messaging': ['chat', 'channels, messages'], 'Marketing': ['reach', 'segments, campaigns, email activity'], 'Texts and calls': ['reach', 'phone numbers, messages'], 'Reporting': ['report', 'dashboards, metrics']
}

const sf = 'https://www.salesforce.com/'
// [name, job, the data it stores if it's not the usual, what it really does, where that comes from, other names]. Checked December 2026.
export const tools = [
  ['Salesforce', 'CRM', 'accounts, opportunities, cases', 'A flow can start when a record changes, update other records and post to Slack.', 'https://admin.salesforce.com/blog/2025/build-no-code-slack-and-salesforce-automations-with-flow'],
  ['Data 360', 'Data platform', '', 'This is Data Cloud’s new name. It joins data from other systems into one profile, can read some of it without copying it, and can start a flow when something changes.', sf + 'data/guide/', 'Data Cloud'],
  ['Agentforce', 'AI agent', '', 'An agent can start when data changes. It acts through the flows, Apex and APIs you give it, inside guardrails you set.', sf + 'in/agentforce/how-it-works/'],
  ['Claude', 'AI assistant', '', 'With Salesforce, it can be the model behind an Agentforce agent, or people can use Salesforce from inside Claude, which is in beta. HubSpot has its own Claude connector.', sf + 'news/press-releases/2026/08/26/salesforce-and-anthropic-announce-claudeforce/'],
  ['Slack', 'Team messaging', '', 'A Salesforce flow can post to a channel, and a Slack workflow can start a Salesforce flow.', 'https://admin.salesforce.com/blog/2025/build-no-code-slack-and-salesforce-automations-with-flow'],
  ['MuleSoft', 'Integration', '', 'It connects systems through APIs and ready-made connectors.', 'https://www.mulesoft.com/platform/enterprise-integration'],
  ['Zendesk', 'Customer support', '', 'Triggers can update tickets, notify people and call other systems.', 'https://support.zendesk.com/hc/en-us/articles/4408822236058-About-Zendesk-triggers-and-how-they-work'],
  ['Snowflake', 'Data warehouse', '', 'Data 360 can share its data with Snowflake without copying it.', 'https://docs.snowflake.com/en/user-guide/data-integration/zero-copy/about-salesforce-datacloud'],
  ['HubSpot', 'CRM', 'contacts, companies, deals'], ['Dynamics 365', 'CRM'], ['ServiceNow', 'IT service desk'], ['Tableau', 'Reporting'], ['Power BI', 'Reporting'], ['NetSuite', 'ERP'], ['SAP', 'ERP'], ['Shopify', 'E-commerce'], ['Workday', 'HR system'], ['Jira', 'Project tracking'],
  ['Marketing Cloud', 'Marketing'], ['Klaviyo', 'Marketing'], ['Mailchimp', 'Marketing'], ['Twilio', 'Texts and calls'], ['Zapier', 'Integration'], ['Workato', 'Integration'], ['Boomi', 'Integration'], ['Databricks', 'Data warehouse'], ['BigQuery', 'Data warehouse'], ['Microsoft Teams', 'Team messaging'], ['Copilot', 'AI assistant'], ['ChatGPT', 'AI assistant'], ['Excel', 'Spreadsheet'], ['Google Sheets', 'Spreadsheet']
].map(([name, job, knows, fact, url, aka]) => ({ name, job, type: jobs[job][0], knows: knows || jobs[job][1], fact, url, aka }))

export const known = name => tools.find(t => [t.name, t.aka].some(n => n?.toLowerCase() === name.trim().toLowerCase()))
export const tool = (name, add = false) => { const t = known(name); return { name: t?.name || name.trim(), job: t?.job || 'Business app', type: t?.type || 'source', knows: t?.knows || '', add } }
export const spot = (notes, stack) => tools.filter(t => [t.name, t.aka].some(n => n && new RegExp(`\\b${n}\\b`).test(notes)) && !stack.some(x => x.name === t.name)).map(t => tool(t.name))
export const ideas = stack => (stack.some(t => t.name === 'Salesforce') ? ['Data 360', 'Agentforce', 'Claude', 'MuleSoft', 'Slack', 'Tableau', 'Marketing Cloud'] : stack.length ? ['Claude', 'Zapier', 'Slack', 'Power BI'] : ['Salesforce', 'HubSpot', 'Dynamics 365', 'NetSuite', 'Zendesk', 'Slack']).filter(n => !stack.some(t => t.name === n))
