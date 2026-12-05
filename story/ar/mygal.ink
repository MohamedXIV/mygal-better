// =========================================================================
// MYGAL v2 — القصة الذكية الكاملة بلغة Ink (العربية)
// 3 طبقات: مشاهد الفصول + فواصل ميرا القابلة للعب + بركات الحوار الديناميكية + بوابات التقدم و8 نهايات
// قاعدة صارمة: لا تذكر أي شخصية (حتى ميلو) أي حدث قبل وقوعه فعليًا وتسجيله!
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
// الفصل الأول — ضيفة غير متوقعة وحياة يومية
// =========================================================================

=== a1_1_ordinary_day ===
# speaker:narrator # music:home
المطر بينقّر على شباك غرفة المعيشة. شقتك فوضوية قليلًا، دافئة جدًا، ومكانك الخاص بالكامل.
# speaker:milo # expr:smiling
القهوة جاهزة، والإيجار مستحق خلال أيام، وروكسي ما زالت في رحلتها. بصراحة؟ صباح ثلاثاء لطيف—طالما تذكرتُ أن آكل وأكسب بعض المال.
# speaker:narrator # sfx:phone
يهتز هاتفك فوق طاولة القهوة. رسالة من روكسي تظهر في موعدها المعتاد.
# speaker:roxy # expr:teasing
(رسالة) «لا تقل لي إنك استيقظت للتو يا ميلو. أرسل دليلًا أنك ارتديت ملابسك ولم تعش على البيتزا الباردة في غيابي.»
* [ردّ بحنان: «أشتاق إليك بالفعل. وحضّرت إفطارًا حقيقيًا اليوم.»]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+6 # effect:rel:roxy:trust:+4
  تلتقط صورة سريعة لكوب القهوة والتوست. تظهر نقاط الكتابة عند روكسي في اللحظة نفسها.
  # speaker:roxy # expr:affectionate
  (رسالة) «شاطر. احتفظ بجزء من هذا اللطف لعودتي، حسنًا؟ أحبك.»
* [مازحها: «البيتزا الباردة مجموعة غذائية معتمدة يا روكسان.»]
  # speaker:milo # expr:amused # effect:rel:roxy:affection:+4
  # speaker:roxy # expr:annoyed
  (رسالة) «لا تستخدم اسمي الكامل إلا إذا كنت تعتذر. التزم الهدوء يا ميلو، سأتصل بك مساءً.»
-
# speaker:narrator
تصل رسالة من لوكا: «قهوة في المقهى لاحقًا؟ بالمناسبة، مطعم الوجبات السريعة في الشارع ما زال يطلب نوبات سريعة لو احتجت مال الإيجار.»
# speaker:milo # expr:neutral # effect:complete:a1_1_ordinary_day
هطلّ على الحديقة الأمامية قبل ما أخرج. المطر شكله شديد.
-> END

=== a1_2_lumi_arrival ===
# speaker:narrator # music:lumi_light # illustration:rainy-garden
المطر بيخبط على بوابة الحديقة الأمامية. ست في سنك تقريبًا واقفة جوّه البوابة، بترتعش ومعطفها غرقان. ترجع خطوة لما تخرج من البيت.
# speaker:milo # expr:concerned
إنتِ اتعورتي؟ ممكن تقفي تحت السقف هنا لو حابة.
# speaker:lumi_light # expr:nervous
أنا كويسة. افتكرت إن البوابة معناها إني أستنى هنا. أنا واقفة في السكة؟
# speaker:milo # expr:neutral
لأ. أنا ميلو. تحبي أكلم لك حد؟
# speaker:lumi_light # expr:shy
لومي. ولأ، من فضلك. مفيش حد قريب كفاية أنادي عليه.
* [اعرض عليها فوطة ومكان دافي.]
  # speaker:milo # expr:smiling
  ممكن تدخلي تنشّفي هدومك. أعمل لك شاي لو حابة.
  # speaker:lumi_light # expr:shy # effect:rel:lumi:comfort:+4
  الفوطة تكفي. ممكن تسيبها جنب الباب؟
* [اعرض عليها تدخل وسيب لها فرصة تقرر.]
  # speaker:milo # expr:neutral
  اتفضلي لو حابة. هسيب الباب مفتوح وهدخل أديكي فرصة تاخدي راحتك.
  # speaker:lumi_light # expr:reflective # effect:rel:lumi:trust:+4
  شكرًا. اديني لحظة بس، من فضلك.
-
# speaker:narrator # effect:fact:lumi_sheltered:true # effect:complete:a1_2_lumi_arrival
تدخل تفضّي مكان جنب الدفاية. بعد شوية تسمعها وهي بتدخل وبتقلع الجزمة.
-> END

=== a1_3_house_rules ===
# speaker:narrator # music:home
في غرفة المعيشة، لومي حطّت الفوطة المبلولة على الكرسي عشان المية ما توصلش للمخدة. برنامج خبز شغّال بصوت واطي.
# speaker:lumi_light # expr:curious
اللي بيكسب بيتوّجوه حاكم الحي، ولا بس بياخد الكيكة؟
# speaker:milo # expr:amused
كاس صغير في العادة. ممكن تنامي على الكنبة الليلة. أوضتي فوق، والأوضة التانية بتاعة أختي ميرا. خلينا نسيبها زي ما سابتها.
# speaker:lumi_light # expr:reflective
ماشي. لما سألتني تكلم لي حد، كنت تقصد بالجهاز الصغير ده؟
# speaker:milo # expr:neutral
أيوه، ده تليفوني. تقدر تكلم حد حتى لو بعيد عنك.
# speaker:lumi_light # expr:shy
إزاي بيساعهم جوّه؟ ...مش لازم تورّيني. ممكن تقول لي الحمّام فين بدل كده؟
* [ورّيها مكان الحاجات وسيبها تستريح.]
  # speaker:milo # expr:smiling # effect:rel:lumi:comfort:+6
  الحمّام من الباب ده. هورّيكي مكان الفوط النظيفة وبعدين أسيبك على راحتك.
* [اتفقوا تخبطوا قبل ما تدخلوا على بعض.]
  # speaker:milo # expr:neutral # effect:rel:lumi:trust:+8
  الحمّام من الباب ده. ولو واحد فينا احتاج التاني، خلينا نخبط الأول.
-
# speaker:narrator # effect:fact:lumi_house_rules_done:true # effect:complete:a1_3_house_rules
تحط الريموت جنب الفوطة، بالضبط في نفس المكان اللي لقته فيه. وإنت بتوطّي نور الأباجورة، يخيل لك إنك شفت لمعة دهبي في عينيها.
-> END

=== a1_4_private_reveal ===
# speaker:narrator # music:lumi_light
في يوم تاني، تلاقي كوبين في غرفة المعيشة. لومي تلفّ واحد منهم عشان المقبض يبقى ناحيتك.
# speaker:lumi_light # expr:reflective
شفتك عملت كده المرة اللي فاتت. ممكن نتكلم شوية هنا؟ لوحدنا.
# speaker:milo # expr:neutral
طبعًا. فيه إيه؟
# speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:lumi_state:flicker # effect:set_belief:milo:knows_alien:true # illustration:private-revelation
لما لقيتني، سيبتك تفتكر إني جاية من مكان قريب. أنا جيت من أبعد من كده. أنا مش من الأرض.
# speaker:narrator
تبعد شعرها عن وشّها. يظهر قرنا استشعار رفيعان بيلمعوا دهبي. تعرف اللمعة اللي شفتها جنب الأباجورة.
# speaker:lumi_fire # expr:composed # effect:lumi_state:fire
بعض اللي زيي بيتغذّوا على الانبهار والرغبة. أنا بتعلّم أعيش بشكل مختلف. لايت وفاير اسمين لطريقتي في الإحساس والكلام، بس في الحالتين أنا اللي باختار.
# speaker:lumi_light # expr:reflective # effect:lumi_state:light
أفضل أقول للناس بنفسي. قلت إن لوكا أقرب صاحب ليك. لو احتجت مساعدته، ممكن تقوله وإنتوا لوحدكم. خلي الكلام بينكم.
* [اشكرها على ثقتها واسألها محتاجة إيه.]
  # speaker:milo # expr:concerned # effect:rel:lumi:trust:+8 # effect:lumi_stability:+8
  شكرًا إنك قلتي لي. إيه اللي يخلي قعدتك هنا أسهل؟
  # speaker:lumi_light # expr:shy
  ساعات شاي، وساعات أقعد لوحدي. هقولك أنا محتاجة إيه وقتها.
