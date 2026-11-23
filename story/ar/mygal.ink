// =========================================================================
// MYGAL — القصة الكاملة بلغة Ink (العربية)
// كوميديا رومانسية دافئة — 4 فصول — 4 عائلات نهايات متفائلة
// فصل صارم بين الحقيقة الموضوعية ومعتقدات كل شخصية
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
يتسلل ضوء الصباح الدافئ فوق سجادة غرفة المعيشة. شقتك فوضوية قليلًا، دافئة جدًا، ومكانك الخاص بالكامل.
# speaker:milo # expr:smiling
القهوة جاهزة، والمحاضرات لن تبدأ قبل ساعة، وروكسي ما زالت في رحلتها لعدة أيام أخرى. بصراحة؟ صباح ثلاثاء لطيف جدًا.
# speaker:narrator # sfx:phone
يهتز هاتفك فوق طاولة القهوة. رسالة من روكسي تظهر على الشاشة في موعدها المعتاد.
# speaker:roxy # expr:teasing
(رسالة) «لا تقل لي إنك استيقظت للتو يا ميلو. أرسل دليلًا أنك ارتديت ملابسك ولم تعش على البيتزا الباردة في غيابي.»
* [ردّ بحنان: «أشتاق إليك بالفعل. وحضّرت إفطارًا حقيقيًا اليوم.»]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+6 # effect:rel:roxy:trust:+4
  تلتقط صورة سريعة لكوب القهوة والتوست. تظهر نقاط الكتابة عند روكسي في اللحظة نفسها تقريبًا.
  # speaker:roxy # expr:affectionate
  (رسالة) «شاطر. احتفظ بجزء من هذا اللطف لعودتي، حسنًا؟ أحبك.»
* [مازحها: «البيتزا الباردة مجموعة غذائية معتمدة يا روكسان.»]
  # speaker:milo # expr:amused # effect:rel:roxy:affection:+4
  # speaker:roxy # expr:annoyed
  (رسالة) «لا تستخدم اسمي الكامل إلا إذا كنت تعتذر. التزم الهدوء يا ميلو، سأتصل بك مساءً.»
-
# speaker:narrator
وقبل أن تضع الهاتف في جيبك، تصل رسالة من لوكا: «نتقابل في ساحة الجامعة أم في المقهى لاحقًا؟ ونعم، أعرف أنك لم تبدأ القراءة المطلوبة بعد.»
# speaker:milo # expr:neutral # effect:complete:a1_1_ordinary_day # effect:journal:explore_start
حسنًا. تجوّل في الشقة، تفقد هاتفك، أو اخرج إلى ساحة الجامعة أو المقهى للقاء لوكا.
-> END

=== a1_2_lumi_arrival ===
# speaker:narrator # music:lumi_light # sfx:door
مع حلول المساء، يُسمع طرق خفيف ومتردد على باب الشقة. تقف في ضوء الممر شابة قصيرة القامة ترتدي كنزة كريمية واسعة، وتبدو تائهة تمامًا.
# speaker:lumi_light # expr:nervous
عفوًا... هل هذا مكان آمن للراحة؟ الأضواء في الخارج كانت صاخبة جدًا، و—أوه، أنت طويل جدًا.
# speaker:milo # expr:surprised
أه—مرحبًا؟ هل أنتِ بخير؟ هل تحتاجين الاتصال بأحد؟ لحظة... هل أذناكِ—
# speaker:lumi_light # expr:shy
آه! نسيت لومي إخفاءهما جيدًا. أرجوك لا تصرخ. البشر يصرخون عندما لا تطابق الأشكال توقعاتهم.
# speaker:milo # expr:surprised
انتظري لحظة. «البشر»؟ هل قلتِ «البشر» كأنكِ... لستِ منهم؟
# speaker:lumi_light # expr:apologetic # sfx:lumi_flicker
لنصف ثانية، يلمع بريق ذهبي خافت في عينيها البنفسجيتين، ويتموج الهواء حول شعرها كحرارة الصيف—ثم يعود كل شيء إلى دفئه الهادئ.
# speaker:lumi_light # expr:reflective # effect:fact:lumi_sheltered:true # effect:fact:milo_knows_alien:true
أنا مسافرة بالغة من... مكان بعيد جدًا عن هنا. خفضتُ معظم قدراتي وذكائي بإرادتي لأنني أردتُ حياة بسيطة وهادئة. اسمي لومي.
* [رحّب بها بدفء: «تفضلي بالدخول يا لومي. لنعدّ لكِ كوب شاي أولًا.»]
  # speaker:milo # expr:smiling # effect:rel:lumi:trust:+10 # effect:rel:lumi:comfort:+10
  # speaker:lumi_light # expr:delighted
  شاي؟ أوراق دافئة في الماء؟ لومي ستحب ذلك كثيرًا. شكرًا لك يا ميلو.
* [كن حذرًا ولطيفًا: «يمكنك البقاء الليلة، لكننا نحتاج إلى قواعد واضحة للمنزل.»]
  # speaker:milo # expr:concerned # effect:rel:lumi:trust:+5 # effect:rel:lumi:comfort:+4
  # speaker:lumi_light # expr:neutral
  قواعد المنزل تبدو منطقية جدًا. تعدكِ لومي ألّا تكسر أثاثك أو قوانين الفيزياء المحلية.
-
# speaker:narrator # effect:complete:a1_2_lumi_arrival # effect:advance_time
وهكذا، بينما حبيبتك الحقيقية روكسي مسافرة، أصبحتَ تؤوي ضيفة فضائية في شقتك. هي ليست قريبتك. وليست حبيبتك. هي ببساطة لومي—وقد أُعجبت بأريكتك بالفعل.
-> END

