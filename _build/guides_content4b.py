"""Wave 4 guides, part B (Dec 21, 2026). DRAFT for Dan's review: not merged to main until he approves."""
from guides_content4a import CTA

ARTICLES = [
    {
        "slug": "is-personal-training-worth-it-after-40",
        "meta_title": "Is Personal Training Worth It After 40? An Honest Answer",
        "meta_desc": "When personal training is worth the money after 40, when it isn't, and what it costs in North Orange County, from a Placentia coach.",
        "h1": "Is Personal Training Worth It After 40?",
        "kicker": "Cost and value",
        "summary": "When personal training is worth the money after 40, when it isn't, and what it costs in North Orange County.",
        "capsule": "Personal training is worth it after 40 if you need a plan, a coach checking your form or someone expecting you to show up. It is not worth it if you already train consistently with a sound program. In Placentia, expect $60 to $90 a session one-on-one, or $180 to $345 a month for semi-private.",
        "toc": [("answer", "The short answer"), ("worth", "When it's worth it"), ("notworth", "When it isn't"), ("math", "The math"), ("cheaper", "Ways to pay less"), ("test", "How to test it")],
        "table_before": "cheaper",
        "table": {
            "caption": "What training costs at Fig Performance over the 3-month minimum",
            "head": ["Plan", "Price", "About 3 months"],
            "rows": [
                ["Semi-private, 1 session a week", "$180 a month", "$540"],
                ["Semi-private, 2 sessions a week", "$225 a month", "$675"],
                ["Semi-private, 3 sessions a week", "$279 a month", "$837"],
                ["Semi-private, 4 sessions a week", "$345 a month", "$1,035"],
                ["One-on-one", "$60 to $90 a session", "Depends on sessions per week; quoted in writing at the consult"],
            ],
        },
        "body": """
<h2 id="answer">What is the short answer?</h2>
<p>It depends on what you're missing. A trainer gives you a plan, technique coaching and accountability. If you're missing one of those, training pays for itself in time you stop wasting. If you have all of them already, keep your money. I sell personal training for a living and I just told you that you might not need it, so you can trust the rest of this page a little more.</p>

<h2 id="worth">When is it worth it?</h2>
<p>After 40, a few situations come up again and again. You haven't lifted in years and don't know where to start. Something hurts and you're not sure what's safe to load. You've been going to the gym for months and nothing has changed. Or you know exactly what to do and you still don't do it. In each case the problem is the plan, the form or the follow-through, and those are the three things a coach is for. A program also matters more now than it did at 25, because recovery is slower and random workouts catch up with you. My guide on <a href="/muscle-loss-after-40">muscle loss after 40</a> explains why strength work moves up the list.</p>

<h2 id="notworth">When is it not worth it?</h2>
<p>If you train three times a week on a real program and you're still progressing, you don't need me. If money is tight enough that training would stress you out, start with a membership and a simple plan like my <a href="/3-day-beginner-workout-plan">3-day beginner workout</a>. It's free and it works if you do it. And if you expect a trainer to fix your results while your eating and sleep stay the same, save your money. I can coach the hour you're with me. The other 167 in the week are yours.</p>

<h2 id="math">What does the math look like?</h2>
<p>Both of my programs have a 3-month minimum, so judge the cost over three months. Semi-private with up to three people runs $540 to $1,035 for the three months depending on how often you train. One-on-one is $60 to $90 a session, and your exact rate is set at the free consultation in writing. Every plan includes the program, a nutrition plan and regular body composition scans. Whether that's worth it comes down to what three more months of your current approach would cost you.</p>

<h2 id="cheaper">How can you pay less and still get coached?</h2>
<p>Go <a href="/semi-private-personal-training">semi-private</a>. You share the coach with up to two other people and each of you follows your own program, so the monthly cost drops a lot. Once a week with a coach plus one session on your own is another honest option. Some of my guides cover this: <a href="/guides/personal-training-under-300-orange-county">personal training under $300</a> and <a href="/guides/semi-private-training-cost-orange-county">what semi-private costs</a>.</p>

<h2 id="test">How do you test it before you commit?</h2>
<p>Book the free consultation. It's 45 minutes and includes a body composition scan, a movement assessment and a recommended program. You'll leave knowing your numbers and what I'd do with them. If you decide to go do it yourself, you still got a free scan and a plan out of me. I've made worse trades.</p>
""" + CTA,
        "faqs": [
            ("Is a personal trainer worth the money after 40?", "It is worth it if you need a plan, form coaching or accountability. If you already train consistently on a structured program and keep progressing, you likely do not need one."),
            ("How much does personal training cost in Placentia?", "At Fig Performance, one-on-one training is $60 to $90 a session with a 3-month minimum. Semi-private training with up to three people is $180 to $345 a month depending on sessions per week."),
            ("How long should I work with a trainer?", "Three months is a reasonable first block. It is long enough to learn the main lifts, build the habit and see whether your body composition is changing."),
            ("Is semi-private training as good as one-on-one?", "For many people it is. Each person follows their own program and the coach still corrects form. One-on-one is better if you need full attention for an injury, a complex history or a tight schedule."),
            ("What is included in the free consultation?", "A 45-minute visit with a body composition scan, a movement assessment and a recommended program. You do not have to buy training to book it."),
        ],
    },
    {
        "slug": "first-30-days-with-a-personal-trainer",
        "meta_title": "Your First 30 Days With a Personal Trainer After 40",
        "meta_desc": "What happens in the first 30 days of personal training after 40: the consultation, the first sessions, soreness and what to expect by week four.",
        "h1": "What to Expect in Your First 30 Days With a Personal Trainer",
        "kicker": "Getting started",
        "summary": "What happens in the first 30 days of personal training after 40, from the consultation to the end of week four.",
        "capsule": "In your first 30 days with a trainer you should get an assessment, a program written for you, coaching on the main lifts and a baseline to measure against. Expect to feel stronger and more confident in the gym by week four. Expect visible changes to take longer.",
        "toc": [("before", "Before day one"), ("week1", "Week 1"), ("week2", "Weeks 2 and 3"), ("timeline", "The timeline"), ("week4", "Week 4"), ("normal", "What's normal"), ("after", "After day 30")],
        "table_before": "week4",
        "table": {
            "caption": "First 30 days at Fig Performance",
            "head": ["When", "What happens", "What you'll notice"],
            "rows": [
                ["Consultation", "45 minutes: body composition scan, movement assessment, recommended program", "You know your starting numbers"],
                ["Week 1", "Learning the main movements at light weights", "Some soreness, a lot of new cues"],
                ["Weeks 2 and 3", "Same movements, small increases", "Less soreness, weights go up"],
                ["Week 4", "Review of scans, strength and how you feel", "A clear picture of what's working"],
            ],
        },
        "body": """
<h2 id="before">What happens before day one?</h2>
<p>At Fig Performance it starts with a free 45-minute consultation. You get a body composition scan, I watch how you move and we talk about your schedule, your history and anything that hurts. Then I recommend a program: <a href="/personal-training-placentia">one-on-one</a> or <a href="/semi-private-personal-training">semi-private</a>, and how many days a week. You get the price in writing. Nobody chases you around the parking lot. You can also <a href="/personal-trainer-yorba-linda#training">watch two coaching clips from our studio near Yorba Linda</a> to see how I cue a lift.</p>

<h2 id="week1">What happens in week 1?</h2>
<p>You learn. The first sessions cover the basic patterns: a squat, a hinge, a push, a pull and a carry. The weights are lighter than you expect, on purpose. I'm looking at how your joints handle each position before we load anything. You'll probably be sore for a day or two, even from light work, because it's new. That fades quickly. You'll also get your nutrition program this week, built around food you already eat.</p>

<h2 id="week2">What happens in weeks 2 and 3?</h2>
<p>Repetition. You do the same movements again and they start to feel less awkward. We add a little weight or a couple of reps when your form holds. Most of the strength you gain this early comes from your nervous system getting better at the movement, so the numbers climb faster than your muscles are growing. Enjoy it. It's the closest thing to free progress you'll get in the gym.</p>

<h2 id="timeline">What does the timeline look like?</h2>
<p>Every person moves at a different pace, so treat this as a general outline. If an old injury needs more time, we take it.</p>

<h2 id="week4">What happens in week 4?</h2>
<p>We look at the data. By now you have several body composition scans, a record of your lifts and a month of showing up. I compare the scans as a trend, because any single reading can shift with water and timing. I also ask the unscientific questions: are you sleeping better, are stairs easier, do your clothes fit differently? Then we adjust the plan. My guide on <a href="/guides/body-composition-scan-vs-dexa">body composition scans</a> explains what the numbers can and can't tell you.</p>

<h2 id="normal">What is normal in the first month?</h2>
<p>Soreness in week one. Feeling clumsy on at least one exercise. A scale that barely moves even though your lifts are going up. One week where work blows up and you only make one session. All normal. What should worry you is sharp pain, or a coach who gives everyone in the room the same workout. Tell your coach about any pain right away, and check with your doctor before starting if you have a medical condition.</p>

<h2 id="after">What happens after day 30?</h2>
<p>You keep going, and it gets more interesting. Both programs here run a 3-month minimum because one month is enough to learn the lifts and three is enough to see change. Months two and three are where the weights get meaningful. If you're reading this in December and planning a January start, book the consult now. January calendars fill up with people who'll be gone by March. You can be the one who's still here.</p>
""" + CTA,
        "faqs": [
            ("How sore will I be after my first personal training session?", "Most people feel some muscle soreness for a day or two after the first sessions, even at light weights. It usually eases within the first two weeks. Sharp or joint pain is different and you should tell your coach."),
            ("How fast will I see results with a personal trainer?", "Strength and confidence in the gym usually improve within the first month. Visible changes in body composition generally take longer and depend on training frequency, nutrition and sleep."),
            ("How many times a week should I train in the first month?", "Two sessions a week is a solid start for most adults over 40. One session a week works if you also do some training on your own."),
            ("What should I bring to my first session?", "Comfortable clothes, athletic shoes, water and a list of injuries or anything that hurts. Arrive a few minutes early."),
            ("Do I need a doctor's clearance to start?", "If you have a heart condition, uncontrolled blood pressure, a recent surgery or another medical condition, talk to your doctor first and share any restrictions with your coach."),
        ],
    },
    {
        "slug": "how-to-choose-a-personal-trainer-in-january",
        "meta_title": "How to Choose a Personal Trainer in January (No Regrets)",
        "meta_desc": "Seven things to check before you sign with a personal trainer in January: price in writing, minimum term, pause rules, group size and credentials.",
        "h1": "How to Choose a Personal Trainer in January Without Regretting It in March",
        "kicker": "Choosing a trainer",
        "summary": "Seven things to check before you sign with a personal trainer in January, so you're still happy with the choice in March.",
        "capsule": "Before you sign with a trainer in January, get the full price in writing, ask about the minimum term and pause rules, confirm who writes your program and how many people share the coach, and check the certification. A good studio answers all of it before you pay.",
        "toc": [("why", "Why January is risky"), ("price", "Price in writing"), ("term", "Term and pause rules"), ("checklist", "The checklist"), ("coach", "Who coaches you"), ("credentials", "Credentials"), ("redflags", "Red flags"), ("fig", "How Fig answers")],
        "table_before": "coach",
        "table": {
            "caption": "Questions to ask before you sign, with Fig Performance's answers",
            "head": ["Question", "Why it matters", "Fig Performance's answer"],
            "rows": [
                ["What is the total price?", "Monthly rates hide fees", "$60 to $90 a session one-on-one, or $180 to $345 a month semi-private; no initiation fee"],
                ["Is there a minimum term?", "You should know before you sign", "3 months"],
                ["Can I pause?", "Travel and illness happen", "Yes, with notice"],
                ["How many people share my coach?", "It decides how much attention you get", "1, or up to 3 in semi-private"],
                ["What is the coach's certification?", "Anyone can call themselves a trainer", "ACSM Certified Personal Trainer; Precision Nutrition Level 1"],
            ],
        },
        "body": """
<h2 id="why">Why is January a risky time to sign up?</h2>
<p>Because you're motivated and every gym knows it. January is when the promotions run, the countdown timers appear and the paperwork gets signed fast. Motivation is useful for getting you through the door. It's a bad state to read a contract in. A calm ten minutes of questions now saves you an awkward cancellation call in March.</p>

<h2 id="price">Will they put the price in writing?</h2>
<p>Ask for the total: the rate, any sign-up fee, and what you'd pay over the full term. Good studios hand this over without flinching. Some post prices publicly, and I'd lean toward those. <a href="/pricing">Mine are here</a>. If the price only exists inside a sales conversation, assume it changes depending on who's asking.</p>

<h2 id="term">What are the minimum term and pause rules?</h2>
<p>A minimum term is fine. Mine is three months, because that's roughly how long it takes to see whether a plan is working. What matters is that you know the term before you sign, and that you know what happens if you travel, get sick or need to stop. Ask how to pause, how to cancel and whether missed sessions are still billed. At my studio you can pause with notice, and missed sessions are still billed, which I tell people up front so nobody is surprised later.</p>

<h2 id="coach">Who actually coaches you?</h2>
<p>At some gyms the person who sells you the package is not the person who trains you. Ask who writes your program and who will be on the floor with you. Ask how many clients share that coach in a session. One coach with three people can watch every rep. One coach with twelve is running a class, and a class is a different product at what should be a different price. My guide on <a href="/guides/one-on-one-vs-semi-private-vs-bootcamps-over-40">one-on-one vs semi-private vs bootcamps</a> compares the three.</p>

<h2 id="credentials">What credentials should a trainer have?</h2>
<p>Look for a certification from an accredited organization such as ACSM, NSCA, NASM or ACE. A certification doesn't make someone a great coach. It does mean they passed an exam on anatomy and safety, which is a reasonable floor. Then ask what kind of clients they usually train. If you're 52 with a bad knee, a coach who mostly preps 24-year-olds for physique shows may not be your person. I'm an ACSM Certified Personal Trainer and a Precision Nutrition Level 1 coach, and I mostly train adults over 40.</p>

<h2 id="redflags">What are the red flags?</h2>
<p>A price that's only good if you sign today. A guaranteed number of pounds by a specific date. No assessment before the first workout. The same workout for everyone in the room. A coach who talks about themselves for the whole tour. One of these is a yellow flag. Two and I'd keep looking.</p>

<h2 id="fig">How does Fig Performance answer these?</h2>
<p>The table above has my answers. The short version: prices are posted, your exact one-on-one rate is given in writing at the free consultation, the minimum is three months and there's no initiation fee. The consultation is 45 minutes and includes a body composition scan and a recommended program. Take my <a href="/gym-tour-questions-yorba-linda">gym tour checklist</a> to every studio you visit, including mine. If you live in Yorba Linda, <a href="/personal-trainer-yorba-linda#pricing">check the three-month training cost</a> before you book a visit.</p>
""" + CTA,
        "faqs": [
            ("What should I ask a personal trainer before signing up?", "Ask for the total price in writing, the minimum term, how to pause or cancel, whether missed sessions are billed, who writes your program, how many people share the coach and what certification the coach holds."),
            ("Is a 3-month minimum normal for personal training?", "Yes. Many studios use a minimum term of three months or longer. What matters is that the term, the price and the pause rules are clear before you sign."),
            ("What certification should a personal trainer have?", "Look for a certification from an accredited organization such as ACSM, NSCA, NASM or ACE, and ask about experience with clients like you."),
            ("Are January personal training deals worth it?", "A discount is fine if the regular terms also suit you. Be careful with offers that expire the same day, because pressure to sign quickly makes it harder to compare options."),
            ("Does Fig Performance charge a sign-up fee?", "No. There is no initiation fee. One-on-one training is $60 to $90 a session and semi-private training is $180 to $345 a month, both with a 3-month minimum."),
        ],
    },
    {
        "slug": "healthspan-strength-markers-after-40",
        "meta_title": "Healthspan After 40: 4 Strength Markers Worth Tracking",
        "meta_desc": "Four simple strength markers linked to healthy aging after 40: grip, getting off the floor, leg strength and balance, and how to train each.",
        "h1": "Healthspan After 40: Four Strength Markers Worth Tracking",
        "kicker": "Longevity",
        "summary": "Four simple strength markers linked to healthy aging after 40, and how to train each one without a lab.",
        "capsule": "Healthspan is the number of years you stay healthy and independent. After 40, four things are worth tracking and training: grip strength, getting up from the floor, leg strength and balance. You can test all four without a lab, and regular strength training is how you improve them.",
        "toc": [("what", "What healthspan means"), ("grip", "Grip strength"), ("floor", "Getting off the floor"), ("summary", "The four markers"), ("legs", "Leg strength"), ("balance", "Balance"), ("limits", "What the research can't tell you"), ("train", "How I train these")],
        "table_before": "legs",
        "table": {
            "caption": "Four strength markers and how to train them",
            "head": ["Marker", "Simple check", "How to train it"],
            "rows": [
                ["Grip strength", "Can you carry heavy bags without setting them down?", "Farmer's carries, rows, deadlifts"],
                ["Getting off the floor", "Can you sit down on the floor and stand up with little support?", "Squats, lunges, hip mobility, practice"],
                ["Leg strength", "Can you stand up from a chair several times without using your hands?", "Squats, leg press, step-ups"],
                ["Balance", "Can you stand on one leg while you put on a shoe?", "Single-leg work, carries, split squats"],
            ],
        },
        "body": """
<h2 id="what">What does healthspan mean?</h2>
<p>Lifespan is how long you live. Healthspan is how long you live well: moving on your own, carrying your own bags, getting off the floor without a plan. Most people I talk to care more about the second one. You don't need expensive testing to work on it. The markers below are simple and you can check most of them in your living room, which is also the cheapest lab in Orange County.</p>

<h2 id="grip">Why does grip strength matter?</h2>
<p>Grip is easy to measure, so researchers use it as a stand-in for overall strength. A <a href="https://doi.org/10.1016/S0140-6736(14)62000-6" rel="noopener">2015 study in The Lancet</a> followed about 140,000 adults in 17 countries and found that weaker grip was associated with a higher risk of death from any cause. That's an association. Squeezing a gripper at your desk won't add years. People with a strong grip tend to be strong everywhere, because they got that grip by lifting and carrying things. So train the whole body and let grip come along.</p>

<h2 id="floor">Why does getting off the floor matter?</h2>
<p>Sitting down on the floor and standing back up takes leg strength, hip mobility and balance at once. A <a href="https://doi.org/10.1177/2047487312471759" rel="noopener">2014 study of about 2,000 adults aged 51 to 80</a> scored how much support people needed to do it, and lower scores were associated with higher mortality over the following years. Again, an association in one study. The practical point stands on its own: if getting off the floor is hard at 50, it will be harder at 70 unless you train for it.</p>

<h2 id="legs">Why does leg strength matter?</h2>
<p>Your legs get you out of chairs, up stairs and out of cars. Leg strength also tends to slip early in adults who've been sedentary for years. The chair test is simple: stand up and sit down several times without using your hands. If that's hard, you have your starting point. If it's easy, hold a weight. My guides on <a href="/strength-training-after-50">strength training after 50</a> and <a href="/build-muscle-after-60">building muscle after 60</a> show how I progress it.</p>

<h2 id="balance">Why does balance matter?</h2>
<p>Falls are a leading cause of injury in older adults, and balance declines unless you use it. Standing on one leg while you put on a shoe is a decent daily check. Balance responds to training like anything else. Single-leg exercises and loaded carries do most of the work, and my <a href="/guides/longevity-balance-strength-training-over-50-placentia">balance and longevity guide</a> covers the details.</p>

<h2 id="limits">What can't the research tell you?</h2>
<p>These studies show that stronger people tend to live longer. They don't prove that getting stronger is what caused it, and no test can predict your personal future. I use these markers as a way to notice a decline early and train against it. Anyone who tells you a single score reveals your biological age to the decimal is selling something, and it's usually the test.</p>

<h2 id="train">How do I train these at Fig Performance?</h2>
<p>With ordinary strength training done consistently. A typical program here includes a squat, a hinge, a push, a pull and a carry, which covers all four markers. Two sessions a week is enough for most adults over 40, in line with the <a href="https://health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines/current-guidelines" rel="noopener">national physical activity guidelines</a>. We track strength on the lifts and body composition on regular scans. For the wider picture, start at my <a href="/fitness-after-40">fitness after 40 hub</a>. This page is general information, not medical advice. If you have a health condition, talk to your doctor before you start.</p>
""" + CTA,
        "faqs": [
            ("What is healthspan?", "Healthspan is the number of years a person lives in good health and stays independent. Lifespan is total years lived."),
            ("Is grip strength really linked to longevity?", "Large observational studies have found that weaker grip strength is associated with higher risk of death. Grip is treated as a marker of overall strength. The studies show an association and do not prove that training grip alone extends life."),
            ("How can I test my strength at home after 40?", "Try carrying heavy grocery bags without setting them down, sitting on the floor and standing up with little support, standing from a chair several times without using your hands, and balancing on one leg while putting on a shoe."),
            ("How often should I strength train for healthy aging?", "National physical activity guidelines recommend muscle-strengthening activity on two or more days a week for adults."),
            ("Do I need lab testing to train for longevity?", "No. Lab tests can be interesting, but regular strength training and simple tracking of strength, balance and body composition cover the basics."),
        ],
    },
    {
        "slug": "one-strength-session-a-week-after-40",
        "meta_title": "Is One Strength Workout a Week Enough After 40?",
        "meta_desc": "Whether one strength session a week is enough after 40, what the research says about the minimum dose, and how to set that one session up.",
        "h1": "Is One Strength Session a Week Enough After 40?",
        "kicker": "Training frequency",
        "summary": "Whether one strength session a week is enough after 40, what the minimum dose research says, and how to set up that one session.",
        "capsule": "One hard strength session a week is enough to maintain strength and can build it if you are new to lifting. Two sessions a week is better for building muscle and is what national guidelines recommend. If one is all your schedule allows, one done well beats zero by a wide margin.",
        "toc": [("answer", "The short answer"), ("research", "What the research says"), ("compare", "One vs two vs three"), ("limits", "Where one falls short"), ("setup", "How to set up one session"), ("fig", "How it works here")],
        "table_before": "limits",
        "table": {
            "caption": "Strength sessions per week for adults over 40",
            "head": ["Sessions a week", "Good for", "Trade-off"],
            "rows": [
                ["1", "Maintaining strength; building it if you're a beginner", "Slower progress; each session has to cover everything"],
                ["2", "Building strength and muscle; meets national guidelines", "Needs two fixed slots in your week"],
                ["3 or more", "Faster progress and more practice", "More recovery to manage"],
            ],
        },
        "body": """
<h2 id="answer">What is the short answer?</h2>
<p>Yes, with limits. One session a week holds on to what you have, and if you're starting from zero it will make you stronger for a while. It's not the fastest way to build muscle. I'd still rather you do one session every week for a year than three a week for a month. I've seen how the second plan ends, and it ends in February.</p>

<h2 id="research">What does the research say?</h2>
<p>A <a href="https://doi.org/10.1007/s40279-019-01236-0" rel="noopener">2020 review in Sports Medicine</a> looked at the minimum training needed to increase strength in men who already lifted. It found that even a single hard set of a lift, done one to three times a week, produced meaningful strength gains, though less than higher doses. That review covered trained men, so apply it carefully to everyone else. For beginners the bar is lower still, since almost any consistent loading works at first. For general health, the <a href="https://health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines/current-guidelines" rel="noopener">national physical activity guidelines</a> recommend muscle-strengthening activity on two or more days a week.</p>

<h2 id="compare">How do one, two and three sessions compare?</h2>
<p>More sessions means more total work and more practice with each lift. The jump from zero to one is the biggest. The jump from one to two is the next biggest.</p>

<h2 id="limits">Where does one session fall short?</h2>
<p>Skill and volume. Lifting is a skill, and practicing anything once a week is slow going. You also can't fit as much total work into one visit without the session turning into a two-hour ordeal. After 40 that matters, because holding on to muscle takes a steady signal. If body composition is your main goal, two sessions will get you there sooner. My <a href="/guides/two-strength-sessions-a-week-over-40">two sessions a week guide</a> explains how I split them.</p>

<h2 id="setup">How should you set up one session a week?</h2>
<p>Make it a full-body session with five movements: a squat, a hinge, a push, a pull and a carry. Do two or three hard sets of each. Hard means you finish a set with one or two good reps left, with clean form. Write down what you lifted and try to add a rep or a little weight next time. Then walk on the other days. Walking isn't strength training, but it keeps you moving and it's very hard to overdo.</p>

<h2 id="fig">How does this work at Fig Performance?</h2>
<p>My semi-private plan starts at one session a week for $180 a month, with up to three people per session and a weekly body composition scan. Plenty of busy people start there and add a second day once the habit sticks. One-on-one is $60 to $90 a session. Both have a 3-month minimum. If you can only give me one hour a week, I'll build the program around that hour and give you a short plan for a second day on your own. See <a href="/pricing">pricing</a> or the <a href="/semi-private-personal-training">semi-private page</a>.</p>
""" + CTA,
        "faqs": [
            ("Can I build muscle lifting once a week?", "Beginners can build some muscle and strength training once a week. Progress is slower than with two or more sessions, and experienced lifters will mostly maintain."),
            ("Is one workout a week better than nothing?", "Yes. Going from no strength training to one session a week is the largest single improvement you can make."),
            ("How long should a once-a-week strength workout be?", "About 45 to 60 minutes is enough to cover a full-body session with five main movements."),
            ("What do guidelines recommend for strength training?", "National physical activity guidelines recommend muscle-strengthening activity involving all major muscle groups on two or more days a week."),
            ("Does Fig Performance offer once-a-week training?", "Yes. Semi-private training starts at one session a week for $180 a month, with a 3-month minimum."),
        ],
    },
]
