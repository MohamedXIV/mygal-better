// =========================================================================
// MYGAL — Complete Authored Ink Narrative (English)
// Canon-strict: Light Romantic Comedy, 4 Acts, 4 Hopeful Ending Families
// Strict separation of Objective World Truth vs Per-Character Beliefs
// =========================================================================

VAR act = 1
VAR day = 1
VAR lumi_state = "light"
VAR mira_knows_alien = false
VAR mira_gf_corrected = false
VAR roxy_believes_cousin = false
VAR roxy_cousin_challenged = false
VAR roxy_knows_alien = false
VAR luca_knows_alien = false
VAR luca_disclosed_crush = false
VAR mira_luca_dating = false
VAR roxy_date_kept = false
VAR roxy_affection = 65
VAR roxy_trust = 60
VAR lumi_affection = 40
VAR lumi_trust = 40
VAR roxy_lumi_rapport = 20

-> a1_1_ordinary_day

=== a1_1_ordinary_day ===
# speaker:narrator # music:home
Morning sunlight spills across the living room rug. Your apartment is a little cluttered, a little warm, and completely yours.
# speaker:milo # expr:smiling
Coffee's on, lectures don't start for an hour, and Roxy's still away on her trip for a few more days. Honestly? Not a bad Tuesday.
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
Before you can pocket your phone, another text arrives from Luca: "Meeting at the courtyard or café later? And yes, I know you haven't started the reading."
# speaker:milo # expr:neutral # effect:complete:a1_1_ordinary_day # effect:journal:explore_start
Alright. Walk around the apartment, check your phone, or head out to the campus courtyard or café to catch up with Luca.
-> END

=== a1_2_lumi_arrival ===
# speaker:narrator # music:lumi_light # sfx:door
By evening, a soft knock—hesitant, almost apologetic—taps at your apartment door. Standing in the hallway light is a petite young woman in an oversized cream sweater, looking completely lost.
# speaker:lumi_light # expr:nervous
Um... excuse me. Is this a safe place to rest? The lights outside were very loud, and—oh. You're tall.
# speaker:milo # expr:surprised
Uh—hey? Are you okay? Do you need to call someone? Wait... are your ears—
# speaker:lumi_light # expr:shy
Ah! Lumi forgot to tuck them properly. Please don't shout. Humans shout when shapes don't match their expectations.
# speaker:milo # expr:surprised
Hold on. "Humans"? Did you just say humans like you're... not one?
# speaker:lumi_light # expr:apologetic # sfx:lumi_flicker
For half a second, her violet eyes catch a faint golden glint, and the air around her hair shimmers like heat over summer asphalt—then settles right back into soft warmth.
# speaker:lumi_light # expr:reflective # effect:fact:lumi_sheltered:true # effect:fact:milo_knows_alien:true
I am an adult traveler from... somewhere quite far from here. I turned down most of my mind and abilities because I just wanted a quiet, gentle life. My name is Lumi.
* [Invite her inside warmly: "Come in, Lumi. Let's get you some tea first."]
  # speaker:milo # expr:smiling # effect:rel:lumi:trust:+10 # effect:rel:lumi:comfort:+10
  # speaker:lumi_light # expr:delighted
  Tea? Warm leaves in water? Lumi would like that very much. Thank you, Milo.
* [Stay cautious but kind: "You can stay tonight, but we need ground rules."]
  # speaker:milo # expr:concerned # effect:rel:lumi:trust:+5 # effect:rel:lumi:comfort:+4
  # speaker:lumi_light # expr:neutral
  Ground rules sound very reasonable. Lumi promises not to break your furniture or your local physics.
-
# speaker:narrator # effect:complete:a1_2_lumi_arrival # effect:advance_time
And just like that, while your actual girlfriend Roxy is out of town, you are sheltering an extraterrestrial houseguest. She is not your cousin. She is not your girlfriend. She is just Lumi—and she's already admiring your sofa.
-> END