=== a1_3_house_rules ===
# speaker:narrator # music:home
في صباح اليوم التالي، تجلس لومي متربعة على أريكة غرفة المعيشة، تتأمل جهاز التحكم بالتلفاز كأنه معاهدة دبلوماسية.
# speaker:lumi_light # expr:curious
ميلو، لماذا يتجادل الأشخاص الصغار داخل هذا الصندوق الزجاجي بصوت عالٍ حول خبز الكعك؟
# speaker:milo # expr:amused
لأن التلفزيون البشري يقوم على الدراما والزبدة. اسمعي—علينا تنظيم النوم والوجبات أثناء إقامتك هنا. يمكنكِ أخذ سريري وسأنام أنا على الأريكة، أو العكس.
# speaker:lumi_light # expr:shy
لومي تحب الأريكة! إنها ناعمة جدًا ورائحتها مثل القهوة والشمس. وأيضًا... هناك شيء يجب أن تعرفه.
# speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:lumi_state:flicker
تستقيم جلستها قليلًا. ولنبضة قلب واحدة، تلمع عيناها ببريق ذهبي دافئ، ويصبح صوتها واثقًا وحادّ الذكاء.
# speaker:lumi_fire # expr:composed
عندما أُبقي نفسي على وضع «لايت»، أبقى لطيفة وبسيطة. لكن إذا زاد التوتر أو الجوع أو الإرهاق، يضعف الكبح—فتقابلني أنا بدلًا منها.
# speaker:milo # expr:surprised
مهلًا. الشخص نفسه، لكن... بمستوى طاقة مختلف؟
# speaker:lumi_light # expr:apologetic # effect:lumi_state:light
يتلاشى البريق الذهبي، فتضم كمّي كنزتها بخجل واحمرار خفيف.
# speaker:lumi_light # expr:nervous
أحيانًا تسميها لومي «لومي السيئة». إنها أذكى مني بكثير وجريئة قليلًا... رغم أننا نتشارك الذكريات. أرجوك لا تخف منّا.
* [طمئنها: «لا أخاف من أي جانب فيكِ. فقط أخبريني حين تحتاجين للراحة.»]
  # speaker:milo # expr:smiling # effect:rel:lumi:trust:+8 # effect:rel:lumi:affection:+6
  # speaker:lumi_light # expr:delighted
  التنفس بقربك سهل جدًا يا ميلو.
* [خفّف الجو بمزحة: «طالما أن وضع فاير لن يأكل كل المعكرونة عندي، فنحن بخير.»]
  # speaker:milo # expr:amused # effect:rel:lumi:comfort:+8
  # speaker:lumi_light # expr:curious
  معكرونة؟ أوه! لومي لا تستطيع تقديم أي وعود بخصوص المعكرونة.
-
# speaker:narrator # effect:complete:a1_3_house_rules # effect:set_act:2 # effect:advance_time
انتهى الفصل الأول. أصبحت الشقة أكثر حيوية—في التوقيت المثالي تمامًا لزيارة عائلية غير متوقعة.
-> END

=== a2_1_mira_arrival ===
# speaker:narrator # music:mira # sfx:door
ينفتح الباب الأمامي بحماس قبل أن تضع كوبك حتى. تندفع ميرا بشعرها النحاسي وسترتها الفيروزية مباشرة إلى غرفة المعيشة.
# speaker:mira # expr:excited
مفاجأة! عطلة الصيف بعد التخرج تعني أنني سأقيم عند أخي المفضل لعدة أيام—لحظة واحدة!
# speaker:narrator
تتوقف ميرا فجأة قرب طاولة القهوة، وتتسع عيناها الخضراوان وهي ترى لومي متكورة في كنزتك الواسعة على الأريكة.
# speaker:mira # expr:mischievous
يا إلهي! توقف كل شيء يا ميلو موريتي! هل انفصلتَ عن روكسي؟! لأن هذه اللطيفة إذا كانت حبيبتك الجديدة، فأنا أرفع تقييمي لذوقك فورًا!
# speaker:lumi_light # expr:curious
«حبيبة»؟ لومي هي—
# speaker:milo # expr:embarrassed # effect:set_belief:mira:lumi_relation:new_girlfriend
يتجمد ميلو لثانية كارثية واحدة—كافية لتبتسم ميرا بانتصار—قبل أن يدركه ضميره الأخوي فورًا.
* [صحّح لها فورًا دون كشف السر الفضائي: «توقفي يا ميرا! لومي ليست حبيبتي—أنا وروكسي ما زلنا معًا. هي مجرد صديقة تقيم هنا مؤقتًا.»]
  # speaker:milo # expr:protective # effect:set_belief:mira:lumi_relation:just_guest # effect:set_belief:mira:girlfriend_corrected:true # effect:rel:mira:trust:+8
  # speaker:mira # expr:confused
  أوه! حقًا؟ ما زلتَ مع روكسي؟ حسنًا، شكرًا لأنك لم تتركني أسبب إحراجًا. على كل حال، أهلًا يا لومي! أنا ميرا، أخت ميلو الأروع بكثير!
  # speaker:lumi_light # expr:delighted
  مرحبًا يا ميرا! طاقتك مشرقة جدًا.
* [ثق بميرا وأخبرها الحقيقة: «اجلسي يا ميرا. هي ليست حبيبتي... بل هي في الحقيقة ليست من كوكب الأرض.»]
  # speaker:milo # expr:concerned # effect:set_belief:mira:lumi_relation:alien_friend # effect:set_belief:mira:girlfriend_corrected:true # effect:set_belief:mira:knows_alien:true # effect:rel:mira:trust:+12 # effect:rel:lumi:trust:+6
  # speaker:lumi_light # expr:flicker # sfx:lumi_flicker
  تسمح لومي بتردد لقرني استشعارها الذهبيين بالوميض لثانيتين. تحدق ميرا، ترمش مرة واحدة، ثم تبتسم من الأذن إلى الأذن.
  # speaker:mira # expr:excited
  مستحيل! فضائية حقيقية في غرفة معيشة ميلو؟! حسنًا، سركِ في بئر—وسأخذكِ بالتأكيد لتجربة الوافل المثلج!
* [ماطل بارتباك: «الموضوع معقد يا ميرا! سأشرح لكِ لاحقًا، أعدكِ!»]
  # speaker:milo # expr:tired # effect:rel:mira:trust:-4
  # speaker:mira # expr:mischievous
  «معقد» بلغة ميلو تعني «أنا في ورطة». حسنًا، سأتركك تتوتر بينما أصادق حبيبتك الجديدة الغامضة!
-
# speaker:narrator # effect:complete:a2_1_mira_arrival # effect:advance_time
تضع ميرا حقيبتها في المدخل وتسحب لومي فورًا نحو المطبخ لتفقد الوجبات الخفيفة.
-> END

