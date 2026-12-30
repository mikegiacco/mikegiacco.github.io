export const types = { hub: 'Where the team works', source: 'Holds part of the story', link: 'Connects systems', data: 'Brings data together', ai: 'Works out what to do', chat: 'Tells the team', reach: 'Reaches the customer', report: 'Shows the numbers' }

const sf = 'https://www.salesforce.com/'
// [name, type, what it knows, what it really does, where that comes from, other names]. Checked December 2026.
export const tools = [
  ['Salesforce', 'hub', 'accounts and deals', 'A flow can start when a record changes, update other records and post to Slack.', 'https://admin.salesforce.com/blog/2025/build-no-code-slack-and-salesforce-automations-with-flow'],
  ['Data 360', 'data', 'one profile built from every system', 'This is Data Cloud’s new name. It joins data from other systems into one profile, can read some of it without copying it, and can start a flow when something changes.', sf + 'data/guide/', 'Data Cloud'],
  ['Agentforce', 'ai', '', 'An agent can start when data changes. It acts through the flows, Apex and APIs you give it, inside guardrails you set.', sf + 'in/agentforce/how-it-works/'],
  ['Claude', 'ai', '', 'With Salesforce, it can be the model behind an Agentforce agent, or people can use Salesforce from inside Claude, which is in beta. HubSpot has its own Claude connector.', sf + 'news/press-releases/2026/08/26/salesforce-and-anthropic-announce-claudeforce/'],
  ['Slack', 'chat', '', 'A Salesforce flow can post to a channel, and a Slack workflow can start a Salesforce flow.', 'https://admin.salesforce.com/blog/2025/build-no-code-slack-and-salesforce-automations-with-flow'],
  ['MuleSoft', 'link', '', 'It connects systems through APIs and ready-made connectors.', 'https://www.mulesoft.com/platform/enterprise-integration'],
  ['Zendesk', 'source', 'support tickets', 'Triggers can update tickets, notify people and call other systems.', 'https://support.zendesk.com/hc/en-us/articles/4408822236058-About-Zendesk-triggers-and-how-they-work'],
  ['Snowflake', 'data', 'company data', 'Data 360 can share its data with Snowflake without copying it.', 'https://docs.snowflake.com/en/user-guide/data-integration/zero-copy/about-salesforce-datacloud'],
  ['HubSpot', 'hub', 'contacts and deals'], ['Dynamics 365', 'hub', 'accounts and deals'], ['ServiceNow', 'hub', 'requests and incidents'], ['Tableau', 'report'], ['Power BI', 'report'], ['NetSuite', 'source', 'orders and invoices'], ['SAP', 'source', 'orders and stock'], ['Shopify', 'source', 'online orders'], ['Workday', 'source', 'people and roles'], ['Jira', 'source', 'open work'],
  ['Marketing Cloud', 'reach'], ['Klaviyo', 'reach'], ['Mailchimp', 'reach'], ['Twilio', 'reach'], ['Zapier', 'link'], ['Workato', 'link'], ['Boomi', 'link'], ['Databricks', 'data', 'company data'], ['BigQuery', 'data', 'company data'], ['Microsoft Teams', 'chat'], ['Copilot', 'ai'], ['ChatGPT', 'ai'], ['Excel', 'source', 'shared spreadsheets'], ['Google Sheets', 'source', 'shared spreadsheets']
].map(([name, type, knows = '', fact, url, aka]) => ({ name, type, knows, fact, url, aka }))

export const known = name => tools.find(t => [t.name, t.aka].some(n => n?.toLowerCase() === name.trim().toLowerCase()))
export const tool = (name, add = false) => { const t = known(name); return { name: t?.name || name.trim(), type: t?.type || 'source', knows: t?.knows || '', add } }
export const spot = (notes, stack) => tools.filter(t => [t.name, t.aka].some(n => n && new RegExp(`\\b${n}\\b`).test(notes)) && !stack.some(x => x.name === t.name)).map(t => tool(t.name))
export const ideas = stack => (stack.some(t => t.name === 'Salesforce') ? ['Data 360', 'Agentforce', 'Claude', 'MuleSoft', 'Slack', 'Tableau', 'Marketing Cloud'] : stack.length ? ['Claude', 'Zapier', 'Slack', 'Power BI'] : ['Salesforce', 'HubSpot', 'Dynamics 365', 'NetSuite', 'Zendesk', 'Slack']).filter(n => !stack.some(t => t.name === n))