* [اعرض عليها أي حاجة في مقابل إنها تخبّي فاير.]
  # speaker:milo # expr:embarrassed # effect:fact:over_appeased_lumi:true
  أقدر أجيب لك أي حاجة تحبيها. بس من فضلك، ما تعمليش كده قدام حد.
  # speaker:lumi_light # expr:reflective
  هاخد بالي يا ميلو. بس ما أحبش توعدني بحاجة عشان خايف مني.
-
# speaker:narrator # effect:complete:a1_4_private_reveal # effect:set_act:2
تسيبوا الشاي يبرد بينكم. لسه فيه أسئلة كتير، بس دلوقتي تقدر تشربه في هدوء.
-> END

// =========================================================================
// الفصل الثاني — زيارة ميرا + بذور الـSlow Burn + فاصل ميرا #1
// =========================================================================

=== a2_1_mira_arrival ===
# speaker:narrator # music:mira # sfx:door
ينفتح الباب الأمامي بحماس قبل أن تضع كوبك حتى. تندفع ميرا بشعرها النحاسي وسترتها الفيروزية إلى غرفة المعيشة.
# speaker:mira # expr:excited
مفاجأة! عطلة الصيف بعد التخرج تعني أنني سأقيم عند أخي المفضل لعدة أيام—لحظة واحدة!
# speaker:narrator
تتوقف ميرا فجأة قرب طاولة القهوة، وتتسع عيناها وهي ترى لومي متكورة في كنزة جافة على الأريكة.
# speaker:mira # expr:mischievous
يا إلهي! توقف كل شيء يا ميلو موريتي! هل انفصلتَ عن روكسي؟! لأن هذه اللطيفة إذا كانت حبيبتك الجديدة، فأنا أرفع تقييمي لذوقك فورًا!
# speaker:milo # expr:embarrassed # effect:set_belief:mira:lumi_relation:new_girlfriend # effect:fact:mira_visited:true
تتجمد لثانية كارثية قبل أن يدركك ضميرك الأخوي.
* [صحّح لها فورًا دون كشف السر الفضائي: «توقفي يا ميرا! لومي ليست حبيبتي—أنا وروكسي ما زلنا معًا. هي صديقة تقيم مؤقتًا.»]
  # speaker:milo # expr:protective # effect:set_belief:mira:lumi_relation:just_guest # effect:set_belief:mira:girlfriend_corrected:true # effect:rel:mira:trust:+8
  # speaker:mira # expr:confused
  أوه! حقًا؟ ما زلتَ مع روكسي؟ حسنًا، شكرًا لأنك لم تتركني أسبب إحراجًا. أهلًا يا لومي! أنا ميرا!
  # speaker:lumi_light # expr:delighted
  مرحبًا يا ميرا! طاقتك مشرقة جدًا.
* [صحّح سوء الفهم وسيب لومي تختار هتقول إيه.]
  # speaker:milo # expr:concerned
  إحنا مش مرتبطين. هي ضيفتنا. لومي، تحبي تعرفيها بنفسك؟
  # speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:set_belief:mira:lumi_relation:alien_friend # effect:set_belief:mira:girlfriend_corrected:true # effect:set_belief:mira:knows_alien:true # effect:rel:mira:trust:+12 # effect:rel:lumi:trust:+6 # effect:lumi_stability:+8
  أنا لومي. وفي حاجة تانية أحب أقولها بنفسي. أنا ما كبرتش على الأرض. بصّي لو حابة.
  # speaker:narrator
  ترفع لومي شعرها لحظة كفاية عشان ميرا تشوف.
  # speaker:mira # expr:excited
  مستحيل! فضائية حقيقية في غرفة معيشة ميلو؟! سركِ في بئر—وسأخذكِ فورًا لتجربة الوافل المثلج!
* [ماطل بارتباك: «الموضوع معقد يا ميرا! سأشرح لكِ لاحقًا، أعدكِ!»]
  # speaker:milo # expr:tired # effect:rel:mira:trust:-4
  # speaker:mira # expr:mischievous
  «معقد» بلغة ميلو تعني «أنا في ورطة». حسنًا، سأصادق حبيبتك الجديدة الغامضة!
-
# speaker:narrator
تحط ميرا شنطتها جنب الباب وتسأل لومي لو تحب تيجي معاها المطبخ.
# speaker:mira # expr:cheerful
لو محتاجة سرير، ممكن تستخدمي أوضتي فوق. أنا هنام على الكنبة وأنا هنا. بس خلي بالك، باب الدولاب بيعلق.
# effect:fact:lumi_guest_room_offered:true # effect:complete:a2_1_mira_arrival # effect:advance_time
-> END

=== a2_2_mira_lumi_friendship ===
# speaker:narrator # music:park
تتسلل شمس العصر بين أشجار الحديقة. أقنعت ميرا لومي بتجربة الكرواسون وتقييم كل كلب يمر أمام المقعد.
# speaker:mira # expr:cheerful
شايفة؟ ألدر بروك مش كلها إيجار وامتحانات! إنها مخبوزات دافئة وكلاب ذهبية لطيفة.
# speaker:lumi_light # expr:delighted
الكلب الأصفر نظر إلى لومي وهزّ نصفه الخلفي بالكامل! ميرا، صداقتكِ دافئة جدًا.
{lumi_stability < 45:
  # speaker:lumi_light # expr:flicker # sfx:lumi_flicker
  لثانية خاطفة، يلمع بريق ذهبي في عيني لومي وهي تراقب ضحكة ميرا المتحررة.
  # speaker:lumi_fire # expr:playful # effect:fact:fire_escalated_mira:true
  «أتعلمين يا ميرا... أخوكِ يعيش بحذر مبالغ فيه. هل جربتِ يومًا رحلة صيفية متمردة بلا قواعد؟»
  # speaker:mira # expr:surprised
  مهلًا يا لومي—صوتكِ صار رائعًا وجريئًا فجأة! لحظة، ماذا؟
  # speaker:lumi_light # expr:apologetic # effect:lumi_state:light
  ترمش لومي بسرعة بخجل: «آه—اندمجت لومي أكثر من اللازم! آسفة!»
- else:
  {mira_knows_alien:
    # speaker:mira # expr:sincere
    فضائية أم بشرية، أصبحتِ عالقة معي كصديقة يا لومي. فقط لا تخبري ميلو أنني ألطف معكِ منه.
  - else:
    # speaker:mira # expr:cheerful
    بصراحة، الخروج معكِ هو أجمل جزء في صيفي حتى الآن يا لومي!
  }
}
# speaker:milo # expr:smiling # effect:rel:lumi:comfort:+8 # effect:lumi_stability:+8 # effect:rel:mira:closeness:+8 # effect:complete:a2_2_mira_lumi_friendship # effect:advance_time
تلاحظ كم يصبح تنفس لومي أهدأ حين تشعر بالانتماء الحقيقي.
-> END

=== a2_3_luca_visit ===
# speaker:narrator # music:cafe
في مقهى الحي، يدفع لوكا كوب إسبريسو نحوك، ويتأملك بهدوء الصديق المقرب منذ أربع سنوات.
# speaker:luca # expr:amused
بصّيت على تليفونك ست مرات في عشر دقايق يا ميلو. قابلت ميرا من شوية. قالت لي إن عندك ضيفة لسه بتتعرّف على المدينة.
{lumi_stability < 45:
  # speaker:narrator # music:lumi_fire
  لحظة—لماذا يبدو لوكا شاردًا وهو يتأمل ملاحظة صغيرة مائلة للذهبي بجانب كوبه؟
  # speaker:luca # expr:embarrassed # effect:fact:fire_escalated_luca:true
  في الحقيقة... قابلتُ ضيفتك هنا اليوم بينما كنتَ مشغولًا. إنها... آسرة بشكل غريب حين تتخلى عن الخجل يا صاحبي. اقترحت أن نشرب قهوة مسائية معًا.
  # speaker:milo # expr:surprised
  مهلًا يا لوكا—توقف! لازم تكون حذرًا جدًا معها لما تكون في المزاج ده!
}
* {milo_knows_alien} [اتكلّم مع لوكا على انفراد، زي ما لومي سمحت لك.]
  # speaker:milo # expr:concerned # effect:set_belief:luca:lumi_relation:known_alien # effect:set_belief:luca:knows_alien:true # effect:rel:luca:trust:+12
  لومي قالت ممكن أقول لك لو احتجت مساعدة. الكلام بيني وبينك: هي مش من الأرض.
  # speaker:luca # expr:surprised
  ...انتظر. أنت جاد تمامًا. حسنًا، خذ نفسًا. أنا في صفك يا ميلو، لكن لا تتوقع أن تصدق روكسي قصة ضعيفة.
