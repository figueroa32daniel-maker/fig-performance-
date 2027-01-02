"""Red light, vibration and InBody scan articles (all 84 approved by Dan, Dec 21 and 22, 2026).

The text lives in therapy/<slug>.md exactly as Dan approved it, in his voice: first person,
contractions, short lines, about one joke per section and none in safety or doctor lines.
This script turns each file into a page. To add an article, add its .md file and an ARTICLES entry,
and only after Dan approves it. Links from the three service pages are in redlight_body.html,
vibration_body.html and inbody/inbody-scan-placentia.html. The home page does not link to these (Dan's rule).

Run: python3 build_therapy_articles.py
"""
import html
import re
from pathlib import Path

import build_pages
from build_pages import CTA, SITE, page, pricing

GUIDES_V = 3  # bump when assets/guides.css changes
SRC = Path(__file__).parent / "therapy"
LINKS = {
    "red": [("/red-light-therapy-placentia", "red light therapy in Placentia"),
            ("/red-light-vibration-therapy-research", "what the red light and vibration research says")],
    "vibration": [("/vibration-therapy-placentia", "vibration therapy in Placentia"),
                  ("/red-light-vibration-therapy-over-40", "red light and vibration therapy over 40")],
    "inbody": [("/inbody-scan-placentia", "InBody scans in Placentia"),
               ("/how-to-read-inbody-results", "how to read InBody results"),
               ("/how-accurate-is-an-inbody-scan", "how accurate an InBody scan is")],
}
KICKER = {"red": "Red light therapy", "vibration": "Vibration therapy", "inbody": "InBody scans"}

