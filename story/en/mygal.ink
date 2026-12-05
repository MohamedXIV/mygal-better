// =========================================================================
// MYGAL v2 — Smart Authored Ink Narrative (English)
// 3-Layer Ink Architecture:
//   Layer A: 4-Act Story Knots + Playable Mira Interludes (Dual POV)
//   Layer B: Contextual Dialogue Pools (relation, mood, needs, state, memories, beliefs)
//   Layer C: Positive Story Gates & Fire Lumi Escalation -> 8 Full Endings
// Strict Invariant: NO character (including Milo) ever references an event before it occurs!
// =========================================================================

VAR act = 1
VAR day = 1
VAR lumi_state = "light"
VAR lumi_stability = 72
VAR mood = 75
VAR hunger = 82
VAR rest = 88
VAR milo_knows_alien = false
VAR lumi_familiar = false
VAR lumi_sheltered = false
VAR lumi_house_rules_done = false
VAR mira_visited = false
VAR roxy_returned = false
VAR mira_knows_alien = false
VAR mira_gf_corrected = false
VAR roxy_believes_cousin = false
VAR roxy_cousin_challenged = false
VAR roxy_knows_alien = false
VAR luca_knows_alien = false
VAR luca_disclosed_crush = false
VAR mira_luca_dating = false
VAR roxy_date_kept = false
VAR roxy_date_promised = false
VAR fire_escalated_luca = false
VAR fire_escalated_roxy = false
VAR fire_escalated_mira = false
VAR over_appeased_lumi = false
VAR roxy_affection = 65
VAR roxy_trust = 60
VAR lumi_affection = 0
VAR lumi_trust = 20
VAR lumi_comfort = 20
VAR roxy_lumi_rapport = 20
VAR mem_overslept = false
VAR mem_overslept_roxy_date = false
VAR mem_gave_sweater_lumi = false
VAR mem_gave_hairpin_roxy = false
VAR mem_gave_coffee_luca = false
VAR mem_gave_comic_mira = false
VAR mem_cooked_home = false
VAR mem_worked_diner = false
VAR mem_freelance_great = false

-> a1_1_ordinary_day

// =========================================================================
// ACT I — AN UNEXPECTED GUEST & EVERYDAY LIFE
// =========================================================================

=== a1_1_ordinary_day ===
# speaker:narrator # music:home
Rain taps the living room window. Your apartment is a little cluttered, a little warm, and completely yours.
# speaker:milo # expr:smiling
Coffee's on, rent's due in a few days, and Roxy's still away on her trip. Honestly? Not a bad Tuesday—as long as I actually remember to eat and earn some cash.
# speaker:narrator # sfx:phone
Your phone buzzes on the coffee table. A message from Roxy pops up, right on schedule.
# speaker:roxy # expr:teasing
(Text) "Don't tell me you just woke up, Milo. Send proof you're actually dressed and not living on cold pizza while I'm gone."
* [Reply affectionately: "Missing you already. Made real breakfast."]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+6 # effect:rel:roxy:trust:+4
  You snap a quick photo of your coffee mug and toast. Roxy's typing dots appear almost instantly.
  # speaker:roxy # expr:affectionate
  (Text) "Good boy. Save some of that charm for when I get back, okay? Love you."
* [Tease her back: "Cold pizza is a valid food group, Roxanne."]
  # speaker:milo # expr:amused # effect:rel:roxy:affection:+4
  # speaker:roxy # expr:annoyed
  (Text) "Don't use my full name unless you're apologizing. Behave yourself, Milo. I'll call tonight."
-
# speaker:narrator
Another text arrives from Luca: "Coffee at the café later? Also, the diner down the street is still hiring quick part-time shifts if you need rent money."
# speaker:milo # expr:neutral # effect:complete:a1_1_ordinary_day
I'll take a look at the front garden before I head out. It's coming down pretty hard.
-> END

=== a1_2_lumi_arrival ===
# speaker:narrator # music:lumi_light # illustration:rainy-garden
Rain rattles the gate of your front garden. A woman about your age stands just inside it, shivering in a coat that's soaked through. She moves back when you step outside.
# speaker:milo # expr:concerned
Are you hurt? You can stay under the eaves if you like.
# speaker:lumi_light # expr:nervous
I'm all right. I thought the gate meant I should wait here. Am I in the way?
# speaker:milo # expr:neutral
No. I'm Milo. Would you like me to call someone?
# speaker:lumi_light # expr:shy
Lumi. And no, please. I don't have anyone close enough to call to.
* [Offer a towel and somewhere warm.]
  # speaker:milo # expr:smiling
  You can come in and dry off. I'll make tea if you want some.
  # speaker:lumi_light # expr:shy # effect:rel:lumi:comfort:+4
  A towel would be enough. Could you leave it by the door?
* [Offer shelter and give her room to decide.]
  # speaker:milo # expr:neutral
  You're welcome inside. I'll leave the door open and give you some space.
  # speaker:lumi_light # expr:reflective # effect:rel:lumi:trust:+4
  Thank you. Give me a moment, please.
-
# speaker:narrator # effect:fact:lumi_sheltered:true # effect:complete:a1_2_lumi_arrival
You go ahead to clear a place by the heater. After a moment you hear her come in and take off her shoes.
-> END

=== a1_3_house_rules ===
# speaker:narrator # music:home
In the living room, Lumi has put the damp towel on her chair to keep the water off the cushion. A baking show is running quietly.
# speaker:lumi_light # expr:curious
Does the winner get crowned ruler of the neighborhood, or do they just get the cake?
# speaker:milo # expr:amused
A little trophy, usually. You can take the couch tonight. My room's upstairs. The other bedroom is my sister Mira's, so let's leave it as she left it.
# speaker:lumi_light # expr:reflective
All right. When you offered to call someone, did you mean with that little thing on the table?
# speaker:milo # expr:neutral
My phone, yeah. You can talk to somebody even when they're far away.
# speaker:lumi_light # expr:shy
How do they fit inside it? ...You don't have to show me. Could you tell me where the bathroom is instead?
* [Show her where things are and let her rest.]
  # speaker:milo # expr:smiling # effect:rel:lumi:comfort:+6
  The bathroom's through that door. I'll show you where the clean towels are, then leave you to it.