* [أبقِ الأمر عامًا: «إنها صديقة في ظرف صعب. فقط ثق بي لعدة أيام يا لوكا.»]
  # speaker:milo # expr:neutral # effect:set_belief:luca:lumi_relation:trusted_guest # effect:rel:luca:trust:+4
  # speaker:luca # expr:calm
  حسنًا، سأثق بك—بشرط ألّا تفاجئ روكسي بكارثة.
-
# speaker:narrator
قبل أن تغادر، يناولك لوكا كيسًا ورقيًا من كاونتر المقهى بعفوية تامة.
# speaker:luca # expr:calm
بالمناسبة—خذ هذه القهوة المثلجة بالبندق لميرا إن كانت ما زالت عندك. ذكرت مرة في الفصل الماضي أنها تحبها. لا شيء مهم.
# speaker:milo # expr:amused # effect:complete:a2_3_luca_visit # effect:advance_time
تأخذ الكوب دون تفكير إضافي. لوكا اللطيف كعادته—بلا أي تلميح صريح لشيء آخر.
-> END

=== a2_4_mira_leaves ===
# speaker:narrator # music:home
في الشقة صباح اليوم التالي، تخرج ميرا وحقيبتها مغلقة على كتفها.
# speaker:mira # expr:cheerful
ميلو! اتخذت قرارًا: سأعود لبيت أمي لفترة! شعرت بالملل، اشتقت لسريري، وأمي وعدتني باللازانيا الليلة.
# speaker:milo # expr:surprised
افتكرت إنك عايزة تقعدي أكتر!
# speaker:mira # expr:mischievous
غيّرت رأيي! حاول تواكب التطوّرات يا عجوز.
# speaker:lumi_light # expr:apologetic
لكن ميرا كانت سعيدة هنا. هل فعلت لومي شيئًا خاطئًا؟
# speaker:mira # expr:sincere
تمد ميرا دراعها ولومي تقرّب وتحضنها. «إنتِ ما عملتيش حاجة غلط. ممكن أحب القعدة هنا وبرضه أبقى عايزة أروّح. هازورك. وكمّلي قعدة في الأوضة، ماشي؟»
# speaker:lumi_light # expr:reflective
...أوه. مسموح للبشر أن يغادروا دون أن يتوقفوا عن الاهتمام؟
# speaker:milo # expr:smiling # sfx:door # effect:fact:mira_visiting:false # effect:fact:mira_voluntarily_left:true # effect:complete:a2_4_mira_leaves # effect:set_pov:mira # effect:advance_time
تغادر ميرا بإرادتها تمامًا—ولفترة قصيرة هذا المساء، ينتقل التحكم لك بشخصية ميرا!
-> END

// =========================================================================
// فاصل ميرا القابل للعب #1 (Slow Burn هادئ جدًا!)
// =========================================================================

=== mira_interlude_1 ===
# speaker:narrator # music:mira # illustration:mira-interlude-one
[أنت تلعب الآن بشخصية ميرا موريتي] بعد عودتكِ لبيت أمكِ، تستمتعين بعطلة الصيف في مقهى الحي حين يدخل لوكا مصادفة.
# speaker:luca # expr:calm
أوه—أهلًا يا ميرا. لم أتوقع رؤيتك في هذا الجانب من المدينة. ما زلتِ تحتفلين بالنجاة من الثانوية؟
# speaker:mira # expr:cheerful
لوكا! طبعًا—هذا الصيف مخصص للوافل المثلج وصفر واجبات. تفضل اجلس!
# speaker:narrator
يجلس لوكا أمامكِ، ودون أن يسأل يقرّب إليكِ علبة السكر—ثم ينتبه لنفسه ويضحك بارتباك خفيف.
# speaker:luca # expr:amused
آسف—عادة. أنتِ دائمًا تضعين ملعقتين حين لا ينتبه ميلو.
* [مازحيه بلطف: «لحظة، منذ متى تحفظ تفاصيل قهوتي يا أدلر؟»]
  # speaker:mira # expr:mischievous # effect:rel:luca:mira_courage:+10
  # speaker:luca # expr:embarrassed
  أنا ألاحظ التفاصيل! هذه حرفيًا مهارتي الوحيدة بجانب إبقاء ميلو على قيد الحياة.
* [خذي الأمر بعفوية تامة: «هاها، كشفتني! كيف حال ميلو بدوني؟»]
  # speaker:mira # expr:cheerful # effect:rel:luca:mira_courage:+6
  # speaker:luca # expr:calm
  إنه... يوازن أمورًا كثيرة مؤخرًا. سعيد أنكِ تستمتعين بصيفكِ يا ميرا.
-
# speaker:narrator # effect:complete:mira_interlude_1 # effect:set_pov:milo # effect:set_act:3 # effect:advance_time
مجرد ضحكة لطيفة عابرة بين معارف قدامى—بلا تسرّع. وفي هذه الأثناء، هبطت طائرة روكسي في شقة ميلو!
-> END

// =========================================================================
// الفصل الثالث — عودة الملكة واختبار التوازن
// =========================================================================

=== a3_1_roxy_returns ===
# speaker:narrator # music:roxy # sfx:door
يدور المفتاح في القفل وتدخل روكسي—شعرها الوردي والبنفسجي يلمع بجذوره الشقراء، وعيناها الرماديتان تلينان فور رؤيتك.
# speaker:roxy # expr:affectionate
أهلًا يا ميلو. هل نجوتَ في غيابي، أم احترق المطبخ؟
# speaker:narrator
ثم ينزلق بصر روكسي إلى الأريكة حيث تجلس لومي بكنزتها الواسعة فوق كوب شاي.
# speaker:roxy # expr:suspicious
...ميلو. مَن الجالسة على أريكتنا بالكنزة دي؟
# speaker:milo # expr:embarrassed
أه—روكسي، هذه لومي! إنها... ابنة عمي. تزورنا من الخارج. مؤقتًا!
# speaker:roxy # expr:annoyed # effect:fact:roxy_away:false # effect:fact:roxy_returned:true # effect:set_belief:roxy:lumi_relation:overseas_cousin
في غيابي انتقلت «ابنة عمك من الخارج» للسكن في شقتك؟!
* [حافظ على هدوئك وعدها بموعد: «آسف لم أخبرك مبكرًا—خلّيني أعزمك على المقهى، إحنا بس.»]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+8 # effect:rel:roxy:suspicion:-4 # effect:promise:roxy_cafe_date
  # speaker:roxy # expr:teasing
  همم. محاولة لطيفة يا موريتي. عليك قهوة ليا. ما تفوّتش المعاد وإنت نايم.
* [دافع بتوتر: «كانت تحتاج مكانًا تقيم فيه يا روكسي. كفى تحقيقًا.»]
  # speaker:milo # expr:concerned # effect:rel:roxy:suspicion:+10 # effect:rel:roxy:jealousy:+8
  # speaker:roxy # expr:jealous
  أنا ألاحظ فقط كم أصبحتَ دفاعيًا بسرعة.
-
# speaker:narrator # effect:complete:a3_1_roxy_returns # effect:advance_time
قصة «ابنة العم» منحتك بعض الوقت بالكاد. حافظ على ثقة روكسي واستقرار لومي معًا!
-> END

