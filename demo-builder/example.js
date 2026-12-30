export const example = {
  company: 'Harbor Coffee Supply', offer: 'Data 360 and Agentforce', thing: 'accounts', goal: 'Try it with one sales team for 30 days',
  examples: 'Dockside Cafe\nNorth Pier Hotel\nLantern Bakery\nCanal Street Diner\nFerry Terminal Kiosk',
  stack: [['Salesforce', 'hub', 'accounts and deals'], ['NetSuite', 'source', 'orders'], ['Zendesk', 'source', 'support tickets'], ['Slack', 'chat', ''], ['Data 360', 'data', 'one profile built from every system', true], ['Agentforce', 'ai', '', true]].map(([name, type, knows, add = false]) => ({ name, type, knows, add })),
  notes: `Dana (Head of Sales): We lose around 4 accounts a month and nobody sees it coming. By the time a rep finds out, the customer is gone.
Luis (Sales Ops): Every Monday I export orders from NetSuite and compare them to Salesforce by hand. It takes me five hours.
Dana (Head of Sales): The worst ones had open tickets in Zendesk too, and we missed it.
Priya (IT): It has to work with NetSuite. We’re not replacing that.
Tom (Finance): Losing one costs us about $9,000. I’d sign off if I could see the money come back this year.
Luis (Sales Ops): The last tool took months to learn and people quit using it.
Dana (Head of Sales): Reps live in Slack. If it isn’t there, they won’t see it.`,
  words: { 'flow.clue0': 'No order in 5 weeks. They usually order every 2.', 'flow.clue1': 'Two open tickets about late deliveries', 'flow.why': 'Orders stopped, and two delivery tickets are still open', 'flow.plan': 'Call today, fix the delivery problem first, then talk about the next order', 'flow.read': 'Based on 5 weeks of orders and 2 open tickets', 'flow.msg': 'stopped ordering, and has two late deliveries open. The call notes are ready.', 'flow.back': 'Next order date added after the call', 'flow.now.hub': 'Salesforce shows a healthy account. It can’t see the orders or the tickets.', 'flow.now.think': 'Luis compares two exports by hand on Monday. It takes five hours.', 'flow.now.tell': 'The rep finds out when the customer is already gone.' }
}