=== a1_3_house_rules ===
# speaker:narrator # music:home
The next morning, Lumi is sitting cross-legged on the living room sofa, studying the TV remote as if it were a diplomatic treaty.
# speaker:lumi_light # expr:curious
Milo, why do the tiny people inside this glass box argue so loudly about baking cakes?
# speaker:milo # expr:amused
Because human television runs on drama and butter. Look—we should figure out sleeping arrangements and snacks while you're staying here. You can take my bed and I'll crash on the sofa, or vice versa.
# speaker:lumi_light # expr:shy
Lumi likes the sofa! It is very soft and smells like coffee and sunshine. Also... there is something you should know.
# speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:lumi_state:flicker
Her posture straightens a fraction. For a heartbeat, her violet eyes flash warm gold, and her voice drops into effortless, razor-sharp poise.
# speaker:lumi_fire # expr:composed
When I keep myself dialled down to "Light," I stay gentle and simple. If I get too stressed, hungry, or overstimulated, the restraint slips—and you get me instead.
# speaker:milo # expr:surprised
Whoa. Okay. Same person, different... volume knob?
# speaker:lumi_light # expr:apologetic # effect:lumi_state:light
The gold fades, and she hugs her sweater sleeves again, blushing softly.
# speaker:lumi_light # expr:nervous
Sometimes Lumi calls her "Bad Lumi." She's much smarter than Lumi right now, and a little too bold... even though we share memories. Please don't be scared of us.
* [Reassure her: "Hey, neither side of you scares me. Just tell me when you need rest."]
  # speaker:milo # expr:smiling # effect:rel:lumi:trust:+8 # effect:rel:lumi:affection:+6
  # speaker:lumi_light # expr:delighted
  You're very easy to breathe around, Milo.
* [Keep it light: "As long as 'Fire' doesn't eat all my pasta, we're good."]
  # speaker:milo # expr:amused # effect:rel:lumi:comfort:+8
  # speaker:lumi_light # expr:curious
  Pasta? Oh! Lumi makes no promises about pasta.
-
# speaker:narrator # effect:complete:a1_3_house_rules # effect:set_act:2 # effect:advance_time
Act I complete. Your apartment feels livelier already—just in time for an unexpected family visit.
-> END

=== a2_1_mira_arrival ===
# speaker:narrator # music:mira # sfx:door
The front door flies open before you even finish setting down your mug. A blur of copper-auburn hair and teal jacket storms straight into the living room.
# speaker:mira # expr:excited
SURPRISE! Post-graduation summer freedom means I'm crashing at my favorite brother's place for a few days—wait.
# speaker:narrator
Mira skids to a halt beside the coffee table, green eyes locking onto Lumi curled up in your oversized sweater on the sofa.
# speaker:mira # expr:mischievous
WHOA. Hold everything. Milo Moretti! Did you and Roxy break up?! Because if this adorable person is your new girlfriend, I am 100% upgrading my opinion of your taste!
# speaker:lumi_light # expr:curious
"Girlfriend"? Lumi is—
# speaker:milo # expr:embarrassed # effect:set_belief:mira:lumi_relation:new_girlfriend
Milo freezes for one catastrophic second—long enough for Mira to beam triumphantly—before his brotherly conscience immediately catches up with him.
* [Correct her right away (keep alien secret): "Whoa, stop! Lumi is NOT my girlfriend—Roxy and I are still together. She's just a friend staying over."]
  # speaker:milo # expr:protective # effect:set_belief:mira:lumi_relation:just_guest # effect:set_belief:mira:girlfriend_corrected:true # effect:rel:mira:trust:+8
  # speaker:mira # expr:confused
  Oh! Wait, really? You're still with Roxy? Okay, fair—thanks for not letting me make it weird. Still, hi Lumi! I'm Mira, Milo's much cooler younger sister!
  # speaker:lumi_light # expr:delighted
  Hello, Mira! You have very bright energy.
* [Trust Mira with the real truth: "Mira, sit down. She's not my girlfriend. She's... actually not from Earth."]
  # speaker:milo # expr:concerned # effect:set_belief:mira:lumi_relation:alien_friend # effect:set_belief:mira:girlfriend_corrected:true # effect:set_belief:mira:knows_alien:true # effect:rel:mira:trust:+12 # effect:rel:lumi:trust:+6
  # speaker:lumi_light # expr:flicker # sfx:lumi_flicker
  Lumi hesitantly lets her golden antennae shimmer into view for two seconds. Mira stares, blinks once, and grins ear to ear.
  # speaker:mira # expr:excited
  NO WAY. A real alien in Milo's living room?! Okay, my lips are sealed—and I am definitely taking you out for iced waffles!
* [Stall awkwardly: "Uh—it's complicated, Mira! I'll explain later, I promise!"]
  # speaker:milo # expr:tired # effect:rel:mira:trust:-4
  # speaker:mira # expr:mischievous
  "Complicated" is Milo-speak for "I'm panicking." Fine! I'll let you sweat while I make friends with your mysterious new girlfriend!
-
# speaker:narrator # effect:complete:a2_1_mira_arrival # effect:advance_time
Mira drops her backpack by the hallway and immediately pulls Lumi toward the kitchen to raid your snacks.
-> END