=== a3_2_same_couch ===
# speaker:narrator # music:home
تخرج من المطبخ لتجد روكسي ولومي معًا على الأريكة وبينهما مجلة أزياء.
{lumi_stability < 45:
  # speaker:lumi_fire # expr:playful # music:lumi_fire # effect:lumi_state:fire # effect:fact:fire_escalated_roxy:true
  لحظة—عينا لومي تلمعان بالذهب! تميل فاير لومي نحو روكسي بثقة آسرة: «أتعلمين يا روكسان؟ ميلو يضيع وقته في التوتر. أنتِ تستحقين شخصًا يقدّر كم أنتِ مبهرة فعلًا.»
  # speaker:roxy # expr:surprised
  ترمش روكسي بارتباك حقيقي نادر: «مـ—مهلًا، لماذا صارت عيناكِ ذهبيتين؟! ولماذا لستُ غاضبة حتى الآن؟!»
  # speaker:lumi_light # expr:apologetic # effect:lumi_state:light
  تهز لومي رأسها وتعود إلى لايت: «آه! لومي آسفة! تخرج فاير حين تشعر لومي بالوحدة!»
- else:
  # speaker:roxy # expr:teasing
  هذه الدرجة الكريمية تناسبكِ فعلًا—المشكلة فقط أنكِ استوليتِ على مقاس ميلو الأكبر بدرجتين.
  # speaker:lumi_light # expr:delighted
  روكسي تعرف الكثير عن الألوان! لومي اختارت هذه الكنزة لأنها تشبه الغيمة.
  # speaker:roxy # expr:confident
  ما زلت لا أصدق تمامًا قصة «ابنة العم»... لكنكِ لطيفة بشكل غريب يا لومي.
}
* [ابتسم وانضم إليهما: «رؤيتكما تنسجمان أجمل شيء حدث هذا الأسبوع.»]
  # speaker:milo # expr:smiling # effect:rel:roxy_lumi:rapport:+14 # effect:rel:roxy:affection:+6 # effect:rel:lumi:comfort:+6 # effect:lumi_stability:+10
  # speaker:roxy # expr:affectionate
  لا تغترّ يا ميلو. اذهب وأعدّ لنا الشاي.
* [مازح روكسي: «انتبهي—قد تسرق مجلات الأزياء بدلًا مني.»]
  # speaker:milo # expr:amused # effect:rel:roxy_lumi:rapport:+10 # effect:rel:roxy:trust:+5 # effect:lumi_stability:+6
  # speaker:lumi_light # expr:curious
  هل المجلات قابلة للسرقة؟ لومي ستعيدها!
-
# speaker:narrator # effect:complete:a3_2_same_couch # effect:advance_time
تهدأ غرفة المعيشة مؤقتًا—لكن الحقيقة توشك أن تنفجر.
-> END

=== a3_3_fire_in_living_room ===
# speaker:narrator # music:lumi_fire
في ذلك المساء تلاحظ روكسي قلادة لومي المعدنية الغريبة وتطالب بإجابات حقيقية.
# speaker:roxy # expr:suspicious
لا ختم جواز سفر، لا حقائب، ولم تعرفي مدينة ميلو الأصلية. توقف عن التحديق في الأرض يا ميلو.
# speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:lumi_state:flicker
يضعف كبح لومي—تتوهج عيناها بالكهرمان وتميل بشرتها للافندر الفاتح ويتحول شعرها للبلاتيني.
# speaker:lumi_fire # expr:incisive # effect:lumi_state:fire
«أنتِ تبذلين جهدًا كبيرًا لتبدي غاضبة يا روكسان، بينما ما تخشينه حقًا هو أن تكوني آخر من يعرف الحقيقة.»
# speaker:roxy # expr:surprised
ما الذي حدث لعينيكِ؟! وكيف عرفتِ—
# speaker:lumi_fire # expr:composed
ألتقط بعض الأفكار السطحية حين ترتفع المشاعر. وقد أكون مخطئة—هل تودين أن أكون مخطئة؟
* [قف بينهما بهدوء: «روكسي، أنا مَن اخترع قصة ابنة العم. لا تفرّغي غضبك في لومي—وفاير، توقفي.»]
  # speaker:milo # expr:protective # effect:set_belief:roxy:cousin_challenged:true # effect:set_belief:roxy:lumi_relation:suspicious_lie # effect:rel:roxy:trust:+8 # effect:rel:lumi:trust:+8 # effect:rel:roxy_lumi:rapport:+8 # effect:lumi_stability:+8
  # speaker:lumi_fire # expr:gentle
  معك حق يا ميلو. وهي أشجع مما تظن.
  # speaker:roxy # expr:tired
  ...أنا غاضبة منك لأنك كذبت يا ميلو. تدين لي بالحقيقة الكاملة قريبًا.
* [ارتبك وحاول استرضاء فاير: «ارجوكِ اهدئي يا فاير—سأفعل أي شيء تريدينه، فقط لا تكشفي سرنا!»]
  # speaker:milo # expr:embarrassed # effect:fact:over_appeased_lumi:true # effect:set_belief:roxy:cousin_challenged:true # effect:set_belief:roxy:lumi_relation:suspicious_lie # effect:rel:roxy:jealousy:+10
  # speaker:lumi_fire # expr:playful
  أوه يا ميلو... احذر من تقديم وعود كهذه لشخص مثلي.
-
# speaker:narrator # effect:lumi_state:light # effect:complete:a3_3_fire_in_living_room # effect:advance_time
تعود لايت بعد تنهيدة طويلة. وفي الغد تتصادم كل القصص.
-> END

=== a3_4_conflicting_claims ===
# speaker:narrator # music:home # sfx:phone
يرن هاتفك على مكبر الصوت باتصال من ميرا بينما تقف روكسي أمامك تمامًا!
# speaker:mira # expr:excited
(هاتف) «أهلًا ميلو! أخبر لومي أنني وجدت وصفة الوافل! وأيضًا—»
{mira_gf_corrected:
  # speaker:mira # expr:cheerful
  (هاتف) «—أخبرها أنني سعيدة أنها بقيت صديقتك حتى بعد أن ظننتها حبيبتك الجديدة في أول يوم!»
- else:
  # speaker:mira # expr:mischievous
  (هاتف) «—كيف حال حبيبتك الجديدة الغامضة؟! هل أخبرتَ روكسي؟!»
}
# speaker:roxy # expr:annoyed # effect:set_belief:roxy:cousin_challenged:true
«حبيبتك الجديدة»؟! ميرا ظنّت «ابنة عمك من الخارج» حبيبتك الجديدة؟!
{luca_knows_alien:
  # speaker:luca # expr:serious
  يدخل لوكا من المدخل ومعه البقالة: «كفى تأجيلًا يا ميلو. روكسي تستحق القصة الحقيقية، وسأشهد معك.»
}
* [اعترف بالكذبة وسيب لومي تتكلم عن نفسها.]
  # speaker:milo # expr:protective
  كذبت لما قلت إنها بنت عمي. أنا ولومي مش مرتبطين من وراكي. اللي شفتيه حقيقي، بس الحكاية حكايتها.
  # speaker:lumi_light # expr:reflective # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien # effect:rel:roxy:trust:+14 # effect:rel:roxy:suspicion:-15 # effect:rel:lumi:trust:+8
  أنا هقولك يا روكسي. أنا مش من الأرض. خبّيت ده عشان ما كنتش عارفة هتتقبّليه إزاي.
  # speaker:roxy # expr:surprised
  ...فضائية. كنت أغار من كائن فضائي متغير الشكل يحب شاي البابونج؟!
  # speaker:roxy # expr:tired
  تضحك روكسي بدهشة: «أحتاج لاتيه قويًا وصفر أكاذيب بعد اليوم يا ميلو موريتي.»
* [اعتذر وعدها بالمصارحة الكاملة في المقهى]
  # speaker:milo # expr:concerned # effect:rel:roxy:trust:+6 # effect:rel:roxy:suspicion:-4
  # speaker:roxy # expr:suspicious
  في المقهى يا ميلو. لا مزيد من التهرب.
-
# speaker:narrator # effect:complete:a3_4_conflicting_claims # effect:set_pov:mira # effect:advance_time
وقبل موعد ميلو مع روكسي في المقهى، نعود إلى ميرا في عصرٍ حاسم!
-> END

// =========================================================================
// فاصل ميرا القابل للعب #2 (نضوج الـSlow Burn — أو تدخل Fire Lumi!)
// =========================================================================

