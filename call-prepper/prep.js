const buyers = {
  'CFO or finance lead': {
    cares: 'What it costs, what could go wrong and when the money comes back.',
    ask: [
      ['If you put a number on {problem}, what would it be?', 'A dollar figure, hours or headcount. Any real number is the start of your business case.', 'Who on your team would know? Could we work out a rough number together?'],
      ['What else is competing for this budget?', 'They name other projects and where this one ranks.', 'If you could only fund one thing this quarter, what would it be?'],
      ['How do you decide if a purchase like this paid off?', 'A payback period or a metric they already report on.', 'Think of the last tool you were glad you bought. What made it worth it?']
    ],
    tough: [
      ['Why spend money on this now?', '“We talked about what {problem} could be costing you. If that number is right, waiting has a price too. If it’s wrong, let’s fix it before we talk about cost.”', 'Listing features. They asked about timing and money.'],
      ['What happens if this doesn’t work?', '“Fair question. Let’s agree on what success looks like at 90 days, start small, and decide on the rest once you’ve seen it.”', 'Promising there’s no risk. They won’t believe it.']
    ]
  },
  'CTO or IT lead': {
    cares: 'Security, how it fits what they already run and how much work it puts on the team.',
    ask: [
      ['Which systems would this need to work with?', 'Named systems, who owns each one and which connection worries them.', 'Can you walk me through what happens today, from the first system to the last?'],
      ['What does a new tool have to pass before it goes live here?', 'A clear list, such as a security review, single sign-on and data rules, with a rough timeline.', 'What held up the last tool you brought in?'],
      ['Have you thought about building this yourselves?', 'An honest view of what it would take and who would maintain it.', 'If you built it, who would look after it two years from now?']
    ],
    tough: [
      ['How does this connect to what we already have?', '“You named [system]. Here’s how that connection works and what your team would need to do. For anything I’m not sure of, I’ll get you a written answer by [day].”', 'Saying “it integrates with everything.” Be exact or follow up.'],
      ['Why wouldn’t we just build it?', '“You could. The real question is whether you want your engineers maintaining it. Let’s compare the cost of year two, not only the build.”', 'Suggesting their team isn’t capable.']
    ]
  },
  'Head of operations': {
    cares: 'Fewer delays, fewer workarounds and a rollout that doesn’t slow anyone down.',
    ask: [
      ['Walk me through the last time {problem} caused a delay. What happened?', 'A real story with people, steps and a consequence. You’ll use it in your demo.', 'Who noticed first, and what did they do about it?'],
      ['Where are people using spreadsheets or email to fill the gaps?', 'Specific workarounds. Each one is a need they’ve already proved.', 'If I sat with your team for a day, what would surprise me?'],
      ['When is the worst time of year to change how you work?', 'Dates to avoid, which also tells you when they’d want to be live.', 'What’s coming up that everyone is already preparing for?']
    ],
    tough: [
      ['How much will this disrupt my team?', '“Some, and I’d rather plan for it. We’d start with one team, avoid [busy period] and agree on what they stop doing so this isn’t extra work.”', 'Saying “it’s easy.” They’re the ones who have to run it.'],
      ['We tried something like this before. Why is this different?', '“What went wrong last time?” Let them finish. “Then here’s what we’d do about that exact thing.”', 'Defending your product before you know what failed.']
    ]
  },
  'Sales or marketing leader': {
    cares: 'Hitting the number, moving faster and looking good to their boss.',
    ask: [
      ['Which goal does {problem} put most at risk?', 'A target with a number and a date, such as pipeline, launches or revenue.', 'What will your boss ask you about at the end of the quarter?'],
      ['What would your team do with the time they got back?', 'Something tied to revenue. That’s your value story in their words.', 'What’s the first thing that gets dropped when the team is busy?'],
      ['How do you see what’s working today?', 'They name a report they trust, or admit they don’t have one.', 'What’s one question you can’t answer right now but wish you could?']
    ],
    tough: [
      ['How fast will we see results?', '“You’ll see [early sign] first and [bigger result] later. I’d pick one measure for the first 30 days so we both know if it’s working.”', 'Giving a date you can’t back up with a real customer.'],
      ['Who else like us uses this?', '“[Customer] is the closest match. They had [same problem], and I can set up a call with them.” If there’s no close match, say so and explain what does carry over.', 'Dropping big names that look nothing like them.']
    ]
  },
  'Manager who’ll use it daily': {
    cares: 'Whether it makes their day easier, and whether anyone listened to them first.',
    ask: [
      ['What does {problem} look like on a normal Tuesday?', 'Small, specific steps and frustrations. Leaders often don’t know these.', 'What did you do about it the last time it came up?'],
      ['If you could fix one part of your day, what would it be?', 'One clear thing. Show that first in the demo.', 'Which task do you put off the longest?'],
      ['Who else feels this, and who would need convincing?', 'Names of supporters and skeptics.', 'Who does the team go to when something new shows up?']
    ],
    tough: [
      ['Is this just one more tool to log in to?', '“Only if it doesn’t replace something. You mentioned [task]. Here’s that same task with this, and here’s what you’d stop doing.”', 'Showing every feature. Show the one task they care about.'],
      ['Is this going to replace my job?', '“I don’t make those decisions, so I won’t guess. I can show you which tasks it takes on and which ones still need you.”', 'Laughing it off or promising something you don’t control.']
    ]
  }
}