# slug: topic, published, one-line dek, link text used by the other articles, three takeaways from the article
ARTICLES = {
    "red-light-therapy-wavelengths": (
        "red", "2026-12-21", "What the numbers on a panel mean, how deep the light goes, and whether more is better.",
        "red light wavelengths explained",
        ["Numbers in the 600s are red light you can see. The 800s and 900s are near-infrared, which you mostly can’t.",
         "Longer wavelengths tend to reach a little deeper, but we’re talking millimeters.",
         "Nobody has proven that more wavelengths work better."]),
    "red-light-before-or-after-workout": (
        "red", "2026-12-21", "What the trials did, how big the effect is, and why after isn’t a waste of time.",
        "red light before or after a workout",
        ["Before, if you want to copy the research. Most trials with good results went in that order.",
         "The effects are small, and before has hardly been tested against after.",
         "If after is the only time that works for you, you didn’t mess it up."]),
    "red-light-vs-ice-bath": (
        "red", "2026-12-21", "One is better for soreness. The other is the one I’d pick if you lift for muscle.",
        "red light vs an ice bath",
        ["For soreness alone, the ice bath has the stronger evidence.",
         "Used often right after lifting, cold water may slow muscle growth.",
         "Lifting to build or keep muscle? Skip the ice on lifting days."]),
    "vibration-plate-bone-density": (
        "vibration", "2026-12-21", "What the reviews found, what the longest trials found, and what works better.",
        "vibration plates and bone density",
        ["Maybe a little, in the spine, for some women after menopause.",
         "Two longer, careful trials found no clear benefit.",
         "Heavy lifting with a coach watching has stronger results."]),
    "vibration-plate-weight-loss": (
        "vibration", "2026-12-21", "What 20 trials found, and where I’d put your time instead.",
        "vibration plates and weight loss",
        ["Not by itself. Across 20 trials, vibration made no meaningful difference to weight or body fat.",
         "Food and exercise do the driving.",
         "Use the plate as an extra, not in place of strength training and walking."]),
    "vibration-plate-balance-falls": (
        "vibration", "2026-12-21", "What to do first, what a plate may add, and how to start safely.",
        "vibration plates, balance and falls",
        ["A vibration plate may help you fall less often, but the proof is thin.",
         "Balance and strength work has far more research behind it, so start there.",
         "Fallen in the past year? Tell your doctor, even if you weren’t hurt."]),
    "how-often-inbody-scan": (
        "inbody", "2026-12-21", "How often to scan, when to judge it, and how big a change has to be before it’s real.",
        "how often to get an InBody scan",
        ["Weekly scans are fine. Judge your progress every four to eight weeks.",
         "Body fat percentage has to move about 2 to 3 points before you can trust the change.",
         "Scan under the same conditions every time."]),
    "inbody-scan-water-weight": (
        "inbody", "2026-12-21", "Why the machine can call water fat, and easy rules for a scan you can trust.",
        "what water does to your InBody results",
        ["Drink a lot right before a scan and the machine can call it body fat.",
         "In one study, fat mass read about 3 pounds higher within an hour.",
         "Drink like normal the day before, and save the big bottle for after."]),
    "inbody-scan-on-period": (
        "inbody", "2026-12-21", "What the studies saw, which numbers may move, and how to compare scans fairly.",
        "InBody scans and your period",
        ["Yes, you can get an InBody scan on your period.",
         "Weight may read about a pound higher, and the studies say that’s mostly water.",
         "Compare scans from the same point in your cycle."]),
    "how-long-red-light-therapy-takes": (
        "red", "2026-12-21", "The timeline for skin, sore knees and sore muscles, from the actual studies.",
        "how long red light therapy takes to work",
        ["For fine lines around the eyes, one trial saw a difference at 8 weeks.",
         "For knee arthritis, relief peaked 2 to 4 weeks after laser treatment ended.",
         "Two sessions a week did as well as three in the trial that compared them."]),
    "too-much-red-light-therapy": (
        "red", "2026-12-21", "Where the limits showed up in safety trials, and the signs to back off.",
        "can you get too much red light therapy",
        ["Yes. At very high doses, a few people in safety trials got blisters or redness that lasted.",
         "Darker skin was more sensitive to the light, so start with shorter sessions.",
         "More light and more sessions don’t automatically mean better results."]),
    "red-light-therapy-knee-arthritis": (
        "red", "2026-12-21", "Two big reviews, why laser and panel aren’t the same thing, and what I’d do first.",
        "red light therapy and knee arthritis",
        ["Light therapy lowered knee arthritis pain in pooled trials, but reviewers disagree on how sure to be.",
         "Most of the best-known trials used lasers on the knee, not a panel.",
         "Use it alongside strength work and your doctor’s plan, not in place of them."]),
    "vibration-plate-hz": (
        "vibration", "2026-12-21", "What the number means, why slow isn’t always gentler, and why your knees matter.",
        "what Hz a vibration plate should be",
        ["For up-and-down plates, about 30 Hz or a little higher is a sensible start.",
         "At 20 and 25 Hz with straight legs, the head shook more than the plate.",
         "Bend your knees. It lowered the shake at the head at every speed tested."]),
    "vibration-plate-calories": (
        "vibration", "2026-12-21", "About 17 extra calories in 10 minutes, and the math behind it.",
        "how many calories a vibration plate burns",
        ["About 17 extra calories in 10 minutes for a 165-pound person, by my math from one lab study.",
         "The bump is small, and it depends on how the plate is set up.",
         "For burning calories, walk. For changing your body, lift and watch your food."]),
    "vibration-plate-lower-back-pain": (
        "vibration", "2026-12-21", "What 14 trials found, why exercise still comes first, and when to skip the plate.",
        "vibration plates and lower back pain",
        ["It might help a little with long-lasting back pain, but the evidence is low certainty.",
         "Exercise has far more proof, with 249 trials in one review.",
         "Numbness around the groin, bladder or bowel trouble, or new leg weakness needs medical help right away."]),
    "inbody-visceral-fat-level": (
        "inbody", "2026-12-21", "What the level measures, how it compared with an MRI, and what brings it down.",
        "what your visceral fat level means",
        ["InBody says to stay under 10. The target I use with clients is under 6.",
         "It’s an estimate. It didn’t match well with an MRI for deep belly fat.",
         "Strength training, short hard intervals and eating a little less bring it down."]),
    "creatine-inbody-results": (
        "inbody", "2026-12-21", "How much lean mass one week can add on paper, and how to read your trend.",
        "what creatine does to your InBody results",
        ["One week of high-dose creatine added about 4 pounds of lean mass on an InBody in one study.",
         "At first, that’s mostly water and not new muscle.",
         "Scan before you start, then set a new baseline about four weeks in."]),
    "inbody-vs-smart-scale": (
        "inbody", "2026-12-21", "What a test of 15 devices found, and how to use both.",
        "InBody vs a smart scale",
        ["Trust the InBody more for muscle and fat, and use the scale for your weight trend.",
         "In a test of 15 devices, average body fat error ran from 3.5 points low to 11.7 points high.",
         "Compare the scale with the scale, and the InBody with the InBody."]),
    "red-light-therapy-hair-growth": (
        "red", "2026-12-21", "What sham-controlled trials found, how long it takes, and what a gym panel can’t promise.",
        "red light therapy and hair growth",
        ["Yes, for pattern hair loss. Light beat a fake device for hair density in pooled trials.",
         "Most of that research used combs and helmets made for the scalp, not a gym panel.",
         "Think months. The effect was larger in studies longer than 20 weeks."]),
    "red-light-therapy-weight-loss": (
        "red", "2026-12-21", "What 11 trials found on weight, waist and body fat, and what actually moves the needle.",
        "red light therapy and weight loss",
        ["Not by itself. In pooled trials, body fat percentage barely moved.",
         "The best results came from people who also trained three times a week.",
         "Food, protein, lifting, walking and sleep do the real work."]),
    "red-light-therapy-eye-safety": (
        "red", "2026-12-21", "What eye studies found, who should ask first, and simple habits that keep light out of your eyes.",
        "red light therapy and your eyes",
        ["Don’t stare into the panel. Close your eyes and wear goggles made for the device.",
         "One study found eye changes in children who looked into a red light daily for a year or more.",
         "If you have an eye condition, ask your eye doctor before your first session."]),
    "vibration-plate-blood-pressure": (
        "vibration", "2026-12-21", "What three reviews found, how it compares with other exercise, and who needs an okay first.",
        "vibration plates and blood pressure",
        ["Maybe by a few points. In 14 small trials the top number fell about 7 on average.",
         "It’s not a swap for medicine. Don’t change a prescription without your doctor.",
         "If you have high blood pressure, get cleared before you use a plate."]),
    "vibration-plate-neuropathy": (
        "vibration", "2026-12-21", "What small trials found for diabetes and chemo, what I’d do first, and how to stay safe.",
        "vibration plates and neuropathy",
        ["It might ease pain and help standing balance, but the studies are small.",
         "Strength and balance training have better support, so start there.",
         "Get your doctor’s okay first, and check your feet after every session."]),
    "vibration-plate-itching": (
        "vibration", "2026-12-21", "Why it happens, how to calm it down, and when hives mean stop.",
        "why vibration plates make you itch",
        ["It’s common. In one lab study, 16 of 20 healthy people itched on a plate.",
         "It usually fades when the plate stops, and it isn’t a sign that it’s working.",
         "Hives mean stop and see your doctor. Face swelling or trouble breathing means call 911."]),
    "red-light-therapy-skin-tightening": (
        "red", "2026-12-21", "What five skin trials measured, why smoother isn’t the same as tighter, and what helps loose skin.",
        "red light therapy and skin after 40",
        ["It may soften fine lines a little. Tightening loose skin is a different claim.",
         "In a 2023 trial, eye wrinkles shrank but the springiness of the skin didn’t improve.",
         "Give it 8 to 16 weeks. The four-week mask trial mostly came up short."]),
    "red-light-therapy-sleep": (
        "red", "2026-12-21", "What the small trials found, why the famous basketball study isn’t about you, and what I’d try first.",
        "red light therapy and sleep",
        ["Early trials hint at slightly better sleep, but they’re small.",
         "Some aimed the light at the head, which isn’t how you’d use a gym panel.",
         "Exercise has far more research behind it for sleep after 40."]),
    "who-should-not-do-red-light-therapy": (
        "red", "2026-12-21", "The quick checklist, the medicines to ask about, and when to stop.",
        "who should not do red light therapy",
        ["Ask a doctor first if you take light-sensitizing medicine, are pregnant, or have cancer or eye disease.",
         "A panel of 21 experts agreed it’s safe for adult patients in 2025.",
         "Stop for blisters, new dark patches, or any eye symptom."]),
    "how-long-to-use-vibration-plate": (
        "vibration", "2026-12-21", "Set length, rest, weekly minutes, and a simple six-week start.",
        "how long to use a vibration plate",
        ["Start with 30 to 60 second sets and about five total minutes.",
         "In one study of young men, 60-second sets beat 30, and 90 made jumps worse.",
         "A few minutes a day is an add-on. It doesn’t replace lifting."]),
    "vibration-plate-lymphatic-drainage": (
        "vibration", "2026-12-21", "What’s been tested, what hasn’t, and when swelling needs a doctor.",
        "vibration plates and lymphatic drainage",
        ["I couldn’t find a trial showing that standing on a plate drains lymph.",
         "The closest study used a therapy device along with hands-on massage.",
         "One swollen, painful, warm or red leg needs urgent care the same day."]),
    "who-should-not-use-vibration-plate": (
        "vibration", "2026-12-21", "The full checklist, the injury reports I found, and when to stop.",
        "who should not use a vibration plate",
        ["Skip it until a doctor clears you if you’re pregnant or have a pacemaker, a clot, retina trouble or epilepsy.",
         "A few injuries have been reported. They’re rare and can’t prove the cause.",
         "Sudden flashes, floaters or vision loss means emergency eye care."]),
    "body-fat-percentage-after-40": (
        "inbody", "2026-12-21", "Why the charts disagree, what’s average, and which number to chase.",
        "body fat percentage after 40",
        ["One widely used chart says 23 to 34% for women and 11 to 22% for men from 40 to 59.",
         "InBody’s own range is tighter and isn’t split by age.",
         "Pick the next step, protect your muscle, and give it 8 to 12 weeks."]),
    "inbody-skeletal-muscle-mass": (
        "inbody", "2026-12-21", "The averages from an MRI study, how age changes them, and what to do if yours is low.",
        "skeletal muscle mass",
        ["Muscle averaged about 38% of body weight in men and 31% in women in one MRI study.",
         "Those are averages, not goals. Your own trend matters more.",
         "Lift, train your legs, eat protein, and rescan in four to eight weeks."]),
    "inbody-scan-glp-1": (
        "inbody", "2026-12-21", "How much of the weight lost is lean mass, how to read your scans, and what protects your muscle.",
        "InBody scans on a GLP-1",
        ["In trials, about 25% to 35% of the weight lost was lean mass.",
         "Lean mass includes water and organs, so it isn’t all muscle.",
         "Lifting helps you keep it. Medicine questions go to your prescriber."]),
    "inbody-scan-menopause": (
        "inbody", "2026-12-21", "Why the scale can miss it, what to watch on your sheet, and what helps.",
        "InBody scans during menopause",
        ["Around menopause, fat gain doubled in speed and lean mass fell in one long study.",
         "Weight gain didn’t speed up, so the scale can miss it.",
         "Exercise added muscle and cut body fat across 101 studies."]),
    "inbody-ecw-ratio": (
        "inbody", "2026-12-21", "What the number means, why it goes up, and when to call a doctor.",
        "ECW ratio",
        ["It’s the share of your body water that sits outside your cells.",
         "InBody calls 0.36 to 0.39 healthy. Around 0.38 is typical.",
         "If it stays above 0.39 on repeat scans, talk to your doctor."]),
    "inbody-bmr-accuracy": (
        "inbody", "2026-12-21", "What two studies found, what BMR means, and how to use it without eating too little.",
        "InBody’s BMR number",
        ["It’s a decent estimate. In one small study the average was about 25 calories off a lab test.",
         "That’s a group average. Your own number can be off by more.",
         "Treat BMR as a floor, not a calorie target."]),
    "red-light-therapy-back-pain": (
        "red", "2026-12-22", "Seven pooled trials said yes, a careful one said no, and what has better proof.",
        "red light therapy and back pain",
        ["Pooled trials found less back pain, but a careful trial of 148 people found no benefit over a fake.",
         "Most of that research used a small laser on the sore spot, not a panel.",
         "Exercise has far more proof, with 249 trials in one review."]),
    "red-light-therapy-neck-pain": (
        "red", "2026-12-22", "What the laser trials found, whether it applies to a panel, and what helps a desk-job neck.",
        "red light therapy and neck pain",
        ["In a 2009 review of 16 trials, laser treatment took about 20 points off neck pain on a 100-point scale.",
         "Those trials used lasers on sore spots. Nobody really knows if a panel does the same.",
         "For a desk-job neck, get your neck and shoulders stronger."]),
    "red-light-therapy-through-clothes": (
        "red", "2026-12-22", "What tests on 37 garments found, and what to wear to a session.",
        "red light through clothes",
        ["Some light gets through, but fabric cuts the dose.",
         "Dark or thick clothes block more of it.",
         "Uncover the area you care about. Don’t try to make up for a shirt with extra minutes."]),
    "how-close-red-light-panel": (
        "red", "2026-12-22", "Why distance changes your dose, and how to find your spot in a few minutes.",
        "how close to stand to a red light panel",
        ["Most panels are meant to be used from about 6 to 24 inches away.",
         "Closer means a stronger dose, so you need less time.",
         "Follow your panel’s manual. If it’s gone, about a foot is a sensible middle."]),
    "how-often-red-light-therapy": (
        "red", "2026-12-22", "What schedules the studies used, and a simple first month.",
        "how often to do red light therapy",
        ["Most studies land on two to five sessions a week, for at least four weeks.",
         "In a trial of 95 women, three sessions a week didn’t beat two.",
         "Start with two or three days you can keep up."]),
    "how-to-read-red-light-study": (
        "red", "2026-12-22", "Seven questions that size up almost any study in about five minutes.",
        "how to read a red light study",
        ["Check who was in it, whether there was a fake light, and what the dose was.",
         "Small studies are fine for ideas. They’re not great for promises.",
         "In one review of 27 skin studies, 10 were sponsored by the company that made the device."]),
    "is-red-light-therapy-legit": (
        "red", "2026-12-22", "What holds up, what doesn’t, and five signs of a bad pitch.",
        "whether red light therapy is legit",
        ["It’s legit for a few things and oversold for almost everything else.",
         "Hair density and getting around with knee arthritis had some of the better evidence.",
         "In one look at 132 social media posts, only 8.3% pointed to a published study."]),
    "red-light-panel-mask-or-bed": (
        "red", "2026-12-22", "What each one is good for, and which has better proof.",
        "panel, mask or bed",
        ["A mask covers your face, a panel covers what you point it at, and a bed covers everything.",
         "I couldn’t find a study that raced all three.",
         "The best one reaches the spot you care about and gets used."]),
    "red-light-therapy-10-or-20-minutes": (
        "red", "2026-12-22", "Why the clock alone doesn’t tell you much, and the easy math that does.",
        "10 or 20 minutes of red light",
        ["Ten minutes is a good place to start with most panels, and 20 is a common upper end.",
         "Power times time equals dose, so a weaker light needs longer.",
         "Read your light’s manual first, and don’t go past what it says."]),
    "red-light-therapy-660-vs-850": (
        "red", "2026-12-22", "How each one is used in studies, and why the dose matters at least as much.",
        "660 nm vs 850 nm",
        ["660 nm is red light you can see. 850 nm is near-infrared, which you can’t.",
         "Red gets used most for skin, and near-infrared for muscles and joints.",
         "I couldn’t find a good trial where one clearly beat the other."]),
    "red-light-therapy-every-day": (
        "red", "2026-12-22", "Whether daily use is safe, whether it works better, and when to back off.",
        "red light therapy every day",
        ["Most healthy adults can use it daily if they follow the manual.",
         "Studies don’t show that every day works better than a few days a week.",
         "Take a few days off if your skin gets irritated."]),
    "red-light-therapy-fda-cleared": (
        "red", "2026-12-22", "Registered, cleared and approved are three different things. Here’s how to check.",
        "what FDA cleared means",
        ["Cleared means the FDA agreed a device is similar to one already sold for a certain use.",
         "It isn’t the same as approved, and registered means even less.",
         "A clearance only covers the uses on its list."]),
    "red-light-therapy-medications": (
        "red", "2026-12-22", "Which medicines can react to light, and what to ask your pharmacist.",
        "red light therapy and medications",
        ["If your label says to stay out of the sun, ask your pharmacist before red light.",
         "Most of these reactions come from UV, but a few drugs react to visible light too.",
         "Had photodynamic therapy recently? Don’t use red light until your doctor clears you."]),
    "red-light-therapy-orange-county": (
        "red", "2026-12-22", "Eight questions to ask any gym, spa or studio, and the answers you want to hear.",
        "red light therapy in Orange County",
        ["Ask what wavelengths it uses, how long a session is, and whether there’s any UV.",
         "Walk away from promises to cure something or take off weight.",
         "Somebody should ask about your medicines, your eyes and your skin."]),
    "red-light-therapy-vs-infrared-sauna": (
        "red", "2026-12-22", "How they compare on soreness, sweat and time, and which one fits your goal.",
        "red light vs an infrared sauna",
        ["A sauna heats you until you sweat. Red light doesn’t.",
         "I couldn’t find a good trial that put them head to head for soreness.",
         "Pick red light for skin or a quick session, and the sauna to unwind."]),
    "red-light-therapy-vs-tanning-bed": (
        "red", "2026-12-22", "One uses UV and one doesn’t. How to tell which one you’re booking.",
        "red light vs a tanning bed",
        ["Tanning beds use UV light, which is tied to a higher risk of skin cancer.",
         "Real red light therapy uses no UV and won’t tan you.",
         "Some beds mix red and UV bulbs. That’s still a tanning bed, so ask."]),
    "vibration-at-work-vs-gym": (
        "vibration", "2026-12-22", "Why truck drivers get back pain, and why a few minutes on a plate is a different dose.",
        "vibration at work vs in the gym",
        ["Vibration on the job is tied to about twice the odds of lower back pain.",
         "A plate is usually a few minutes on bent knees, not hours in a seat.",
         "That doesn’t make every plate program safe. Keep it short."]),
    "vibration-plate-knee-arthritis": (
        "vibration", "2026-12-22", "What it added to exercise in pooled trials, what it didn’t, and how to start.",
        "vibration plates and knee arthritis",
        ["Added to exercise, vibration eased pain a little and built stronger legs.",
         "It didn’t clearly change balance.",
         "Exercise is the main thing. The plate is an extra."]),
    "vibration-plate-vs-strength-training": (
        "vibration", "2026-12-22", "What happened head to head, and why I’d still pick lifting.",
        "vibration plates vs strength training",
        ["Pick strength training. It has far more research behind it.",
         "In a year-long trial of men over 60, both built muscle and leg strength.",
         "If you can’t lift yet, a plate can be a decent way in."]),
    "do-vibration-plates-work": (
        "vibration", "2026-12-22", "What’s real, what’s an ad, and whether to buy one.",
        "whether vibration plates work",
        ["They work for a few small things, like warming up and leg strength when you train on them.",
         "They don’t melt fat while you stand there.",
         "Try one somewhere for a month before you buy."]),
    "how-often-vibration-plate": (
        "vibration", "2026-12-22", "What each study schedule did, and a simple first month.",
        "how often to use a vibration plate",
        ["Two or three times a week is where most studies land.",
         "Do something on it. Squats and holds beat just standing there.",
         "Still sore when the next session comes around? Drop a day."]),
    "how-to-stand-on-vibration-plate": (
        "vibration", "2026-12-22", "The stance step by step, the common mistakes, and how it should feel.",
        "how to stand on a vibration plate",
        ["Never lock your knees. Bend them a little the whole time.",
         "Feet about hip width, weight in the middle of your feet, jaw loose.",
         "Your legs should feel busy and your head should feel quiet."]),
    "is-vibration-plate-cardio": (
        "vibration", "2026-12-22", "What it does to your heart rate, and what counts as cardio.",
        "whether a vibration plate is cardio",
        ["Just standing on a plate hardly counts as cardio.",
         "Squats on a plate can get your heart rate near a brisk walk, and it’s mostly the squats.",
         "A review of 18 trials in athletes found no clear change in endurance."]),
    "side-to-side-vs-up-and-down-vibration-plate": (
        "vibration", "2026-12-22", "How each kind feels, what studies found, and how to tell which one you’re on.",
        "side-to-side vs up-and-down plates",
        ["Side-to-side rocks like a seesaw. Up-and-down moves both feet together.",
         "Side-to-side worked leg muscles more in a study of 18 people.",
         "For bone, the reviews don’t agree on which is better."]),
    "vibration-plate-10-minutes": (
        "vibration", "2026-12-22", "Where the “equals an hour at the gym” claim falls apart, and how to make 10 minutes count.",
        "whether 10 minutes on a vibration plate is a workout",
        ["Standing on it for 10 minutes isn’t a workout. Squats and holds make it a light one.",
         "I couldn’t find a study showing 10 minutes matches an hour of training.",
         "The CDC says 150 minutes of moderate activity a week, plus two days of strength work."]),
    "vibration-plate-before-or-after-workout": (
        "vibration", "2026-12-22", "What the trials found for warm-ups and for soreness, and which one fits your goal.",
        "vibration plate before or after a workout",
        ["Before is the better pick for most people. A minute or two works as a warm-up.",
         "A few trials found less soreness later when vibration came first.",
         "After can take the edge off, but strength didn’t come back any faster."]),
    "vibration-plate-beginner-moves": (
        "vibration", "2026-12-22", "How to do each one, how long to go, and how to make it easier.",
        "5 beginner moves for a vibration plate",
        ["Squat hold, slow squat, calf raise, plank and split stance.",
         "Do 30 seconds on and 30 seconds off, once or twice around.",
         "Use the lowest setting and have something to hold."]),
    "vibration-plate-every-day": (
        "vibration", "2026-12-22", "What a year of daily use did, how much is okay, and signs you need a break.",
        "using a vibration plate every day",
        ["Short, gentle daily sessions are okay for most healthy adults.",
         "Daily use for a year didn’t help bone.",
         "Two or three days plus real strength work looks like a better deal."]),
    "vibration-plate-headache-vertigo": (
        "vibration", "2026-12-22", "Why it happens, what to change, and when to stop and get help.",
        "vibration plates, headaches and vertigo",
        ["Yes, it can happen, usually when the shaking reaches your head.",
         "Bending your knees helps keep it out of your head.",
         "If you get a headache or feel dizzy, get off. Don’t push through it."]),
    "vibration-plate-joint-replacement": (
        "vibration", "2026-12-22", "What three small knee trials found, and exactly what to ask your surgeon.",
        "vibration plates after a joint replacement",
        ["Ask your surgeon before you step on one.",
         "The knee replacement trials were small, and medical people ran every one.",
         "I found no trials at all for hip replacement."]),
    "vibration-plate-osteoporosis": (
        "vibration", "2026-12-22", "What the research says about bone, and eight questions to bring with you.",
        "vibration plates and osteoporosis",
        ["Talk to your doctor before you use a plate if you have osteoporosis.",
         "A 2024 look at 15 reviews doesn’t recommend vibration for improving bone density.",
         "Coached strength training has better support."]),
    "vibration-plate-vs-foam-roller": (
        "vibration", "2026-12-22", "How they compare on cost, soreness and proof, and which to get first.",
        "vibration plate vs foam roller",
        ["Get the foam roller first. It’s cheaper and good for one tight spot.",
         "A plate is better for waking up your legs and practicing balance.",
         "I couldn’t find a study that put them head to head."]),
    "vibration-therapy-orange-county": (
        "vibration", "2026-12-22", "Seven questions for any gym or studio, and what a good answer sounds like.",
        "vibration therapy in Orange County",
        ["Ask who shouldn’t use it, who will show you how, and what they say it does.",
         "Expect small things, mostly when you move on it.",
         "It isn’t worth a drive across the county for the plate alone."]),
    "inbody-lost-muscle": (
        "inbody", "2026-12-22", "What can knock the number down in a day, and how big a drop has to be before it’s real.",
        "lost muscle on your InBody scan",
        ["A small drop between two scans is often water, not muscle.",
         "It takes about 3.5 to 5 pounds before you can trust the change.",
         "Rescan in two to four weeks under the same conditions, and check your lifts."]),
    "inbody-phase-angle": (
        "inbody", "2026-12-22", "What the number means, the averages by age, and what it can’t diagnose.",
        "phase angle",
        ["It hints at how healthy and full your cells are, and it tends to drop with age.",
         "It can’t diagnose anything or tell you your “real age.”",
         "Not every scan sheet prints it, and you’re not missing much if yours doesn’t."]),
    "inbody-vs-bod-pod": (
        "inbody", "2026-12-22", "How each one works, how far apart they can be, and which to pick.",
        "InBody vs the Bod Pod",
        ["Group averages are close, but your own body fat can read 6 or 7 points apart.",
         "Pick one machine and stick with it.",
         "For most people the InBody is easier to repeat."]),
    "first-90-days-after-inbody-scan": (
        "inbody", "2026-12-22", "What to do in week 1, week 4, week 8 and week 12, and when to change the plan.",
        "the 90 days after your first scan",
        ["Pick one goal, lift two or three days a week, and eat enough protein.",
         "Scan again at weeks 4, 8 and 12.",
         "Fell off for a few days? Do the next workout. The 90 days don’t reset."]),
    "inbody-scan-after-60": (
        "inbody", "2026-12-22", "What a scan gets right for older adults, where it’s off, and what to track with it.",
        "InBody scans after 60",
        ["After 60, watch skeletal muscle mass more than your weight.",
         "In 1,617 older adults, InBody read limb muscle about 9% lower than a DXA scan, so use the trend.",
         "Track chair stands, balance and stairs too."]),
    "inbody-scan-cost": (
        "inbody", "2026-12-22", "What places charge, what you’re paying for, and how many scans you need.",
        "what an InBody scan costs",
        ["I found single scans from about $20 to $60 in December 2026.",
         "The YMCA of Orange County lists $19 to $39 for one, depending on the branch.",
         "Mine is free with the 45-minute consult."]),
    "inbody-scan-gym-clinic-studio": (
        "inbody", "2026-12-22", "How they differ, and which one fits what you need.",
        "where to get an InBody scan",
        ["Go to a clinic if you have a medical question.",
         "A big gym is fine if you just want the sheet.",
         "A studio makes sense if you want a coach to turn it into a plan."]),
    "inbody-scan-morning-or-evening": (
        "inbody", "2026-12-22", "Why morning is best, why evening is fine, and why mixing them isn’t.",
        "morning vs evening InBody scans",
        ["Morning is best, before you eat or train.",
         "Evening works too, if you scan at the same time every visit.",
         "Don’t compare a morning scan with an evening one."]),
    "inbody-score": (
        "inbody", "2026-12-22", "How it’s worked out, and why it’s not the number to chase.",
        "the InBody score",
        ["Above 80 is good, by InBody’s own guide. Everybody starts at 80.",
         "It squishes muscle and fat into one number, so it can hide what changed.",
         "It doesn’t adjust for age. Your own trend matters more."]),
    "inbody-segmental-analysis": (
        "inbody", "2026-12-22", "How to read the bars, and when a gap is worth worrying about.",
        "segmental results, left vs right",
        ["A small difference between left and right is normal.",
         "Arm and leg numbers are less accurate than whole-body numbers.",
         "Look closer if the gap is big, growing, or on a side that’s been hurt or swollen."]),
    "inbody-vs-skinfold-calipers": (
        "inbody", "2026-12-22", "How accurate each one is, and when calipers are the better choice.",
        "InBody vs skinfold calipers",
        ["Both are estimates. For most people, InBody is easier to repeat.",
         "Calipers depend on who’s pinching, and they work less well after 60.",
         "Have a pacemaker? Calipers are the better choice."]),
    "inbody-vs-tape-measure-photos": (
        "inbody", "2026-12-22", "What each one shows, and how to measure your waist the right way.",
        "InBody vs a tape measure and photos",
        ["Use all three if you can. Each one shows something the others miss.",
         "Only want one, and want it free? Take the tape measure.",
         "A tape can’t tell you if your arm grew from muscle or fat."]),
    "scale-up-body-fat-down": (
        "inbody", "2026-12-22", "How both can happen at once, and how to tell muscle from water.",
        "when the scale goes up and body fat goes down",
        ["It means you gained lean mass, which is muscle, water or both.",
         "You can build muscle and lose fat at the same time, especially if you’re new to lifting.",
         "Don’t cut your food in half. Keep lifting and wait for the next scan."]),
    "what-to-wear-inbody-scan": (
        "inbody", "2026-12-22", "Shoes, jewelry, tights and lotion, and why your hoodie counts as you.",
        "what to wear for an InBody scan",
        ["Wear light workout clothes and empty your pockets.",
         "Shoes and socks come off. Your bare feet need to touch the metal.",
         "Skip lotion on your hands and feet that morning."]),
    "who-should-not-get-inbody-scan": (
        "inbody", "2026-12-22", "Who should skip it, who should wait, and what to do about metal implants.",
        "who should not get an InBody scan",
        ["Skip it with a pacemaker, a defibrillator or another electronic implant, unless your doctor clears it.",
         "InBody doesn’t recommend it if you’re pregnant.",
         "Metal implants aren’t the same as electronic ones, but tell whoever runs the scan."]),
}