=== mira_interlude_2 ===
# speaker:narrator # music:park # illustration:mira-interlude-two
[أنت تلعب الآن بشخصية ميرا موريتي] عصر ذهبي في حديقة الجامعة. تلتقين بلوكا قرب البحيرة—لكن الجو مختلف هذه المرة.
{fire_escalated_luca:
  # speaker:luca # expr:tired
  يبدو لوكا شاردًا بشكل غريب، يتفقد هاتفه كل بضع ثوانٍ: «آسف يا ميرا... يجب أن أذهب الآن. هناك من ينتظرني في المحطة.»
  # speaker:mira # expr:confused
  لحظة—لوكا؟ هل أنت بخير؟ أنت مشتت تمامًا طوال الأسبوع...
  # speaker:narrator # effect:complete:mira_interlude_2 # effect:set_pov:milo # effect:advance_time
  هناك خطب ما يحدث مع لوكا—وبصمة فاير لومي واضحة عليه!
  -> END
}
  # speaker:luca # expr:crush
  يتوقف لوكا بجانب المقعد ويأخذ نفسًا هادئًا: «اسمعي يا ميرا... تحدثتُ مع ميلو أولًا لأنني أحترمه، لكنني أردت أن أقول لكِ مباشرة.»
  # speaker:mira # expr:surprised
  لحظة—أدلر؟ لماذا احمر وجهك فجأة هكذا؟
  # speaker:luca # expr:embarrassed # effect:set_belief:luca:disclosed_crush_to_milo:true
  «أعرفكِ كأخت ميلو منذ سنوات طبعًا—لكنني أدركت مؤخرًا أنكِ فعلًا الشخص المفضل عندي لقضاء الوقت معه. هل تقبلين الخروج معي في موعد حقيقي؟ بلا أي ضغط—سنبقى أصدقاء في كل الأحوال.»
  * [بشخصية ميرا — اقبلي بحماس دافئ: «بصراحة؟ استغرقت وقتًا طويلًا يا أدلر! نعم—لنخرج في موعد حقيقي!»]
    # speaker:mira # expr:cheerful # effect:fact:mira_luca_dating:true
    # speaker:luca # expr:supportive
    تشرق ابتسامة صادقة مرتاحة على وجه لوكا: «أجمل إجابة كنت أتمناها.»
  * [بشخصية ميرا — ارفضي بلطف وابقيا أصدقاء مقربين: «يا لوكا، أعزّك جدًا كصديق ولا أريد إفساد صداقتنا. ما زلنا رفاق قهوة، صح؟»]
    # speaker:mira # expr:sincere # effect:fact:mira_luca_dating:false
    # speaker:luca # expr:calm
    يومئ لوكا بهدوء ورقّي: «دائمًا رفاق قهوة يا ميرا. شكرًا لصدقكِ.»
-
  # speaker:narrator # effect:complete:mira_interlude_2 # effect:set_pov:milo # effect:advance_time
  حسمت ميرا قرارها بحريتها الكاملة. والآن نعود إلى ميلو وحديثه مع روكسي في المقهى.
  -> END

=== a3_5_breathing_room ===
# speaker:narrator # music:cafe
مساء ذهبي في مقهى الحي. تقلّب روكسي قهوتها بعيدًا عن درع ملكة الجامعة.
{
- roxy_date_promised and mem_overslept_roxy_date:
  # speaker:roxy # expr:annoyed
  فاتك النوم صباحًا لأنك ترهق نفسك بلا توقف يا ميلو! قلقت عليك—الحمد لله أنك جئت الآن.
- roxy_date_promised:
  # speaker:roxy # expr:tired # effect:fact:roxy_date_kept:true # effect:rel:roxy:affection:+10 # effect:rel:roxy:trust:+8
  شكرًا لالتزامك بموعد القهوة يا ميلو. معك لم أضطر للتمثيل... لذلك أفزعني احتمال خسارتك.
- else:
  # speaker:roxy # expr:tired
  شكرًا إنك جيت نتكلم يا ميلو. معاك مكنتش بحتاج أمثّل... عشان كده فكرة إني أخسرك خوّفتني.
}
# speaker:milo # expr:smiling
لن تخسريني بسبب الأسرار بعد اليوم يا روكسي. أنا أحب النسخة الحقيقية المتعبة منكِ أيضًا.
# speaker:roxy # expr:affectionate
من حظك أنك لطيف يا موريتي.
# speaker:narrator # effect:complete:a3_5_breathing_room # effect:set_act:4 # effect:advance_time
انتهى الفصل الثالث. والفصل الرابع بانتظارك في الشقة—حيث تُحصد ثمار كل اختيار.
-> END

// =========================================================================
// الفصل الرابع — الحصاد (4 نهايات استقرار + 4 نهايات فوضى فاير لومي)
// =========================================================================

=== a4_1_definitions_of_love ===
# speaker:narrator # music:quiet_night # illustration:act-four
يهدأ الليل فوق أفق المدينة. تجلس لومي قرب النافذة في ضوء المصابيح الدافئ.
# speaker:lumi_light # expr:reflective
ميلو... في عالمي الرغبة بسيطة مثل الجاذبية. هنا يفصل البشر بين أن تريد أحدًا وبين أن تثق به وتختاره كل صباح.
# speaker:lumi_fire # expr:gentle # effect:lumi_state:fire
عينا لومي تلمعان بلون العنبر. «لما بتكلّم كده، الناس بتتصرف كأن حد تاني دخل الأوضة. أنا فاكرة كل كلمة في الحالتين.»
# speaker:milo # expr:smiling
هادئة أم جريئة... أنتِ لومي.
# speaker:lumi_light # expr:delighted # effect:lumi_state:light # effect:rel:lumi:affection:+10 # effect:rel:lumi:trust:+10
«أنا لومي.» ...نعم. يعجبني هذا جدًا.
# speaker:narrator # effect:complete:a4_1_definitions_of_love # effect:advance_time
لسه فيه كلام أخير لازم يتقال.
-> END

=== a4_2_decision_about_truth ===
# speaker:narrator # music:home
يملأ الضوء غرفة المعيشة. كل وعد، هدية، وتوازن—أو إهمال—أوصلك إلى هذه اللحظة.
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
  «أنا من عالم تاني يا روكسي.» تسيب لومي قرني استشعارها يلمعوا في الشمس. «كان المفروض أقولك بنفسي من بدري.»
  # speaker:roxy # expr:surprised
  ...حسنًا. رؤية ذلك في وضح النهار تحسم جدل «ابنة العم» نهائيًا.
}
# speaker:roxy # expr:confident
حسنًا يا ميلو. بلا مراوغة. أخبرنا بصدق كيف تريد مستقبلنا أن يكون.
# speaker:lumi_light # expr:reflective
مهما كان اختيارنا، تريد لومي أن يكون اختيارًا حرًا للجميع—لا غريزة ولا خوفًا.
* [اختر روكسي: «روكسي، أريد أن نبني علاقتنا بصدق حقيقي. ولومي لها دائمًا بيت معنا.»]
  -> ending_roxy
* {lumi_familiar} [اختر لومي: «روكسي، تستحقين قلبًا غير متردد. قلبي مع لومي—إن اختارتني بحرية.»]
  -> ending_lumi
* [اختر العائلة المختارة والصداقة: «بلا ضغط رومانسي—صداقة صادقة وبيت تنتمي إليه لومي.»]
  -> ending_chosen_family
* {lumi_familiar and roxy_lumi_rapport >= 30 and roxy_trust >= 55 and lumi_trust >= 50} [اختر الثلاثة معًا (العلاقة الثلاثية التوافقية): «ماذا لو اخترنا ثلاثتنا الأريكة نفسها بحرية؟»]
  -> ending_triad
* {fire_escalated_luca} [شاهد سيطرة فاير لومي: الحق بلوكا إلى المحطة]
  -> ending_fire_luca
* {fire_escalated_roxy} [شاهد سيطرة فاير لومي: تحوّل روكسي المفاجئ]
  -> ending_fire_roxy
* {fire_escalated_mira} [شاهد سيطرة فاير لومي: هروب ميرا الصيفي المتمرد]
  -> ending_fire_mira
* {over_appeased_lumi} [استسلم بالكامل لسيطرة فاير لومي]
  -> ending_fire_milo