=== a2_2_mira_lumi_friendship ===
# speaker:narrator # music:park
Afternoon sun filters through the park trees. Mira has somehow talked Lumi into trying three different pastries and ranking every dog that walks past the bench.
# speaker:mira # expr:cheerful
See? Earth isn't just rent and exams! It's flaky croissants and golden retrievers with zero thoughts behind their eyes.
# speaker:lumi_light # expr:delighted
The yellow dog looked at Lumi and wagged its entire back half! Mira, being your friend feels very warm.
{mira_knows_alien:
  # speaker:mira # expr:sincere
  Hey—alien or human, you're stuck with me now, Lumi. Just don't tell Milo I'm nicer to you than to him.
- else:
  {mira_gf_corrected:
    # speaker:mira # expr:cheerful
    Glad Milo cleared up the whole girlfriend thing, honestly. Being friends without weird Roxy drama is way better!
  - else:
    # speaker:mira # expr:mischievous
    Still think Milo's hiding something about you and Roxy, by the way! Are you sure you aren't secretly his new girlfriend?
    * [Clarify now: "Seriously, Mira—Lumi isn't my girlfriend. Roxy and I never broke up."]
      # speaker:milo # expr:concerned # effect:set_belief:mira:lumi_relation:just_guest # effect:set_belief:mira:girlfriend_corrected:true # effect:rel:mira:trust:+6
      # speaker:mira # expr:surprised
      Okay, okay, I believe you! Sheesh, you really hate lying to me, huh?
    * [Change the subject to pastries]
      # speaker:milo # expr:embarrassed
      Look, another golden retriever!
  }
}
# speaker:milo # expr:smiling # effect:rel:lumi:comfort:+8 # effect:rel:mira:closeness:+8 # effect:complete:a2_2_mira_lumi_friendship # effect:advance_time
Watching Mira and Lumi laugh on the park bench, you realize this is the first time Lumi hasn't looked worried about belonging.
-> END

=== a2_3_luca_visit ===
# speaker:narrator # music:cafe
At the neighborhood café, Luca slides a fresh espresso across the table, studying you with the calm skepticism of a best friend of four years.
# speaker:luca # expr:amused
You've checked your phone six times in ten minutes, Milo. And when I stopped by your building yesterday, I saw a blonde girl I've never met watering your plants.
# speaker:milo # expr:embarrassed
It's... not what it looks like, Luca. I'm not cheating on Roxy.
# speaker:luca # expr:serious
I know you, man. You're terrible at lying, which is actually comforting right now. Still—if you're in over your head, tell me.
* [Confide the alien truth to Luca: "You're going to think I lost my mind, but Lumi isn't human."]
  # speaker:milo # expr:concerned # effect:set_belief:luca:lumi_relation:known_alien # effect:set_belief:luca:knows_alien:true # effect:rel:luca:trust:+12
  # speaker:luca # expr:surprised
  ...Wait. You're dead serious. Look at your face—you actually aren't joking. Okay. Breathe. I've got your back, Milo, just don't expect Roxy to buy a weak cover story.
* [Keep it vague: "She's a friend in a tough spot. Just trust me for a few days, Luca."]
  # speaker:milo # expr:neutral # effect:set_belief:luca:lumi_relation:trusted_guest # effect:rel:luca:trust:+4
  # speaker:luca # expr:calm
  Alright. I'll trust you—on the condition you don't let Roxy blindsidedly walk into a disaster.
-
# speaker:narrator
Luca pauses, stirring his coffee a little too carefully. His composure flickers into rare awkwardness.
# speaker:luca # expr:crush # effect:set_belief:luca:disclosed_crush_to_milo:true
Hey... completely unrelated topic. Has Mira been seeing anyone since she graduated?
# speaker:milo # expr:surprised
Wait. Why are you asking?
# speaker:luca # expr:embarrassed
Okay, there might be a reason. I've known her as your loud younger sister since high school, obviously—nothing weird—it's just... lately I realized how genuinely funny and sharp she is. And you're my best friend, so I didn't want to go behind your back.
* [Respectful big-brother stance: "She's my sister, so I care—but it's her choice. Talk to her honestly, and don't treat it like a game."]
  # speaker:milo # expr:protective # effect:rel:luca:loyalty:+10 # effect:rel:luca:mira_courage:+12
  # speaker:luca # expr:supportive
  Wouldn't dream of treating it like a game. Thanks, Milo. Really.
* [Tease him warmly: "You're asking my permission? Bold move, Adler. Just don't make it awkward if she says no."]
  # speaker:milo # expr:amused # effect:rel:luca:loyalty:+6 # effect:rel:luca:mira_courage:+8
  # speaker:luca # expr:amused
  Fair. I can handle a graceful rejection. Probably.
-
# speaker:narrator # effect:complete:a2_3_luca_visit # effect:advance_time
Luca's honesty reminds you how lucky you are to have him in your corner.
-> END