=== a2_2_mira_lumi_friendship ===
# speaker:narrator # music:park
تتسلل شمس العصر بين أشجار الحديقة. أقنعت ميرا لومي بتجربة ثلاث مخبوزات مختلفة وتقييم كل كلب يمر أمام المقعد.
# speaker:mira # expr:cheerful
أرأيتِ؟ الأرض ليست مجرد إيجار وامتحانات! إنها كرواسون مقرمش وكلاب ذهبية لطيفة لا تفكر في أي همّ.
# speaker:lumi_light # expr:delighted
الكلب الأصفر نظر إلى لومي وهزّ نصفه الخلفي بالكامل! ميرا، صداقتكِ دافئة جدًا.
{mira_knows_alien:
  # speaker:mira # expr:sincere
  اسمعي—فضائية أم بشرية، أصبحتِ عالقة معي كصديقة يا لومي. فقط لا تخبري ميلو أنني ألطف معكِ منه.
- else:
  {mira_gf_corrected:
    # speaker:mira # expr:cheerful
    بصراحة، أنا سعيدة أن ميلو أوضح موضوع «الحبيبة» مبكرًا. الصداقة بدون دراما روكسي أجمل بكثير!
  - else:
    # speaker:mira # expr:mischievous
    ما زلت أظن أن ميلو يخفي شيئًا عنكِ وعن روكسي! هل أنتِ متأكدة أنكِ لستِ حبيبته الجديدة سرًا؟
    * [صحّح الآن: «بجدية يا ميرا—لومي ليست حبيبتي. أنا وروكسي لم ننفصل.»]
      # speaker:milo # expr:concerned # effect:set_belief:mira:lumi_relation:just_guest # effect:set_belief:mira:girlfriend_corrected:true # effect:rel:mira:trust:+6
      # speaker:mira # expr:surprised
      حسنًا، حسنًا، أصدقك! يبدو أنك فعلًا تكره الكذب عليّ.
    * [غيّر الموضوع إلى الكلاب والمخبوزات]
      # speaker:milo # expr:embarrassed
      انظري، كلب ذهبي آخر هناك!
  }
}
# speaker:milo # expr:smiling # effect:rel:lumi:comfort:+8 # effect:rel:mira:closeness:+8 # effect:complete:a2_2_mira_lumi_friendship # effect:advance_time
وأنت تراقب ميرا ولومي تضحكان على المقعد، تدرك أن هذه أول مرة لا تبدو فيها لومي قلقة حول ما إذا كانت تنتمي لهذا المكان.
-> END

=== a2_3_luca_visit ===
# speaker:narrator # music:cafe
في مقهى الحي، يدفع لوكا كوب إسبريسو طازج نحوك عبر الطاولة، ويتأملك بهدوء الصديق المقرب الذي يعرفك منذ أربع سنوات في الثانوية.
# speaker:luca # expr:amused
تفقدتَ هاتفك ست مرات في عشر دقائق يا ميلو. وعندما مررتُ ببنايتك أمس، رأيت فتاة شقراء لم أرها من قبل تسقي نباتاتك.
# speaker:milo # expr:embarrassed
الأمر ليس كما يبدو يا لوكا. أنا لا أخون روكسي.
# speaker:luca # expr:serious
أعرفك يا صاحبي. أنت سيئ جدًا في الكذب، وهذا مطمئن فعلًا الآن. لكن إذا كنت في مأزق حقيقي، أخبرني.
* [صارح لوكا بالحقيقة الفضائية: «ستظن أنني فقدت عقلي، لكن لومي ليست بشرية.»]
  # speaker:milo # expr:concerned # effect:set_belief:luca:lumi_relation:known_alien # effect:set_belief:luca:knows_alien:true # effect:rel:luca:trust:+12
  # speaker:luca # expr:surprised
  ...انتظر. أنت جاد تمامًا. من ملامح وجهك، أنت لا تمزح أبدًا. حسنًا، خذ نفسًا. أنا في صفك يا ميلو، لكن لا تتوقع أن تصدق روكسي قصة ضعيفة.
* [أبقِ الأمر عامًا: «إنها صديقة في ظرف صعب. فقط ثق بي لعدة أيام يا لوكا.»]
  # speaker:milo # expr:neutral # effect:set_belief:luca:lumi_relation:trusted_guest # effect:rel:luca:trust:+4
  # speaker:luca # expr:calm
  حسنًا، سأثق بك—بشرط ألّا تدع روكسي تصطدم بكارثة على حين غرة.
-
# speaker:narrator
يصمت لوكا لحظة، ويحرّك قهوته بعناية مبالغ فيها. يتحول هدوؤه المعتاد إلى ارتباك نادر.
# speaker:luca # expr:crush # effect:set_belief:luca:disclosed_crush_to_milo:true
اسمع... في موضوع مختلف تمامًا. هل تواعد ميرا أحدًا منذ تخرجت؟
# speaker:milo # expr:surprised
لحظة. لماذا تسأل؟
# speaker:luca # expr:embarrassed
حسنًا، قد يكون هناك سبب. أعرفها منذ الثانوية كأختك الصغرى النشيطة طبعًا—لا شيء غريب—لكنني أدركت مؤخرًا كم هي ذكية ومبهجة فعلًا. ولأنك أقرب أصدقائي، لم أرد أن أفعل شيئًا من وراء ظهرك.
* [موقف الأخ الكبير المحترم: «هي أختي ويهمني أمرها—لكن القرار لها. تحدّث معها بصدق، ولا تعامل الأمر كلعبة.»]
  # speaker:milo # expr:protective # effect:rel:luca:loyalty:+10 # effect:rel:luca:mira_courage:+12
  # speaker:luca # expr:supportive
  لن أفكر أبدًا في معاملته كلعبة. شكرًا لك يا ميلو، فعلًا.
* [مازحه بدفء: «تستأذنني يا أدلر؟ خطوة شجاعة. فقط لا تجعل الجو محرجًا إن رفضت.»]
  # speaker:milo # expr:amused # effect:rel:luca:loyalty:+6 # effect:rel:luca:mira_courage:+8
  # speaker:luca # expr:amused
  اتفقنا. أستطيع تقبّل الرفض بأناقة... على الأرجح.