=== ending_roxy ===
# speaker:roxy # expr:affectionate # music:roxy # effect:unlock_ending:roxy_romance # effect:complete:a4_3_resolution # illustration:ending-roxy
تتنهد روكسي وتميل نحو كتفك: «أخيرًا. ميلو الصادق أجمل بكثير من ميلو المرتبك.»
# speaker:lumi_light # expr:delighted
«لومي سعيدة جدًا لكما! وقد وعدتني روكسي بتعليمي التسوق!»
# speaker:narrator
بعد أشهر، شقتك دافئة وصادقة؛ روكسي تطمئن بلا شكوك، ولومي تزوركم لعشاء الأحد.
{mira_luca_dating:
  # speaker:narrator
  وميرا ولوكا ما زالا يخرجان في مواعيد قهوة أسبوعية بسعادة!
}
# speaker:milo # expr:smiling
النهاية 1/8 مفتوحة: قلوب صادقة (مسار روكسي).
-> END

=== ending_lumi ===
# speaker:roxy # expr:tired # music:lumi_light # illustration:ending-lumi
تومئ روكسي بشجاعة وهدوء: «هذا مؤلم يا ميلو، لكن شكرًا لاحترامك لي وقول الحقيقة. اعتني به يا لومي.»
# speaker:lumi_light # expr:delighted
عند نافذة الغروب، تمسك لومي يدك بثبات: «ليست جاذبية وليست غريزة. أنا لومي—وأنا أختارك يا ميلو.»
# speaker:milo # expr:smiling # effect:unlock_ending:lumi_romance # effect:complete:a4_3_resolution
النهاية 2/8 مفتوحة: اختيار الجاذبية (مسار لومي).
-> END

=== ending_chosen_family ===
# speaker:lumi_light # expr:delighted # music:home # effect:unlock_ending:chosen_family # effect:complete:a4_3_resolution # illustration:ending-chosen-family
«عائلة لا تُشترط فيها الرومانسية... لم تعرف لومي أن الأرض تملك هذا الجمال.»
# speaker:roxy # expr:teasing
تضحك روكسي بهدوء: «انظروا لميلو يتصرف بنضج أخيرًا. مقعد دائم للومي على الأريكة.»
# speaker:milo # expr:smiling
النهاية 3/8 مفتوحة: عوالم مختلفة، عائلة مختارة (الصداقة).
-> END

=== ending_triad ===
# speaker:roxy # expr:affectionate # music:home # illustration:ending-triad
تحمر وجنتا روكسي خلف ابتسامتها الواثقة: «لا أريد الاختيار بين بقائي معك يا ميلو وبقاء لومي قريبة منّا.»
# speaker:lumi_fire # expr:gentle # effect:lumi_state:fire
«إذن لا تختاري—بشرط واحد: صدق تام، حدود واضحة، ولا يُترك أحد خارج الدائرة.»
# speaker:lumi_light # expr:delighted # effect:lumi_state:light
ثلاثة أكواب على الطاولة، وغروب دافئ فوق المدينة، وثلاثة أشخاص اختاروا الأريكة نفسها بحرية.
# speaker:milo # expr:smiling # effect:unlock_ending:consensual_triad # effect:complete:a4_3_resolution
النهاية 4/8 مفتوحة: عوالم مختلفة، الأريكة نفسها (الثلاثي التوافقي).
-> END

=== ending_fire_luca ===
# speaker:lumi_fire # expr:playful # music:lumi_fire # effect:lumi_state:fire # effect:unlock_ending:fire_luca # effect:complete:a4_3_resolution # illustration:ending-fire-luca
تجد الأريكة فارغة—وعلى الطاولة رسالة بخط أنيق واثق: «كنتَ مشغولًا عن إبقاء لايت دافئة يا ميلو. لا تقلق—أفضل أصدقائك يجيد الاهتمام بي جيدًا.»
# speaker:narrator
على رصيف قطار الليل السريع، تضحك فاير لومي بنعومة بينما يحمل لوكا المسحور حقيبتين متجهين بعيدًا عن المدينة—ناسيًا الجامعة وميرا تمامًا.
# speaker:milo # expr:surprised
النهاية 5/8 مفتوحة: سقوط الصديق (فاير لومي × لوكا — نهاية الفوضى).
-> END

=== ending_fire_roxy ===
# speaker:lumi_fire # expr:incisive # music:lumi_fire # effect:lumi_state:fire # effect:unlock_ending:fire_roxy # effect:complete:a4_3_resolution # illustration:ending-fire-roxy
يصلك إشعار بصورة سيلفي من صالة المطار: فاير لومي بنظارة شمسية، وبجانبها روكسي تبتسم بانتصار ومعهما تذكرتا سفر!
{not roxy_knows_alien:
  # speaker:roxy # expr:surprised # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien
  (رسالة) «لومي قالت لي هي منين. كلامها كان أوضح بكتير من كلامك.»
}
# speaker:roxy # expr:teasing
(رسالة) «كذبتَ عليّ بقصة ابنة العم يا ميلو، لذلك استعرتُ فضائيتك لرحلة أسبوع على البحر. دبر أكلك بنفسك! 😘»
# speaker:milo # expr:tired
النهاية 6/8 مفتوحة: انقلاب الملكة (فاير لومي × روكسي — نهاية الفوضى).
-> END

=== ending_fire_mira ===
# speaker:lumi_fire # expr:playful # music:lumi_fire # effect:lumi_state:fire # effect:unlock_ending:fire_mira # effect:complete:a4_3_resolution # illustration:ending-fire-mira
تصل رسالة صوتية صاخبة من ميرا وسط صوت هواء سيارة مكشوفة على الطريق السريع!
# speaker:mira # expr:excited
(رسالة صوتية) «ميلو! لا تقلق! لومي ذات العيون الذهبية قالت إنني أستحق رحلة تخرج حقيقية! ذاهبتان لأكل الوافل في مدينة أخرى—أحبك، باي!!»
# speaker:milo # expr:surprised
النهاية 7/8 مفتوحة: صيف متمرد (فاير لومي × ميرا — نهاية الفوضى).
-> END

=== ending_fire_milo ===
# speaker:lumi_fire # expr:confident # music:lumi_fire # effect:lumi_state:fire # effect:unlock_ending:fire_milo # effect:complete:a4_3_resolution # illustration:ending-fire-milo
تسترخي فاير لومي على الأريكة كملكة، وعيناها الذهبيتان تلمعان بينما تضع أنت الشاي المفضل لها تلقائيًا.
# speaker:lumi_fire # expr:playful
«حاولتَ إرضائي بكل شيء بدافع الخوف يا ميلو... وانظر كيف انتهى بك المطاف في قبضة يدي بسهولة. لا تقلق—سأعتني بتسليتك جيدًا.»
# speaker:milo # expr:embarrassed
النهاية 8/8 مفتوحة: أسير الأريكة (فاير لومي × ميلو — نهاية الفوضى).
-> END

// =========================================================================
// الطبقة ب: تفاعلات بيئية محمية زمنيًا + بركات حوار ذكية بالذاكرة والمزاج
// =========================================================================

=== inspect_sofa ===
{milo_knows_alien:
  # speaker:milo # expr:amused
  الأريكة الأسطورية. نجت من امتحانات الجامعة، وغارات ميرا على الطعام، وأزمة هوية بين المجرات على الأقل.
- else:
  {lumi_sheltered:
      # speaker:milo # expr:neutral
      جهزت الكنبة للومي. أسيبها تاخد راحتها.
  - else:
    # speaker:milo # expr:smiling
    أريكتي العزيزة. وسائد مريحة، ووسادة مرجانية اختارتها روكسي، وذكريات ليالي أفلام كثيرة.
  }
}
-> END

=== inspect_tv ===
{lumi_house_rules_done:
  # speaker:milo # expr:amused
  مسابقة خبز تُعرض بصوت منخفض. فعلًا سألت لومي يومًا إن كان الفائز يُتوّج حاكمًا للحي.
- else:
  # speaker:milo # expr:neutral
  مسابقة خبز تُعرض بصوت منخفض. للتو هبطت كعكة أحد المتسابقين وبدا الحكام في صدمة تامة.
}
-> END

=== inspect_kitchen ===
# speaker:milo # expr:smiling
غلاية القهوة، المعكرونة، وثلاجة عليها ملاحظات قديمة من زيارات ميرا السابقة. كل ما يحتاجه طالب جامعي.
-> END

=== inspect_window ===
{lumi_sheltered:
  # speaker:milo # expr:neutral
  يمتد أفق المدينة خلف الأسطح. يبدو المنظر أدفأ—وأعقد بكثير—الآن بعد أن لم تعد الشقة فارغة.
- else:
  # speaker:milo # expr:neutral
  يمتد أفق المدينة خلف الأسطح. صباح هادئ جدًا؛ أتساءل كيف تسير رحلة روكسي.
}
-> END

