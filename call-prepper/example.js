export const example = {
  company: 'Riverside Supply', offer: 'Live delivery tracking from Trackline', shift: 'From chasing trucks to knowing where they are', goal: 'Start a 30-day trial with the north depot on March 2',
  files: [
    { side: 'them', name: 'Discovery call notes.txt', text: `Dana (Operations): Our dispatchers spend 25 hours a week chasing drivers to find out where late orders are.
Dana (Operations): We still plan every route in a spreadsheet, and one wrong cell throws off the whole day.
Luis (Finance): We paid $86,000 in late delivery penalties last year.
Dana (Operations): Customers complain that nobody can tell them when a truck will show up.
Priya (Sales): Two of our biggest accounts told us they'll move if deliveries don't improve.
Luis (Finance): I don't have budget for another big project that drags on.
Sam (Drivers): The last app was slow and nobody asked us before they bought it.` },
    { side: 'us', name: 'Trackline overview.txt', text: `Trackline shows every truck on one screen, so dispatch can answer a customer in seconds.
We send customers an automatic text with the arrival time, so they stop calling.
Our alerts tell dispatch about a late stop before the customer notices.
Drivers tap one button on the phone they already have, with no more check-in calls.
It connects to your existing order system and imports routes from a spreadsheet.
Every driver gets a 20 minute training session and a phone number a real person answers.
On-time deliveries help you win back accounts and keep customers for longer.
Pricing is $1,900 a month for up to 40 trucks, with no setup fee.
Halden Foods cut late deliveries by 41% in three months and earned back the cost in the first quarter.
A 30-day trial with one depot comes first, and you can stop at the end of it.
Week 1: Connect your order system and load the routes
Week 2: Train the north depot drivers and dispatch
Weeks 3 and 4: Run live and check late deliveries every Friday
Day 30: Compare the results and decide on the other depots` }
  ],
  groups: [
    { name: 'Finance', persona: 'finance', size: 2, stance: 'against', needs: [['What it costs', 'money'], ['Proof the money comes back', 'proof'], ['A small first step', 'plan'], ['Contract terms', 'terms']] },
    { name: 'Operations', persona: 'ops', size: 3, stance: 'for', needs: [['What gets easier day to day', 'ease'], ['How it fits your order system', 'fit']] },
    { name: 'Drivers', persona: 'user', size: 12, stance: 'against', needs: [['What gets easier for you', 'ease'], ['Training and help', 'support']] }
  ]
}