def inline(text):
    text = html.escape(text, quote=False)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\*([^*\s][^*]*)\*", r"<em>\1</em>", text)

    def link(m):
        ext = ' target="_blank" rel="noopener noreferrer"' if m[2].startswith("http") else ""
        return f'<a href="{m[2]}"{ext}>{m[1]}</a>'
    return re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)


def table(lines):
    rows = [[c.strip() for c in ln.strip().strip("|").split("|")] for ln in lines]
    head = "".join(f'<th scope="col">{inline(c)}</th>' if c else "<td></td>" for c in rows[0])
    body = "".join(
        f'<tr><th scope="row">{inline(r[0])}</th>' + "".join(f"<td>{inline(c)}</td>" for c in r[1:]) + "</tr>"
        for r in rows[2:])
    # four columns need a scrolling box on phones; two and three fit
    box = "guide-table" if len(rows[0]) > 3 else "price-table-wrap scroll-x"
    return (f'<div class="{box}" tabindex="0" role="region" aria-label="Table"><table class="price-table compare-table">'
            f"<thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>")


def block(chunk):
    """One markdown block (paragraph, list or table) to HTML."""
    lines = chunk.split("\n")
    if lines[0].startswith("|"):
        return table(lines)
    if lines[0].startswith("- "):
        return "<ul>" + "".join(f"<li>{inline(ln[2:])}</li>" for ln in lines) + "</ul>"
    if re.match(r"1\. ", lines[0]):
        return "<ol>" + "".join(f"<li>{inline(ln.split('. ', 1)[1])}</li>" for ln in lines) + "</ol>"
    return f"<p>{inline(' '.join(lines))}</p>"


