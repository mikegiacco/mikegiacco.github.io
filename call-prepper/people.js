// [need, topic] and [question, how to answer, what to avoid, topic]
export const personas = {
  owner: { name: 'Owner or CEO', cares: 'Growth, cash and not wasting time on the wrong thing',
    land: 'This moves the goal they care about most, and it won’t eat up their year.',
    needs: [['How this helps the business grow', 'growth'], ['Proof it works', 'proof'], ['What it costs', 'money']],
    qa: [['Why should we pick you?', 'Name the one goal they told you matters most, then the one thing you do that moves it.', 'Reading out your company history.', 'proof'],
      ['What do you need from me?', 'One decision and one name to run it day to day. Keep it that small.', 'Handing them a project plan.', 'plan']] },
  finance: { name: 'Finance', cares: 'What it costs, what could go wrong and when the money comes back',
    land: 'Waiting costs more than starting, and the first step is small enough to stop.',
    needs: [['What it costs', 'money'], ['Proof the money comes back', 'proof'], ['A small first step', 'plan']],
    qa: [['Why spend money on this now?', 'Put the cost of waiting next to the price. If their number is off, fix it together before you defend yours.', 'Listing features. They asked about timing and money.', 'money'],
      ['What happens if this doesn’t work?', 'Agree what success looks like, start small and decide on the rest after they’ve seen it.', 'Promising there’s no risk.', 'plan']] },
  tech: { name: 'Technical or IT', cares: 'Whether it’s safe, whether it fits and how much work lands on them',
    land: 'It fits what they have, it’s safe and their part of the work is clear.',
    needs: [['How it fits what you already have', 'fit'], ['How it’s kept safe', 'safety'], ['What we need from your team', 'plan']],
    qa: [['How does this work with what we have?', 'Name their system, say exactly how you fit and what their team has to do.', 'Saying “it works with everything.”', 'fit'],
      ['Why wouldn’t we do this ourselves?', 'They could. Compare two years of running it, not only the cost of starting.', 'Suggesting their team isn’t capable.', 'proof']] },
  ops: { name: 'Operations', cares: 'Fewer delays, fewer workarounds and a change that doesn’t slow anyone down',
    land: 'Their day gets easier, and the change won’t slow them down.',
    needs: [['What gets easier day to day', 'ease'], ['How the change happens', 'plan'], ['Results from someone similar', 'proof']],
    qa: [['How much will this disrupt my team?', 'Some, and say so. Then show the plan: one team first, away from the busy period.', 'Saying “it’s easy.” They have to run it.', 'plan'],
      ['We tried this before. Why is this different?', 'Ask what went wrong last time and let them finish. Then answer that exact thing.', 'Defending yourself before you know what failed.', 'proof']] },
  buying: { name: 'Purchasing', cares: 'A fair price, clear terms and a supplier who won’t let them down',
    land: 'The price is fair, the terms are clear and you’ll do what you said.',
    needs: [['A clear price', 'money'], ['Fair terms', 'terms'], ['A supplier you can rely on', 'proof']],
    qa: [['Someone else is cheaper. Can you match it?', 'Check it covers the same things first. Then price the parts they need most.', 'Matching the number before comparing what’s included.', 'money'],
      ['Will you accept our standard terms?', 'Offer to read them and come back by a set day with anything to talk through.', 'Saying yes before the right person has read them.', 'terms']] },
  revenue: { name: 'Sales or marketing', cares: 'Hitting the number and moving faster',
    land: 'They’ll win and keep more customers, and see early signs of it.',
    needs: [['How this helps you win and keep customers', 'growth'], ['Results you can expect', 'proof'], ['How fast it starts', 'plan']],
    qa: [['How fast will we see results?', 'Give one early sign for the first 30 days and one bigger result for later.', 'A date you can’t back up with a real customer.', 'plan'],
      ['Who else like us uses this?', 'Use the closest match, even if it isn’t the biggest name. Offer a call with them.', 'Dropping names that look nothing like them.', 'proof']] },
  user: { name: 'Daily users', cares: 'Whether it makes their day easier, and whether anyone asked them',
    land: 'Someone thought about their day, and one annoying task goes away.',
    needs: [['What gets easier for you', 'ease'], ['Training and help', 'support'], ['How it starts', 'plan']],
    qa: [['Is this one more thing for me to do?', 'Pick one task they do today and show what they’d stop doing.', 'Going through everything you offer.', 'ease'],
      ['Is this going to replace my job?', 'You don’t make that decision, so don’t guess. Show which tasks it takes on and which still need them.', 'Laughing it off.', 'support']] }
}

export const moments = {
  heard: { land: 'They nod before you’ve said a word about what you sell.', say: 'Before I show you anything, here’s what I heard from you. What did I miss?',
    qa: [['Who told you this?', 'Say who, if they’re happy to be named. Then ask the room if it matches what they see.', 'Naming someone who spoke to you in private.', 'problem'],
      ['Is this really a big problem?', 'Turn it back to them: “What happens if nothing changes this year?” Then wait.', 'Telling them how they should feel about it.', 'problem']] },
  cost: { land: 'Doing nothing has a price, and it came from them.', say: 'This is the number you gave us. Does it still look right to you?',
    qa: [['Where did that number come from?', 'Show the source and the maths. Offer to change it right there if they have a better one.', 'Defending a number they don’t believe.', 'problem']] },
  fix: { land: 'There’s a simple way out of the problem they just agreed they have.', say: 'Here’s how we’d fix what you just described. I’ll skip everything that doesn’t apply to you.',
    qa: [['Can it do something we haven’t seen here?', 'Ask when they’d need it. Then give a straight yes, no, or “here’s how others handle it.”', 'Saying “we’re working on it” without a date.', 'fix'],
      ['What makes you different?', 'Pick the one difference that matters for their problem and prove it.', 'Knocking a competitor.', 'proof']] },
  proof: { land: 'Someone like them has already done this and it worked.', say: 'You don’t have to take my word for it. Here’s what happened for a customer with the same problem.',
    qa: [['Were they really like us?', 'Say what matches and what doesn’t. Offer to put them in touch.', 'Stretching the comparison.', 'proof']] },
  plan: { land: 'The first step is small, and everyone can see what happens after it.', say: 'Here’s how it would go. The first step is the only one we need to agree on now.',
    qa: [['What if we fall behind?', 'Name the step most likely to slip and what you do when it does.', 'Promising it won’t.', 'plan'],
      ['Who does the work on our side?', 'Give a name or a role and a rough number of hours.', 'Saying “almost nothing” if that isn’t true.', 'support']] },
  ask: { land: 'They say yes, or you find out exactly what’s in the way.', say: 'This is what I’d like us to agree on today. What would stop you?',
    qa: [['Can you do better on the price?', 'Ask if price is the only thing left. If it is, trade it for scope, length or start date.', 'Dropping the price right away.', 'money'],
      ['Can we think about it?', 'Of course. Ask what they need to think through and who else needs to be there, then set the date.', 'Leaving without a next date.', 'plan']] }
}

export const stances = {
  for: ['On your side', 'Ask them to back this up in their own words.'],
  unsure: ['Not sure yet', 'Pause here and ask what would settle it for them.'],
  against: ['Has doubts', 'Name their worry before they do, then answer it.']
}