=== a2_4_mira_leaves ===
# speaker:narrator # music:home
Back at the apartment the next morning, Mira marches out of the hall with her backpack already zipped and slung over one shoulder.
# speaker:mira # expr:cheerful
Milo! I've made a decision.
# speaker:milo # expr:amused
Should I check my bank account?
# speaker:mira # expr:excited
I'm going back to Mom's for a while! I'm bored, I miss my own bed, and Mom promised to make lasagna tonight.
# speaker:milo # expr:surprised
Yesterday you said you wanted to stay another week.
# speaker:mira # expr:mischievous
That was yesterday! Try to keep up, old man.
# speaker:lumi_light # expr:nervous
Lumi looks up from the sofa, fingers twisting the sleeve of her sweater.
# speaker:lumi_light # expr:apologetic
But Mira was happy here. Did Lumi do something wrong?
# speaker:mira # expr:sincere
Mira immediately steps over and gives Lumi a warm, quick hug.
# speaker:mira # expr:cheerful
No, silly! I can love being here and still want to go somewhere else. I'll text you all the time, okay?
# speaker:lumi_light # expr:reflective
...Oh. Humans are allowed to leave without stopping caring?
# speaker:milo # expr:smiling
She usually doesn't even ask permission. Text me when you get to Mom's, Mira—seriously.
# speaker:narrator # sfx:door # effect:fact:mira_visiting:false # effect:fact:mira_voluntarily_left:true # effect:complete:a2_4_mira_leaves # effect:set_act:3 # effect:advance_time
With a wave and a slammed door, Mira heads home on her own whim. The apartment goes quiet again—just hours before your phone lights up with a message from Roxy: "Flight landed early. Coming over tonight. Miss you."
-> END

=== a3_1_roxy_returns ===
# speaker:narrator # music:roxy # sfx:door
Evening light turns the living room window amber. The lock turns, and Roxanne steps inside—pink-and-purple hair catching the lamp light, blonde roots peeking at the crown, sharp grey eyes softening the instant she sees you.
# speaker:roxy # expr:affectionate
Hey, you. Did you survive without me, or did the kitchen catch fire?
# speaker:milo # expr:smiling
Welcome back, Roxy. I missed you—
# speaker:narrator
Then Roxy's gaze glides past your shoulder to the sofa, where Light Lumi is blinking politely over a mug of chamomile tea.
# speaker:roxy # expr:suspicious
...Milo. Who is sitting on our couch in your sweater?
# speaker:milo # expr:embarrassed
Uh—Roxy, this is Lumi! She's... my cousin. Visiting from overseas. Temporarily!
# speaker:roxy # expr:annoyed # effect:fact:roxy_away:false # effect:fact:roxy_returned:true # effect:set_belief:roxy:lumi_relation:overseas_cousin
Let me get this straight. While I was away, your "cousin from overseas" moved into your apartment. A cousin you never once mentioned in a year of dating.
# speaker:lumi_light # expr:curious
Roxy seems very good at asking questions.
# speaker:milo # expr:tired
You have no idea.
* [Stay calm and affectionate: "I'm sorry I didn't warn you—it was last-minute. Let me take you to the café tomorrow, just us."]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+8 # effect:rel:roxy:suspicion:-4 # effect:promise:roxy_cafe_date
  # speaker:roxy # expr:teasing
  Hmph. Smooth deflection, Moretti. Fine—you owe me coffee and my favorite booth tomorrow. Don't forget.
* [Get defensive: "She needed a place to crash, Roxy. You don't have to interrogate her."]
  # speaker:milo # expr:concerned # effect:rel:roxy:suspicion:+10 # effect:rel:roxy:jealousy:+8
  # speaker:roxy # expr:jealous
  I'm not interrogating her—I'm noticing how fast you just got defensive. We're talking about this later.
-
# speaker:narrator # effect:complete:a3_1_roxy_returns # effect:advance_time
Roxy sets her overnight bag down with queen-bee composure, though her eyes linger on Lumi. The cousin story has bought you time—barely.
-> END