=== inspect_bookshelf ===
# speaker:milo # expr:tired
نصفها كتب جامعية أؤجل قراءتها، ونصفها قصص مصورة أعارني إياها لوكا ولم يطلبها مجددًا.
-> END

=== inspect_pc ===
{lumi_sheltered:
  # speaker:milo # expr:amused
  حاسوبي المكتبي. ثلاث محاضرات غير مكتملة، ورسائل شغل حر، وتبويب مفتوح بعنوان «كيف تشرح وجود ضيفة مفاجئة بهدوء».
- else:
  # speaker:milo # expr:neutral
  حاسوبي المكتبي. ثلاث محاضرات غير مكتملة وبضعة مشاريع عمل حر بانتظار التنفيذ.
}
-> END

=== inspect_notice_board ===
# speaker:milo # expr:neutral
إعلانات جامعية لليلة الأفلام المستقلة، ونادي القهوة، ونوبات ترتيب المكتبة الهادئة لكسب مال إضافي.
-> END

=== inspect_cafe_counter ===
# speaker:milo # expr:smiling
إسبريسو طازج وكرواسون مقرمش. المكان المفضل لروكسي—والمكان المفضل للوكا لتذكيري بالمواعيد.
-> END

=== inspect_park_bench ===
# speaker:milo # expr:smiling
مقعد خشبي هادئ تحت الأشجار. مكان رائع لالتقاط الأنفاس وتحسين المزاج.
-> END

// =========================================================================
// بركات الحوار الذكية (المزاج، الاحتياجات، الذاكرة، المعتقدات، حالة لومي)
// =========================================================================

=== talk_lumi_casual ===
{not milo_knows_alien:
  # speaker:lumi_light # expr:shy
  الفوطة قربت تنشف. فيه مكان أحطها فيه لما أخلص؟
  -> END
}
{lumi_state == "fire":
  # speaker:lumi_fire # expr:playful
  تطمئن عليّ يا ميلو؟ غريزة جيدة—حافظ على اهتمامك بي لتبقى لايت في الواجهة.
  -> END
}
{mem_gave_sweater_lumi:
  # speaker:lumi_light # expr:delighted
  لا تتوقف لومي عن لمس هذه الكنزة الكريمية التي اشتريتها! أنت تتذكر ما يشعر لومي بالأمان.
  -> END
}
{mood < 40 or rest < 35:
  # speaker:lumi_light # expr:apologetic
  ميلو، تبدو متعبًا جدًا اليوم... اجلس بجانب لومي لدقيقة؟ الشاي الدافئ يساعد البشر على الاستعادة، صحيح؟
  -> END
}
{lumi_stability < 45:
  # speaker:lumi_light # expr:flicker # sfx:lumi_flicker
  تحاول لومي إبقاء لايت ثابتة يا ميلو... لكن الأمر يصبح أصعب حين تغيب كثيرًا.
  -> END
}
# speaker:lumi_light # expr:curious
{~ميلو! هل تعلم أن رائحة الخبز المحمص أجمل من أي طعام فضائي؟|تدرّبت لومي اليوم على الرمش بالإيقاع البشري تمامًا!|شكرًا لأنك تشارك لومي أريكتك يا ميلو.}
-> END

=== talk_roxy_casual ===
{mem_gave_hairpin_roxy:
  # speaker:roxy # expr:affectionate
  ما زلت أرتدي المشبك الفضي الذي أهديتني إياه. لا تغترّ بنفسك يا موريتي.
  -> END
}
{mem_overslept_roxy_date:
  # speaker:roxy # expr:annoyed
  لن أدعك تنسى أنك نمتَ وفوّتَ موعدي يا ميلو. اضبط نومك بجدية!
  -> END
}
{roxy_knows_alien:
  # speaker:roxy # expr:teasing
  ما زال جنونيًا أن «ابنة عمك» من مجرة أخرى. على الأقل أخلاقها أفضل من نصف الجامعة.
  -> END
}
{mood < 40:
  # speaker:roxy # expr:tired
  اسمع—تبدو مرهقًا يا ميلو. اجلس خمس دقائق قبل أن تنهار أمامي، حسنًا؟
  -> END
}
# speaker:roxy # expr:teasing
{~تتجول وكأنك لا تملك حبيبة تنتظر اهتمامك.|تدين لي بلاتيه لاحقًا يا موريتي.|بصراحة، شقتك أدفأ مما أعترف به.}
-> END

=== talk_mira_casual ===
{mem_gave_comic_mira:
  # speaker:mira # expr:excited
  قرأت نصف القصة المصورة التي اشتريتها لي! أنت رسميًا أخي المفضل!
  -> END
}
{mira_knows_alien:
  # speaker:mira # expr:mischievous
  ما زلت أحفظ سر ضيفتنا الفضائية يا أخي الكبير! سرك في بئر!
  -> END
}
# speaker:mira # expr:cheerful
{~أهلًا يا أخي الكبير! لا تنسَ أن تأكل طعامًا حقيقيًا اليوم!|عطلة ما بعد التخرج رائعة—أحضر سناكس لو ذهبت للبقالة!|تبدو أقل توترًا بكثير حين تجلس مع الناس فعلًا يا ميلو.}
-> END

=== talk_luca_casual ===
{mem_gave_coffee_luca:
  # speaker:luca # expr:supportive
  البن البرازيلي الذي أحضرته لي ممتاز فعلًا يا ميلو. أفضل شيء اشتريته هذا الشهر.
  -> END
}
{luca_knows_alien:
  # speaker:luca # expr:serious
  أحفظ سر لومي يا صاحبي. فقط انتبه لنفسك أيضًا—الإيجار والأسرار معًا حمل ثقيل.
  -> END
}
{mem_worked_diner:
  # speaker:luca # expr:amused
  سمعت أنك عملت نوبة في مطعم الوجبات السريعة! فخور أنك تدفع الإيجار في موعده أخيرًا.
  -> END
}
# speaker:luca # expr:amused
{~ما زلت صامدًا يا موريتي؟ أخبرني إن أردت قهوة أو نصيحة ستتجاهلها.|لا ترهق نفسك—حتى أنت تحتاج نومًا وطعامًا جيدًا.|لو احتجت مالًا سريعًا، الشغل الحر على حاسوبك مربح جدًا عند ضبط الجودة.}
-> END

// =========================================================================
// المرحلة 3.5 — حوارات المبادرة التلقائية للشخصيات (العربية)
// =========================================================================

=== init_lumi_shy ===
{not milo_knows_alien or not lumi_familiar: -> END}
# speaker:lumi_light # expr:shy
عفوًا... ميلو؟ لم تُرد لومي مقاطعتك، لذلك وقفت تنتظر هنا بهدوء...
{lumi_stability < 55:
  # speaker:lumi_light # expr:nervous
  تشعر لايت أنها ضعيفة قليلًا اليوم. هل يمكننا الحديث لدقيقة أو شرب شاي دافئ معًا؟
- else:
  # speaker:lumi_light # expr:curious
  كانت لومي تتأمل الغرفة وتساءلت عمّا تفكر فيه الآن!
}
* [اقضِ لحظة دافئة معها: «أنتِ لا تقاطعينني أبدًا يا لومي.»]
  # speaker:milo # expr:smiling # effect:rel:lumi:comfort:+10 # effect:lumi_stability:+12
  # speaker:lumi_light # expr:delighted
  تسترخي كتفا لومي تمامًا: «شكرًا لك يا ميلو. هذا يساعد لايت على الثبات.»
* [استأذن بلطف: «أعطني دقائق فقط يا لومي—أنا هنا قريب منكِ.»]
  # speaker:milo # expr:neutral # effect:lumi_stability:+3
  # speaker:lumi_light # expr:shy
  حسنًا! ستذهب لومي للجلوس على الأريكة قليلًا.
-
-> END

=== init_lumi_fire ===
{not milo_knows_alien or not lumi_familiar: -> END}
# speaker:lumi_fire # expr:playful # music:lumi_fire
لم تظن أنني سأقف صامتة في الزاوية طوال اليوم، صحيح يا ميلو؟
* [جارِ ذكاءها بابتسامة: «بصراحة؟ ولا لثانية واحدة. شاي أم دردشة؟»]
  # speaker:milo # expr:amused # effect:rel:lumi:trust:+8 # effect:lumi_stability:+10
  # speaker:lumi_fire # expr:gentle
  هذا هو ميلو الذي أحب الحديث معه فعلًا.