def build(slug):
    topic, published, dek, _, takeaways = ARTICLES[slug]
    head, text = (SRC / f"{slug}.md").read_text().split("\n---\n", 1)
    h1 = re.search(r"^# (.+)$", head, re.M)[1]
    title = re.search(r"^Title: (.+)$", head, re.M)[1]
    desc = re.search(r"^Description: (.+)$", head, re.M)[1]
    intro, *sections = re.split(r"^## ", text.strip(), flags=re.M)

    parts, toc, faqs, sources = [], [], [], ""
    paras = [p for p in intro.strip().split("\n\n") if p]
    parts.append(block(paras[0]).replace("<p>", '<p class="legal-intro">', 1))
    parts += [block(p) for p in paras[1:]]
    for section in sections:
        name, rest = section.split("\n", 1)
        chunks = [c for c in rest.strip().split("\n\n") if c]
        if name == "Common questions":
            for c in chunks:
                q, a = re.match(r"\*\*(.+?)\*\* (.+)", c, re.S).groups()
                faqs.append((q, inline(a)))
            continue
        sid = re.sub(r"[^a-z0-9]+", "-", name.lower().replace("’", "")).strip("-")
        out = f'<h2 id="{sid}">{inline(name)}</h2>\n' + "\n".join(block(c) for c in chunks)
        if name == "Sources":
            sources = out
        else:
            parts.append(out)
        toc.append((sid, inline(name)))
    assert len(faqs) == 5 and sources, slug

    # the next six articles on the topic, wrapping around, so every article is linked from six others
    peers = [s for s in ARTICLES if ARTICLES[s][0] == topic]
    at = peers.index(slug)
    related = [(f"/{s}", ARTICLES[s][3]) for s in (peers[at + 1:] + peers[:at])[:6]] + LINKS[topic]
    anchors = [f'<a href="{u}">{t}</a>' for u, t in related]
    parts.append(f'<p><strong>Keep reading:</strong> {", ".join(anchors[:-1])} and {anchors[-1]}.</p>')
    parts.append(sources)
    parts.append('<p><em>This article is general wellness information, not medical advice. '
                 'See our <a href="/disclaimer#recovery-tech">health disclaimer</a>.</em></p>')
    parts.append(CTA)

    build_pages.TAKEAWAYS[slug] = takeaways
    out = page(slug, title, desc, h1, KICKER[topic], h1, dek, toc, "\n\n".join(parts), faqs, h1,
               kind="article", published=published)
    # match the live pages: current stylesheets, InBody wording, 45-minute consult
    for name in ("styles", "editorial"):
        now = re.search(rf"/assets/{name}\.css\?v=\d+", pricing)[0]
        out = re.sub(rf"/assets/{name}\.css\?v=\d+", now, out)
    out = out.replace("</head>", f'  <link rel="stylesheet" href="/assets/guides.css?v={GUIDES_V}">\n</head>', 1)
    out = out.replace(">body composition scans</a>", ">InBody scans</a>")
    return out.replace("<p>45 minutes with a Fig Performance coach:", "<p>45 minutes with a Fig Performance coach:")


if __name__ == "__main__":
    for slug in ARTICLES:
        (SITE / f"{slug}.html").write_text(build(slug))
        print("wrote", slug)