-
# speaker:narrator # effect:complete:a2_3_luca_visit # effect:advance_time
صدق لوكا يذكّرك كم أنت محظوظ بوجوده إلى جانبك.
-> END

=== a2_4_mira_leaves ===
# speaker:narrator # music:home
في الشقة صباح اليوم التالي، تخرج ميرا من المدخل وحقيبتها مغلقة بالفعل ومعلقة على كتفها.
# speaker:mira # expr:cheerful
ميلو! لقد اتخذت قرارًا.
# speaker:milo # expr:amused
هل يجب أن أتفقّد حسابي البنكي؟
# speaker:mira # expr:excited
سأعود إلى بيت أمي لفترة! شعرت بالملل، اشتقت لسريري، وأمي وعدتني باللازانيا الليلة.
# speaker:milo # expr:surprised
بالأمس قلتِ إنكِ تريدين البقاء أسبوعًا آخر!
# speaker:mira # expr:mischievous
ذلك كان بالأمس! حاول مواكبة التطورات يا عجوز.
# speaker:lumi_light # expr:nervous
ترفع لومي نظرها من الأريكة، وهي تشدّ كمّ كنزتها بقلق لطيف.
# speaker:lumi_light # expr:apologetic
لكن ميرا كانت سعيدة هنا. هل فعلت لومي شيئًا خاطئًا؟
# speaker:mira # expr:sincere
تتقدم ميرا فورًا وتعانق لومي عناقًا دافئًا وسريعًا.
# speaker:mira # expr:cheerful
لا يا لطيفة! يمكنني أن أحب البقاء هنا وأرغب في الذهاب لمكان آخر في الوقت نفسه. سأراسلكِ طوال الوقت، اتفقنا؟
# speaker:lumi_light # expr:reflective
...أوه. مسموح للبشر أن يغادروا دون أن يتوقفوا عن الاهتمام؟
# speaker:milo # expr:smiling
هي عادةً لا تستأذن أصلًا. راسليني عندما تصلين لبيت أمي يا ميرا—بجدية.
# speaker:narrator # sfx:door # effect:fact:mira_visiting:false # effect:fact:mira_voluntarily_left:true # effect:complete:a2_4_mira_leaves # effect:set_act:3 # effect:advance_time
بتلويحة وابتسامة، تغادر ميرا بقرارها الخاص تمامًا. تعود الشقة هادئة—قبل ساعات فقط من إضاءة هاتفك برسالة من روكسي: «وصلت طائرتي مبكرًا. قادمة الليلة. اشتقت إليك.»
-> END

=== a3_1_roxy_returns ===
# speaker:narrator # music:roxy # sfx:door
يصبغ ضوء الغروب نافذة غرفة المعيشة بلون كهرماني دافئ. يدور المفتاح في القفل، وتدخل روكسي—شعرها الوردي والبنفسجي يلمع تحت المصباح بجذوره الشقراء، وعيناها الرماديتان الحادتان تلينان فور رؤيتك.
# speaker:roxy # expr:affectionate
أهلًا يا ميلو. هل نجوتَ في غيابي، أم احترق المطبخ؟
# speaker:milo # expr:smiling
مرحبًا بعودتك يا روكسي. اشتقت إليك—
# speaker:narrator
ثم ينزلق بصر روكسي خلف كتفك نحو الأريكة، حيث ترمش لومي بأدب فوق كوب من شاي البابونج.
# speaker:roxy # expr:suspicious
...ميلو. مَن الجالسة على أريكتنا بكنزتك؟
# speaker:milo # expr:embarrassed
أه—روكسي، هذه لومي! إنها... ابنة عمي. تزورنا من الخارج. بشكل مؤقت!
# speaker:roxy # expr:annoyed # effect:fact:roxy_away:false # effect:fact:roxy_returned:true # effect:set_belief:roxy:lumi_relation:overseas_cousin
دعني أفهم الأمر جيدًا. في غيابي، انتقلت «ابنة عمك من الخارج» للسكن في شقتك. ابنة عم لم تذكرها مرة واحدة طوال سنة كاملة.
# speaker:lumi_light # expr:curious
يبدو أن روكسي بارعة جدًا في طرح الأسئلة.
# speaker:milo # expr:tired
لا تتخيلين إلى أي مدى.
* [حافظ على هدوئك وحنانك: «آسف لأنني لم أخبرك مبكرًا—كان الأمر مفاجئًا. دعيني أعزمكِ على المقهى غدًا، وحدنا.»]
  # speaker:milo # expr:smiling # effect:rel:roxy:affection:+8 # effect:rel:roxy:suspicion:-4 # effect:promise:roxy_cafe_date
  # speaker:roxy # expr:teasing
  همم. محاولة لطيفة لتغيير الموضوع يا موريتي. حسنًا—تدين لي بقهوة وطاولتي المفضلة غدًا. لا تنسَ.
* [دافع بتوتر: «كانت تحتاج مكانًا تقيم فيه يا روكسي. لا داعي للتحقيق معها.»]
  # speaker:milo # expr:concerned # effect:rel:roxy:suspicion:+10 # effect:rel:roxy:jealousy:+8
  # speaker:roxy # expr:jealous
  أنا لا أحقق معها—أنا ألاحظ كم أصبحتَ دفاعيًا بسرعة. سنتحدث لاحقًا.
-
# speaker:narrator # effect:complete:a3_1_roxy_returns # effect:advance_time
تضع روكسي حقيبتها بهدوء واثق، لكن نظراتها تظل متعلقة بلومي. قصة «ابنة العم» منحتك بعض الوقت—بالكاد.
-> END

