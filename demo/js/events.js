/* Founder Mode: events. Declarative data; the simulation interprets it. No DOM.
   Body <= 45 words, choices <= 8 words (checked by tests).
   Effect values: a number, or a string like '-1.5W' (weekly burn), '0.05A' (ARR), '4000S' (stage scale).
   p: chance of the good outcome: a number, or {b: base, a: attribute, k: per point above 10}, or {b, st: stat, k}. */
(function (root) {
  'use strict';
  var FM = root.FM = root.FM || {};
  var C = FM.content = FM.content || {};

  C.events = [
    /* ---------- Season 1: Kitchen Table ---------- */
    { id: 'split', who: 'cto', when: { s: [0], beforeWeek: 3 }, w: 6, title: 'The split',
      body: 'Hana: We never wrote down the equity split. One friend says 50/50 is normal. Another says I’m being taken advantage of. I don’t have a third friend. What are we doing?',
      choices: [
        { t: 'Make it 50/50', fx: { fx: 'split5050', bond: 18 }, r: 'Hana printed the email and put it on the fridge. It is the only thing on the fridge.' },
        { t: 'Keep 55/35, and we both vest', fx: { flag: 'vesting', bond: -4 }, r: 'Four years, one-year cliff. Hana said “fair” in the voice people use for “fine”.' },
        { t: 'Let’s revisit after the seed', fx: { bond: -9, mem: { k: 'split', who: 'cto', q: 'Let’s revisit after the seed.' }, later: { id: 'split-back', season: 1 } },
          r: 'Hana wrote the date on a sticky note. She does not lose sticky notes.' } ] },

    { id: 'pilot', who: 'gordon', when: { s: [0], afterWeek: 1 }, w: 3, title: 'A free pilot',
      body: 'Gordon Pike, Pellbrook Group: We’d pilot {product} in one division. Free for 90 days, then we talk. We’ll need single sign-on, audit logs and your logo on our innovation slide.',
      choices: [
        { t: 'Take the free pilot', fx: { fit: 6, fitUnc: -10, debt: 4, mem: { k: 'pilot', who: 'gordon', q: 'Free for 90 days.' }, later: { id: 'pilot-convert', in: 4 } },
          r: 'Pellbrook’s innovation slide now has eleven logos. Yours is the smallest.' },
        { t: 'Ask for $20k up front', p: { b: 0.35, a: 'Selling', k: 0.03 },
          win: { cash: 20000, arr: 20000, fit: 3, rel: { gordon: 5 }, mem: { k: 'pilot', who: 'gordon', q: '$20k up front.' }, later: { id: 'pilot-convert', in: 4 } },
          rw: 'He paid. He also asked for a discount on next year, which does not exist yet.',
          lose: { fit: 1, rel: { gordon: -8 } }, rl: 'Gordon said he would “socialise it internally”. It has not been seen since.' },
        { t: 'Not yet. We’re too early', fx: { morale: 2, health: 2 }, r: 'You kept your weekends. Gordon kept your number.' } ] },

    { id: 'launch', who: 'cto', when: { s: [0], afterWeek: 1 }, w: 3, title: 'The launch post',
      body: 'Hana: Your launch post is on the front page. 4,000 sign-ups since lunch. Our inference spend just hit the monthly budget. It is 3pm.',
      choices: [
        { t: 'Keep the doors open', fx: { hype: 16, arr: 9000, cash: -6000, margin: -2, flag: 'bigLaunch', later: { id: 'gpu-bill', in: 3 } },
          r: 'The graph went up and to the right. So did the other graph.' },
        { t: 'Waitlist everyone', fx: { hype: 7, mem: { k: 'waitlist', who: 'cto', q: 'Waitlist everyone.' }, later: { id: 'waitlist-back', season: 1 } },
          r: '4,000 people are now in line. Lines are a great product. Ask any nightclub.' },
        { t: 'Charge from the first message', p: { b: 0.45, st: 'fit', k: 0.006 },
          win: { arr: 12000, hype: 4 }, rw: 'Two hundred people paid. One wrote “finally, honesty”.',
          lose: { arr: 2500, hype: -4 }, rl: 'Most left at the card form. A few left comments.' } ] },

    { id: 'deck', who: 'cto', when: { s: [0], afterWeek: 3 }, w: 5, title: 'One number for the slide',
      body: 'Hana: Demo day wants one number on the slide. Real ARR is {arr}. Annualising our best week gives {arr3}. I’m not saying do it. I’m saying I made both slides.',
      choices: [
        { t: 'Use the real number', fx: { trust: 6, rep: 3 }, r: 'Smaller number, steadier voice. Two investors wrote “honest” in their notes. One wrote “small”.' },
        { t: 'Annualise the best week', fx: { pipe: 25, flag: 'fudged', mem: { k: 'fudge', who: 'della', q: 'Our ARR is {arr3}.' }, later: { id: 'fudge-found', season: 1 } },
          r: 'The slide looked great. The slide will always look great. That is the trouble with slides.' },
        { t: 'Show the growth rate instead', p: { b: 0.5, a: 'Pitching', k: 0.03 },
          win: { pipe: 16 }, rw: 'Percentages are numbers in a nicer jacket. It worked.',
          lose: { pipe: 4 }, rl: 'An investor asked “growth from what?” You told him. He nodded slowly.' } ] },

    { id: 'wizard', who: 'cto', when: { s: [0], afterWeek: 1 }, w: 2, title: 'The AI is me',
      body: 'Hana: The “AI” that handles the tricky cases is currently me, at night. Customers think it is a model. It is not a model. It is me in a hoodie with the lights off.',
      choices: [
        { t: 'Hire contractors to be the AI', fx: { arr: 7000, cash: '-1500S', flag: 'aiwash', mem: { k: 'aiwash', who: 'dev', q: 'Hire contractors to be the AI.' }, later: { id: 'aiwash-found', season: 2 } },
          r: 'Three contractors now answer as “the model”. One signs off “Cheers, the model”.' },
        { t: 'Tell customers it’s assisted', fx: { hype: -4, rep: 6, fit: 2 }, r: 'Customers did not mind. One said she preferred knowing a person was awake.' },
        { t: 'Automate it properly first', fx: { product: 4, debt: -3, hype: -2, bond: 4 }, r: 'A week of plumbing nobody will see. Hana slept for the first time since New Year.' } ] },

    { id: 'rent', who: 'landlord', when: { s: [0], lifestyle: 'flat' }, w: 2, title: 'Your landlord has news',
      body: 'Your landlord is raising the rent 26%. A hacker house two streets away has a bunk free. It has a chore wheel, a gong, and a fridge shelf labelled “Series A only”.',
      choices: [
        { t: 'Move into the hacker house', fx: { fx: 'lifestyle:house', morale: 2 }, r: 'Your bunk is under a man building a dating app for dogs. He is pre-revenue.' },
        { t: 'Pay the new rent', fx: { fx: 'rentRise' }, r: 'You now pay more to live alone with your laptop. Worth it, mostly.' },
        { t: 'Sleep on Hana’s sofa', fx: { fx: 'lifestyle:couch', bond: -4, health: -3 }, r: 'Hana bought you a pillow. It was a message. The message was “temporary”.' } ] },

    { id: 'intern', who: 'bea', when: { s: [0, 1], afterWeek: 1 }, w: 3, title: 'Eleven emails',
      body: 'Bea Ishikawa, a second-year student, has emailed eleven times. The eleventh contained a working prototype of your onboarding. It is better than yours. She wants a desk and $25 an hour.',
      choices: [
        { t: 'Hire Bea', fx: { fx: 'hireBea', product: 3 }, r: 'Bea started Monday. By Tuesday she had opinions. By Wednesday they were right.' },
        { t: 'Offer her equity instead', fx: { fx: 'beaEquity', product: 3 }, r: 'Bea took 0.25% and asked what vesting is. Then she explained it to you.' },
        { t: 'Pass, kindly', fx: { mem: { k: 'bea', who: 'bea', q: 'Pass, kindly.' }, later: { id: 'bea-rival', season: 2 } },
          r: 'Bea replied “no worries!!” with two exclamation marks. Remember the second one.' } ] },

    { id: 'rival-launch', who: 'tate', when: { s: [0], afterWeek: 2 }, w: 3, title: 'Firstly launched first',
      body: 'Tate Wexler’s company, Firstly, launched something a lot like yours. The announcement says “reimagine” nine times. The demo crashed twice. They raised $4M yesterday.',
      choices: [
        { t: 'Ship ours today, as is', fx: { hype: 9, debt: 5, product: 1, rel: { tate: -5 }, flag: 'dirty' }, r: 'You launched at 11pm. Firstly is now the second search result for your company name.' },
        { t: 'Wait and polish', fx: { product: 5, hype: -3 }, r: 'Tate posted “imitation is the sincerest form of flattery”. About you. Before you launched.' },
        { t: 'Email their waitlist', p: { b: 0.45, a: 'Selling', k: 0.03 },
          win: { arr: 6000, rel: { tate: -10 } }, rw: 'Six of their sign-ups switched. Tate liked your post. That is worse.',
          lose: { rep: -4, rel: { tate: -4 } }, rl: 'One reply. It said “is this Tate?”' } ] },

    { id: 'churn1', who: 'cto', when: { s: [0, 1], minArr: 1000 }, w: 2, title: 'First cancellation',
      body: 'Your first paying customer cancelled. Reason given: “not right now”. Reason implied by the support thread: the export button, which you have called “basically done” for a month.',
      choices: [
        { t: 'Build the export button', fx: { product: 3, fit: 2 }, r: 'It took a day. It always takes a day. That customer did not come back. The next one stayed.' },
        { t: 'Call them and listen', fx: { fit: 5, fitUnc: -8, morale: -2 }, r: 'Forty minutes. The export button came up once. Their boss came up eleven times.' },
        { t: 'Let them go', fx: { morale: -2, health: 1 }, r: 'Hana updated the spreadsheet. The row went grey. You looked at it for a while.' } ] },

    { id: 'pricing', who: 'cto', when: { s: [0], afterWeek: 1 }, w: 2, title: 'Price tag',
      body: 'The pricing page needs a price. Hana wants $49 a month. Walt wants “Enterprise: call us”. Your mum wants to know what software as a service is, and whether it is a real job.',
      choices: [
        { t: '$49 a month, card up front', fx: { arr: 4000, hype: 2, fitUnc: -4 }, r: 'Simple and honest. Three people asked about annual billing, which you do not have.' },
        { t: '“Call us”', fx: { fit: 3, pipe: 4, arr: 1500 }, r: 'Twelve people called. Nine wanted a free trial. Two wanted a job. One was Walt, testing it.' },
        { t: 'Free, for now', fx: { hype: 12, margin: -3, cash: '-1000S' }, r: 'Sign-ups tripled. So did the inference bill. “For now” is doing a lot of work.' } ] },

    { id: 'cofounder-job', who: 'cto', when: { s: [0, 1], afterWeek: 2 }, w: 2, title: 'Three days a week',
      body: 'Hana’s old employer offered her a contract: three days a week, very good money. She would still “be around”. You know what “around” means. So does she.',
      choices: [
        { t: 'Ask her to stay all in', p: { b: 0.35, st: 'bond', k: 0.006 }, win: { bond: 4, morale: 3 }, rw: 'She said no to them. She said it with a sigh, but she said it.',
          lose: { bond: -12, morale: -3 }, rl: 'She stayed. She also mentioned it twice in the next stand-up.' },
        { t: 'Let her take it, cut her draw', fx: { fx: 'ctoPartTime', bond: 6 }, r: 'Cheaper, slower. Hana is happier. The code is not.' },
        { t: 'Give her 5% more equity', fx: { fx: 'ctoEquity', bond: 14 }, r: 'She turned the contract down in a two-word email. One of the words was “no”.' } ] },

    { id: 'demo-outage', who: 'gordon', art: 'event-launch-crash', when: { s: [0, 1, 2], minDebt: 22 }, w: 4, title: 'Ten minutes to demo',
      body: 'Ten minutes before the Pellbrook demo, the app is returning an error and a haiku about memory limits. Gordon Pike is early. Gordon is always early. He has a coffee and a printed agenda.',
      choices: [
        { t: 'Demo from screenshots', p: { b: 0.5, a: 'Pitching', k: 0.03 }, win: { arr: '2500S', rel: { gordon: 3 } }, rw: 'Gordon said “very visual”. Nobody knows what that means. He signed.',
          lose: { rel: { gordon: -8 }, rep: -3 }, rl: 'He asked to click something. There was nothing to click.' },
        { t: 'Postpone and tell him why', fx: { rel: { gordon: -3 }, rep: 2, debt: -5 }, r: 'Gordon appreciated the honesty and rescheduled for the next quarter.' },
        { t: 'Fix it live, in front of him', p: { b: 0.25, a: 'Coding', k: 0.035 }, win: { arr: '4000S', hype: 4, rel: { gordon: 12 }, debt: -3 },
          rw: 'He said “impressive” the way people say “purchase order”.',
          lose: { rep: -6, morale: -5, rel: { gordon: -10 } }, rl: 'The fix fixed it. Then it fixed it back.' } ] },

    { id: 'uncle-office', who: 'uncle', when: { s: [0, 1], diff: 'rich' }, w: 8, title: 'Your uncle has thoughts',
      body: 'Your uncle, who wired the money, suggests a proper office “with your name on the door, so people take you seriously”. He has found one. It has a lobby fountain.',
      choices: [
        { t: 'Sign the fountain office', fx: { fx: 'officeLease', morale: 6, cash: -40000, flag: 'overspend' }, r: 'The fountain is lovely. The lease is five years. Your name is on the door, slightly misspelled.' },
        { t: 'Politely decline', fx: { morale: -2 }, r: 'Your uncle said “your call” and then mentioned it at three family dinners.' },
        { t: 'Compromise: better chairs', fx: { cash: -6000, health: 3, morale: 2 }, r: 'Ergonomic chairs. Your back sent a thank-you note.' } ] },

    { id: 'model-new', who: 'cto', sched: true, title: 'A new model shipped',
      body: 'Hana: A new model came out this week (see the real headline). Our tests say answers get better. Switching costs about a week, and the prompts will need therapy.',
      choices: [
        { t: 'Switch now', fx: { product: 5, debt: 3 }, r: 'Answers improved. The prompts did need therapy. Hana is the therapist.' },
        { t: 'Stay on the old one', fx: { margin: 1, flag: 'stale' }, r: 'Stable, cheap, slightly older. Like a good car, or a bad haircut.' },
        { t: 'Benchmark it for a week', fx: { fitUnc: -4, product: 2 }, r: 'The spreadsheet has 400 rows and one conclusion: it depends.' } ] },

    { id: 'rent-bill', who: 'accountant', when: { s: [0, 1, 2] }, w: 1, title: 'A form you didn’t file',
      body: 'Your accountant found a form you did not file in the state you are incorporated in. The fine is $400. The accountant to fix it is $4,000. The accountant found the form.',
      choices: [
        { t: 'Pay the accountant', fx: { cash: -4400, trust: 2 }, r: 'Filed. The invoice arrived before the confirmation did.' },
        { t: 'File it yourself', p: 0.6, win: { cash: -400, health: -3 }, rw: 'Four hours, three portals, one form. It went through.',
          lose: { cash: -400, health: -3, flag: 'messyBooks' }, rl: 'It went through. To the wrong state.' },
        { t: 'Ignore it for now', fx: { flag: 'messyBooks', later: { id: 'books', season: 3 } }, r: 'The form goes in the drawer with the other forms.' } ] },

    /* ---------- Season 2: Seed ---------- */
    { id: 'gpu-bill', who: 'ml', fallback: 'cto', art: 'event-gpu-bill', when: { s: [1, 2] }, w: 3, title: 'The invoice has a scroll bar',
      body: 'The compute bill this month is 31 times budget. A fine-tuning job looped all weekend. It was started by a scheduled task. {who} wrote the scheduled task and would like you to know that.',
      choices: [
        { t: 'Pay it and set alerts', fx: { cash: '-1.6W', debt: -2, margin: 1 }, r: 'Paid. Alerts set. Three alerts went off during the meeting about alerts.' },
        { t: 'Ask the provider for credits', p: { b: 0.35, a: 'Network', k: 0.03 }, win: { cash: '-0.3W' }, rw: 'They refunded most of it and sent a branded water bottle.',
          lose: { cash: '-2W' }, rl: 'They sent a link to the billing FAQ. It was 31 pages long.' },
        { t: 'Move to a smaller model', fx: { cash: '-1W', margin: 5, product: -4 }, r: 'Cheaper and slightly dimmer. Customers noticed on Thursday.' } ] },

    { id: 'onprem', who: 'gordon', when: { s: [1, 2], noMem: 'promise' }, w: 2, title: 'One small thing',
      body: 'Gordon: Pellbrook will sign for {acv} a year. One small thing: it has to run on our own servers, in a building with no internet. I am told this is small. I am told this a lot.',
      choices: [
        { t: 'Sign and build it', fx: { arr: '1ACV', debt: 10, product: -3, fit: -2 }, r: 'Signed. Hana now refers to Pellbrook as “the bunker”.' },
        { t: 'Sign, promise it “next quarter”', fx: { arr: '1ACV', flag: 'promise', mem: { k: 'promise', who: 'gordon', q: 'Next quarter.' }, later: { id: 'promise-due', season: 2 } },
          r: 'Signed. Somewhere, a calendar quietly moved forward three months.' },
        { t: 'Decline the contract', fx: { rel: { gordon: -8 }, fit: 2, morale: -2 }, r: 'Gordon said “understood” and printed the email, presumably for a folder.' } ] },

    { id: 'poach', who: 'tate', when: { s: [1, 2], target: true }, w: 3, title: 'A better offer',
      body: 'Tate Wexler offered {name} 40% more and a title with “Founding” in it. {name} told you, which means they want you to match it, or want you to know they are wanted.',
      choices: [
        { t: 'Match the offer', fx: { fx: 'matchTarget', mem: { k: 'match', who: 'target', q: 'Match the offer.' }, later: { id: 'match-back', season: 3 } }, r: 'Matched. {name} said thanks and updated their profile, just in case.' },
        { t: 'Offer equity instead', p: 0.6, win: { fx: 'targetEquity' }, rw: '{name} stayed. They now check the share price of a company with no share price.',
          lose: { fx: 'loseTarget', morale: -4 }, rl: '{name} took the equity offer to Tate. Tate matched it.' },
        { t: 'Wish them well', fx: { fx: 'loseTarget', morale: -4, rel: { tate: -6 } }, r: '{name} left on a Friday with a plant. Firstly posted a welcome video by Monday.' } ] },

    { id: 'misfit', who: 'ops', when: { s: [1, 2, 3], hire: 'ops' }, w: 3, title: 'The grown-up hire',
      body: 'Leela brought in a weekly plan, a ticket template and a retro. Two engineers started a private channel called #before. Leela knows about the channel. Leela set its retention policy.',
      choices: [
        { t: 'Back the process', fx: { debt: -6, morale: -5, bond: -4 }, r: 'Tickets have templates now. The engineers have opinions about the templates.' },
        { t: 'Back the engineers', p: 0.55, win: { morale: 3, debt: 2, fx: 'hireMorale:ops:-15' }, rw: 'Leela took it calmly and updated her CV, calmly.',
          lose: { fx: 'loseHire:ops', morale: -3 }, rl: 'Leela resigned with a two-page handover document. It is excellent.' },
        { t: 'Split builders from planners', p: { b: 0.45, a: 'Vision', k: 0.03 }, win: { debt: -4, morale: 3 }, rw: 'Builders build. Planners plan. Lunch is still tense.',
          lose: { morale: -6, product: -2 }, rl: 'There are now two stand-ups. Nobody stands.' } ] },

    { id: 'overpromise', who: 'sales', when: { s: [1, 2, 3], hire: 'sales' }, w: 3, title: 'Sold: one feature that doesn’t exist',
      body: 'Callum closed a big account by promising a feature you do not have. He calls it “roadmap-led selling”. Hana calls it something else, which nobody will put in writing.',
      choices: [
        { t: 'Build it, fast', fx: { arr: '0.06A', debt: 8, product: 1 }, r: 'Built in nine days. It works on Tuesdays, which is when the customer checks.' },
        { t: 'Tell the customer the truth', fx: { rep: 4, arr: '-0.02A', fx: 'hireMorale:sales:-10' }, r: 'The customer stayed, at a discount, out of respect. Callum sulked, out of habit.' },
        { t: 'Make Callum tell them', p: 0.5, win: { rep: 2, fx: 'hireMorale:sales:-10' }, rw: 'He told them. They laughed. He did not.',
          lose: { arr: '-0.04A', fx: 'loseHire:sales' }, rl: 'He told them, then told you he was leaving.' } ] },

    { id: 'backlash', who: 'dev', art: 'event-scandal', when: { s: [1, 2, 3], minHype: 70 }, w: 5, title: 'Comment by Thursday?',
      body: 'Dev Raman, The Weekly Burn: I am writing about the gap between {company}’s demo video and the product. I have the demo video. I have the product. Comment by Thursday?',
      choices: [
        { t: 'Give him a real demo', p: { b: 0.1, st: 'product', k: 0.008 }, win: { rep: 8, hype: 4, rel: { dev: 8 } }, rw: 'The piece called you “annoyingly real”. Tamsin put it on a T-shirt.',
          lose: { hype: -18, rep: -10 }, rl: 'He found the gap. It had a name. It was your settings page.' },
        { t: 'No comment', fx: { hype: -12, rep: -6, mem: { k: 'nocomment', who: 'dev', q: 'No comment.' }, later: { id: 'dev-back', season: 3 } }, r: 'The piece ran with “declined to comment” in the second line.' },
        { t: 'Offer a different exclusive', p: { b: 0.45, a: 'Pitching', k: 0.03 }, win: { hype: -4, rel: { dev: 4 } }, rw: 'He took the other story and parked this one. Parked.',
          lose: { hype: -14, rel: { dev: -8 } }, rl: 'He ran both.' } ] },

    { id: 'burnout', who: 'cto', art: 'event-burnout', when: { maxHealth: 34 }, w: 9, title: '3am',
      body: 'Hana found you asleep at your desk at 3am, under a blanket you do not own, next to yesterday’s coffee. She has cancelled your Thursday. She would like to cancel Friday too.',
      choices: [
        { t: 'Take the week off', fx: { health: 28, morale: 6, pipe: -10, arr: '-0.02A' }, r: 'You slept eleven hours. The company was still there when you woke up. Most things are.' },
        { t: 'Cap it at five days a week', fx: { fx: 'noOvertime', health: 10 }, r: 'Weekends are back for a month. They feel unfamiliar, like a new coat.' },
        { t: 'Push through', fx: { health: -6, morale: -4, flag: 'pushed' }, r: 'You pushed through. Your body made a note.' } ] },

    { id: 'pivot', who: 'bea', fallback: 'cto', when: { s: [0, 1, 2], afterWeek: 3, stuck: true }, w: 12, title: 'The thing they actually want',
      body: 'Almost nobody renews {product}. But eleven customers asked to buy the internal dashboard you built to watch them not renew. One put a card number in the email.',
      choices: [
        { t: 'Pivot to the dashboard', fx: { fx: 'pivot' }, r: 'New name, same table. Revenue fell off a cliff, then started up a smaller, friendlier hill.' },
        { t: 'Stay the course', fx: { morale: 2, fit: 2 }, r: 'You told the eleven it is not for sale. Two of them asked again.' },
        { t: 'Sell both', fx: { fit: 4, product: -4, debt: 4, arr: '0.05A' }, r: 'Two products, one team, zero weekends.' } ] },

    { id: 'fudge-found', who: 'della', fallback: 'walt', sched: true, art: 'event-scandal', title: 'Diligence called',
      body: 'Diligence rebuilt your revenue from bank statements. It is {arr}. {when}, your deck said: “{quote}” They would like a call. Nobody has ever wanted a call less.',
      choices: [
        { t: 'Own it and restate', fx: { trust: -22, morale: -8, rep: -4, unflag: 'fudged' }, r: 'You restated. It was the worst hour of the year and the last time it came up.' },
        { t: 'Call it a spreadsheet error', p: 0.35, win: { trust: -8, unflag: 'fudged' }, rw: 'They accepted it. They also changed the password on the data room.',
          lose: { trust: -30, rep: -15, hype: -10, flag: 'scandal', fx: 'killPipeline' }, rl: 'They found the spreadsheet. The spreadsheet was fine.' },
        { t: 'Walk away from the round', fx: { fx: 'killPipeline', trust: -10, morale: -6, unflag: 'fudged' }, r: 'You walked. The number stays in a deck in somebody’s inbox, forever.' } ] },

    { id: 'aiwash-found', who: 'dev', sched: true, art: 'event-scandal', title: 'The job ad',
      body: 'Dev Raman has a screenshot of a job ad: “Pretend to be an AI. Nights. $18 an hour.” It links to your careers page. {when}, you chose: “{quote}” Comment?',
      choices: [
        { t: 'Confess and fix it', fx: { hype: -18, rep: -10, product: 3, unflag: 'aiwash' }, r: 'The headline was bad. The follow-up, a month later, was kind.' },
        { t: 'Call it “human in the loop”', p: 0.45, win: { hype: -6, unflag: 'aiwash' }, rw: 'It held. Barely. Three newsletters used the phrase with quote marks.',
          lose: { hype: -25, rep: -18, trust: -15, flag: 'scandal' }, rl: 'A contractor posted their shift schedule. It had your logo on it.' },
        { t: 'Say nothing', fx: { hype: -22, rep: -20, trust: -10, morale: -6, flag: 'scandal' }, r: 'Silence was reported as “did not respond”, in bold.' } ] },

    { id: 'train-data', who: 'ml', fallback: 'cto', when: { s: [1, 2] }, w: 2, title: 'Clause 14',
      body: '{who}: We could fine-tune on customer conversations. The terms technically allow it. Clause 14, in grey, in the part nobody scrolls to. Quality would jump.',
      choices: [
        { t: 'Train on it', fx: { product: 7, flag: 'datause', later: { id: 'data-leak', in: 6 } }, r: 'Quality jumped. Clause 14 got its first reader, briefly.' },
        { t: 'Ask customers first', fx: { product: 3, rep: 5 }, r: 'Sixty percent said yes. Ten percent asked what fine-tuning is. Nobody had read clause 14.' },
        { t: 'Don’t touch it', fx: { morale: -1, trust: 1 }, r: 'Slower and cleaner. You will never know what you missed, which is the point.' } ] },

    { id: 'data-leak', who: 'gordon', sched: true, art: 'event-scandal', title: 'Their memo, in someone else’s output',
      body: 'A customer found their own internal memo, nearly word for word, in another customer’s output. They found it on a Sunday. They would like to talk on Monday, with their lawyer.',
      choices: [
        { t: 'Apologise, retrain, give credits', fx: { cash: '-1W', product: -6, rep: -6, trust: -6, unflag: 'datause' }, r: 'Expensive, slow, correct. The lawyer sent a short letter instead of a long one.' },
        { t: 'Blame the model', p: 0.35, win: { rep: -4, unflag: 'datause' }, rw: 'They accepted “model behaviour”. They will not accept it twice.',
          lose: { rep: -20, hype: -15, arr: '-0.15A', flag: 'scandal' }, rl: 'Their lawyer had read clause 14.' },
        { t: 'Settle quietly', fx: { cash: '-2.5W', rep: -2, flag: 'nda', unflag: 'datause' }, r: 'Signed, sealed, and now a line in every future diligence checklist.' } ] },

    { id: 'ghost', who: 'walt', when: { s: [1, 2], inv: 'walt' }, w: 3, title: 'Will circle back',
      body: 'You asked Walt for three intros before the round. Walt replied “Love this. Will circle back.” That was 19 days ago. His out-of-office says he is on a silent retreat, mostly.',
      choices: [
        { t: 'Go around him', p: { b: 0.4, a: 'Network', k: 0.035 }, win: { pipe: 15, rel: { walt: -4 } }, rw: 'Two of the three took the meeting. Walt later took credit for both.',
          lose: { pipe: 3, rel: { walt: -10 } }, rl: 'One reply: “Are you working with Walt?”' },
        { t: 'Ask once more, warmly', p: 0.5, win: { pipe: 12, rel: { walt: 6 } }, rw: 'He sent all three intros at 4am from the retreat.',
          lose: { pipe: 2 }, rl: 'Out of office. Again. With a new photo of a lake.' },
        { t: 'Forget it, pitch cold', fx: { pipe: 7, health: -3 }, r: 'Forty cold emails, six replies, two calls. Fundraising is a numbers game played very slowly.' } ] },

    { id: 'dispute', who: 'della', art: 'event-boardroom', when: { s: [1, 2, 3], inv: 'both' }, w: 5, title: 'Board call',
      body: 'Board call. Della wants to double sales hiring this month. Walt thinks you should “find the thing” first. They are both looking at you. One of them is on mute.',
      choices: [
        { t: 'Side with Della: hire', fx: { fx: 'hireCounts:sales:3', trust: 10, rel: { walt: -6, della: 8 } }, r: 'Three sellers start Monday. Walt unmuted to say “noted”.' },
        { t: 'Side with Walt: focus', fx: { trust: -8, fit: 3, rel: { della: -10, walt: 6 } }, r: 'Della said “interesting”. In venture, that is a weather warning.' },
        { t: 'Propose a six-week test', p: { b: 0.45, a: 'Pitching', k: 0.03 }, win: { trust: 6, fit: 2 }, rw: 'Everyone likes a test. Especially one with a date.',
          lose: { trust: -6 }, rl: 'Della asked why it needs six weeks. You said “four”. She said “two”.' } ] },

    { id: 'walt-push', who: 'walt', when: { s: [1, 2], inv: 'waltOnly' }, w: 3, title: 'Walt has partners',
      body: 'Walt: I told my partners you’d be further along by now. They asked me what “along” means. I said “vibes”. They did not love that. Can we talk about a plan?',
      choices: [
        { t: 'Write him a real plan', fx: { trust: 8, health: -3 }, r: 'A plan with numbers and dates. Walt forwarded it with the subject line “See?”' },
        { t: 'Tell him the honest truth', fx: { trust: -3, rel: { walt: 6 }, morale: 2 }, r: 'Walt said “that’s fair” and then “don’t tell my partners”.' },
        { t: 'Ask him for help instead', p: 0.5, win: { pipe: 10, rel: { walt: 4 } }, rw: 'He made two calls. One of them worked.', lose: { trust: -4 }, rl: 'He offered to help with the logo.' } ] },

    { id: 'clash', who: 'cto', art: 'event-cofounder-fight', when: { s: [1, 2], cto: true }, w: 6, title: 'Open or closed',
      body: 'Hana wants to open-source the core and win developers. You want enterprise contracts. It came up during a customer call, which is apparently where you both decided to have it.',
      choices: [
        { t: 'Go open source', fx: { hype: 14, arr: '-0.05A', bond: 16, moat: -4, mem: { k: 'clash', who: 'cto', q: 'Go open source.' }, later: { id: 'clash-back', season: 3 } },
          r: 'Stars on the repository went up. Revenue went sideways. Hana went home on time.' },
        { t: 'Go enterprise', fx: { arr: '0.08A', bond: -16, mem: { k: 'clash', who: 'cto', q: 'Go enterprise.' }, later: { id: 'clash-back', season: 3 } },
          r: 'Bigger contracts, longer meetings. Hana now wears headphones in the office. They are not on.' },
        { t: 'Do both, a bit', fx: { bond: -6, product: -3, fit: -2, mem: { k: 'clash', who: 'cto', q: 'Do both, a bit.' }, later: { id: 'clash-back', season: 3 } },
          r: 'Half the code is open. Half the customers are confused. All of the founders are tired.' } ] },

    { id: 'profile', who: 'dev', when: { s: [1, 2] }, w: 2, title: 'The quiet rise',
      body: 'Dev Raman wants a profile: “The quiet rise of {company}”. He would like a photo of you looking at a whiteboard. He would like the whiteboard to have real numbers on it.',
      choices: [
        { t: 'Yes, real numbers', fx: { hype: 12, rel: { dev: 10 }, rep: 4, fx: 'rivalBoost' }, r: 'The piece was fair and the photo was flattering. Tate screenshotted the whiteboard.' },
        { t: 'Yes, but blur the board', fx: { hype: 7, rel: { dev: -2 } }, r: 'The caption said “numbers obscured at the company’s request”. Of course it did.' },
        { t: 'Not yet', fx: { mem: { k: 'notyet', who: 'dev', q: 'Not yet.' }, later: { id: 'dev-back', season: 2 } }, r: 'Dev said “sure” and put a reminder in his calendar.' } ] },

    { id: 'loft', who: 'cto', when: { s: [1], office: 1 }, w: 2, title: 'A loft with a guarantee',
      body: 'The coworking space is doubling desk prices. A brick loft is free: ping-pong table, arched windows, no heating, and a lease with a personal guarantee in your name.',
      choices: [
        { t: 'Sign the loft', fx: { fx: 'officeLease', morale: 6, flag: 'guarantee' }, r: 'The ping-pong table is now a meeting table. The meetings are better.' },
        { t: 'Stay and pay double', fx: { fx: 'rentDouble' }, r: 'Same desk, twice the price. The coffee is still free and still bad.' },
        { t: 'Go fully remote', fx: { morale: -5, bond: -3, fx: 'remote' }, r: 'Video calls all day. Everyone has learned what everyone’s ceiling looks like.' } ] },

    { id: 'price-cut', who: 'cto', sched: true, title: 'Cheaper tokens',
      body: 'Our model provider cut prices this week (see the real headline). Hana: we pass the savings to customers, or keep them. {sales} suggests announcing we pass them on, then keeping them.',
      choices: [
        { t: 'Pass the savings on', fx: { arr: '0.04A', rep: 3 }, r: 'Customers noticed. One upgraded. Most just felt good, which also counts.' },
        { t: 'Keep the margin', fx: { margin: 4 }, r: 'Gross margin went up four points. Nobody outside finance noticed.' },
        { t: 'Announce one, do the other', fx: { margin: 4, hype: 4, rep: -3 }, r: 'It worked, until a customer compared invoices.' } ] },

    { id: 'panel', who: 'conference', when: { s: [1, 2] }, w: 2, title: 'Is AI overhyped?',
      body: 'A conference wants you on a panel called “Is AI Overhyped?” The other panellists are two AI founders and a man who sells tickets to AI conferences.',
      choices: [
        { t: 'Do the panel', fx: { hype: 8, health: -4, pipe: 5 }, r: 'The panel agreed AI is overhyped, then went to the sponsor dinner.' },
        { t: 'Send Hana', fx: { bond: 4, hype: 3, product: -2 }, r: 'Hana said “it depends” for forty minutes. It was the best-reviewed panel.' },
        { t: 'Decline', fx: { health: 2 }, r: 'You stayed in and fixed a bug. Nobody clapped. It was still the right bug.' } ] },

    { id: 'wedding', who: 'friend', when: { afterWeek: 1 }, w: 2, title: 'Saturday',
      body: 'Your oldest friend Sam is getting married on Saturday. Saturday is also the only day {investor} can meet. Sam has asked you to do a reading.',
      choices: [
        { t: 'Go to the wedding', fx: { friends: 12, morale: 8, pipe: -10 }, r: 'You read a poem about patience. You cried at the part about patience.' },
        { t: 'Take the meeting', fx: { friends: -18, pipe: 15, mem: { k: 'wedding', who: 'friend', q: 'Take the meeting.' } }, r: 'The meeting went well. Sam’s wedding photos are online. You are not in them.' },
        { t: 'Do the reading, leave early', fx: { friends: -4, health: -5, pipe: 6 }, r: 'You read, hugged, and left before the cake. Sam saved you a piece. It is in the freezer.' } ] },

    { id: 'parents', who: 'mum', when: { s: [0, 1, 2] }, w: 1, title: 'A call from home',
      body: 'Mum asked if you have thought about a real job. Dad asked what ARR stands for, then asked again a minute later, then said he was proud of you.',
      choices: [
        { t: 'Fly home this weekend', fx: { morale: 10, health: 5, friends: 4, pipe: -4 }, r: 'Your old bedroom still has the poster. You slept like you were fifteen.' },
        { t: 'Explain ARR, once more', fx: { morale: 3 }, r: 'Dad now says “annual recurring” at dinner, with confidence and no context.' },
        { t: 'Promise to call next week', fx: { friends: -3 }, r: 'You will call next week. You said that last week.' } ] },

    /* ---------- Season 3: Series A ---------- */
    { id: 'giant-copy', who: 'ingrid', when: { s: [2, 3] }, w: 6, title: 'Free with the suite',
      body: 'Omnilith announced {feature} at its developer conference. It is free with the suite. The keynote slide used your landing-page headline. Not a similar one. Yours.',
      choices: [
        { t: 'Go narrow: own one niche', fx: { fit: 6, arr: '-0.08A', moat: 8, hype: -4 }, r: 'Smaller market, deeper roots. The niche did not care about the keynote.' },
        { t: 'Compete on price', fx: { margin: -8, arr: '0.03A' }, r: 'Cheaper than free is hard. You found a way. Finance found out.' },
        { t: 'Outship them', fx: { product: 6, debt: 8, health: -6 }, r: 'Three releases in three weeks. Omnilith shipped one. Theirs had a launch video.' } ] },

    { id: 'board-ceo', who: 'della', fallback: 'walt', art: 'event-boardroom', sched: true, title: 'An experienced CEO',
      body: 'The board thinks {company} needs an experienced CEO. You would become Chief Vision Officer. There would be new business cards. They would be very nice cards.',
      choices: [
        { t: 'Accept a COO instead', fx: { trust: 22, morale: -10, fx: 'hireCoo' }, r: 'A COO arrived with a lanyard from her last job. She is very good. That is the problem.' },
        { t: 'Fight it at the board', p: { b: 0.25, a: 'Pitching', k: 0.03 }, win: { trust: 12, morale: 4 }, rw: 'You won the vote by one. You will remember who the one was.',
          lose: { fx: 'removed' }, rl: 'The vote was not close.' },
        { t: 'Step aside', fx: { fx: 'removed' }, r: 'You cleared your desk. The cards were, in fairness, very nice.' } ] },

    { id: 'signal', who: 'walt', when: { s: [2], inv: 'walt', noRoundAfter: 1 }, w: 3, title: 'Your seed fund passed',
      body: 'Walt’s fund declined to lead your Series A. Three other funds have asked why. One asked twice. Walt says it is “a portfolio construction thing”, which is a phrase, not a reason.',
      choices: [
        { t: 'Ask Walt to write a note', p: 0.5, win: { pipe: 12, rel: { walt: 4 } }, rw: 'His note was warm and specific. Two funds took meetings.',
          lose: { pipe: -5 }, rl: 'His note said “great founders!” and nothing else.' },
        { t: 'Raise from strangers', fx: { pipe: -6, health: -3, rep: 2 }, r: 'Strangers ask harder questions. You got better at answers.' },
        { t: 'Delay the round', fx: { trust: -4, morale: -3, pipe: -10 }, r: 'Delayed. The money is not going anywhere. Neither, for now, are you.' } ] },

    { id: 'roadmap', who: 'gordon', when: { s: [2, 3] }, w: 2, title: 'The roadmap, annotated',
      body: 'Gordon sent your roadmap back with notes. Every item now says “Pellbrook” beside it. He is offering {acv} a year for the privilege. He has invited himself to your planning meeting.',
      choices: [
        { t: 'Take the money and the notes', fx: { arr: '1ACV', fit: -4, debt: 5 }, r: 'Your roadmap is now Pellbrook’s roadmap. It has their font.' },
        { t: 'Take the money, ignore the notes', p: 0.5, win: { arr: '1ACV' }, rw: 'He never checked. He was busy annotating someone else’s roadmap.',
          lose: { arr: '0.4ACV', rel: { gordon: -12 } }, rl: 'He checked. He renewed for a quarter, not a year.' },
        { t: 'Decline politely', fx: { rel: { gordon: -6 }, fit: 3 }, r: 'Gordon said “we’ll be in touch”, which in procurement means a year.' } ] },

    { id: 'regulation', who: 'regulator', sched: true, title: 'A rule with your name on it',
      body: 'A new state rule says automated decisions in {space} need an explanation a person can read. Six weeks to comply. Omnilith has a compliance team of 200. You have Hana and strong coffee.',
      choices: [
        { t: 'Build explanations properly', fx: { product: -3, moat: 8, debt: -2, health: -3 }, r: 'Every answer now comes with a reason. Customers like reasons. So did the regulator.' },
        { t: 'Lobby with other startups', p: { b: 0.35, a: 'Network', k: 0.03 }, win: { rep: 5 }, rw: 'The rule was softened. Your name is on a letter, fourth from the top.',
          lose: { cash: '-0.5W', rep: 2 }, rl: 'The letter was polite. So was the rule, and it passed.' },
        { t: 'Ignore it and hope', fx: { flag: 'noncompliant', later: { id: 'fine', in: 3 } }, r: 'Hope is not a compliance strategy. It is, technically, a strategy.' } ] },

    { id: 'fine', who: 'regulator', sched: true, title: 'The letter',
      body: 'The regulator sent a letter. It is two pages long and the second page is mostly the amount. They will waive half if you fix it within thirty days.',
      choices: [
        { t: 'Pay and fix it', fx: { cash: '-1.5W', product: -2, unflag: 'noncompliant' }, r: 'Paid, fixed, filed. The letter is framed in the loo.' },
        { t: 'Appeal', p: 0.4, win: { cash: '-0.4W', unflag: 'noncompliant' }, rw: 'Appeal partly upheld. Your lawyer celebrated with a bigger invoice.',
          lose: { cash: '-2.2W', rep: -6, unflag: 'noncompliant' }, rl: 'Appeal denied, with a footnote.' } ] },

    { id: 'acquihire', who: 'tate', when: { s: [1, 2, 3], runwayBelow: 6, rivalAlive: true, minProduct: 35 }, w: 4, title: 'Friday',
      body: 'Tate Wexler would like to acqui-hire your team for {lowball}, mostly in Firstly shares. The offer expires Friday. Payroll is also Friday.',
      choices: [
        { t: 'Take it', fx: { fx: 'acquihire:1' }, r: 'You signed. Tate hugged you. It went on a beat too long.' },
        { t: 'Counter at double', p: 0.3, win: { fx: 'acquihire:1.8' }, rw: 'Tate agreed, then told everyone it was his idea.',
          lose: { rel: { tate: -10 }, morale: 2 }, rl: 'Tate said “good luck with payroll” and meant it as a joke, mostly.' },
        { t: 'No', fx: { morale: 5, rel: { tate: -4 } }, r: 'You said no. It felt great for about four hours.' } ] },

    { id: 'cto-quiet', who: 'cto', when: { s: [1, 2, 3], maxBond: 55, cto: true }, w: 6, title: 'Quiet in stand-up',
      body: 'Hana said four words in stand-up all week. Two were “fine”. Bea asked if you two are okay. You said yes, which is what people say.',
      choices: [
        { t: 'Take her to dinner and listen', fx: { bond: 12, pipe: -8, health: -1 }, r: 'Two hours. She talked; you mostly did not. The bill was the best money you spent all month.' },
        { t: 'Hand her the roadmap', fx: { bond: 9, fit: -3, product: 2 }, r: 'She cut two features you loved. The product is better. You are quieter.' },
        { t: 'Not now, we are shipping', fx: { bond: -8, product: 3 }, r: 'You shipped. Hana shipped too, in silence, and left at six.' } ] },

    { id: 'cto-offer', who: 'cto', when: { s: [1, 2, 3], maxBond: 32, cto: true }, w: 14, title: 'A call in the stairwell',
      body: 'Hana has been taking calls in the stairwell. Today she asked you for a coffee, which she never does. Omnilith made her an offer. She has not said yes.',
      choices: [
        { t: 'Match it with equity', p: { b: 0.45, st: 'bond', k: 0.012 }, win: { fx: 'ctoEquity3', bond: 15, trust: -3 }, rw: 'Three more points and an apology you meant. She turned Omnilith down by text.',
          lose: { fx: 'ctoLeave', morale: -5 }, rl: 'Omnilith doubled it. She called you before she signed, which was decent of her.' },
        { t: 'Ask what would make her stay', p: { b: 0.3, st: 'bond', k: 0.012 }, win: { bond: 14, morale: 2 }, rw: 'She told you. It was a long list. You agreed to most of it.',
          lose: { fx: 'ctoLeave', morale: -5 }, rl: 'She thanked you for asking. She had already signed.' },
        { t: 'Wish her well', fx: { fx: 'ctoLeave', morale: -8 }, r: 'She left on a Friday with a plant and the only working monitor.' } ] },

    { id: 'idle-cash', who: 'della', fallback: 'walt', when: { s: [1, 2], invested: true, runwayAbove: 90 }, w: 8, title: 'What is the money for?',
      body: '{who}: I see your bank balance every month. It has not moved. We invested in a plan with people in it. Where are the people?',
      choices: [
        { t: 'Start hiring this week', fx: { fx: 'hirePace:1', trust: 6 }, r: 'Job ads went up by lunch. Payroll will notice by spring.' },
        { t: 'Spend on growth instead', fx: { hype: 12, cash: '-6W', trust: 2 }, r: 'A campaign, two conferences and a podcast tour. Some of it worked.' },
        { t: 'Keep the buffer', fx: { trust: -8, mem: { k: 'buffer', who: 'della', q: 'Keep the buffer.' } }, r: 'You explained default alive. The reply was one word: “noted”.' } ] },

    { id: 'team-tired', who: 'cto', when: { s: [1, 2, 3], maxMorale: 45, minStaff: 3 }, w: 10, title: 'The team is tired',
      body: 'Three people asked for a one-to-one on the same day. Nobody has quit. The team chat has gone quiet, the kind of quiet that comes before a resignation.',
      choices: [
        { t: 'Give everyone a week off', fx: { morale: 14, health: 6, arr: '-0.02A', pipe: -6 }, r: 'The office was empty for a week. People came back and laughed at things again.' },
        { t: 'Refresh their equity', fx: { fx: 'pool:-1', morale: 9 }, r: 'Refresh grants went out. Two people withdrew their notice. One did not.' },
        { t: 'Push to the next milestone', fx: { morale: -6, product: 3 }, r: 'You hit the milestone. The retro was short and nobody brought snacks.' } ] },

    { id: 'cto-step-back', who: 'cto', when: { s: [1, 2, 3], maxBond: 40, cto: true }, w: 5, title: 'Advisor',
      body: 'Hana wants to step back. Not quit. “Advise.” She would keep her shares, all {pct} of them. She says she has been sleeping, for the first time in two years.',
      choices: [
        { t: 'Buy back half her shares', fx: { fx: 'buyback', bond: 6 }, r: 'Expensive and fair. She sent a long, kind email and a short invoice for her monitor.' },
        { t: 'Let her advise, keep her shares', fx: { fx: 'ctoAdvisor' }, r: 'Hana advises on Thursdays. Thursdays are now the good day.' },
        { t: 'Ask for one more year', p: { b: 0.2, st: 'bond', k: 0.012 }, win: { bond: 12, morale: 3 }, rw: 'She said yes. She said it once and did not repeat it.',
          lose: { fx: 'ctoLeave' }, rl: 'She said no, kindly, and left on Friday.' } ] },

    { id: 'intern-right', who: 'bea', when: { s: [1, 2, 3], intern: true }, w: 3, title: 'She was right, again',
      body: 'For six weeks Bea has said customers do not want a dashboard, they want a text message. Today a customer said they do not want a dashboard, they want a text message.',
      choices: [
        { t: 'Build the text message', fx: { fit: 6, product: 2 }, r: 'Shipped on Friday. Usage doubled by Monday. Bea did not say anything, loudly.' },
        { t: 'Promote Bea', fx: { fx: 'promoteBea', morale: 4 }, r: 'Bea is now Head of Things Bea Was Right About. It is a large department.' },
        { t: 'Ask Bea what’s next', fx: { fitUnc: -10, fit: 2 }, r: 'Bea said “voice”. You wrote it down. You will understand it in a year.' } ] },

    { id: 'rival-raise', who: 'tate', when: { s: [2], rivalAlive: true }, w: 3, title: 'Firstly raised $80M',
      body: 'Firstly raised $80M. Tate’s post thanks “the haters”, the first time you have been called anything in public. They are hiring 40 people. Some of them are currently yours.',
      choices: [
        { t: 'Raise too, quickly', fx: { pipe: 20, health: -4 }, r: 'Your inbox filled with funds asking “are you the Firstly competitor?”' },
        { t: 'Lock in your team with equity', fx: { fx: 'pool:-1.5', morale: 6 }, r: 'Refresh grants went out. Nobody left. Everybody asked about the strike price.' },
        { t: 'Ignore it', fx: { morale: -4, fit: 2 }, r: 'You ignored it all week. It was the main topic all week.' } ] },

    { id: 'rival-fold', who: 'dev', when: { s: [2, 3], rivalWeak: true }, w: 8, title: 'Firstly is shutting down',
      body: 'Dev Raman: Firstly is shutting down. They spent most of the $80M on a stadium sponsorship and a tasting menu. Their customers need a new home. So do their engineers.',
      choices: [
        { t: 'Buy their customer list', fx: { cash: '-2W', arr: '0.12A', fx: 'rivalDead' }, r: 'You bought 600 customers and one very confused support inbox.' },
        { t: 'Hire their best engineers', fx: { fx: 'hireCounts:eng:3', product: 4, fx2: 'rivalDead' }, r: 'Three engineers arrived with Firstly hoodies. They turned them inside out.' },
        { t: 'Send Tate a kind note', fx: { rel: { tate: 25 }, morale: 2, fx: 'rivalDead', mem: { k: 'kind', who: 'tate', q: 'Send Tate a kind note.' } }, r: 'Tate replied “thanks, mate”. He has never called anyone mate.' } ] },

    { id: 'founder-mode', who: 'ops', fallback: 'cto', when: { s: [2, 3], minKeys: 2 }, w: 4, title: 'Founder mode or manager mode',
      body: 'Leela wants weekly reports from each team lead, so you can “step back from the detail”. Hana thinks you should keep going to the detail and looking at it yourself.',
      choices: [
        { t: 'Manager mode: reports', fx: { health: 6, product: -2, morale: 2 }, r: 'You read eight reports on Friday. Six said “on track”. One was on track.' },
        { t: 'Founder mode: go and look', fx: { product: 5, health: -6, debt: -3 }, r: 'You sat with support for a day. You fixed three things nobody had reported.' },
        { t: 'Alternate the weeks', fx: { product: 2, health: 2 }, r: 'Odd weeks you look, even weeks you read. Everyone has learned the calendar.' } ] },

    { id: 'secondary', who: 'cto', when: { s: [2, 3], invested: true, cto: true }, w: 2, title: 'A little liquidity',
      body: 'A fund offers to buy some of your shares and Hana’s in a secondary: $1M each, at the last round’s price. Your bank balance is $3,140. Hana’s has a minus sign.',
      choices: [
        { t: 'Sell some, both of you', fx: { fx: 'secondary:both', bond: 6, trust: -4 }, r: 'You paid off your student loans. Hana bought a sofa that is not a futon.' },
        { t: 'Hana sells, you don’t', fx: { fx: 'secondary:cto', bond: 8 }, r: 'Hana sold. You did not. She thinks you are brave. She also thinks you are odd.' },
        { t: 'Nobody sells', fx: { bond: -4, trust: 4 }, r: 'Board loved it. Hana’s landlord did not.' } ] },

    { id: 'cake', who: 'gordon', when: { s: [1, 2, 3], minArr: 50000 }, w: 1, title: 'A cake',
      body: 'A customer sent a cake with your logo on it. It is your old logo, from before the redesign. They kept the old one. They say it reminds them why they signed.',
      choices: [
        { t: 'Share it with the team', fx: { morale: 6 }, r: 'The cake was gone in eleven minutes. Someone kept the logo bit in the freezer.' },
        { t: 'Ask them for a case study', fx: { hype: 5, pipe: 5 }, r: 'They said yes. Their quote was better than your homepage.' },
        { t: 'Ask why they really signed', fx: { fit: 3, fitUnc: -6 }, r: 'They said “you answered the phone”. You wrote that on the wall.' } ] },

    { id: 'security', who: 'ml', fallback: 'cto', when: { s: [1, 2, 3], minDebt: 35 }, w: 3, title: 'The audit',
      body: 'A prospect’s security review found your production database password in a public code snippet from your first month. It was changed long ago. It is still in the snippet.',
      choices: [
        { t: 'Run a full security sprint', fx: { product: -3, debt: -10, cash: '-0.5W' }, r: 'Two weeks, no features, one clean report. The prospect signed.' },
        { t: 'Patch it and move on', p: 0.7, win: { debt: -2 }, rw: 'Patched. Nothing else turned up. This time.',
          lose: { rep: -12, hype: -10, trust: -8, flag: 'scandal' }, rl: 'Something else turned up. It had customer emails in it.' },
        { t: 'Hire an outside firm', fx: { cash: '-1.2W', debt: -6, trust: 4 }, r: 'The firm found nine problems and charged per problem.' } ] },

    { id: 'premature', who: 'della', when: { s: [1, 2, 3], minTrust: 78, inv: 'della' }, w: 4, title: 'Spend it',
      body: 'Della: You are sitting on {cash}. Cash in the bank is a decision not to grow. I would like to see thirty more people by next quarter, ideally in a nicer office.',
      choices: [
        { t: 'Hire, fast', fx: { fx: 'hireCounts:eng:4', fx2: 'hireCounts:sales:4', trust: 8, flag: 'scaled' }, r: 'Eight new people. Four new managers. One new office plant, already dying.' },
        { t: 'Hire a few', fx: { fx: 'hireCounts:sales:2', trust: 2 }, r: 'Two sellers. Della said “it’s a start”, which is not praise.' },
        { t: 'Explain default alive', p: { b: 0.4, a: 'Pitching', k: 0.03 }, win: { trust: 0, morale: 3 }, rw: 'Della said “fine” and moved the meeting along. A rare win.',
          lose: { trust: -10 }, rl: 'Della said “I know what default alive means”. She did.' } ] },

    { id: 'doctor', who: 'doctor', when: { maxHealth: 24 }, w: 10, title: 'A follow-up',
      body: 'Your doctor asked how many hours you work. You said “a normal amount”. She asked again, more slowly. She would like to see you in two weeks, rested.',
      choices: [
        { t: 'Take it seriously: rest', fx: { health: 24, morale: 4, pipe: -8, arr: '-0.02A' }, r: 'You did what she said. It was boring and it worked.' },
        { t: 'Hand two weeks to Hana', fx: { health: 28, bond: 6, product: -3 }, r: 'Hana ran the company. Nothing burned down. Something was even fixed.' },
        { t: 'Book it, keep going', fx: { health: 4 }, r: 'You booked it. You moved it once already.' } ] },

    { id: 'perfectionist', who: 'design', when: { s: [1, 2, 3], hire: 'design' }, w: 3, title: 'The draft',
      body: 'Noor’s redesign is beautiful. It is also in its fifth week. Customers are still using the old version, which Noor now calls “the draft”.',
      choices: [
        { t: 'Ship what’s there', fx: { product: 4, fx: 'hireMorale:design:-12' }, r: 'Shipped. Customers loved it. Noor called it “fine”.' },
        { t: 'Give her two more weeks', fx: { product: 7, hype: -3 }, r: 'Two weeks became three. It was worth it, which is annoying.' },
        { t: 'Set a hard deadline', p: 0.65, win: { product: 5 }, rw: 'She hit it, at 11:58pm, with a note: “v1”.', lose: { fx: 'loseHire:design' }, rl: 'She hit the deadline and her notice period on the same day.' } ] },

    { id: 'billboard', who: 'growth', when: { s: [1, 2, 3], hire: 'growth' }, w: 3, title: 'We noticed you noticed',
      body: 'Tamsin wants a billboard opposite Omnilith’s headquarters: “We noticed you noticed.” She has mocked it up. She has priced it. She has, possibly, booked it.',
      choices: [
        { t: 'Run the billboard', p: 0.6, win: { hype: 16, cash: '-0.8W', rel: { ingrid: -6 } }, rw: 'Photos of it ran everywhere. Ingrid Halloway walked past it twice.',
          lose: { hype: 4, cash: '-0.8W', rep: -4 }, rl: 'It rained for two weeks. The billboard was mostly umbrellas.' },
        { t: 'Run it online only', fx: { hype: 7 }, r: 'A cheap version did half as well, which is excellent value.' },
        { t: 'Cancel it', fx: { fx: 'hireMorale:growth:-10' }, r: 'Tamsin cancelled it, and then un-cancelled the parts that were non-refundable.' } ] },

    { id: 'small-model', who: 'ml', when: { s: [1, 2, 3], hire: 'ml' }, w: 3, title: 'A smaller model',
      body: 'Ezra has a result: a small model trained on your data that beats the big one on your task at a fifth of the cost. It needs four weeks and most of the compute budget.',
      choices: [
        { t: 'Fund it', fx: { cash: '-1.2W', moat: 10, margin: 6, product: -2 }, r: 'Four weeks became five. Margin went up six points and stayed there.' },
        { t: 'Ship a rough version now', fx: { margin: 3, debt: 5 }, r: 'It works on most inputs. The rest go to the big model, quietly.' },
        { t: 'Not this quarter', fx: { fx: 'hireMorale:ml:-8' }, r: 'Ezra put it in a folder called “later”. The folder is large.' } ] },

    { id: 'bridge-offer', who: 'walt', when: { s: [1, 2, 3], inv: 'walt', runwayBelow: 9 }, w: 4, title: 'A bridge',
      body: 'Walt: I can put in a bridge to get you to the next round. Convertible note, 20% discount, and I get to say I believed in you first. Which I did. Mostly.',
      choices: [
        { t: 'Take Walt’s bridge', fx: { fx: 'bridge:walt' }, r: 'The money landed on a Tuesday. Walt sent a photo of a bridge.' },
        { t: 'Hold out for the round', fx: { morale: 2, trust: 2 }, r: 'Bold. Walt said “the offer stands”, and it did, for a week.' } ] },

    { id: 'hacker-crunch', who: 'cto', when: { founder: 'hacker', minWeeksPlayed: 6 }, w: 4, title: 'The 36-hour week',
      body: 'Hana: You pushed four commits between 2am and 5am. Three of them fixed the fourth. I love the energy. I would love it more during daylight.',
      choices: [
        { t: 'Daylight hours, promise', fx: { health: 6, product: -1 }, r: 'You lasted nine days. It was a personal best.' },
        { t: 'Night shift is my thing', fx: { product: 3, health: -5, debt: 3 }, r: 'Night shift continues. The bugs have also adapted to nights.' } ] },

    { id: 'banker-model', who: 'cto', when: { founder: 'banker', minWeeksPlayed: 3 }, w: 4, title: 'Tab 41',
      body: 'Hana: Your financial model has 41 tabs. Tab 23 assumes the product exists. Investors love it. Engineering has questions about tab 23.',
      choices: [
        { t: 'Spend a week on product', fx: { product: 5, pipe: -5 }, r: 'You learned what a pull request is. You approved one. Hana framed it.' },
        { t: 'Make tab 42: the plan', fx: { pipe: 10, bond: -6 }, r: 'Tab 42 is excellent. Engineering has questions about tab 42.' } ] },

    { id: 'phd-paper', who: 'cto', when: { founder: 'phd', minWeeksPlayed: 4 }, w: 4, title: 'A paper',
      body: 'Your old lab wants to publish your method. You would get credit, a conference trip and citations. Firstly would get your method.',
      choices: [
        { t: 'Publish it', fx: { rep: 10, hype: 6, moat: -6 }, r: 'Accepted with minor revisions. Firstly cited you, then copied you.' },
        { t: 'Keep it secret', fx: { moat: 6, morale: -3 }, r: 'Your old supervisor sent a single full stop by email.' } ] },

    { id: 'bigtech-alum', who: 'cto', when: { founder: 'bigtech', minWeeksPlayed: 3 }, w: 4, title: 'Former colleagues',
      body: 'Three of your former colleagues want to join. They are excellent. They are also used to free lunch, a gym and a ladder with clearly marked rungs.',
      choices: [
        { t: 'Hire all three', fx: { fx: 'hireCounts:eng:3', product: 4, morale: -2 }, r: 'They asked where the snacks are. You pointed at a bag of crisps.' },
        { t: 'Hire one, the hungry one', fx: { fx: 'hireCounts:eng:1', product: 2 }, r: 'She shipped on day two and asked what the ladder was.' },
        { t: 'Not yet', fx: { morale: 1 }, r: 'They went back to free lunch. One of them will call in a year.' } ] },

    { id: 'repeat-ghost', who: 'walt', when: { founder: 'repeat', minWeeksPlayed: 3 }, w: 4, title: 'Your last company',
      body: 'Walt: A fund asked about your last company. Specifically, why it sold for what it sold for. I said “market timing”. Is that what we say?',
      choices: [
        { t: 'Tell the real story', fx: { trust: 6, pipe: 6, morale: -2 }, r: 'The real story was better. It had a lesson in it.' },
        { t: '“Market timing”', fx: { pipe: 3 }, r: 'It is always market timing. It is never not market timing.' } ] },

    /* ---------- Callbacks: choices that come back ---------- */
    { id: 'split-back', who: 'cto', sched: true, needMem: 'split', title: 'After the seed',
      body: 'Hana: {when}, you said “{quote}” It is after the seed. I still have the sticky note. It has curled a bit.',
      choices: [
        { t: 'Rebalance to 50/50 now', fx: { fx: 'split5050', bond: 20 }, r: 'Hana took the sticky note down. She kept it, though.' },
        { t: 'Add 3% and say thank you', fx: { fx: 'ctoEquity3', bond: 6 }, r: 'Three points and a long thank-you. She said “ok”. It was a good ok.' },
        { t: 'Not yet', fx: { bond: -20, morale: -3 }, r: 'Hana said “right”. Then she started taking recruiter calls in the stairwell.' } ] },

    { id: 'pilot-convert', who: 'gordon', sched: true, needMem: 'pilot', title: 'Pilot, day 90',
      body: 'Gordon: The pilot went well. {when}, you offered “{quote}” Procurement remembers. Procurement would like to discuss whether pricing is necessary, given the relationship.',
      choices: [
        { t: 'Hold the line: full price', p: { b: 0.4, a: 'Selling', k: 0.03 }, win: { arr: 30000, rel: { gordon: 4 } }, rw: 'Gordon signed at full price and said “you’ve grown”.',
          lose: { rel: { gordon: -10 }, fit: 1 }, rl: 'Procurement went quiet. Then procurement went to Firstly.' },
        { t: 'Discount it 50%', fx: { arr: 15000, margin: -1 }, r: 'Signed. Half price, full roadmap requests.' },
        { t: 'Walk away', fx: { morale: -2, fit: 2 }, r: 'You walked. Gordon kept the innovation slide.' } ] },

    { id: 'waitlist-back', who: 'cto', sched: true, needMem: 'waitlist', title: 'The waitlist',
      body: 'Hana: {when}, you said “{quote}” They waited. 212 of them now use Firstly. Tate sent you a thank-you card. It is a real card, with glitter.',
      choices: [
        { t: 'Open the doors now', fx: { arr: '0.06A', hype: 6, debt: 4 }, r: 'Two thousand people got in. Eleven wrote “finally”.' },
        { t: 'Email a personal apology', fx: { rep: 4, arr: '0.02A' }, r: 'Your apology got more replies than your launch.' },
        { t: 'Let it go', fx: { morale: -2 }, r: 'The glitter is still on the desk. It will outlive the company.' } ] },

    { id: 'bea-rival', who: 'bea', sched: true, needMem: 'bea', when: { rivalAlive: true }, title: 'Head of Product, Firstly',
      body: 'Bea Ishikawa is now Head of Product at Firstly. {when}, you said “{quote}” She would like you to know: “no worries!!” Both exclamation marks.',
      choices: [
        { t: 'Try to hire her back', p: 0.3, win: { fx: 'hireBea', product: 4, rel: { tate: -12 } }, rw: 'She came back for a lot more than $25 an hour. Worth it.',
          lose: { morale: -2 }, rl: 'She said “that’s sweet”. It was not a yes.' },
        { t: 'Congratulate her, sincerely', fx: { rep: 2, morale: -1 }, r: 'She replied with a heart. You will think about the heart.' },
        { t: 'Study what she shipped', fx: { fit: 3, product: 2 }, r: 'It was very good. You copied the good part. She would be proud, probably.' } ] },

    { id: 'dev-back', who: 'dev', sched: true, needMem: 'notyet', altMem: 'nocomment', title: 'Is it yet?',
      body: 'Dev Raman: {when}, you told me “{quote}” I have a bigger audience now and a smaller supply of patience. Is it yet?',
      choices: [
        { t: 'Yes. Ask anything', p: { b: 0.3, st: 'product', k: 0.007 }, win: { hype: 12, rep: 6, rel: { dev: 10 } }, rw: 'The piece was long and fair. Your mum printed it.',
          lose: { hype: -8, rep: -4 }, rl: 'He asked about churn. You answered about vision.' },
        { t: 'Off the record only', fx: { rel: { dev: 3 }, hype: 2 }, r: 'Off the record, he was kind. On the record, he wrote “declined to say”.' },
        { t: 'Still not yet', fx: { rel: { dev: -10 }, hype: -5 }, r: 'He wrote about Firstly instead. It was very flattering, to Firstly.' } ] },

    { id: 'promise-due', who: 'gordon', sched: true, needMem: 'promise', title: 'Next quarter',
      body: 'Gordon: {when}, you promised on-site deployment: “{quote}” It is next quarter. It is, technically, the quarter after that.',
      choices: [
        { t: 'Deliver it now, whatever it takes', fx: { debt: 10, product: -3, health: -5, rel: { gordon: 8 }, unflag: 'promise' }, r: 'It runs in the bunker now. Nobody can check on it. That is the point.' },
        { t: 'Offer a discount instead', fx: { arr: '-0.03A', rel: { gordon: -3 }, unflag: 'promise' }, r: 'Discount accepted. Promise not forgotten. Gordon does not forget.' },
        { t: 'Promise next quarter, again', p: 0.4, win: { flag: 'promise' }, rw: 'He accepted. He also wrote it down this time.',
          lose: { arr: '-0.08A', rel: { gordon: -15 }, rep: -4, unflag: 'promise' }, rl: 'Pellbrook cancelled. Gordon sent the cancellation himself, which was personal.' } ] },

    { id: 'clash-back', who: 'cto', sched: true, needMem: 'clash', when: { cto: true }, title: 'About that decision',
      body: 'Hana: {when}, we chose “{quote}” I went along with it. I would like to talk about whether I still do. Not now. Tonight. With food.',
      choices: [
        { t: 'Listen, all evening', fx: { bond: 14, morale: 3, health: -2 }, r: 'Three hours, two pizzas, one plan. She is staying.' },
        { t: 'Defend the decision', p: { b: 0.2, st: 'bond', k: 0.01 }, win: { bond: 4 }, rw: 'She agreed, on balance. The balance was close.',
          lose: { bond: -15 }, rl: 'She agreed to disagree. She did not agree to the second part.' },
        { t: 'Offer to reverse it', fx: { bond: 10, product: -3, fit: -2 }, r: 'You reversed it. The team got whiplash and an all-hands.' } ] },

    { id: 'match-back', who: 'target', sched: true, needMem: 'match', title: 'Loyalty',
      body: '{name}: {when}, when Firstly called, you said “{quote}” I noticed. I have turned down two recruiters since. One of them was Tate, personally, at a funeral.',
      choices: [
        { t: 'Make them a team lead', fx: { product: 3, morale: 4 }, r: 'New title, new team, same mug.' },
        { t: 'Just say thank you', fx: { morale: 2 }, r: 'A thank-you, sincerely meant, goes a long way. Not as far as money, but far.' } ] },

    { id: 'books', who: 'accountant', sched: true, title: 'The auditors',
      body: 'Auditors went through your books. They found the form you did not file, and two others it inspired. They used the word “material”, which in auditing is not a compliment.',
      choices: [
        { t: 'Restate and clean it all', fx: { cash: '-0.8W', trust: -6, unflag: 'messyBooks' }, r: 'Clean books. Expensive books. The auditors left smiling, which is unsettling.' },
        { t: 'Hire a real CFO', fx: { cash: '-1.5W', trust: 6, unflag: 'messyBooks' }, r: 'The CFO arrived, read everything, and asked for a quieter desk.' } ] }
  ];

  /* ---------- Finales: one decision ends each season ---------- */
  C.finales = [
    { id: 'demo-day', who: 'cto', art: 'event-demo-day', title: 'Demo day',
      body: 'Demo day. Four minutes, two hundred investors, one clicker that works about half the time. Hana has the backup clicker. What do you lead with?',
      choices: [
        { t: 'Lead with the customers', p: { b: 0.25, st: 'fit', k: 0.009 }, win: { pipe: 45, trust: 6 }, rw: 'You told one customer’s story. Three investors asked for the customer’s number.',
          lose: { pipe: 18 }, rl: 'The customer story needed more customers in it.' },
        { t: 'Lead with the vision', p: { b: 0.35, a: 'Pitching', k: 0.03 }, win: { pipe: 50, hype: 6 }, rw: 'The room went quiet in the good way. Then loud in the better way.',
          lose: { pipe: 12 }, rl: 'The vision was big. The questions were about this month.' },
        { t: 'Lead with the numbers', p: { b: 0.2, st: 'arrK', k: 0.008 }, win: { pipe: 45, trust: 8 }, rw: 'A chart going up and to the right is still the oldest trick. It still works.',
          lose: { pipe: 15 }, rl: 'The numbers were honest. They were also small.' } ] },
    { id: 'generous', who: 'della', art: 'event-boardroom', title: 'The generous term sheet',
      body: 'Della Strand sent a term sheet: {gval} post-money, the highest anyone has offered you by a lot. It comes with a 2x liquidation preference, a board seat and a growth plan as a PDF.',
      choices: [
        { t: 'Sign it', fx: { fx: 'generous:sign' }, r: 'Signed. The money landed on a Friday. The growth plan landed on Monday.' },
        { t: 'Counter: 1x, lower price', p: { b: 0.4, a: 'Pitching', k: 0.03 }, win: { fx: 'generous:counter' }, rw: 'Della took 1x at a lower price and said “you’ll go far”. It sounded like a threat.',
          lose: { fx: 'generous:none', trust: -4 }, rl: 'Della withdrew the term sheet and said “let’s stay close”.' },
        { t: 'Walk away', fx: { fx: 'generous:none', morale: 3 }, r: 'You walked away from the biggest number you have ever seen. It felt like nothing, then like something.' } ] },
    { id: 'quiet-seed', who: 'cto', title: 'No term sheet',
      body: 'Season’s end. No term sheet this time. Hana: we can stay small and live on revenue, or take a bridge and keep trying. I would like to know which by Monday.',
      choices: [
        { t: 'Stay small, live on revenue', fx: { fx: 'bootstrap', morale: 2 }, r: 'Bootstrapped. Every dollar is yours, and so is every problem.' },
        { t: 'Take a bridge and keep trying', fx: { fx: 'bridge:any' }, r: 'Bridge signed. It buys months, not answers.' } ] },
    { id: 'board-meeting', who: 'della', fallback: 'walt', art: 'event-boardroom', title: 'The first real board meeting',
      body: 'Your first board meeting with the new money in. There is a printed agenda, a bowl of fruit nobody eats and one question: what will you do with it?',
      choices: [
        { t: 'Present a plan with dates', fx: { trust: 10, health: -3 }, r: 'Slides, dates, owners. The board nodded at the right places.' },
        { t: 'Tell the honest version', fx: { trust: 3, bond: 6, morale: 3 }, r: 'You said what was working and what was not. Hana squeezed your arm under the table.' },
        { t: 'Ask them for intros', p: { b: 0.4, a: 'Network', k: 0.03 }, win: { pipe: 20, fit: 2, rel: { walt: 4 } }, rw: 'Four intros by Friday. Two became customers.',
          lose: { trust: -3 }, rl: 'They promised intros. The intros are “in flight”.' } ] },
    { id: 'giant-shrug', who: 'cto', title: 'Omnilith didn’t call',
      body: 'Omnilith shipped {feature} free inside its suite. Ingrid Halloway did not call; you were too small to buy. Your customers called instead. Half of them asked for a discount.',
      choices: [
        { t: 'Retreat into one loyal niche', fx: { arr: '-0.3A', fit: 10, moat: 12, morale: -4 }, r: 'You let the big accounts go. The ones who stayed really stayed.' },
        { t: 'Cut to the bone and keep going', fx: { fx: 'layoffs', fit: 2 }, r: 'Smaller team, longer runway, quieter office.' },
        { t: 'Sell the code and stop', fx: { fx: 'firesale' }, r: 'Somebody bought the code. Nobody bought the dream.' } ] },
    { id: 'giant-offer', who: 'ingrid', art: 'event-giant-offer', title: 'The folder',
      body: 'Ingrid Halloway asked to meet. Across a very long table, she slides you a folder: {price} for {company}, cash and Omnilith stock. She would like an answer by Friday.',
      choices: [
        { t: 'Sell to Omnilith', fx: { fx: 'sellGiant:1' }, r: 'You signed with the pen she offered. She let you keep it.' },
        { t: 'Counter at double', p: { b: 0.2, st: 'moat', k: 0.005 }, win: { fx: 'sellGiant:1.6' }, rw: 'She agreed to 1.6 times. She smiled. She had planned for 1.8.',
          lose: { fx: 'refuseGiant', rel: { ingrid: -10 } }, rl: 'She closed the folder and said “we’ll build it then”.' },
        { t: 'Say no, thank you', fx: { fx: 'refuseGiant', morale: 4 }, r: 'She nodded as if she had expected it, which she had.' } ] },
    { id: 'endgame', who: 'bankers', title: 'The endgame',
      body: 'Year three. Bankers are calling. You have four weeks to choose an ending: go public, run a sale, or stay private. {ipoNote}',
      choices: [
        { t: 'Go public', fx: { fx: 'path:ipo' }, need: 'ipo', r: 'Bankers hired. The quiet period begins, which is not quiet.' },
        { t: 'Run a sale', fx: { fx: 'path:sale' }, r: 'The data room is open. Buyers are reading your old emails.' },
        { t: 'Stay private', fx: { fx: 'path:private' }, r: 'You told the bankers no. They will call again. Bankers always call again.' } ] }
  ];

  /* ---------- The exit: path weeks ---------- */
  C.exitEvents = [
    { id: 'pick-bank', who: 'bankers', title: 'Two banks',
      body: 'Two banks want the job. Halberd & Finch: prestige, a 7% fee, and a partner who says “liquidity event” at dinner. Calloway Brothers: 5%, hungrier, slightly worse suits.',
      choices: [
        { t: 'Halberd & Finch', fx: { fx: 'bank:halberd' }, r: 'The partner sent a car. The car had a car phone.' },
        { t: 'Calloway Brothers', fx: { fx: 'bank:calloway' }, r: 'They were in the office within the hour, slightly out of breath.' } ] },
    { id: 'resurface', who: 'bankers', title: 'Risk factors',
      body: 'The lawyers are writing the risk factors. They found this: {oldChoice}. It has to go in, in a sentence a stranger will read on a train.',
      choices: [
        { t: 'Disclose it fully', fx: { fx: 'ipoQ:-0.04', trust: 4 }, r: 'One honest paragraph. Analysts read it and moved on. Mostly.' },
        { t: 'Disclose it narrowly', p: 0.55, win: { fx: 'ipoQ:0' }, rw: 'It passed review in the small print.',
          lose: { fx: 'ipoQ:-0.18', trust: -6 }, rl: 'The regulator sent comments. The comments had comments.' },
        { t: 'Settle it before listing', fx: { cash: '-1W', fx: 'ipoQ:-0.01' }, r: 'Settled and closed. It cost money, which is the point of money.' } ] },
    { id: 'roadshow', who: 'bankers', art: 'event-demo-day', title: 'Roadshow',
      body: 'Roadshow, day four. Fourteen meetings, three cities. The question in every room: what happens when Omnilith does this for free? You have one more good answer in you.',
      choices: [
        { t: 'Show the moat', p: { b: 0.25, st: 'moat', k: 0.007 }, win: { fx: 'ipoQ:0.12' }, rw: 'The fund managers stopped typing. That is the applause.', lose: { fx: 'ipoQ:-0.05' }, rl: 'The moat looked like a puddle from where they sat.' },
        { t: 'Show the growth', p: { b: 0.2, st: 'growthPct', k: 0.004 }, win: { fx: 'ipoQ:0.12' }, rw: 'They liked the slope. They always like the slope.', lose: { fx: 'ipoQ:-0.05' }, rl: 'They asked what happens when the slope ends.' },
        { t: 'Show the team', p: { b: 0.2, st: 'team', k: 0.006 }, win: { fx: 'ipoQ:0.1' }, rw: 'Hana answered a technical question so well a fund manager asked if she was hiring.', lose: { fx: 'ipoQ:-0.05' }, rl: 'They wanted numbers, not people.' } ] },
    { id: 'price', who: 'bankers', title: 'Set the price',
      body: 'The order book is {cover} times covered. The bankers suggest {range} a share. Price low and it pops; price high and {company} keeps the money. Both will be called a success.',
      choices: [
        { t: 'Price at the low end', fx: { fx: 'priceIpo:low' }, r: 'Priced to pop.' },
        { t: 'Price in the middle', fx: { fx: 'priceIpo:mid' }, r: 'Priced to be sensible.' },
        { t: 'Price at the top', fx: { fx: 'priceIpo:high' }, r: 'Priced to take every dollar on the table.' } ] },
    { id: 'buyers', who: 'bankers', title: 'Offers are in',
      body: 'The banker’s email has three attachments and one line: “Better than we said, worse than you hoped.” The board meets on Thursday.',
      choices: [
        { t: 'Read them all', fx: {}, r: 'Three folders, three prices, one decision next week.' } ] },
    { id: 'sale-fight', who: 'della', fallback: 'walt', art: 'event-boardroom', title: 'A great day for some',
      body: 'The board is split. {fightLine} Hana wants to know what “a great day” means for the people who built it.',
      choices: [
        { t: 'Show everyone the waterfall', fx: { bond: 6, trust: -2, fx: 'lesson:preference' }, r: 'One slide, every name, every dollar. The room got quiet and fairer.' },
        { t: 'Side with the investors', fx: { trust: 8, bond: -8 }, r: 'The board liked it. Hana went for a long walk.' },
        { t: 'Side with the team', fx: { trust: -8, bond: 8, morale: 4 }, r: 'Hana bought the pizza. The board sent a calendar invite titled “Alignment”.' } ] },
    { id: 'sign', who: 'bankers', title: 'Sign or walk',
      body: 'Final offers. {offerLine} Or walk away and stay private. The lawyers have the pens ready, uncapped.',
      choices: [] },
    { id: 'private-final', who: 'cto', title: 'Still here',
      body: 'Year-end. {company} is still yours: {arr} in revenue and {people} people. The bankers have stopped calling. Walt says that is the sound of freedom. Hana says it is the sound of Thursday.',
      choices: [
        { t: 'Keep going, on our terms', fx: { fx: 'stayPrivate' }, r: 'No bell, no folder. Just Monday, again, which is fine.' },
        { t: 'Take the standing offer', need: 'standing', fx: { fx: 'takeStanding' }, r: 'The folder was still there. So was the pen.' } ] }
  ];

  /* ---------- Lifelines when cash runs low ---------- */
  C.lifeline = { who: 'cto', title: 'Runway',
    bodies: [
      'Hana: Cash lasts {runwayText} at this rate. That is warning one. I am not panicking. I am telling you so that one of us is not panicking later.',
      'Hana: {runwayText} of cash left. Warning two. We should pick a lifeline while we still get to pick.',
      'Hana: {runwayText} of cash left. Third warning. Next time cash runs out, so does {company}. What do we do?'
    ] };
})(typeof window !== 'undefined' ? window : globalThis);