=== a3_2_same_couch ===
# speaker:narrator # music:home
Two days later, you walk out of the kitchen to find an unexpected sight: Roxy and Light Lumi sharing the sofa, a fashion magazine open between them.
# speaker:roxy # expr:teasing
No, see, that shade of cream actually works on you—it's just two sizes too big because you stole Milo's laundry.
# speaker:lumi_light # expr:delighted
Roxy knows so much about colors and fabrics! Lumi only chose this sweater because it felt like a cloud.
# speaker:roxy # expr:tired
Roxy pauses, rubbing the faint dark shadow under her grey eyes, her sharp public armor slipping into something gentler.
# speaker:roxy # expr:confident
Look... I'm still not 100% buying Milo's "overseas cousin" timeline. You don't even sound like his family. But you're weirdly sweet, Lumi. Just don't try to steal my boyfriend, okay?
# speaker:lumi_light # expr:shy
Lumi wouldn't steal anyone. People aren't spoons.
* [Smile and join them: "Honestly, seeing you two get along is the best thing all week."]
  # speaker:milo # expr:smiling # effect:rel:roxy_lumi:rapport:+14 # effect:rel:roxy:affection:+6 # effect:rel:lumi:comfort:+6
  # speaker:roxy # expr:affectionate
  Don't get cocky, Milo. Now go make us tea before I change my mind.
* [Tease Roxy gently: "Careful, Roxy—she might steal your fashion magazines instead."]
  # speaker:milo # expr:amused # effect:rel:roxy_lumi:rapport:+10 # effect:rel:roxy:trust:+5
  # speaker:lumi_light # expr:curious
  Are magazines stealable? Lumi will return them!
-
# speaker:narrator # effect:complete:a3_2_same_couch # effect:advance_time
For a warm, funny hour, the living room feels less like a battlefield and more like home.
-> END

=== a3_3_fire_in_living_room ===
# speaker:narrator # music:lumi_fire
That evening, the tension spikes. Roxy spots a strange metallic travel charm Lumi left on the coffee table—and starts asking pointed questions about passports and flights.
# speaker:roxy # expr:suspicious
No passport stamp, no luggage, and you didn't recognize the name of Milo's own hometown. Milo, stop staring at the floor.
# speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:lumi_state:flicker
Lumi's shoulders tense. Her restraint frays—a warm amber glint sparks across her eyes, her skin shifts into pale lavender with subtle glowing markings, and her honey hair cools to platinum.
# speaker:lumi_fire # expr:playful # effect:lumi_state:fire
Fire Lumi leans back against the sofa cushions with effortless, startling poise.
# speaker:roxy # expr:surprised
Whoa—hold on! What on earth just happened to your eyes?! And your—are you wearing contacts?!
# speaker:lumi_fire # expr:incisive
You're working very hard to sound furious, Roxanne, when what you're actually afraid of is being the last person in the room to know the truth.
# speaker:roxy # expr:jealous
Excuse me?! How do you—
# speaker:lumi_fire # expr:composed
I catch surface thoughts when emotions run loud. Not everything—I could be wrong. Would you like me to be?
# speaker:milo # expr:concerned
Okay! Everybody breathe! Fire—please don't poke her defenses. Roxy, she isn't trying to hurt you.
* [Stand between them calmly and protect both: "Roxy, I'm the one who lied about the cousin story. Don't take it out on Lumi—and Fire, ease off the mind-reading."]
  # speaker:milo # expr:protective # effect:set_belief:roxy:cousin_challenged:true # effect:set_belief:roxy:lumi_relation:suspicious_lie # effect:rel:roxy:trust:+8 # effect:rel:lumi:trust:+8 # effect:rel:roxy_lumi:rapport:+8
  # speaker:lumi_fire # expr:gentle
  Fair point, Milo. She's braver than she thinks, anyway.
  # speaker:roxy # expr:tired
  ...Fine. I'm furious at you for lying, Milo, not at her for existing. But you owe me the whole truth—soon.
* [Focus on calming Lumi down first: "Hey, Lumi—you're safe. You don't need your armor up in here."]
  # speaker:milo # expr:concerned # effect:set_belief:roxy:cousin_challenged:true # effect:set_belief:roxy:lumi_relation:suspicious_lie # effect:rel:lumi:affection:+10 # effect:rel:roxy:jealousy:+6
  # speaker:lumi_fire # expr:thoughtful
  Armor. Hmm. You're getting sharper, Milo.
-
# speaker:narrator # effect:lumi_state:light # effect:complete:a3_3_fire_in_living_room # effect:advance_time
After a long exhale, the golden glint settles back into Light Lumi's soft violet eyes. The secret is cracked wide open—now it's only a matter of how honestly you face it.
-> END