=== a3_2_same_couch ===
# speaker:narrator # music:home
بعد يومين، تخرج من المطبخ لتشهد مشهدًا غير متوقع: روكسي ولومي تجلسان معًا على الأريكة وبينهما مجلة أزياء مفتوحة.
# speaker:roxy # expr:teasing
لا، انظري، هذه الدرجة الكريمية تناسبكِ فعلًا—المشكلة فقط أنكِ استوليتِ على مقاس ميلو الأكبر بدرجتين.
# speaker:lumi_light # expr:delighted
روكسي تعرف الكثير عن الألوان والأقمشة! لومي اختارت هذه الكنزة فقط لأنها تشبه الغيمة.
# speaker:roxy # expr:tired
تتوقف روكسي قليلًا، تفرك الظل الخفيف تحت عينيها الرماديتين من قلة النوم، ويخفت درعها الاجتماعي المعتاد.
# speaker:roxy # expr:confident
اسمعي... ما زلت لا أصدق تمامًا قصة «ابنة العم من الخارج». لكنكِ لطيفة بشكل غريب يا لومي. فقط لا تحاولي سرقة حبيبي، حسنًا؟
# speaker:lumi_light # expr:shy
لومي لا تسرق أحدًا. البشر ليسوا ملاعق.
* [ابتسم وانضم إليهما: «بصراحة، رؤيتكما تنسجمان هكذا أجمل شيء حدث هذا الأسبوع.»]
  # speaker:milo # expr:smiling # effect:rel:roxy_lumi:rapport:+14 # effect:rel:roxy:affection:+6 # effect:rel:lumi:comfort:+6
  # speaker:roxy # expr:affectionate
  لا تغترّ يا ميلو. والآن اذهب وأعدّ لنا الشاي قبل أن أغيّر رأيي.
* [مازح روكسي: «انتبهي يا روكسي—قد تسرق مجلات الأزياء بدلًا مني.»]
  # speaker:milo # expr:amused # effect:rel:roxy_lumi:rapport:+10 # effect:rel:roxy:trust:+5
  # speaker:lumi_light # expr:curious
  هل المجلات قابلة للسرقة؟ لومي ستعيدها!
-
# speaker:narrator # effect:complete:a3_2_same_couch # effect:advance_time
لساعة دافئة ومضحكة، تبدو غرفة المعيشة أقل شبهًا بساحة معركة وأقرب كثيرًا إلى بيت حقيقي.
-> END

=== a3_3_fire_in_living_room ===
# speaker:narrator # music:lumi_fire
في ذلك المساء، يرتفع التوتر. تلاحظ روكسي قلادة معدنية غريبة تركتها لومي على طاولة القهوة—وتبدأ بطرح أسئلة دقيقة عن الجواز والرحلات.
# speaker:roxy # expr:suspicious
لا ختم جواز سفر، لا حقائب، ولم تعرفي حتى اسم مدينة ميلو الأصلية. ميلو، توقف عن التحديق في الأرض.
# speaker:lumi_light # expr:flicker # sfx:lumi_flicker # effect:lumi_state:flicker
يتوتر كتفا لومي. يضعف الكبح—يلمع بريق كهرماني دافئ في عينيها، وتميل بشرتها إلى اللافندر الفاتح بنقوش دقيقة متوهجة، ويتحول شعرها إلى البلاتيني.
# speaker:lumi_fire # expr:playful # effect:lumi_state:fire
تتكئ «فاير لومي» على وسائد الأريكة بثقة آسرة وهدوء لافت.
# speaker:roxy # expr:surprised
مهلًا—توقفي! ما الذي حدث لعينيكِ للتو؟! هل ترتدين عدسات لاصقة؟!
# speaker:lumi_fire # expr:incisive
أنتِ تبذلين جهدًا كبيرًا لتبدي غاضبة يا روكسان، بينما ما تخشينه حقًا هو أن تكوني آخر من يعرف الحقيقة في هذه الغرفة.
# speaker:roxy # expr:jealous
عفوًا؟! كيف عرفتِ—
# speaker:lumi_fire # expr:composed
ألتقط بعض الأفكار السطحية حين ترتفع المشاعر. ليس كل شيء—وقد أكون مخطئة. هل تودين أن أكون مخطئة؟
# speaker:milo # expr:concerned
حسنًا! ليتنفس الجميع! فاير—من فضلك لا تستفزي دفاعاتها. روكسي، هي لا تحاول إيذاءك.
* [قف بينهما بهدوء واحمِ الاثنتين: «روكسي، أنا مَن اخترع قصة ابنة العم. لا تفرّغي غضبك في لومي—وفاير، توقفي عن قراءة الأفكار.»]
  # speaker:milo # expr:protective # effect:set_belief:roxy:cousin_challenged:true # effect:set_belief:roxy:lumi_relation:suspicious_lie # effect:rel:roxy:trust:+8 # effect:rel:lumi:trust:+8 # effect:rel:roxy_lumi:rapport:+8
  # speaker:lumi_fire # expr:gentle
  معك حق يا ميلو. وهي أشجع مما تظن على أي حال.
  # speaker:roxy # expr:tired
  ...حسنًا. أنا غاضبة منك لأنك كذبت يا ميلو، لا منها لأنها موجودة. لكنك تدين لي بالحقيقة الكاملة قريبًا.
* [ركّز على تهدئة لومي أولًا: «أنتِ بأمان يا لومي. لا تحتاجين لرفع دروعك هنا.»]
  # speaker:milo # expr:concerned # effect:set_belief:roxy:cousin_challenged:true # effect:set_belief:roxy:lumi_relation:suspicious_lie # effect:rel:lumi:affection:+10 # effect:rel:roxy:jealousy:+6
  # speaker:lumi_fire # expr:thoughtful
  دروع... همم. أصبحتَ أكثر نضجًا يا ميلو.
-
# speaker:narrator # effect:lumi_state:light # effect:complete:a3_3_fire_in_living_room # effect:advance_time
بعد تنهيدة طويلة، يعود البريق الذهبي إلى هدوء عيني «لايت لومي» البنفسجيتين. لقد انكشف الشق في الكذبة—والآن حان وقت الصدق.
-> END