* [حاول الانصراف سريعًا: «ليس الآن يا فاير—لدي مشاغل.»]
  # speaker:milo # expr:tired # effect:lumi_stability:-6
  # speaker:lumi_fire # expr:incisive
  كما تشاء. فقط تذكر كم شخصًا آخر في هذه المدينة يحب الصحبة الشيقة.
-
-> END

=== init_roxy_direct ===
# speaker:roxy # expr:confident
هيي! لا تمرّ بجانبي وكأنني قطعة أثاث في الغرفة يا ميلو.
{mood < 45:
  # speaker:roxy # expr:tired
  تبدو مرهقًا فعلًا. هل تأكل وتنام كإنسان طبيعي، أم يجب أن أراقبك بنفسي؟
- else:
  # speaker:roxy # expr:teasing
  بما أننا هنا معًا—ما رأيك أن تمنح حبيبتك خمس دقائق من اهتمامك؟
}
* [ابتسم واقترب منها: «معكِ حق. كل انتباهي لكِ يا روكسي.»]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+8 # effect:rel:roxy:trust:+5
  # speaker:roxy # expr:affectionate
  هكذا أفضل. أفضل بكثير.
* [اعتذر سريعًا: «أعطني خمس دقائق يا روكسي، أنا مشغول بشيء سريع.»]
  # speaker:milo # expr:embarrassed # effect:rel:roxy:suspicion:+4
  # speaker:roxy # expr:annoyed
  خمس دقائق يا موريتي. أنا أحسب لك الوقت.
-
-> END

=== init_luca_serious ===
# speaker:luca # expr:serious
ميلو—انتظر لحظة. على وجهك نفس نظرة «أنا أواجه ثلاث أزمات في وقت واحد».
{luca_knows_alien:
  # speaker:luca # expr:concerned
  كيف حال لومي؟ والأهم، كيف حالك *أنت* مع الإيجار وحفظ الأسرار؟
- else:
  # speaker:luca # expr:calm
  أطمئن عليك فقط يا صاحبي. لا تنسَ أن تتنفس—اشرب قهوة أو تكلم لو هناك ما يشغلك.
}
* [قدّر اهتمامه: «بصراحة كنت أحتاج سماع هذا. شكرًا يا لوكا.»]
  # speaker:milo # expr:smiling # effect:rel:luca:trust:+8 # effect:rel:luca:loyalty:+6
  # speaker:luca # expr:supportive
  في أي وقت. هذه فائدة أربع سنوات من الصداقة.
* [امزح معه: «أنا بخير يا ماما—مشغول قليلًا فقط!»]
  # speaker:milo # expr:amused # effect:rel:luca:loyalty:+3
  # speaker:luca # expr:amused
  واصل إقناع نفسك بهذا يا موريتي.
-
-> END

=== init_mira_spark ===
# speaker:mira # expr:excited
ميلو! أوقف كل شيء—خطرت لي فكرة عبقرية! لحظة—أولًا، هل نفدت السناكس أم أنك تخبئ الأنواع اللذيذة؟
* [اضحك وتحدث معها: «تفقدي الرف العلوي يا مشاغبة. ما هي الفكرة؟»]
  # speaker:milo # expr:smiling # effect:rel:mira:closeness:+8 # effect:rel:mira:trust:+5
  # speaker:mira # expr:cheerful
  أها! كنت أعرف! والفكرة فقط هي التأكد أنك لم تتحول إلى شخص بالغ ممل!
* [مازحها: «أخبريني بعد عشر دقائق—دعيني أكمل جولتي أولًا!»]
  # speaker:milo # expr:amused # effect:rel:mira:closeness:+3
  # speaker:mira # expr:mischievous
  حسنًا، حسنًا! سأذهب لتفقد الثلاجة بينما أنتظر!
-
-> END

=== storylet_dusk_window ===
# speaker: narrator
آخر خيط نور بينزلق من على حيطة الصالة.
# speaker: lumi_light
أهو ظهر تاني. استنى... النور مش بيمشي. ده بس بيبقى أرفع.
* [اقعد اتفرّج مع لومي.]
    # speaker: milo
    طب نشوف هيبقى رفيع قد إيه.
    # speaker: lumi_light
    أنا حابة كده. مش لازم نقول حاجة.
    # effect:rel:lumi:comfort:2
    -> END
* [سيب لومي تتفرّج لوحدها.]
    # speaker: milo
    هسيب لك الشباك.
    # speaker: lumi_light
    شكرًا. أظن إني عايزة أتفرّج على آخر حتّة لوحدي.
    -> END

=== storylet_morning_sounds ===
# speaker: narrator
صوت التلاجة بيهدى لحد ما تسكت. للحظة، صوت الشقة بيتغير.
# speaker: mira
أهي! سمعتوا؟ أخيرًا سكتت.
# speaker: lumi_light
دلوقتي سامعة صوت الشارع. كنت فاكرة الأوضة سكتت، بس لأ.
* [اسمع معاهم شوية.]
    # speaker: milo
    نشوف نقدر نسمع إيه تاني.
    # speaker: mira
    عربية، حد على السلم... ومفيش أي صوت لحد بيعمل قهوة. مأساة.
    # speaker: lumi_light
    بحب اللعبة الصغيرة دي.
    -> END
* [قول لهم إنك لازم تمشي.]
    # speaker: milo
    هسيبكم تكملوا. ورايا كام حاجة.
    # speaker: mira
    يلا روح. إحنا هنكمل الموسيقى.
    # speaker: lumi_light
    أشوفك بعدين يا ميلو.
    -> END

=== storylet_luca_coffee_break ===
# speaker: narrator
لوكا بيلف فنجان القهوة من إيده، وبيبص للدائرة الصغيرة اللي سابها على الترابيزة.
# speaker: luca
جيت هنا عشان أبطل أفكر في المذاكرة. لحد دلوقتي عملت قايمة بالحاجات اللي لازم أفكر فيها بعدين.
* [اقترح عليه ياخد استراحة بجد.]
    # speaker: milo
    خمس دقايق. من غير قوايم ولا مذاكرة.
    # speaker: luca
    معاد مع اللاشيء تمامًا. أقدر أعمل كده.
    -> END
* [اتمنى له بعد ظهر هادي.]
    # speaker: milo
    هسيبك مع قهوتك. استمتع بالهدوء.
    # speaker: luca
    شكرًا. هحاول معملش قايمة بأسباب الاستمتاع بيه.
    -> END

=== storylet_mira_photo_walk ===
# speaker: narrator
ميرا قاعدة على ركبتها جنب الممر، وموجهة الكاميرا ناحية ضل معووج.
# speaker: mira
بص! ضل الدكة عامل زي كلب طويل بشكل مضحك.
* [اقترح اسم للصورة.]
    # speaker: milo
    أطول كلب في ألدر بروك.
    # speaker: mira
    أيوه! على طول في مجموعتي الجادة جدًا من الصور المهمة للغاية.
    -> END
* [سيبها تكمل تصوير.]
    # speaker: milo
    هسيبك تصوري التحفة الفنية بتاعتك.
    # speaker: mira
    شكرًا! ممكن يجري لو الشمس اتحركت.
    -> END

=== storylet_shared_kettle ===
# speaker: narrator
في نفس الصبح، الغلّاية بتعمل تكّة تاني. لومي بترفع راسها قبل ما أي حد فيكم يتكلم.
# speaker: lumi_light
أنا عارفة الصوت ده. الميّه جاهزة.
# speaker: mira
بالضبط. تحبي الشاي تقيل قد إيه؟
* [سيب لومي تختار تعمل الشاي إزاي.]
    # speaker: milo
    ممكن تبدأي بشوية صغيرين وتشوفي الطعم.
    # speaker: lumi_light
    أبدأ بشوية صغيرين. لو حبيته أتقل أقدر أزوّد.
    -> END
* [سيبهم يعملوا الشاي.]
    # speaker: milo
    هسيبكم تعملوا الشاي براحتكم.
    # speaker: lumi_light
    أشوفك بعد شوية.
    -> END