=== a3_4_conflicting_claims ===
# speaker:narrator # music:home # sfx:phone
The next afternoon, all the loose threads tangle at once. Your phone buzzes with a speakerphone call from Mira while Roxy is right across the kitchen counter!
# speaker:mira # expr:excited
(Phone) "Hey Milo! Tell Lumi I found that waffle recipe! Also—"
{mira_gf_corrected:
  # speaker:mira # expr:cheerful
  (Phone) "—tell her I'm glad she's staying as your friend even after I thought she was your new girlfriend on day one! Haha!"
- else:
  # speaker:mira # expr:mischievous
  (Phone) "—how's your mysterious 'new girlfriend' holding up?! Did you finally tell Roxy?!"
}
# speaker:roxy # expr:suspicious # effect:set_belief:roxy:cousin_challenged:true
Roxy sets her coffee mug down with terrifying precision.
# speaker:roxy # expr:annoyed
"New girlfriend"? Mira thought my boyfriend's "overseas cousin" was his new girlfriend?!
{luca_knows_alien:
  # speaker:narrator
  Just then, Luca knocks and steps in with groceries—immediately reading the room.
  # speaker:luca # expr:serious
  Alright, Milo. No more stalling. Roxy deserves the real story, and I'll back you up if she thinks you've lost your mind.
}
* [Come completely clean to Roxy right now: "Roxy, sit down. Lumi is not my cousin and she was never a secret affair. She's an alien—what you saw last night was real."]
  # speaker:milo # expr:protective # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien # effect:rel:roxy:trust:+14 # effect:rel:roxy:suspicion:-15 # effect:rel:lumi:trust:+8
  # speaker:roxy # expr:surprised
  ...An alien. You're telling me I was jealous of an actual extraterrestrial shapeshifter who likes chamomile tea?!
  # speaker:lumi_light # expr:apologetic
  Lumi is very sorry for causing trouble between you and Milo, Roxy.
  # speaker:roxy # expr:tired
  Roxy lets out a stunned, breathless laugh and rubs her forehead. "Okay. I need a minute, a very strong latte, and zero more lies from you, Milo Moretti."
* [Apologize for the lies first, promise full honesty tonight: "I messed up the cover stories, Roxy. I wasn't cheating—I was trying to protect Lumi. Let me show you everything tonight."]
  # speaker:milo # expr:concerned # effect:rel:roxy:trust:+6 # effect:rel:roxy:suspicion:-4
  # speaker:roxy # expr:suspicious
  Tonight, Milo. No more dodging.
-
# speaker:narrator # effect:complete:a3_4_conflicting_claims # effect:advance_time
The tangled cover stories are finally out in the open. Take a breather at the café, campus, or apartment before the final chapter begins.
-> END

=== a3_5_breathing_room ===
# speaker:narrator # music:cafe
A quiet golden afternoon gives everyone room to breathe. At the café, Roxy stirs her latte without her usual campus-queen armor, while Luca waves from a nearby table with Mira visiting for coffee!
# speaker:roxy # expr:tired # effect:fact:roxy_date_kept:true # effect:rel:roxy:affection:+10 # effect:rel:roxy:trust:+8
Thanks for keeping our coffee date, Milo. Look—I know I get possessive. When people admire me on campus, they only like the shiny version. With you, I didn't have to perform... so the thought of losing you made me panic.
# speaker:milo # expr:smiling
You're not losing me because I'm hiding things anymore, Roxy. I care about the real, tired-at-2pm version of you too.
# speaker:roxy # expr:affectionate
You're lucky you're cute, Moretti.
# speaker:narrator
Across the café, Mira and Luca are laughing over two iced drinks. Mira catches your eye and grins, giving you a tiny thumbs-up.
{luca_disclosed_crush:
  # speaker:mira # expr:sincere # effect:fact:mira_luca_dating:true
  (Text from Mira) "Okay fine, Adler actually asked me out like a total gentleman and I said yes! Don't make it weird, big bro 😉"
}
# speaker:narrator # effect:complete:a3_5_breathing_room # effect:set_act:4 # effect:advance_time
Act III complete. The air is clearer, the jokes come easier, and Act IV awaits back at the apartment.
-> END

=== a4_1_definitions_of_love ===
# speaker:narrator # music:quiet_night
Night settles over the city skyline outside the living room window. Lamps cast warm amber pools across the rug. Lumi sits by the window, shifting gently between Light's softness and Fire's sharp clarity.
# speaker:lumi_light # expr:reflective
Milo... on my world, desire is simple—like gravity or hunger. Here, humans separate wanting someone from trusting them, protecting them, and choosing them every morning.
# speaker:lumi_fire # expr:gentle # effect:lumi_state:fire
Fire's amber eyes meet yours—not teasing, just honest.
# speaker:lumi_fire # expr:thoughtful
Light still wonders if we're two people sharing one body. I think we're just two ways of surviving the same life. Maybe neither of us needs a final scientific label.
# speaker:milo # expr:smiling
You don't have to split yourself in half to belong here. Whether you're quiet or bold... you're Lumi.
# speaker:lumi_light # expr:delighted # effect:lumi_state:light # effect:rel:lumi:affection:+10 # effect:rel:lumi:trust:+10
"I'm Lumi." ...Yes. I think I like how that sounds.
# speaker:narrator # effect:complete:a4_1_definitions_of_love # effect:advance_time
Tomorrow is the conversation that decides what your shared normal looks like.
-> END