=== a3_4_conflicting_claims ===
# speaker:narrator # music:home # sfx:phone
بعد ظهر اليوم التالي، تتشابك كل الخيوط دفعة واحدة. يرن هاتفك على مكبر الصوت باتصال من ميرا بينما تقف روكسي أمامك تمامًا عند طاولة المطبخ!
# speaker:mira # expr:excited
(هاتف) «أهلًا ميلو! أخبر لومي أنني وجدت وصفة الوافل! وأيضًا—»
{mira_gf_corrected:
  # speaker:mira # expr:cheerful
  (هاتف) «—أخبرها أنني سعيدة أنها بقيت صديقتك حتى بعد أن ظننتها حبيبتك الجديدة في أول يوم! هاها!»
- else:
  # speaker:mira # expr:mischievous
  (هاتف) «—كيف حال حبيبتك الجديدة الغامضة؟! هل أخبرتَ روكسي أخيرًا؟!»
}
# speaker:roxy # expr:suspicious # effect:set_belief:roxy:cousin_challenged:true
تضع روكسي كوب قهوتها على الطاولة بدقة مخيفة.
# speaker:roxy # expr:annoyed
«حبيبتك الجديدة»؟! ميرا ظنّت «ابنة عمك من الخارج» حبيبتك الجديدة؟!
{luca_knows_alien:
  # speaker:narrator
  في اللحظة نفسها يطرق لوكا الباب ويدخل ومعه أكياس البقالة—فيقرأ الجو فورًا.
  # speaker:luca # expr:serious
  كفى تأجيلًا يا ميلو. روكسي تستحق القصة الحقيقية، وسأشهد معك إن ظنّت أنك تمزح.
}
* [اعترف لروكسي بالكامل الآن: «اجلسي يا روكسي. لومي ليست ابنة عمي وليست خيانة. هي فضائية حقيقية—وما رأيتِه بالأمس كان حقيقيًا.»]
  # speaker:milo # expr:protective # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien # effect:rel:roxy:trust:+14 # effect:rel:roxy:suspicion:-15 # effect:rel:lumi:trust:+8
  # speaker:roxy # expr:surprised
  ...فضائية. تريدني أن أصدق أنني كنت أغار من كائن فضائي متغير الشكل يحب شاي البابونج؟!
  # speaker:lumi_light # expr:apologetic
  لومي آسفة جدًا لأنها سبّبت مشكلة بينكِ وبين ميلو يا روكسي.
  # speaker:roxy # expr:tired
  تطلق روكسي ضحكة مذهولة وتمسح جبينها: «حسنًا. أحتاج دقيقة، ولاتيه قوي جدًا، وصفر أكاذيب بعد اليوم يا ميلو موريتي.»
* [اعتذر عن الأكاذيب أولًا وعدها بالمصارحة الليلة: «أخطأت في قصص التغطية يا روكسي. لم أخُنكِ—كنت أحاول حماية لومي. سأريكِ كل شيء الليلة.»]
  # speaker:milo # expr:concerned # effect:rel:roxy:trust:+6 # effect:rel:roxy:suspicion:-4
  # speaker:roxy # expr:suspicious
  الليلة يا ميلو. لا مزيد من التهرب.
-
# speaker:narrator # effect:complete:a3_4_conflicting_claims # effect:advance_time
تتكشف القصص المتضاربة أخيرًا. خذ استراحة قصيرة في المقهى أو الجامعة أو الشقة قبل الفصل الأخير.
-> END

=== a3_5_breathing_room ===
# speaker:narrator # music:cafe
مساء ذهبي هادئ يمنح الجميع مساحة للتنفس. في المقهى، تقلّب روكسي قهوتها بعيدًا عن درع ملكة الجامعة، بينما يلوّح لوكا من طاولة قريبة ومعه ميرا!
# speaker:roxy # expr:tired # effect:fact:roxy_date_kept:true # effect:rel:roxy:affection:+10 # effect:rel:roxy:trust:+8
شكرًا لأنك التزمتَ بموعد القهوة يا ميلو. أعرف أنني أكون متملكة أحيانًا. الناس في الجامعة يعجبون بالنسخة اللامعة فقط؛ معك أنت لم أضطر للتمثيل... لذلك أفزعني احتمال خسارتك.
# speaker:milo # expr:smiling
لن تخسريني بسبب الأسرار بعد اليوم يا روكسي. أنا أحب النسخة الحقيقية المتعبة منكِ أيضًا.
# speaker:roxy # expr:affectionate
من حظك أنك لطيف يا موريتي.
# speaker:narrator
على الطاولة المقابلة، تضحك ميرا ولوكا فوق مشروبين مثلجين. تلمحك ميرا وترفع إبهامها بابتسامة عريضة.
{luca_disclosed_crush:
  # speaker:mira # expr:sincere # effect:fact:mira_luca_dating:true
  (رسالة من ميرا) «حسنًا اعترف، أدلر دعاني للخروج بكل رقي ووافقت! لا تجعل الأمر محرجًا يا أخي الكبير 😉»
}
# speaker:narrator # effect:complete:a3_5_breathing_room # effect:set_act:4 # effect:advance_time
انتهى الفصل الثالث. صفا الجو، وعادت الضحكات أسهل، والفصل الرابع بانتظارك في الشقة.
-> END

=== a4_1_definitions_of_love ===
# speaker:narrator # music:quiet_night
يهدأ الليل فوق أفق المدينة خلف نافذة غرفة المعيشة. تنشر المصابيح ضوءًا دافئًا فوق السجادة. تجلس لومي قرب النافذة، تتنقل بهدوء بين رقة «لايت» ووضوح «فاير».
# speaker:lumi_light # expr:reflective
ميلو... في عالمي، الرغبة بسيطة مثل الجاذبية أو الجوع. هنا، يفصل البشر بين أن تريد أحدًا، وبين أن تثق به وتحميه وتختاره كل صباح.
# speaker:lumi_fire # expr:gentle # effect:lumi_state:fire
تلتقي عينا فاير الذهبيتان بعينيك—بلا مشاكسة، فقط بصدق هادئ.
# speaker:lumi_fire # expr:thoughtful
لايت ما زالت تتساءل إن كنا شخصين في جسد واحد. أظن أننا ببساطة طريقتان للعيش في الحياة نفسها. ربما لا نحتاج لتصنيف علمي نهائي.
# speaker:milo # expr:smiling
لستِ مضطرة لتقسيم نفسكِ نصفين لتنتمي هنا. هادئة أم جريئة... أنتِ لومي.
# speaker:lumi_light # expr:delighted # effect:lumi_state:light # effect:rel:lumi:affection:+10 # effect:rel:lumi:trust:+10
«أنا لومي.» ...نعم. يعجبني وقع هذه الجملة جدًا.
# speaker:narrator # effect:complete:a4_1_definitions_of_love # effect:advance_time
غدًا هو الحوار الذي يحدد شكل حياتكم الجديدة معًا.
-> END