* [Agree to knock before entering each other's space.]
  # speaker:milo # expr:neutral # effect:rel:lumi:trust:+8
  The bathroom's through that door. And if either of us needs the other, let's knock first.
-
# speaker:narrator # effect:fact:lumi_house_rules_done:true # effect:complete:a1_3_house_rules
She sets the remote next to the towel, exactly where she found it. When you turn down the lamp, you think you see a fleck of gold in her eyes.
-> END

=== a1_4_private_reveal ===
# speaker:narrator # music:lumi_light
On a later day, you find two mugs set out in the living room. Lumi turns one so its handle faces you.
# speaker:lumi_light # expr:reflective
I watched how you did that last time. Could we talk here for a minute? Just us.
# speaker:milo # expr:neutral
Of course. What is it?
# speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:lumi_state:flicker # effect:set_belief:milo:knows_alien:true # illustration:private-revelation
When you found me, I let you assume I was from somewhere down the road. I came from farther away than that. I'm not from Earth.
# speaker:narrator
She pushes her hair back. Two fine gold antennae catch the light. You recognize the same glint you saw by the lamp.
# speaker:lumi_fire # expr:composed # effect:lumi_state:fire
Some of my kind live on fascination and desire. I'm learning to live differently. Light and Fire are names for how I feel and speak, but the choices are mine either way.
# speaker:lumi_light # expr:reflective # effect:lumi_state:light
I'd rather tell people myself. You said Luca was your closest friend. If you need to ask him for help, you can tell him privately. Please keep it between the two of you.
* [Thank her for trusting you. Ask what she needs.]
  # speaker:milo # expr:concerned # effect:rel:lumi:trust:+8 # effect:lumi_stability:+8
  Thanks for telling me. What would make staying here easier for you?
  # speaker:lumi_light # expr:reflective
  Tea sometimes. Space sometimes. I'll tell you which.
* [Offer her anything if she'll keep Fire hidden.]
  # speaker:milo # expr:embarrassed # effect:fact:over_appeased_lumi:true
  I can bring you whatever you want. Just, please, don't do that in front of anyone.
  # speaker:lumi_light # expr:reflective
  I'll be careful, Milo. But I don't want you making bargains because you're afraid of me.
-
# speaker:narrator # effect:complete:a1_4_private_reveal # effect:set_act:2
You let the tea cool between you. There will be more questions, but for now she gets to drink it in peace.
-> END

// =========================================================================
// ACT II — MIRA'S VISIT, SLOW-BURN SEEDS & DUAL POV INTERLUDE #1
// =========================================================================

=== a2_1_mira_arrival ===
# speaker:narrator # music:mira # sfx:door
The front door flies open before you even set down your mug. A blur of copper-auburn hair and teal jacket storms straight into the living room.
# speaker:mira # expr:excited
SURPRISE! Post-graduation summer freedom means I'm crashing at my favorite brother's place for a few days—wait.
# speaker:narrator
Mira skids to a halt beside the coffee table, green eyes locking onto Lumi curled up in a dry sweater on the sofa.
# speaker:mira # expr:mischievous
WHOA. Hold everything. Milo Moretti! Did you and Roxy break up?! Because if this adorable person is your new girlfriend, I am 100% upgrading my opinion of your taste!
# speaker:milo # expr:embarrassed # effect:set_belief:mira:lumi_relation:new_girlfriend # effect:fact:mira_visited:true
You freeze for one catastrophic second before your brotherly conscience catches up.
* [Correct her right away (keep alien secret): "Whoa, stop! Lumi is NOT my girlfriend—Roxy and I are still together. She's just a friend staying over."]
  # speaker:milo # expr:protective # effect:set_belief:mira:lumi_relation:just_guest # effect:set_belief:mira:girlfriend_corrected:true # effect:rel:mira:trust:+8
  # speaker:mira # expr:confused
  Oh! Wait, really? You're still with Roxy? Okay, fair—thanks for not letting me make it weird. Still, hi Lumi! I'm Mira!
  # speaker:lumi_light # expr:delighted
  Hello, Mira! You have very bright energy.
* [Correct Mira and let Lumi decide what to tell her.]
  # speaker:milo # expr:concerned
  We're not dating. She's our guest. Lumi, do you want to introduce yourself?
  # speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:set_belief:mira:lumi_relation:alien_friend # effect:set_belief:mira:girlfriend_corrected:true # effect:set_belief:mira:knows_alien:true # effect:rel:mira:trust:+12 # effect:rel:lumi:trust:+6 # effect:lumi_stability:+8
  I'm Lumi. And there's something else I'd rather tell you myself. I didn't grow up on Earth. Look, if you want.
  # speaker:narrator
  Lumi lifts her hair just long enough for Mira to see.
  # speaker:mira # expr:excited
  NO WAY. A real alien in Milo's living room?! Okay, my lips are sealed—and I am definitely taking you out for iced waffles!
* [Stall awkwardly: "Uh—it's complicated, Mira! I'll explain later, I promise!"]
  # speaker:milo # expr:tired # effect:rel:mira:trust:-4
  # speaker:mira # expr:mischievous
  "Complicated" is Milo-speak for "I'm panicking." Fine! I'll let you sweat while I make friends with your mysterious new girlfriend!
-
# speaker:narrator
Mira drops her backpack by the door and asks Lumi to join her in the kitchen.
# speaker:mira # expr:cheerful
If you need a bed, you can use my room upstairs. I'll take the couch while I'm here. Fair warning: the wardrobe sticks.
# effect:fact:lumi_guest_room_offered:true # effect:complete:a2_1_mira_arrival # effect:advance_time
-> END

=== a2_2_mira_lumi_friendship ===
# speaker:narrator # music:park
Afternoon sun filters through the park trees. Mira has talked Lumi into trying flaky croissants and rating every dog that trots past the bench.
# speaker:mira # expr:cheerful
See? Alderbrook isn't just rent and exams! It's warm pastries and golden retrievers with zero thoughts behind their eyes.
# speaker:lumi_light # expr:delighted
The yellow dog looked at Lumi and wagged its entire back half! Mira, being your friend feels very warm.
{lumi_stability < 45:
  # speaker:lumi_light # expr:flicker # sfx:lumi_flicker
  For a brief second, a gold glint crosses Lumi's eyes as she watches Mira's carefree laugh.
  # speaker:lumi_fire # expr:playful # effect:fact:fire_escalated_mira:true
  "You know, Mira... your brother plays life very safe. Ever wondered what a real road-trip summer feels like?"
  # speaker:mira # expr:surprised
  Whoa, Lumi—your voice got super cool all of a sudden! Wait, what?
  # speaker:lumi_light # expr:apologetic # effect:lumi_state:light
  Lumi blinks rapidly, blushing. "Ah—Lumi got carried away! Sorry!"
- else:
  {mira_knows_alien:
    # speaker:mira # expr:sincere
    Alien or human, you're stuck with me now, Lumi. Just don't tell Milo I'm nicer to you than to him.
  - else:
    # speaker:mira # expr:cheerful
    Honestly, hanging out with you is the highlight of my summer already, Lumi!
  }
}
# speaker:milo # expr:smiling # effect:rel:lumi:comfort:+8 # effect:lumi_stability:+8 # effect:rel:mira:closeness:+8 # effect:complete:a2_2_mira_lumi_friendship # effect:advance_time
Watching them laugh under the trees, you notice how much easier Lumi breathes when she feels genuinely included.
-> END

=== a2_3_luca_visit ===
# speaker:narrator # music:cafe
At the neighborhood café, Luca slides an espresso across the table, studying you with the dry skepticism of a four-year best friend.
# speaker:luca # expr:amused
You've checked your phone six times in ten minutes, Milo. I ran into Mira earlier. She said you have a guest who's learning her way around town.
{lumi_stability < 45:
  # speaker:narrator # music:lumi_fire
  Wait—why is Luca's collar straightened, and why is he staring thoughtfully at a gold-tinted napkin note beside his cup?
  # speaker:luca # expr:embarrassed # effect:fact:fire_escalated_luca:true
  Actually... I ran into your houseguest here earlier while you were busy. She's—weirdly captivating when she drops the shy act, man. Said we should grab late-night coffee sometime.
  # speaker:milo # expr:surprised
  Whoa—Luca, hold on! That wasn't—you have to stay careful around her when she's in that mood!
}
* {milo_knows_alien} [Take Lumi up on her offer to confide in Luca, in private.]
  # speaker:milo # expr:concerned # effect:set_belief:luca:lumi_relation:known_alien # effect:set_belief:luca:knows_alien:true # effect:rel:luca:trust:+12
  Lumi said I could tell you if I needed help. This stays between us: she's not from Earth.
  # speaker:luca # expr:surprised
  ...Wait. You're dead serious. Look at your face—you aren't joking. Okay. Breathe. I've got your back, Milo, just don't expect Roxy to buy a weak cover story.
* [Keep it vague: "She's a friend in a tough spot. Just trust me for a few days, Luca."]
  # speaker:milo # expr:neutral # effect:set_belief:luca:lumi_relation:trusted_guest # effect:rel:luca:trust:+4
  # speaker:luca # expr:calm
  Alright. I'll trust you—just don't let Roxy walk into a surprise.
-
# speaker:narrator
Before you leave, Luca casually hands you a paper bag from the café counter.
# speaker:luca # expr:calm
Oh—grab this iced hazelnut coffee for Mira if she's still at your place. She mentioned once last semester she liked it. No big deal.
# speaker:milo # expr:amused # effect:complete:a2_3_luca_visit # effect:advance_time
You take the cup without thinking twice. Classic thoughtful Luca—not even a hint that anything else is on his mind.
-> END

=== a2_4_mira_leaves ===
# speaker:narrator # music:home
Back at the apartment, Mira marches out of the hall with her backpack already zipped and slung over one shoulder.
# speaker:mira # expr:cheerful
Milo! I've made a decision. I'm going back to Mom's for a while! I'm bored, I miss my own bed, and Mom promised lasagna tonight.
# speaker:milo # expr:surprised
I thought you wanted to stay longer!
# speaker:mira # expr:mischievous
I changed my mind! Try to keep up, old man.
# speaker:lumi_light # expr:apologetic
But Mira was happy here. Did Lumi do something wrong?
# speaker:mira # expr:sincere
Mira offers a hug, and Lumi steps into it. "You didn't do anything wrong. I can love being here and still want to go home. I'll visit. And keep using the room, okay?"
# speaker:lumi_light # expr:reflective
...Oh. Humans are allowed to leave without stopping caring?
# speaker:milo # expr:smiling # sfx:door # effect:fact:mira_visiting:false # effect:fact:mira_voluntarily_left:true # effect:complete:a2_4_mira_leaves # effect:set_pov:mira # effect:advance_time
With a wave, Mira heads home on her own whim—and for a brief summer afternoon, the perspective shifts to Mira!
-> END

// =========================================================================
// DUAL POV — PLAYABLE MIRA INTERLUDE #1 (Ultra-Subtle Slow Burn!)
// =========================================================================

=== mira_interlude_1 ===
# speaker:narrator # music:mira # illustration:mira-interlude-one
[PLAYING AS MIRA MORETTI] After heading back to Mom's, you're enjoying post-graduation freedom at the Neighborhood Café when a familiar dark-blond head walks in.
# speaker:luca # expr:calm
Oh—hey, Mira. Didn't expect to see you this side of town. Still celebrating surviving high school?
# speaker:mira # expr:cheerful
Luca! Obviously—summer officially belongs to iced waffles and zero homework. Grab a seat!
# speaker:narrator
Luca sits across from you and, without asking, slides the sugar jar closer—then catches himself and laughs awkwardly, rubbing the back of his neck.
# speaker:luca # expr:amused
Sorry—habit. You always take two spoons when Milo isn't watching.
* [Tease him lightly: "Wait, since when do you memorize my coffee order, Adler?"]
  # speaker:mira # expr:mischievous # effect:rel:luca:mira_courage:+10
  # speaker:luca # expr:embarrassed
  I notice details! That's literally my only useful skill besides keeping Milo alive.
* [Stay totally breezy: "Haha, busted! How's Milo surviving without me raiding his fridge?"]
  # speaker:mira # expr:cheerful # effect:rel:luca:mira_courage:+6
  # speaker:luca # expr:calm
  He's... juggling a lot lately. Still glad you're having a good summer, Mira.
-
# speaker:narrator # effect:complete:mira_interlude_1 # effect:set_pov:milo # effect:set_act:3 # effect:advance_time
Just an ordinary, easy laugh between old acquaintances—nothing loud, nothing rushed. Meanwhile, back at Milo's apartment, Roxy's flight has just landed!
-> END

// =========================================================================
// ACT III — THE QUEEN RETURNS & THE BALANCE TEST
// =========================================================================

=== a3_1_roxy_returns ===
# speaker:narrator # music:roxy # sfx:door
Evening light turns the living room window amber. The lock turns, and Roxanne steps inside—pink-and-purple hair catching the lamp light, blonde roots at the crown, sharp grey eyes softening the instant she sees you.
# speaker:roxy # expr:affectionate
Hey, you. Did you survive without me, or did the kitchen catch fire?
# speaker:narrator
Then Roxy's gaze glides past your shoulder to the sofa, where Light Lumi is blinking politely over a mug of chamomile tea.
# speaker:roxy # expr:suspicious
...Milo. Who is sitting on our couch in that sweater?
# speaker:milo # expr:embarrassed
Uh—Roxy, this is Lumi! She's... my cousin. Visiting from overseas. Temporarily!
# speaker:roxy # expr:annoyed # effect:fact:roxy_away:false # effect:fact:roxy_returned:true # effect:set_belief:roxy:lumi_relation:overseas_cousin
Let me get this straight. While I was away, your "cousin from overseas" moved into your apartment.
* [Stay calm and promise a date: "I'm sorry I didn't warn you—let me take you to the café, just us."]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+8 # effect:rel:roxy:suspicion:-4 # effect:promise:roxy_cafe_date
  # speaker:roxy # expr:teasing
  Hmph. Smooth deflection, Moretti. Fine—you owe me coffee. Don't oversleep.
* [Get defensive: "She needed a place to crash, Roxy. Stop interrogating her."]
  # speaker:milo # expr:concerned # effect:rel:roxy:suspicion:+10 # effect:rel:roxy:jealousy:+8
  # speaker:roxy # expr:jealous
  I'm not interrogating her—I'm noticing how fast you just got defensive.
-
# speaker:narrator # effect:complete:a3_1_roxy_returns # effect:advance_time
The cousin cover has bought you time—barely. Keep both Roxy's trust and Lumi's stability from collapsing!
-> END

=== a3_2_same_couch ===
# speaker:narrator # music:home
You walk out of the kitchen to find Roxy and Lumi sharing the sofa, a fashion magazine open between them.
{lumi_stability < 45:
  # speaker:lumi_fire # expr:playful # music:lumi_fire # effect:lumi_state:fire # effect:fact:fire_escalated_roxy:true
  Wait—Lumi's eyes are glowing amber! Fire Lumi leans close to Roxy, casually resting her chin on her hand. "You know, Roxanne, Milo spends all his time panicking. You deserve someone who actually appreciates how dazzling you are."
  # speaker:roxy # expr:surprised
  Roxy blinks, genuinely flustered for once in her life. "Wh—hold on, why are your eyes golden?! And why am I not even mad right now?!"
  # speaker:lumi_light # expr:apologetic # effect:lumi_state:light
  Lumi shakes her head, snapping back to Light. "Ah! Lumi is sorry! Fire slips out when Lumi feels lonely!"
- else:
  # speaker:roxy # expr:teasing
  No, see, that shade of cream actually works on you—it's just two sizes too big because you stole Milo's laundry.
  # speaker:lumi_light # expr:delighted
  Roxy knows so much about colors! Lumi only chose this sweater because it felt like a cloud.
  # speaker:roxy # expr:confident
  Still not 100% buying the "overseas cousin" story... but you're weirdly sweet, Lumi.
}
* [Smile and join them: "Seeing you two get along is the best thing all week."]
  # speaker:milo # expr:smiling # effect:rel:roxy_lumi:rapport:+14 # effect:rel:roxy:affection:+6 # effect:rel:lumi:comfort:+6 # effect:lumi_stability:+10
  # speaker:roxy # expr:affectionate
  Don't get cocky, Milo. Go make us tea before I change my mind.
* [Tease Roxy gently: "Careful, Roxy—she might steal your fashion magazines instead."]
  # speaker:milo # expr:amused # effect:rel:roxy_lumi:rapport:+10 # effect:rel:roxy:trust:+5 # effect:lumi_stability:+6
  # speaker:lumi_light # expr:curious
  Are magazines stealable? Lumi will return them!
-
# speaker:narrator # effect:complete:a3_2_same_couch # effect:advance_time
The living room is calmer for now—but the truth is straining at the seams.
-> END

=== a3_3_fire_in_living_room ===
# speaker:narrator # music:lumi_fire
Tension spikes later. Roxy spots Lumi's strange metallic travel charm on the coffee table and demands real answers.
# speaker:roxy # expr:suspicious
No passport stamp, no luggage, and you didn't recognize Milo's hometown. Milo, stop staring at the floor.
# speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:lumi_state:flicker
Lumi's restraint frays—amber light sparks across her eyes, her skin shifts into pale lavender with subtle markings, and her hair cools to platinum.
# speaker:lumi_fire # expr:incisive # effect:lumi_state:fire
"You're working very hard to sound furious, Roxanne, when what you're actually afraid of is being the last person in the room to know the truth."
# speaker:roxy # expr:surprised
What just happened to your eyes?! And how do you—
# speaker:lumi_fire # expr:composed
I catch surface thoughts when emotions run loud. Not everything—I could be wrong. Would you like me to be?
* [Stand between them calmly: "Roxy, I lied about the cousin story. Don't take it out on Lumi—and Fire, ease off."]
  # speaker:milo # expr:protective # effect:set_belief:roxy:cousin_challenged:true # effect:set_belief:roxy:lumi_relation:suspicious_lie # effect:rel:roxy:trust:+8 # effect:rel:lumi:trust:+8 # effect:rel:roxy_lumi:rapport:+8 # effect:lumi_stability:+8
  # speaker:lumi_fire # expr:gentle
  Fair point, Milo. She's braver than she thinks.
  # speaker:roxy # expr:tired
  ...Fine. I'm furious at you for lying, Milo, not at her. You owe me the whole truth—soon.
* [Panic and placate Fire: "Please calm down, Fire—I'll do whatever you want, just don't blow our cover!"]
  # speaker:milo # expr:embarrassed # effect:fact:over_appeased_lumi:true # effect:set_belief:roxy:cousin_challenged:true # effect:set_belief:roxy:lumi_relation:suspicious_lie # effect:rel:roxy:jealousy:+10
  # speaker:lumi_fire # expr:playful
  Oh, Milo... careful making promises like that to someone like me.
-
# speaker:narrator # effect:lumi_state:light # effect:complete:a3_3_fire_in_living_room # effect:advance_time
After a long exhale, Light returns. The conversation is far from over.
-> END

=== a3_4_conflicting_claims ===
# speaker:narrator # music:home # sfx:phone
Your phone rings on speaker from Mira while Roxy is right across the kitchen counter!
# speaker:mira # expr:excited
(Phone) "Hey Milo! Tell Lumi I found that waffle recipe! Also—"
{mira_gf_corrected:
  # speaker:mira # expr:cheerful
  (Phone) "—tell her I'm glad she's staying as your friend even after I thought she was your new girlfriend when we met!"
- else:
  # speaker:mira # expr:mischievous
  (Phone) "—how's your mysterious 'new girlfriend' holding up?! Did you tell Roxy?!"
}
# speaker:roxy # expr:annoyed # effect:set_belief:roxy:cousin_challenged:true
"New girlfriend"?! Mira thought my boyfriend's "overseas cousin" was his new girlfriend?!
{luca_knows_alien:
  # speaker:luca # expr:serious
  Luca steps in from the hall with groceries: "No more stalling, Milo. Roxy deserves the real story, and I'll back you up."
}
* [Own the lie and let Lumi speak for herself.]
  # speaker:milo # expr:protective
  I lied about the cousin story. Lumi and I aren't having an affair. What you saw was real, but it's her story to tell.
  # speaker:lumi_light # expr:reflective # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien # effect:rel:roxy:trust:+14 # effect:rel:roxy:suspicion:-15 # effect:rel:lumi:trust:+8
  I'll tell you, Roxy. I'm not from Earth. I hid that because I didn't know how you'd react.
  # speaker:roxy # expr:surprised
  ...An alien. I was jealous of an actual extraterrestrial shapeshifter who likes chamomile tea?!
  # speaker:roxy # expr:tired
  Roxy lets out a stunned laugh. "I need a very strong latte and zero more lies from you, Milo Moretti."
* [Apologize and promise full honesty at the café]
  # speaker:milo # expr:concerned # effect:rel:roxy:trust:+6 # effect:rel:roxy:suspicion:-4
  # speaker:roxy # expr:suspicious
  At the café, Milo. No more dodging.
-
# speaker:narrator # effect:complete:a3_4_conflicting_claims # effect:set_pov:mira # effect:advance_time
Before Milo meets Roxy at the café, we check in with Mira for one pivotal afternoon!
-> END

// =========================================================================
// DUAL POV — PLAYABLE MIRA INTERLUDE #2 (Slow Burn Blooms — or Fire Interferes!)
// =========================================================================

=== mira_interlude_2 ===
# speaker:narrator # music:park # illustration:mira-interlude-two
[PLAYING AS MIRA MORETTI] Golden afternoon in University Park. You meet Luca by the pond—only this time, the air feels different.
{fire_escalated_luca:
  # speaker:luca # expr:tired
  Luca looks strangely distant, checking his phone every few seconds. "Sorry, Mira... I have to run. Someone's waiting for me at the station."
  # speaker:mira # expr:confused
  Wait—Luca? Are you okay? You've been totally distracted all week...
  # speaker:narrator # effect:complete:mira_interlude_2 # effect:set_pov:milo # effect:advance_time
  Something is seriously off with Luca—and Fire Lumi's influence is written all over it!
  -> END
}
  # speaker:luca # expr:crush
  Luca stops walking beside the bench, taking a quiet breath. "Hey, Mira... I talked to Milo first because I respect him, but I wanted to tell you directly."
  # speaker:mira # expr:surprised
  Wait—Adler? Why are you suddenly blushing like a tomato?
  # speaker:luca # expr:embarrassed # effect:set_belief:luca:disclosed_crush_to_milo:true
  "I've known you as Milo's sister for years, obviously—but lately I realized you're genuinely my favorite person to spend an afternoon with. Would you want to go on a real date with me? Zero pressure—we stay friends either way."
  * [As Mira — Accept warmly: "Honestly? It took you long enough, Adler. Yes—let's go on a real date!"]
    # speaker:mira # expr:cheerful # effect:fact:mira_luca_dating:true
    # speaker:luca # expr:supportive
    Luca's whole face lights up with a relieved, genuine smile. "Best answer I could've hoped for."
  * [As Mira — Decline gently & stay close friends: "Aw, Luca—I really adore you as a friend, and I don't want to mess that up. Still coffee buddies?"]
    # speaker:mira # expr:sincere # effect:fact:mira_luca_dating:false
    # speaker:luca # expr:calm
    Luca nods with quiet grace. "Always coffee buddies, Mira. Thanks for being honest with me."
-
  # speaker:narrator # effect:complete:mira_interlude_2 # effect:set_pov:milo # effect:advance_time
  Mira's choice is made—freely, on her own terms. Back to Milo and his conversation with Roxy at the café.
  -> END

=== a3_5_breathing_room ===
# speaker:narrator # music:cafe
A golden afternoon at the Neighborhood Café. Roxy stirs her latte without her campus-queen armor.
{
- roxy_date_promised and mem_overslept_roxy_date:
  # speaker:roxy # expr:annoyed
  You overslept earlier because you've been running yourself ragged, Milo! I was worried—glad you actually made it now.
- roxy_date_promised:
  # speaker:roxy # expr:tired # effect:fact:roxy_date_kept:true # effect:rel:roxy:affection:+10 # effect:rel:roxy:trust:+8
  Thanks for keeping our coffee date, Milo. With you, I didn't have to perform... so the thought of losing you made me panic.
- else:
  # speaker:roxy # expr:tired
  Thanks for coming to talk, Milo. With you, I didn't have to perform... so the thought of losing you made me panic.
}
# speaker:milo # expr:smiling
You're not losing me because I'm hiding things anymore, Roxy. I care about the real, tired-at-2pm version of you too.
# speaker:roxy # expr:affectionate
You're lucky you're cute, Moretti.
# speaker:narrator # effect:complete:a3_5_breathing_room # effect:set_act:4 # effect:advance_time
Act III complete. Act IV awaits back at the apartment—where every choice, gift, and balance decision comes home.
-> END

// =========================================================================
// ACT IV — CHOOSING A DIFFERENT NORMAL (4 STABILITY + 4 FIRE CHAOS ENDINGS)
// =========================================================================

=== a4_1_definitions_of_love ===
# speaker:narrator # music:quiet_night # illustration:act-four
Night settles over the city skyline. Lumi sits by the window, lamps casting warm amber pools across the rug.
# speaker:lumi_light # expr:reflective
Milo... on my world, desire is simple—like gravity. Here, humans separate wanting someone from trusting them, protecting them, and choosing them every morning.
# speaker:lumi_fire # expr:gentle # effect:lumi_state:fire
Lumi's eyes turn amber. "When I speak like this, people act like someone else has walked into the room. I remember every word either way."
# speaker:milo # expr:smiling
Whether you're quiet or bold... you're Lumi.
# speaker:lumi_light # expr:delighted # effect:lumi_state:light # effect:rel:lumi:affection:+10 # effect:rel:lumi:trust:+10
"I'm Lumi." ...Yes. I like how that sounds.
# speaker:narrator # effect:complete:a4_1_definitions_of_love # effect:advance_time
There is one more conversation to have.
-> END

=== a4_2_decision_about_truth ===
# speaker:narrator # music:home
Light fills the living room. Every promise, gift, and moment of balance—or neglect—has led right here.
// Layer C: Fire Lumi Escalation Check!
{lumi_stability < 40 and fire_escalated_luca:
  -> ending_fire_luca
}
{lumi_stability < 40 and fire_escalated_roxy:
  -> ending_fire_roxy
}
{lumi_stability < 40 and fire_escalated_mira:
  -> ending_fire_mira
}
{over_appeased_lumi and lumi_trust < 55:
  -> ending_fire_milo
}
{not roxy_knows_alien:
  # speaker:lumi_fire # expr:composed # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien
  "I'm from another world, Roxy." Lumi lets her golden antennae catch the sunlight. "I should have told you myself sooner."
  # speaker:roxy # expr:surprised
  ...Okay. Seeing it in broad daylight definitely settles the "cousin" debate.
}
# speaker:roxy # expr:confident
Alright, Milo. No more dodging. Tell us honestly what you want our future to look like.
# speaker:lumi_light # expr:reflective
Whatever we choose, Lumi wants it freely chosen—not instinct, not fear, not guilt.
* [Choose Roxy: "Roxy, I want to build our relationship right—with real honesty. And Lumi will always have a home with us."]
  -> ending_roxy
* {lumi_familiar} [Choose Lumi: "Roxy, you deserve someone who isn't torn. My heart is with Lumi—if she chooses me freely."]
  -> ending_lumi
* [Choose Chosen Family: "No romance pressure—just honest friendship, trust, and a home where Lumi belongs."]
  -> ending_chosen_family
* {lumi_familiar and roxy_lumi_rapport >= 30 and roxy_trust >= 55 and lumi_trust >= 50} [Choose All Three Together (Consensual Triad): "What if all three of us freely choose the same couch?"]
  -> ending_triad
* {fire_escalated_luca} [Witness Fire Lumi's Takeover: Follow Luca to the Station]
  -> ending_fire_luca
* {fire_escalated_roxy} [Witness Fire Lumi's Takeover: Roxy's Sudden Change of Heart]
  -> ending_fire_roxy
* {fire_escalated_mira} [Witness Fire Lumi's Takeover: Mira's Wild Summer Escape]
  -> ending_fire_mira
* {over_appeased_lumi} [Give In Completely to Fire Lumi]
  -> ending_fire_milo

=== ending_roxy ===
# speaker:roxy # expr:affectionate # music:roxy # effect:unlock_ending:roxy_romance # effect:complete:a4_3_resolution # illustration:ending-roxy
Roxy exhales, leaning against your shoulder. "Finally. Honest Milo is way better than panicking Milo."
# speaker:lumi_light # expr:delighted
Lumi beams over her tea. "Lumi is so happy for you both! And Roxy promised to teach me thrift-shopping!"
# speaker:narrator
Months later, your apartment is warm and honest; Roxy stays without suspicion, and Lumi visits for Sunday dinners.
{mira_luca_dating:
  # speaker:narrator
  And Mira and Luca are still happily going on weekend coffee dates!
}
# speaker:milo # expr:smiling
ENDING 1/8 UNLOCKED: Honest Hearts (Roxy Romance).
-> END

=== ending_lumi ===
# speaker:roxy # expr:tired # music:lumi_light # illustration:ending-lumi
Roxy nods quietly, brave and composed. "That hurts, Milo. But thank you for finally respecting me enough to tell the truth. Take care of him, Lumi."
# speaker:lumi_light # expr:delighted
By the sunset window, Lumi takes your hand—steady and bright. "Not gravity. Not instinct. I'm Lumi—and I choose you, Milo."
# speaker:milo # expr:smiling # effect:unlock_ending:lumi_romance # effect:complete:a4_3_resolution
ENDING 2/8 UNLOCKED: Choosing Gravity (Lumi Romance).
-> END

=== ending_chosen_family ===
# speaker:lumi_light # expr:delighted # music:home # effect:unlock_ending:chosen_family # effect:complete:a4_3_resolution # illustration:ending-chosen-family
"A family you don't have to earn with romance... Lumi didn't know Earth had that."
# speaker:roxy # expr:teasing
Roxy chuckles. "Look at Milo being mature for once. Permanent couch privileges for Lumi."
# speaker:milo # expr:smiling
ENDING 3/8 UNLOCKED: Different Worlds, Found Family (Friendship).
-> END

=== ending_triad ===
# speaker:roxy # expr:affectionate # music:home # illustration:ending-triad
Roxy blushes beneath her confident smirk. "I actually don't want to choose between keeping Milo and keeping you around, Lumi."
# speaker:lumi_fire # expr:gentle # effect:lumi_state:fire
"Then don't—on one condition: total honesty, clear boundaries, and nobody left out."
# speaker:lumi_light # expr:delighted # effect:lumi_state:light
Three mugs on the coffee table. Sunset light over the city. Three very different people who freely chose the same couch.
# speaker:milo # expr:smiling # effect:unlock_ending:consensual_triad # effect:complete:a4_3_resolution
ENDING 4/8 UNLOCKED: Different Worlds, Same Couch (Consensual Triad).
-> END

=== ending_fire_luca ===
# speaker:lumi_fire # expr:playful # music:lumi_fire # effect:lumi_state:fire # effect:unlock_ending:fire_luca # effect:complete:a4_3_resolution # illustration:ending-fire-luca
You find an empty sofa—and a note on the coffee table in neat, confident handwriting: "You were too busy to keep Light warm, Milo. Don't worry—your best friend is wonderfully attentive."
# speaker:narrator
At the night train platform, Fire Lumi laughs softly as a completely starstruck Luca carries two suitcases onto the coastal express—forgetting all about university and Mira.
# speaker:milo # expr:surprised
ENDING 5/8 UNLOCKED: The Best Friend Fall (Fire Lumi × Luca — Chaos Ending).
-> END

=== ending_fire_roxy ===
# speaker:lumi_fire # expr:incisive # music:lumi_fire # effect:lumi_state:fire # effect:unlock_ending:fire_roxy # effect:complete:a4_3_resolution # illustration:ending-fire-roxy
Your phone pings with a selfie from the airport lounge: Fire Lumi wearing sunglasses, and Roxy grinning beside her with two boarding passes!
{not roxy_knows_alien:
  # speaker:roxy # expr:surprised # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien
  (Text) "Lumi told me where she's from. Her explanation made a lot more sense than yours."
}
# speaker:roxy # expr:teasing
(Text) "You lied about having a cousin, Milo, so I'm borrowing your alien for a week in the sun. Feed yourself! 😘"
# speaker:milo # expr:tired
ENDING 6/8 UNLOCKED: Conquering the Queen (Fire Lumi × Roxy — Chaos Ending).
-> END

=== ending_fire_mira ===
# speaker:lumi_fire # expr:playful # music:lumi_fire # effect:lumi_state:fire # effect:unlock_ending:fire_mira # effect:complete:a4_3_resolution # illustration:ending-fire-mira
A chaotic voice note arrives from Mira over the roar of a convertible highway wind!
# speaker:mira # expr:excited
(Voice Note) "Milo! Don't freak out! Cool-Gold-Eyes Lumi said I needed a REAL post-graduation road trip! We're getting waffles in another city—love you, bye!!"
# speaker:milo # expr:surprised
ENDING 7/8 UNLOCKED: Wild Summer Escape (Fire Lumi × Mira — Chaos Ending).
-> END

=== ending_fire_milo ===
# speaker:lumi_fire # expr:confident # music:lumi_fire # effect:lumi_state:fire # effect:unlock_ending:fire_milo # effect:complete:a4_3_resolution # illustration:ending-fire-milo
Fire Lumi stretches across the sofa like royalty, amber eyes gleaming as you automatically set down her favorite tea.
# speaker:lumi_fire # expr:playful
"You tried so hard to appease me out of fear, Milo... and look how effortlessly you ended up right in the palm of my hand. Don't worry—I'll keep you very well entertained."
# speaker:milo # expr:embarrassed
ENDING 8/8 UNLOCKED: Captive of the Couch (Fire Lumi × Milo — Chaos Ending).
-> END

// =========================================================================
// LAYER B: STRICT TIMELINE-SAFE OBJECT INSPECTIONS & SMART DIALOGUE POOLS
// =========================================================================

=== inspect_sofa ===
{milo_knows_alien:
  # speaker:milo # expr:amused
  The legendary apartment sofa. It has survived university exams, Mira's snack raids, and at least one intergalactic identity crisis.
- else:
  {lumi_sheltered:
    # speaker:milo # expr:neutral
    The couch is made up for Lumi. I should give her some space.
  - else:
    # speaker:milo # expr:smiling
    My trusty living room sofa. Soft cushions, a coral pillow Roxy picked out, and plenty of memories of movie nights.
  }
}
-> END

=== inspect_tv ===
{lumi_house_rules_done:
  # speaker:milo # expr:amused
  A baking competition is playing on low volume. Lumi really did ask if the winner gets crowned ruler of the neighborhood.
- else:
  # speaker:milo # expr:neutral
  A baking competition is playing on low volume. Someone's soufflé just collapsed and the judges look devastated.
}
-> END

=== inspect_kitchen ===
# speaker:milo # expr:smiling
Coffee kettle, pasta, and a fridge with old sticky notes from Mira's past visits. Everything a twenty-year-old needs.
-> END

=== inspect_window ===
{lumi_sheltered:
  # speaker:milo # expr:neutral
  The city skyline stretches past the rooftops. Somehow the view feels warmer—and way more complicated—now that the apartment isn't empty.
- else:
  # speaker:milo # expr:neutral
  The city skyline stretches past the rooftops. Quiet morning out there; I wonder how Roxy's trip is going.
}
-> END

=== inspect_bookshelf ===
# speaker:milo # expr:tired
Half university textbooks I keep meaning to read, half comic books Luca lent me and never asked back.
-> END

=== inspect_pc ===
{lumi_sheltered:
  # speaker:milo # expr:amused
  My desk PC. Three unfinished lecture slides, a freelance client inbox, and one browser tab asking "how to explain a surprise houseguest calmly."
- else:
  # speaker:milo # expr:neutral
  My desk PC. Three unfinished lecture slides and a couple of freelance design gigs waiting for me.
}
-> END

=== inspect_notice_board ===
# speaker:milo # expr:neutral
Campus flyers for indie film night, coffee club, and quiet library sorting shifts for extra cash.
-> END

=== inspect_cafe_counter ===
# speaker:milo # expr:smiling
Fresh espresso and flaky croissants. Roxy's favorite spot for catching up—and Luca's favorite spot for lecturing me about deadlines.
-> END

=== inspect_park_bench ===
# speaker:milo # expr:smiling
A quiet wooden bench under the trees. Good place to catch my breath and lift my mood.
-> END

// =========================================================================
// SMART CONTEXTUAL DIALOGUE POOLS (Mood, Needs, State, Memories, Beliefs)
// =========================================================================

=== talk_lumi_casual ===
{not milo_knows_alien:
  # speaker:lumi_light # expr:shy
  The towel is nearly dry. Is there somewhere I should put it when I'm done?
  -> END
}
{lumi_state == "fire":
  # speaker:lumi_fire # expr:playful
  Checking up on me, Milo? Good instinct—keep me entertained and Light gets to stay in charge.
  -> END
}
{mem_gave_sweater_lumi:
  # speaker:lumi_light # expr:delighted
  Lumi still can't stop touching this cream sweater you bought! You remember what makes Lumi feel safe.
  -> END
}
{mood < 40 or rest < 35:
  # speaker:lumi_light # expr:apologetic
  Milo, your shoulders look heavy today... Sit by Lumi for a minute? Warm tea helps humans reset, right?
  -> END
}
{lumi_stability < 45:
  # speaker:lumi_light # expr:flicker # sfx:lumi_flicker
  Lumi is trying to keep Light steady, Milo... but it's getting harder when you're away so much.
  -> END
}
# speaker:lumi_light # expr:curious
{~Milo! Did you know toaster bread smells better than any star-ship ration?|Lumi practiced blinking at the exact human rhythm today!|Thank you for letting Lumi share your couch, Milo.}
-> END

=== talk_roxy_casual ===
{mem_gave_hairpin_roxy:
  # speaker:roxy # expr:affectionate
  Still wearing that silver hairpin you got me. Don't let it go to your head, Moretti.
  -> END
}
{mem_overslept_roxy_date:
  # speaker:roxy # expr:annoyed
  Still not letting you live down oversleeping on me, Milo. Fix your sleep schedule, seriously.
  -> END
}
{roxy_knows_alien:
  # speaker:roxy # expr:teasing
  Still wild that my boyfriend's "cousin" is from another galaxy. At least she has better manners than half of campus.
  -> END
}
{mood < 40:
  # speaker:roxy # expr:tired
  Hey—you look stressed, Milo. Sit down for five minutes before you collapse on me, okay?
  -> END
}
# speaker:roxy # expr:teasing
{~Look at you wandering around like you don't have a girlfriend waiting for attention.|You owe me a latte later, Moretti.|Honestly, your apartment is cozier than I admit.}
-> END

=== talk_mira_casual ===
{mem_gave_comic_mira:
  # speaker:mira # expr:excited
  I already read half that retro comic you bought me! You're officially my favorite sibling—by default, sure, still counts!
  -> END
}
{mira_knows_alien:
  # speaker:mira # expr:mischievous
  Still keeping our intergalactic houseguest top-secret, big bro! My lips are sealed!
  -> END
}
# speaker:mira # expr:cheerful
{~Hey big bro! Don't forget to actually eat real food today!|Post-graduation summer rules—bring snacks if you head to the mart!|You look way less stressed when you actually hang out with people, Milo.}
-> END

=== talk_luca_casual ===
{mem_gave_coffee_luca:
  # speaker:luca # expr:supportive
  That Brazilian roast you brought me is top-tier, Milo. Best thing you've bought all month.
  -> END
}
{luca_knows_alien:
  # speaker:luca # expr:serious
  Keeping my mouth shut about Lumi, man. Just make sure you're taking care of yourself too—rent and secrets are a heavy combo.
  -> END
}
{mem_worked_diner:
  # speaker:luca # expr:amused
  Heard you picked up a shift at the diner! Proud of you actually paying rent on time for once.
  -> END
}
# speaker:luca # expr:amused
{~Still surviving, Moretti? Let me know if you want coffee or life advice you'll ignore.|Don't burn yourself out—even you need sleep and decent food.|If you need cash fast, freelance gigs on your PC pay well when you nail the quality.}
-> END

// =========================================================================
// PHASE 3.5 — AUTONOMOUS NPC INITIATIVE KNOTS (EN)
// =========================================================================

=== init_lumi_shy ===
{not milo_knows_alien or not lumi_familiar: -> END}
# speaker:lumi_light # expr:shy
Um... Milo? Lumi didn't want to interrupt you, so Lumi waited right here...
{lumi_stability < 55:
  # speaker:lumi_light # expr:nervous
  Light feels a little thin today. Could we talk for a minute, or share some warm tea?
- else:
  # speaker:lumi_light # expr:curious
  Lumi was just watching the room and wondered what you were thinking about!
}
* [Spend a warm moment with her: "Hey, you're never interrupting me, Lumi."]
  # speaker:milo # expr:smiling # effect:rel:lumi:comfort:+10 # effect:lumi_stability:+12
  # speaker:lumi_light # expr:delighted
  Lumi's shoulders relax completely. "Thank you, Milo. That helps Light stay steady."
* [Gentle rain check: "Give me just a few minutes, Lumi—I'm right here."]
  # speaker:milo # expr:neutral # effect:lumi_stability:+3
  # speaker:lumi_light # expr:shy
  Okay! Lumi will go sit on the sofa for a bit.
-
-> END

=== init_lumi_fire ===
{not milo_knows_alien or not lumi_familiar: -> END}
# speaker:lumi_fire # expr:playful # music:lumi_fire
You didn't think I was going to stand quietly in the corner all day, did you, Milo?
* [Match her wit: "Honestly? Not for a second. Need tea or company?"]
  # speaker:milo # expr:amused # effect:rel:lumi:trust:+8 # effect:lumi_stability:+10
  # speaker:lumi_fire # expr:gentle
  Now that's the Milo I actually like talking to.
* [Try to rush past: "Not right now, Fire—I've got things to do."]
  # speaker:milo # expr:tired # effect:lumi_stability:-6
  # speaker:lumi_fire # expr:incisive
  Suit yourself. Just remember who else in this city loves good conversation.
-
-> END

=== init_roxy_direct ===
# speaker:roxy # expr:confident
Hey! Don't just walk past me like I'm part of the furniture, Milo.
{mood < 45:
  # speaker:roxy # expr:tired
  You look worn out, honestly. Are you eating and sleeping like a normal human, or do I have to supervise you?
- else:
  # speaker:roxy # expr:teasing
  Since we're both right here—how about you actually give your girlfriend five minutes of attention?
}
* [Smile and lean in: "Guilty. You've got my full attention, Roxy."]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+8 # effect:rel:roxy:trust:+5
  # speaker:roxy # expr:affectionate
  Better. Much better.
* [Quickly excuse yourself: "Give me five minutes, Roxy, I'm in the middle of something."]
  # speaker:milo # expr:embarrassed # effect:rel:roxy:suspicion:+4
  # speaker:roxy # expr:annoyed
  Five minutes, Moretti. I'm timing you.
-
-> END

=== init_luca_serious ===
# speaker:luca # expr:serious
Hey, Milo—hold up a second. You've got that "I'm juggling three fires at once" look on your face.
{luca_knows_alien:
  # speaker:luca # expr:concerned
  How's Lumi holding up? And more importantly, how are *you* holding up with rent and keeping secrets?
- else:
  # speaker:luca # expr:calm
  Just checking in, man. Don't forget to take a breather—grab a coffee or talk if something's on your mind.
}
* [Appreciate him: "Honestly, needed to hear that. Thanks, Luca."]
  # speaker:milo # expr:smiling # effect:rel:luca:trust:+8 # effect:rel:luca:loyalty:+6
  # speaker:luca # expr:supportive
  Anytime. That's what four years of friendship are for.
* [Brush it off with a joke: "I'm fine, Mom—just busy!"]
  # speaker:milo # expr:amused # effect:rel:luca:loyalty:+3
  # speaker:luca # expr:amused
  Keep telling yourself that, Moretti.
-
-> END

=== init_mira_spark ===
# speaker:mira # expr:excited
MILO! Stop everything—I just had a genius idea! Wait—first, are we out of snacks or are you hiding the good ones?
* [Laugh and chat with her: "Check the top shelf, chaos gremlin. What's the idea?"]
  # speaker:milo # expr:smiling # effect:rel:mira:closeness:+8 # effect:rel:mira:trust:+5
  # speaker:mira # expr:cheerful
  Aha! Knew it! And the idea was just making sure you aren't turning into a boring adult!
* [Tease her gently: "Tell me in ten minutes—let me finish my lap first!"]
  # speaker:milo # expr:amused # effect:rel:mira:closeness:+3
  # speaker:mira # expr:mischievous
  Fine, fine! I'll go raid the fridge while I wait!
-
-> END

=== storylet_dusk_window ===
# speaker: narrator
The last strip of light slides off the living room wall.
# speaker: lumi_light
There it is again. Wait... the light isn’t leaving. It’s just getting thinner.
* [Stay and watch with Lumi.]
    # speaker: milo
    Then let’s see how thin it can get.
    # speaker: lumi_light
    I like this. We don't have to say anything.
    # effect:rel:lumi:comfort:2
    -> END
* [Leave Lumi to watch.]
    # speaker: milo
    I’ll leave you the window.
    # speaker: lumi_light
    Thanks. I think I want to watch the last bit on my own.
    -> END

=== storylet_morning_sounds ===
# speaker: narrator
The fridge hums, then clicks off. For a moment, the apartment sounds different.
# speaker: mira
There! Did you hear that? It finally stopped.
# speaker: lumi_light
Now I can hear the street. I thought the room had gone quiet, but it hasn't.
* [Listen with them for a moment.]
    # speaker: milo
    Let's see what else we can hear.
    # speaker: mira
    A car, someone on the stairs... and absolutely no coffee being made. Tragic.
    # speaker: lumi_light
    I like this little game.
    -> END
* [Tell them you need to get going.]
    # speaker: milo
    I'll leave you two to it. I've got things to do.
    # speaker: mira
    Go on, then. We'll keep the soundtrack going.
    # speaker: lumi_light
    See you later, Milo.
    -> END

=== storylet_luca_coffee_break ===
# speaker: narrator
Luca turns his cup by its handle, studying the little ring it has left on the table.
# speaker: luca
I came here to stop thinking about my notes. So far I've made a list of things I need to think about later.
* [Ask him to take a proper break.]
    # speaker: milo
    Five minutes. No lists, no studying.
    # speaker: luca
    An appointment with absolutely nothing. I can manage that.
    -> END
* [Wish him a quiet afternoon.]
    # speaker: milo
    I'll leave you to your coffee. Enjoy the quiet.
    # speaker: luca
    Thanks. I'll try not to make a list of reasons to enjoy it.
    -> END

=== storylet_mira_photo_walk ===
# speaker: narrator
Mira crouches beside the path, aiming her camera at a crooked shadow.
# speaker: mira
Look! The bench has a shadow that looks like a ridiculously long dog.
* [Suggest a name for the photo.]
    # speaker: milo
    The Longest Dog in Alderbrook.
    # speaker: mira
    YES. Straight into my very serious collection of extremely important photographs.
    -> END
* [Let her finish taking the photo.]
    # speaker: milo
    I'll leave you to capture your masterpiece.
    # speaker: mira
    Thanks! It might run away if the sun moves.
    -> END

=== storylet_shared_kettle ===
# speaker: narrator
Later that morning, the kettle clicks again. Lumi looks up before either of you can say a word.
# speaker: lumi_light
I know that one. The water’s ready.
# speaker: mira
Exactly. How strong do you want yours?
* [Let Lumi choose how to make her tea.]
    # speaker: milo
    You could start with a little and see how you like it.
    # speaker: lumi_light
    A little, then. I can always make it stronger.
    -> END
* [Leave them to make their tea.]
    # speaker: milo
    I’ll leave you both to it.
    # speaker: lumi_light
    See you in a bit.
    -> END