const calls = {
  'First call': {
    goal: 'Find out if there’s a real problem, who it hurts and whether it’s worth a second call.',
    open: '“Thanks for the time. I’d like to hear how {company} handles {problem} today, tell you where we may or may not help, and decide together if there’s a next step. What would make this useful for you?”',
    ask: [
      ['What made you take this call now?', 'A trigger, such as a new goal, a new boss, a missed deadline or a contract ending.', 'What changed in the last few months?'],
      ['What happens if nothing changes?', 'A consequence they care about. If there isn’t one, this may not be a deal yet.', 'Would you still be fine a year from now?']
    ],
    tough: ['How much does it cost?', '“It usually runs from [low] to [high], depending on [the main driver]. A couple of questions will tell me where you’d land.”', 'Dodging it. A range builds more trust than “it depends.”'],
    close: '“It sounds like [their problem in their words] is worth solving. Should we get [other person] together on [day] and look at that one thing?”'
  },
  'Demo': {
    goal: 'Show how you’d fix the problem they told you about, then find out what’s still in the way.',
    open: '“Last time you told me about {problem}. I’m going to show you three things that deal with it and skip the rest. Has anything changed since we spoke?”',
    ask: [
      ['If you could only see one thing today, what should it be?', 'One clear priority. Start there, even if it changes your order.', 'What would you want to tell your team about after this?'],
      ['How would this work with the way you do it now?', 'They picture using it out loud, or name what doesn’t fit.', 'Which step would be hardest to change?']
    ],
    tough: ['Can it do this?', '“Tell me when you’d need that.” Then pick one: “Yes, let me show you.” “Not that way, but here’s how others handle it.” “No, it doesn’t.”', 'Saying “it’s on the roadmap” unless you have a date you can put in writing.'],
    close: '“You’ve seen how it handles [top priority]. What would you still need to see to feel good about this, and who else needs to see it?”'
  },
  'Proposal or pricing': {
    goal: 'Get the real objections out, and agree on who signs, how and by when.',
    open: '“I’d like to check I have the problem right, walk through the proposal, and hear what gives you pause. By the end I’d like us both to know what it takes to get to a yes or a no.”',
    ask: [
      ['What happens on your side between today and a signature?', 'Names, steps and dates, including legal and procurement.', 'How did it go the last time you bought something this size?'],
      ['What part of this would be hardest to defend to your boss?', 'The real objection. It’s often not the first one they raised.', 'If they said no, what do you think the reason would be?']
    ],
    tough: ['Can you do better on the price?', '“Is price the only thing left?” If it is: “I can look at it if we change something too, like the scope, the length or the start date.”', 'Giving a discount right away. It tells them the first price wasn’t real.'],
    close: '“Let’s write down the steps from here to your start date, with a name next to each. Can we go through the first two now?”'
  },
  'Renewal or account review': {
    goal: 'Prove what they got, catch any risk early and find the next problem worth solving.',
    open: '“I’d like to look at what {company} set out to do, what you’ve got from it so far, and where {problem} still gets in the way. What’s changed on your side since we last talked?”',
    ask: [
      ['If you were deciding again today, would you still buy this?', 'A yes with a reason, or a pause. A pause is your early warning.', 'What would have made it an easy yes?'],
      ['Who’s getting the most out of it, and who stopped using it?', 'Names of teams on both sides. One is your next success story and the other is your risk.', 'What did the people who stopped go back to?']
    ],
    tough: ['Why shouldn’t we look at other options?', '“You should know what’s out there. Here’s what you’ve got so far: [result]. Here’s what switching would take. What’s making you look?”', 'Knocking the competitor. Find out what’s missing first.'],
    close: '“Here’s what I heard: keep [what works], fix [the gap] by [date], and talk about [next need]. Can we set the renewal talk for [day], before it gets rushed?”'
  }
}