=== a4_2_decision_about_truth ===
# speaker:narrator # music:home
يملأ ضوء الصباح غرفة المعيشة. تجلس روكسي ولومي وأنت حول الأريكة نفسها التي بدأ عندها كل شيء. لا مزيد من قصص «ابنة العم»، ولا مزيد من الهروب من الحوارات الصعبة.
{not roxy_knows_alien:
  # speaker:lumi_fire # expr:composed # effect:set_belief:roxy:knows_alien:true # effect:set_belief:roxy:lumi_relation:known_alien
  تسمح لومي بهدوء لقرني استشعارها الذهبيين وبريق اللافندر بالظهور في ضوء الشمس ثم تعود إلى «لايت».
  # speaker:roxy # expr:surprised
  ...حسنًا. رؤية ذلك في وضح النهار تحسم جدل «ابنة العم» نهائيًا.
}
# speaker:roxy # expr:confident
حسنًا يا ميلو. بلا مراوغة وبلا أنصاف حقائق. أنا أحبك—أنت تعرف ذلك بالفعل. والغريب أنني أصبحتُ أحب وجود لومي أيضًا. فأخبرنا بصدق كيف تريد مستقبلنا أن يكون.
# speaker:lumi_light # expr:reflective
مهما كان اختيارنا، تريد لومي أن يكون اختيارًا حرًا للجميع—لا غريزة فضائية، ولا خوفًا، ولا ذنبًا.
* [اختر روكسي: «روكسي، أريد أن نبني علاقتنا بصدق حقيقي. وأنتِ يا لومي لكِ دائمًا بيت وعائلة معنا.»]
  -> ending_roxy
* [اختر لومي: «روكسي، أنتِ غالية جدًا وتستحقين قلبًا غير متردد. قلبي مع لومي—إن اختارتني بحرية.»]
  -> ending_lumi
* [اختر العائلة المختارة والصداقة: «لنهدأ ونحافظ على الأهم—صداقة صادقة وثقة وبيت تنتمي إليه لومي بلا ضغط.»]
  -> ending_chosen_family
* {roxy_lumi_rapport >= 30 and roxy_trust >= 55 and lumi_trust >= 50} [اختر الثلاثة معًا (علاقة ثلاثية توافقية): «ماذا لو لم نضطر للتظاهر بأن هذه الأريكة لا تتسع إلا لرابط واحد؟ فقط إن أردنا ذلك جميعًا بصدق.»]
  -> ending_triad

=== ending_roxy ===
# speaker:roxy # expr:affectionate # music:roxy # effect:unlock_ending:roxy_romance # effect:complete:a4_3_resolution
تتنهد روكسي بارتياح وتميل بكتفها نحو كتفك: «أخيرًا. ميلو الصادق أجمل بكثير من ميلو المرتبك.»
# speaker:lumi_light # expr:delighted
تبتسم لومي بحماس وترفع كوب الشاي: «لومي سعيدة جدًا لكما! وقد وعدتني روكسي بتعليمي التسوق دون شراء خمس كنزات متطابقة.»
# speaker:roxy # expr:teasing
«أربع. أربع كنزات متطابقة يا لومي.»
# speaker:narrator
بعد أشهر، ما زالت شقتك دافئة وفوضوية قليلًا. تبقى روكسي دون تفقد هاتفك سرًا؛ وتحضر لومي دروسًا مسائية وتزوركم لعشاء الأحد؛ وما زالت ميرا تسطو على الوجبات الخفيفة كلما جاءت.
{mira_luca_dating:
  # speaker:narrator
  وبالمناسبة—ما زالت ميرا ولوكا يخرجان في مواعيد قهوة أسبوعية بسعادة وضحك متواصل.
}
# speaker:milo # expr:smiling
نهاية مفتوحة: قلوب صادقة (مسار روكسي). شكرًا للعب MYGAL!
-> END

=== ending_lumi ===
# speaker:roxy # expr:tired # music:lumi_light # effect:unlock_ending:lumi_romance # effect:complete:a4_3_resolution
تصمت روكسي للحظة طويلة، عيناها الرماديتان لامعتان لكن ثابتتان: «هذا مؤلم يا ميلو، ولن أتظاهر بغير ذلك. لكن شكرًا لأنك احترمتني أخيرًا بما يكفي لتقول الحقيقة.»
# speaker:milo # expr:concerned
ستبقين دائمًا مهمة عندي يا روكسي. آسف حقًا لأنني لم أتعامل بصدق منذ اليوم الأول.
# speaker:roxy # expr:confident
تبتسم ابتسامة شجاعة صغيرة نحو لومي: «اعتني به، حسنًا؟ إنه ينسى أكل الخضار.»
# speaker:lumi_light # expr:delighted
لاحقًا، عند نافذة الغروب، تمسك لومي يدك بثبات ودفء: «ليست جاذبية، وليست غريزة. أنا لومي—وأنا أختارك يا ميلو.»
{mira_luca_dating:
  # speaker:narrator
  وفي آخر الشارع، تضحك ميرا ولوكا فوق الوافل المثلج، سعيدين برؤيتك أنت ولومي في سلام أخيرًا.
}
# speaker:milo # expr:smiling
نهاية مفتوحة: اختيار الجاذبية (مسار لومي). شكرًا للعب MYGAL!
-> END

=== ending_chosen_family ===
# speaker:lumi_light # expr:delighted # music:home # effect:unlock_ending:chosen_family # effect:complete:a4_3_resolution
تلمع عينا لومي البنفسجيتان براحة عميقة: «عائلة لا يُشترط أن تولد فيها... ولا أن تكسبها بالرومانسية. لم تعرف لومي أن الأرض تملك شيئًا بهذا الجمال.»
# speaker:roxy # expr:teasing
تضحك روكسي بهدوء: «انظروا إلى ميلو وهو يتصرف بنضج أخيرًا. حسنًا—نأخذ وقتنا بوتيرة صحية، ولومي لها مقعد دائم على الأريكة.»
# speaker:narrator
في ليالي الجمعة، تمتلئ غرفة المعيشة بالجميع: ميرا بحماسها، ولوكا ومعه حلويات برازيلية، وروكسي التي تتظاهر أنها لا تستمتع بألعاب الطاولة، ولومي في قلب الضحك.
{mira_luca_dating:
  # speaker:narrator
  وتتبادل ميرا ولوكا ابتسامات هادئة عبر طاولة القهوة، على وتيرتهما الخاصة تمامًا.
}
# speaker:milo # expr:smiling
نهاية مفتوحة: عوالم مختلفة، عائلة مختارة (نهاية الصداقة). شكرًا للعب MYGAL!
-> END