=== a4_2_decision_about_truth ===
# speaker:narrator # music:home
Morning light fills the living room. Roxy, Lumi, and you sit around the same couch that started it all. No more overseas-cousin stories. No more running away from hard conversations.
{not roxy_knows_alien:
  # speaker:lumi_fire # expr:composed # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien
  Lumi gently lets her golden antennae and lavender shimmer appear in the sunlight, then returns to Light.
  # speaker:roxy # expr:surprised
  ...Okay. Seeing it in broad daylight definitely settles the "cousin" debate.
}
# speaker:roxy # expr:confident
Alright, Milo. No more dodging, no more half-truths. I love you—you already know that. And weirdly enough, I've grown genuinely fond of Lumi too. So tell us honestly what you want our future to look like.
# speaker:lumi_light # expr:reflective
Whatever we choose, Lumi wants it to be freely chosen by everyone—not alien instinct, not fear, not guilt.
* [Choose Roxy: "Roxy, I want to build our relationship right—with real honesty. And Lumi, you'll always have a home and family with us."]
  -> ending_roxy
* [Choose Lumi: "Roxy, I care about you deeply, and you deserve someone who isn't torn. My heart is with Lumi—if she chooses me freely."]
  -> ending_lumi
* [Choose Chosen Family: "Let's slow down and keep what matters most—no pressure, just honest friendship, trust, and a home where Lumi belongs."]
  -> ending_chosen_family
* {roxy_lumi_rapport >= 30 and roxy_trust >= 55 and lumi_trust >= 50} [Choose All Three Together (Consensual Triad): "What if we don't have to pretend only one bond fits on this couch? Only if all three of us genuinely want it."]
  -> ending_triad

=== ending_roxy ===
# speaker:roxy # expr:affectionate # music:roxy # effect:unlock_ending:roxy_romance # effect:complete:a4_3_resolution
Roxy exhales, her proud shoulders dropping as she leans against yours. "Finally. Honest Milo is way better than panicking Milo."
# speaker:lumi_light # expr:delighted
Lumi beams, lifting her mug of tea. "Lumi is very happy for you both! And Roxy promised to teach me how to thrift-shop without buying five identical sweaters."
# speaker:roxy # expr:teasing
"Four. Four identical sweaters, Lumi."
# speaker:narrator
Months later, your apartment is still warm and slightly cluttered. Roxy stays over without checking your phone in secret; Lumi takes evening classes and visits for Sunday dinners; and Mira still steals your snacks whenever she drops by.
{mira_luca_dating:
  # speaker:narrator
  Oh—and Mira and Luca are still happily going on weekend coffee dates, with zero awkwardness and plenty of teasing.
}
# speaker:milo # expr:smiling
ENDING UNLOCKED: Honest Hearts (Roxy Romance). Thank you for playing MYGAL!
-> END

=== ending_lumi ===
# speaker:roxy # expr:tired # music:lumi_light # effect:unlock_ending:lumi_romance # effect:complete:a4_3_resolution
Roxy is quiet for a long moment, her grey eyes bright but steady. "That hurts, Milo. I won't pretend it doesn't. But thank you for finally respecting me enough to tell the truth."
# speaker:milo # expr:concerned
You'll always matter to me, Roxy. I'm truly sorry I didn't handle this better from day one.
# speaker:roxy # expr:confident
She manages a small, brave smile at Lumi. "Take care of him, alright? He forgets to eat vegetables."
# speaker:lumi_light # expr:delighted
Later, by the sunset window, Lumi takes your hand—completely steady, completely herself. "Not gravity. Not instinct. I'm Lumi—and I choose you, Milo."
{mira_luca_dating:
  # speaker:narrator
  Down the street, Mira and Luca laugh over iced waffles, happy to see you and Lumi finally at peace.
}
# speaker:milo # expr:smiling
ENDING UNLOCKED: Choosing Gravity (Lumi Romance). Thank you for playing MYGAL!
-> END

=== ending_chosen_family ===
# speaker:lumi_light # expr:delighted # music:home # effect:unlock_ending:chosen_family # effect:complete:a4_3_resolution
Lumi's eyes shine—warm violet, completely at ease. "A family you don't have to be born into... and don't have to earn with romance. Lumi didn't know Earth had that."
# speaker:roxy # expr:teasing
Roxy chuckles softly. "Look at Milo, actually being mature for once. Fine—we take things at a healthy pace, and Lumi gets permanent guest privileges on the couch."
# speaker:narrator
On Friday nights, the whole crew crowds into the living room: Mira loud and fearless, Luca bringing Brazilian pastries, Roxy pretending she isn't enjoying board games, and Lumi right in the middle of the laughter.
{mira_luca_dating:
  # speaker:narrator
  Mira and Luca share quiet smiles across the coffee table, completely at their own pace.
}
# speaker:milo # expr:smiling
ENDING UNLOCKED: Different Worlds, Found Family (Friendship Ending). Thank you for playing MYGAL!
-> END

