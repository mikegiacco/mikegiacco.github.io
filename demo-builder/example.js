import { tool } from './tools.js'

export const example = {
  company: 'Harbor Coffee Supply', offer: 'Data 360 and Agentforce', thing: 'accounts', goal: 'Try it with one sales team for 30 days',
  examples: 'Dockside Cafe\nNorth Pier Hotel\nLantern Bakery\nCanal Street Diner\nFerry Terminal Kiosk',
  stack: [...['Salesforce', 'NetSuite', 'Zendesk', 'Slack'].map(n => tool(n)), tool('Data 360', true), tool('Agentforce', true)],
  notes: `Dana (Head of Sales): We lose around 4 accounts a month and nobody sees it coming. By the time a rep finds out, the customer is gone.
Luis (Sales Ops): Every Monday I export orders from NetSuite and compare them to Salesforce by hand. It takes me five hours.
Dana (Head of Sales): The worst ones had open tickets in Zendesk too, and we missed it.
Priya (IT): It has to work with NetSuite. We’re not replacing that.
Tom (Finance): Losing one costs us about $9,000. I’d sign off if I could see the money come back this year.
Luis (Sales Ops): The last tool took months to learn and people quit using it.
Dana (Head of Sales): Reps live in Slack. If it isn’t there, they won’t see it.`,
  docs: [
    { name: 'Sample case study.txt', text: `Sample case study, made up for this example
Bayline Beverages, wholesale drinks, 40 sales reps

The problem
Bayline kept losing accounts it thought were healthy. Orders lived in one system and complaints in another.

What we did
We set up one profile for every customer and flagged any account at risk before it stopped ordering.

What happened
In six months, Bayline spotted at-risk accounts three weeks earlier and kept 14 accounts it expected to lose.
The sales ops team stopped comparing exports by hand and saved six hours a week.
The project paid for itself in seven months, with savings of $11,000 a month.` },
    { name: 'Sample connection guide.txt', text: `Sample connection guide, made up for this example

How NetSuite connects
Orders sync from NetSuite every 15 minutes through an existing connection.
Updates can write back to NetSuite once your admin approves the fields.

How people get access
Each person only sees the accounts their role already allows.` },
    { name: 'Sample rollout plan.txt', text: `Sample rollout plan, made up for this example

Week 1: we connect one sales team and train them in a single one-hour session.
Weeks 2 to 4: the team uses it on live accounts, with support from us every day.
Day 30: we look at the results together, and you can stop there with nothing more to pay.` }],
  words: { 'flow.clue0': 'No order in 5 weeks. They usually order every 2.', 'flow.clue1': 'Two open tickets about late deliveries', 'flow.why': 'Orders stopped, and two delivery tickets are still open', 'flow.plan': 'Call today, fix the delivery problem first, then talk about the next order', 'flow.read': 'Based on 5 weeks of orders and 2 open tickets', 'flow.msg': 'stopped ordering, and has two late deliveries open. The call notes are ready.', 'flow.back': 'Next order date added after the call', 'flow.now.hub': 'Salesforce shows a healthy account. It can’t see the orders or the tickets.', 'flow.now.think': 'Luis compares two exports by hand on Monday. It takes five hours.', 'flow.now.tell': 'The rep finds out when the customer is already gone.' }
}