=== ending_triad ===
# speaker:roxy # expr:affectionate # music:home # effect:unlock_ending:consensual_triad # effect:complete:a4_3_resolution
تتنقل نظرة روكسي بينك وبين لومي، ويعلو وجنتيها احمرار صادق خلف ابتسامتها الواثقة: «لا أصدق أنني أقول هذا... لكنني فعلًا لا أريد الاختيار بين بقائي معك يا ميلو وبقاء لومي قريبة منّا.»
# speaker:lumi_fire # expr:gentle # effect:lumi_state:fire
تلين عينا فاير الذهبيتان بدفء نادر وصادق: «إذن لا تختاري. بشرط واحد—أن نتحدث بصدق، ونحترم حدود بعضنا، ولا يُترك أحد خارج الدائرة.»
# speaker:roxy # expr:teasing
«اتفقنا. لكن زاوية الأريكة ما زالت مكاني.»
# speaker:lumi_light # expr:delighted # effect:lumi_state:light
«لومي تحب المنتصف على أي حال! إنه أدفأ!»
# speaker:narrator
ثلاثة أكواب على طاولة القهوة، وضوء الغروب فوق أفق المدينة. بلا أكاذيب وبلا قصص تغطية—فقط ثلاثة أشخاص مختلفين اختاروا الأريكة نفسها بحرية.
{mira_luca_dating:
  # speaker:narrator
  وعندما تزوركم ميرا ولوكا بعد موعد القهوة، تلقي ميرا نظرة واحدة عليكم وتضحك: «بصراحة؟ لطيف بشكل غير متوقع. استمروا هكذا.»
}
# speaker:milo # expr:smiling
نهاية مفتوحة: عوالم مختلفة، الأريكة نفسها (العلاقة الثلاثية التوافقية). شكرًا للعب MYGAL!
-> END

=== inspect_sofa ===
# speaker:milo # expr:amused
الأريكة الأسطورية. نجت من امتحانات الجامعة، وغارات ميرا على الطعام، وأزمة هوية بين المجرات على الأقل.
-> END

=== inspect_tv ===
# speaker:milo # expr:neutral
مسابقة خبز تُعرض بصوت منخفض. سألت لومي يومًا إن كان الفائز يُتوّج حاكمًا للحي.
-> END

=== inspect_kitchen ===
# speaker:milo # expr:smiling
غلاية القهوة، المعكرونة، وثلاجة مغطاة بملاحظات ميرا الملونة. كل ما يحتاجه طالب جامعي في العشرين.
-> END

=== inspect_window ===
# speaker:milo # expr:neutral
يمتد أفق المدينة خلف الأسطح. يبدو المنظر أدفأ بكثير حين لا تكون الشقة فارغة.
-> END

=== inspect_bookshelf ===
# speaker:milo # expr:tired
نصفها كتب جامعية أؤجل قراءتها، ونصفها قصص مصورة أعارني إياها لوكا ولم يطلبها مجددًا.
-> END

=== inspect_bed ===
# speaker:milo # expr:tired
سريري. الاستراحة هنا تنقلك إلى الفترة الزمنية التالية لترى مَن سيزورك أو يتواصل معك.
* [استرح وانتقل للفترة التالية]
  # speaker:narrator # effect:advance_time
  تأخذ قسطًا من الراحة وتترك الساعات تمضي بهدوء.
* [ليس الآن]
  # speaker:milo # expr:neutral
  ما زال في اليوم متسع.
-> END

=== inspect_pc ===
# speaker:milo # expr:amused
حاسوب مكتبي. ثلاث محاضرات غير مكتملة وتبويب مفتوح بعنوان «كيف تشرح وجود ضيفة مفاجئة بهدوء».
-> END

=== inspect_notice_board ===
# speaker:milo # expr:neutral
إعلانات جامعية لليلة الأفلام المستقلة، ونادي القهوة، ومجموعة مذاكرة يلحّ لوكا أن أنضم إليها.
-> END

=== inspect_cafe_counter ===
# speaker:milo # expr:smiling
إسبريسو طازج وكرواسون مقرمش. المكان المفضل لروكسي—والمكان المفضل للوكا لتذكيري بالمواعيد النهائية.
-> END

=== inspect_park_bench ===
# speaker:milo # expr:smiling
مقعد خشبي هادئ تحت الأشجار. مكان رائع للتنفس حين يزداد الصخب داخل الشقة.
-> END

=== talk_lumi_casual ===
{lumi_state == "fire":
  # speaker:lumi_fire # expr:playful
  تطمئن عليّ يا ميلو؟ لا تقلق—أنا ألتزم الهدوء... غالبًا.
- else:
  # speaker:lumi_light # expr:curious
  ميلو! هل تعلم أن رائحة الخبز المحمص أجمل من أي طعام فضائي؟ لومي توافق على كوكب الأرض.
}
-> END

=== talk_mira_casual ===
# speaker:mira # expr:cheerful
أهلًا يا أخي الكبير! إذا خرجتَ أحضر معك وجبات خفيفة—ولا تنسَ التحدث مع الناس فعلًا!
-> END

=== talk_roxy_casual ===
# speaker:roxy # expr:teasing
انظر إلى نفسك تتجول وكأنك لا تملك حبيبة تنتظر اهتمامك. ما هي الخطة يا ميلو؟
-> END

=== talk_luca_casual ===
# speaker:luca # expr:amused
ما زلتَ صامدًا يا موريتي؟ أخبرني إن أردتَ قهوة أو نصيحة حياتية ستتجاهلها كالعادة.
-> END