=== ending_triad ===
# speaker:roxy # expr:affectionate # music:home # effect:unlock_ending:consensual_triad # effect:complete:a4_3_resolution
Roxy glances from you to Lumi, a genuine blush rising beneath her confident smirk. "I can't believe I'm saying this... but I actually don't want to choose between keeping Milo and keeping you around, Lumi."
# speaker:lumi_fire # expr:gentle # effect:lumi_state:fire
Fire Lumi's amber eyes soften into rare, unguarded warmth. "Then don't. On one condition—we talk honestly, we respect each other's boundaries, and nobody gets left out."
# speaker:roxy # expr:teasing
"Deal. Though I still get the corner spot on the couch."
# speaker:lumi_light # expr:delighted # effect:lumi_state:light
"Lumi likes the middle anyway! It's warmer!"
# speaker:narrator
Three mugs on the coffee table. Sunset light over the city skyline. No lies, no hidden cover stories—just three very different people who freely chose the same couch.
{mira_luca_dating:
  # speaker:narrator
  And when Mira and Luca visit from their latest coffee date, Mira takes one look at the three of you and laughs: "Honestly? Weirdly wholesome. Keep it up."
}
# speaker:milo # expr:smiling
ENDING UNLOCKED: Different Worlds, Same Couch (Consensual Triad). Thank you for playing MYGAL!
-> END

=== inspect_sofa ===
# speaker:milo # expr:amused
The legendary apartment sofa. It has survived university exams, Mira's snack raids, and at least one intergalactic identity crisis.
-> END

=== inspect_tv ===
# speaker:milo # expr:neutral
A baking competition is playing on low volume. Lumi once asked if the winner gets crowned ruler of the neighborhood.
-> END

=== inspect_kitchen ===
# speaker:milo # expr:smiling
Coffee kettle, pasta, and a fridge covered in Mira's sticky notes. Everything a barely-functioning twenty-year-old needs.
-> END

=== inspect_window ===
# speaker:milo # expr:neutral
The city skyline stretches past the rooftops. Somehow the view feels warmer when the apartment isn't empty.
-> END

=== inspect_bookshelf ===
# speaker:milo # expr:tired
Half university textbooks I keep meaning to read, half comic books Luca lent me and never asked back.
-> END

=== inspect_bed ===
# speaker:milo # expr:tired
My bed. Resting here advances to the next time period so you can catch up on sleep and see who's around next.
* [Rest and advance time]
  # speaker:narrator # effect:advance_time
  You take a breather and let the hours roll gently forward.
* [Not yet]
  # speaker:milo # expr:neutral
  Plenty of day left.
-> END

=== inspect_pc ===
# speaker:milo # expr:amused
My desk PC. Three unfinished lecture slides and one browser tab that says "how to explain a surprise houseguest calmly."
-> END

=== inspect_notice_board ===
# speaker:milo # expr:neutral
Campus flyers for indie film night, coffee club, and a tutoring group Luca keeps telling me to join.
-> END

=== inspect_cafe_counter ===
# speaker:milo # expr:smiling
Fresh espresso and flaky croissants. Roxy's favorite spot for catching up—and Luca's favorite spot for lecturing me about deadlines.
-> END

=== inspect_park_bench ===
# speaker:milo # expr:smiling
A quiet wooden bench under the trees. Good place to breathe when life inside the apartment gets a little too loud.
-> END

=== talk_lumi_casual ===
{lumi_state == "fire":
  # speaker:lumi_fire # expr:playful
  Checking up on me, Milo? Don't worry—I'm behaving. Mostly.
- else:
  # speaker:lumi_light # expr:curious
  Milo! Did you know toaster bread smells better than almost any star-ship ration? Lumi approves of Earth.
}
-> END

=== talk_mira_casual ===
# speaker:mira # expr:cheerful
Hey big bro! If you're heading out, bring back snacks—and don't forget to actually talk to people!
-> END

=== talk_roxy_casual ===
# speaker:roxy # expr:teasing
Look at you wandering around like you don't have a girlfriend waiting for attention. What's the plan, Milo?
-> END

=== talk_luca_casual ===
# speaker:luca # expr:amused
Still surviving, Moretti? Let me know if you want coffee or actual life advice you'll probably ignore.
-> END
