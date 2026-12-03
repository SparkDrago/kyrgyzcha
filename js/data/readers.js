/* Graded readers — A1 to B2. Every sentence has a translation; tap to reveal. */
window.READERS = [
  {
    id: 'family', level: 'A1', kg: 'Менин үй-бүлөм', title: 'My family', about: 'Aigul introduces her family. Uses “to be” endings, possessives and бар.',
    paras: [
      [['Саламатсыздарбы! Менин атым Айгүл.', 'Hello everyone! My name is Aigul.'], ['Мен он сегиз жаштамын.', 'I’m eighteen years old.'], ['Мен Бишкекте жашайм. Мен студентмин.', 'I live in Bishkek. I’m a student.']],
      [['Менин үй-бүлөм чоң эмес.', 'My family isn’t big.'], ['Менин атам, апам жана бир иним бар.', 'I have a father, a mother and a younger brother.'], ['Атамдын аты Бакыт. Ал айдоочу.', 'My father’s name is Bakyt. He’s a driver.'], ['Апамдын аты Гүлнара. Ал мугалим.', 'My mother’s name is Gulnara. She’s a teacher.'], ['Иним Азамат. Ал он жашта. Ал окуучу.', 'My little brother is Azamat. He’s ten. He’s a pupil.']],
      [['Биздин бир итибиз бар. Анын аты Алабай.', 'We have a dog. Its name is Alabai.'], ['Менин чоң атам жана чоң апам Нарында жашашат.', 'My grandfather and grandmother live in Naryn.'], ['Жайында биз Нарынга барабыз.', 'In summer we go to Naryn.'], ['Мен үй-бүлөмдү абдан жакшы көрөм.', 'I love my family very much.']]
    ],
    glossary: [['үй-бүлө', 'family'], ['жаштамын', 'I am … years old'], ['айдоочу', 'driver'], ['окуучу', 'pupil'], ['чоң ата / чоң апа', 'grandfather / grandmother'], ['жайында', 'in summer']],
    quiz: [
      { t: 'mc', q: 'How old is Aigul?', o: ['18', '10', '8', '80'], why: '[[он сегиз]] = 18.' },
      { t: 'mc', q: 'What does her father do?', o: ['He’s a driver.', 'He’s a teacher.', 'He’s a student.', 'He’s a doctor.'], why: '[[Ал айдоочу.]]' },
      { t: 'mc', q: 'Where do her grandparents live?', o: ['In Naryn', 'In Bishkek', 'In Osh', 'With Aigul'], why: '[[Нарында жашашат.]]' }
    ]
  },
  {
    id: 'bazaar', level: 'A1', kg: 'Базарда', title: 'At the bazaar', about: 'Tom goes shopping at Osh Bazaar. Numbers, prices and polite requests.',
    paras: [
      [['Бүгүн жекшемби.', 'Today is Sunday.'], ['Том Ош базарына барат.', 'Tom goes to Osh Bazaar.'], ['Базар абдан чоң. Ал жерде көп адам бар.', 'The bazaar is very big. There are lots of people there.']],
      [['Том алма, нан жана сүт сатып алгысы келет.', 'Tom wants to buy apples, bread and milk.'], ['Ал сатуучудан сурайт: «Алма канча турат?»', 'He asks the seller: “How much are the apples?”'], ['«Бир килосу сексен сом», — дейт сатуучу.', '“Eighty som a kilo,” says the seller.'], ['«Эки кило бериңизчи», — дейт Том.', '“Two kilos, please,” says Tom.']],
      [['Анан ал нан жана сүт алат.', 'Then he buys bread and milk.'], ['Нан жыйырма беш сом, сүт алтымыш сом.', 'Bread is twenty-five som, milk is sixty som.'], ['Том баары болуп эки жүз кырк беш сом төлөйт.', 'Tom pays two hundred and forty-five som in total.'], ['Сатуучу жылмайып: «Кыргызча жакшы сүйлөйт экенсиз!» — дейт.', 'The seller smiles: “You speak Kyrgyz well!”'], ['Том кубанып: «Рахмат!» — дейт.', 'Tom, delighted, says: “Thank you!”']]
    ],
    glossary: [['сатуучу', 'seller'], ['кило', 'kilo'], ['бериңизчи', 'please give'], ['баары болуп', 'in total'], ['төлө-', 'pay'], ['жылмай-', 'smile'], ['кубан-', 'be glad']],
    quiz: [
      { t: 'mc', q: 'What day is it?', o: ['Sunday', 'Saturday', 'Friday', 'Monday'], why: '[[жекшемби]] = Sunday.' },
      { t: 'mc', q: 'How much does a kilo of apples cost?', o: ['80 som', '18 som', '60 som', '245 som'], why: '[[сексен сом]].' },
      { t: 'mc', q: 'What does the seller say about Tom?', o: ['He speaks Kyrgyz well.', 'He pays too little.', 'He is a tourist.', 'He should come back tomorrow.'], why: '[[Кыргызча жакшы сүйлөйт экенсиз!]]' }
    ]
  },
  {
    id: 'bishkek-day', level: 'A2', kg: 'Бишкекте бир күн', title: 'A day in Bishkek', about: 'A visitor tells the story of yesterday. Past tense, -ып chains, time words.',
    paras: [
      [['Кечээ мен эрте турдум.', 'Yesterday I got up early.'], ['Эртең мененки тамакты ичип, шаарга чыктым.', 'I had breakfast and went out into the city.'], ['Адегенде Ала-Тоо аянтына бардым.', 'First I went to Ala-Too Square.'], ['Аянтта Манастын чоң эстелиги турат.', 'On the square stands a big statue of Manas.'], ['Мен ал жерде көп сүрөт тарттым.', 'I took lots of photos there.']],
      [['Анан Панфилов паркында сейилдедим.', 'Then I walked in Panfilov Park.'], ['Түштө кичинекей кафеде лагман жедим.', 'At noon I ate lagman in a small café.'], ['Абдан даамдуу экен!', 'It was delicious!'], ['Түштөн кийин Ош базарына бардым.', 'In the afternoon I went to Osh Bazaar.'], ['Ал жерден апама белек сатып алдым — кооз шырдак.', 'There I bought a present for my mum — a beautiful shyrdak.']],
      [['Кечинде досум Азамат менен жолуктук.', 'In the evening I met my friend Azamat.'], ['Биз чайканада отуруп, көп сүйлөштүк.', 'We sat in a teahouse and talked for a long time.'], ['Үйгө кеч келдим, бирок абдан бактылуу элем.', 'I got home late, but I was very happy.']]
    ],
    glossary: [['эрте', 'early'], ['аянт', 'square'], ['эстелик', 'monument, statue'], ['сейилде-', 'go for a walk'], ['кооз', 'beautiful (things)'], ['шырдак', 'felt carpet'], ['чайкана', 'teahouse'], ['кеч', 'late']],
    quiz: [
      { t: 'mc', q: 'What stands on Ala-Too Square?', o: ['A statue of Manas', 'A big bazaar', 'A teahouse', 'A yurt'], why: '[[Манастын чоң эстелиги]].' },
      { t: 'mc', q: 'What did the narrator buy for their mother?', o: ['A shyrdak', 'Lagman', 'A kalpak', 'Flowers'], why: '[[кооз шырдак]].' },
      { t: 'mc', q: 'How did the narrator feel at the end of the day?', o: ['Very happy', 'Tired and sad', 'Hungry', 'Lost'], why: '[[абдан бактылуу элем]].' }
    ]
  },
  {
    id: 'fox-crow', level: 'A2', kg: 'Түлкү менен карга', title: 'The fox and the crow', about: 'Aesop’s fable, retold in simple Kyrgyz. Past tense, wanting, quotes with деп.',
    paras: [
      [['Бир күнү карга бир кесим сыр таап алды.', 'One day a crow found a piece of cheese.'], ['Ал дарактын башына конуп, сырды жегиси келди.', 'It landed at the top of a tree and wanted to eat the cheese.'], ['Ошол убакта жанынан бир түлкү өтүп бара жаткан.', 'Just then a fox was passing by.'], ['Түлкү сырды көрүп, аны алгысы келди.', 'The fox saw the cheese and wanted to get it.']],
      [['«Кандай сулуу куш! — деди түлкү. — Сенин үнүң да сулуу болсо керек.»', '“What a beautiful bird!” said the fox. “Your voice must be beautiful too.”'], ['«Бир ырдап берчи!»', '“Sing something for me!”'], ['Карга мактоого ишенип, оозун ачып, «Каар!» деп кыйкырды.', 'The crow believed the flattery, opened its beak and cried “Caw!”'], ['Сыр жерге түшүп кетти.', 'The cheese fell to the ground.'], ['Түлкү сырды алып, качып кетти.', 'The fox grabbed the cheese and ran away.']],
      [['Мактоого ишенбе!', 'Don’t trust flattery!']]
    ],
    glossary: [['карга', 'crow'], ['түлкү', 'fox'], ['кесим', 'piece, slice'], ['сыр', 'cheese'], ['кон-', 'land, perch'], ['үн', 'voice'], ['ырда-', 'sing'], ['мактоо', 'praise, flattery'], ['кыйкыр-', 'shout, cry'], ['кач-', 'run away']],
    quiz: [
      { t: 'mc', q: 'What did the crow find?', o: ['Cheese', 'Bread', 'Meat', 'A fox'], why: '[[бир кесим сыр]].' },
      { t: 'mc', q: 'What did the fox ask the crow to do?', o: ['Sing', 'Fly away', 'Share the cheese', 'Come down'], why: '[[Бир ырдап берчи!]]' },
      { t: 'mc', q: 'What is the lesson?', o: ['Don’t trust flattery.', 'Always share food.', 'Foxes are kind.', 'Singing is beautiful.'], why: '[[Мактоого ишенбе!]]' }
    ]
  },
  {
    id: 'issyk-kul', level: 'B1', kg: 'Ысык-Көлгө саякат', title: 'A trip to Issyk-Kul', about: 'A summer holiday at the great lake. -ган, -ыптыр/экен, used-to past, longer sentences.',
    paras: [
      [['Былтыр жайында биз үй-бүлөбүз менен Ысык-Көлгө барып келдик.', 'Last summer we went to Issyk-Kul with our family.'], ['Ысык-Көл — дүйнөдөгү эң чоң тоо көлдөрүнүн бири.', 'Issyk-Kul is one of the largest mountain lakes in the world.'], ['Анын аты «ысык көл» дегенди билдирет, анткени кышында да тоңбойт.', 'Its name means “hot lake”, because it doesn’t freeze even in winter.']],
      [['Бишкектен Чолпон-Атага чейин машина менен төрт саатча жол жүрдүк.', 'We drove for about four hours from Bishkek to Cholpon-Ata.'], ['Жолдо Боом капчыгайынан өттүк — ал жер абдан кооз.', 'On the way we passed through the Boom Gorge — it’s a very beautiful place.'], ['Чолпон-Атада биз көлдүн жээгиндеги кичинекей мейманканада жашадык.', 'In Cholpon-Ata we stayed in a small hotel on the lake shore.'], ['Күн сайын эртең менен сууга түшүп, түштөн кийин жээкте эс алдык.', 'Every morning we swam, and in the afternoons we relaxed on the shore.'], ['Суу абдан таза, бирок бир аз муздак болчу.', 'The water was very clean, but a bit cold.']],
      [['Бир күнү биз Рух Ордо маданий борборуна бардык.', 'One day we went to the Ruh Ordo cultural centre.'], ['Ошондой эле байыркы таш сүрөттөрдү көрдүк — алар миңдеген жылдар мурун тартылган экен.', 'We also saw ancient rock drawings — they were made thousands of years ago, it turns out.'], ['Кечинде көлдүн үстүнөн күн батканын карап отурдук.', 'In the evenings we sat watching the sun set over the lake.'], ['Тоолордун ак кар баскан чокулары сууда чагылышып турду.', 'The snow-capped peaks of the mountains were reflected in the water.']],
      [['Мен Ысык-Көлдү эч качан унутпайм.', 'I will never forget Issyk-Kul.'], ['Келерки жайда кайра баргым келет.', 'I want to go back next summer.']]
    ],
    glossary: [['тоң-', 'freeze'], ['капчыгай', 'gorge, canyon'], ['жээк', 'shore'], ['сууга түш-', 'swim, bathe'], ['муздак', 'cold (to touch)'], ['байыркы', 'ancient'], ['таш сүрөт', 'rock drawing, petroglyph'], ['күн бат-', 'the sun sets'], ['чоку', 'peak'], ['чагылыш-', 'be reflected'], ['келерки', 'next, coming']],
    quiz: [
      { t: 'mc', q: 'Why is the lake called “hot lake”?', o: ['It doesn’t freeze in winter.', 'The water is boiling.', 'It’s in a desert.', 'There are hot springs only.'], why: '[[кышында да тоңбойт]].' },
      { t: 'mc', q: 'How long was the drive from Bishkek?', o: ['About four hours', 'About one hour', 'Two days', 'Fourteen hours'], why: '[[төрт саатча]].' },
      { t: 'mc', q: 'What did they see that was thousands of years old?', o: ['Rock drawings', 'A hotel', 'The gorge', 'A yurt'], why: '[[байыркы таш сүрөттөр]].' },
      { t: 'mc', q: 'What does the narrator want?', o: ['To go back next summer', 'To live in Cholpon-Ata', 'To never travel again', 'To swim in winter'], why: '[[Келерки жайда кайра баргым келет.]]' }
    ]
  },
  {
    id: 'yurt', level: 'B1', kg: 'Боз үй', title: 'The yurt', about: 'How the nomads’ moving home works and what it means today. Passives, -уу, “considered”.',
    paras: [
      [['Боз үй — кыргыздардын салттуу үйү.', 'The yurt is the traditional home of the Kyrgyz.'], ['Көчмөн элдер жайында малын жайлоого айдап барышкан.', 'Nomadic people used to drive their livestock to summer pastures.'], ['Ошондуктан аларга оңой жыйналып, оңой тигиле турган үй керек болгон.', 'So they needed a home that could be easily packed up and easily put up.'], ['Боз үйдү бир-эки саатта тигип, атка жүктөп кетсе болот.', 'A yurt can be put up in an hour or two, and loaded onto a horse.']],
      [['Анын негизги бөлүктөрү — кереге, уук жана түндүк.', 'Its main parts are the lattice walls, the roof poles and the crown.'], ['Сыртынан боз үй кийиз менен жабылат.', 'From the outside the yurt is covered with felt.'], ['Боз үйдүн ичи да өзүнчө эрежелер менен уюштурулат.', 'The inside of the yurt is also arranged by its own rules.'], ['Эшиктин каршысындагы орун — төр. Ал жерге эң урматтуу конок отурат.', 'The place opposite the door is the tör. The most respected guest sits there.'], ['Түндүк үй-бүлөнүн символу болуп эсептелет; ал атадан балага өтөт.', 'The tündük is considered the symbol of the family; it passes from father to son.']],
      [['Бүгүн көпчүлүк кыргыздар шаарда же айылда жашашат, бирок боз үй дагы эле жашап келет.', 'Today most Kyrgyz live in towns or villages, but the yurt lives on.'], ['Аны тойлордо, жайлоодо жана туристтер үчүн тигишет.', 'People put yurts up for celebrations, on summer pastures and for tourists.'], ['Кыргыз желегиндеги түндүк элдин тамырын эске салат.', 'The tündük on the Kyrgyz flag reminds the people of their roots.']]
    ],
    glossary: [['салттуу', 'traditional'], ['көчмөн', 'nomad, nomadic'], ['жайлоо', 'summer pasture'], ['айда-', 'drive (animals)'], ['жыйна-', 'gather, pack up'], ['тик-', 'put up (a yurt); sew'], ['жүктө-', 'load'], ['кийиз', 'felt'], ['эреже', 'rule'], ['эсептел-', 'be considered'], ['тамыр', 'root'], ['эске сал-', 'remind']],
    quiz: [
      { t: 'mc', q: 'Why did nomads need a yurt?', o: ['It was easy to pack up and move.', 'It was the biggest house possible.', 'It was made of stone.', 'It was only for guests.'], why: '[[оңой жыйналып, оңой тигиле турган үй]].' },
      { t: 'mc', q: 'Who sits in the tör?', o: ['The most respected guest', 'The youngest child', 'The cook', 'Anyone who arrives first'], why: '[[эң урматтуу конок]].' },
      { t: 'mc', q: 'What is the tündük considered to be?', o: ['The symbol of the family', 'A cooking pot', 'The door', 'A felt carpet'], why: '[[үй-бүлөнүн символу]].' }
    ]
  },
  {
    id: 'city-village', level: 'B2', kg: 'Шаар менен айыл', title: 'City and village', about: 'An opinion piece on migration to the capital. Argument words, nominalisation, “must not forget that…”.',
    paras: [
      [['Акыркы жылдары миңдеген жаштар айылдан Бишкекке көчүп келишти.', 'In recent years, thousands of young people have moved from villages to Bishkek.'], ['Алардын көбү иш, билим жана жакшы жашоо издеп келишет.', 'Most of them come looking for work, education and a better life.']],
      [['Бир жагынан, шаарда мүмкүнчүлүктөр көп: университеттер, компаниялар, ооруканалар.', 'On the one hand, the city offers many opportunities: universities, companies, hospitals.'], ['Экинчи жагынан, шаардагы жашоо кымбат, ал эми батир табуу оңой эмес.', 'On the other hand, life in the city is expensive, and finding a flat isn’t easy.'], ['Айылда болсо абасы таза, адамдар бири-бирин жакшы билишет.', 'In the village, by contrast, the air is clean and people know each other well.'], ['Бирок жумуш аз, ошондуктан көптөгөн үй-бүлөлөр акча табыш үчүн чет өлкөгө кетүүгө аргасыз болушат.', 'But jobs are scarce, so many families are forced to go abroad to earn money.']],
      [['Менимче, маселенин чечими — айылдарда жаңы жумуш орундарын түзүү.', 'In my opinion, the solution to the problem is creating new jobs in the villages.'], ['Мисалы, туризм, интернет аркылуу иштөө жана айыл чарбасын өнүктүрүү жаштарды айылда кармап калышы мүмкүн.', 'For example, tourism, remote work over the internet and developing agriculture could keep young people in the villages.'], ['Кыргызстандын келечеги шаарда гана эмес, айылда да экенин унутпашыбыз керек.', 'We must not forget that Kyrgyzstan’s future lies not only in the city, but in the village too.']]
    ],
    glossary: [['акыркы жылдары', 'in recent years'], ['көч-', 'move (home), migrate'], ['мүмкүнчүлүк', 'opportunity'], ['бир жагынан / экинчи жагынан', 'on the one hand / on the other'], ['батир', 'flat, apartment'], ['аба', 'air'], ['аргасыз', 'forced, having no choice'], ['маселе', 'problem, issue'], ['жумуш орду', 'job (workplace)'], ['түз-', 'create, form'], ['айыл чарба', 'agriculture'], ['өнүктүр-', 'develop'], ['келечек', 'future']],
    quiz: [
      { t: 'mc', q: 'Why do young people move to Bishkek?', o: ['For work, education and a better life', 'Because villages are closed', 'To study tourism only', 'Because the air is cleaner'], why: '[[иш, билим жана жакшы жашоо издеп]].' },
      { t: 'mc', q: 'What is one problem of city life mentioned?', o: ['It’s expensive and flats are hard to find.', 'There are no hospitals.', 'People know each other too well.', 'There is no internet.'], why: '[[жашоо кымбат, батир табуу оңой эмес]].' },
      { t: 'mc', q: 'What solution does the author propose?', o: ['Creating new jobs in villages', 'Moving everyone to Bishkek', 'Going abroad', 'Building more universities'], why: '[[жаңы жумуш орундарын түзүү]].' },
      { t: 'mc', q: 'What does [[аргасыз]] mean?', o: ['forced, without choice', 'happy', 'free of charge', 'abroad'], why: 'арга (way out) + сыз (without).' }
    ]
  },
  {
    id: 'manas', level: 'B2', kg: 'Манас эпосу', title: 'The epic of Manas', about: 'An introduction to the national epic, in formal written Kyrgyz.',
    paras: [
      [['«Манас» — кыргыз элинин эң белгилүү баатырдык эпосу.', '“Manas” is the most famous heroic epic of the Kyrgyz people.'], ['Эпос үч бөлүктөн турат: «Манас», «Семетей» жана «Сейтек».', 'The epic consists of three parts: “Manas”, “Semetei” and “Seitek”.']],
      [['Биринчи бөлүгүндө Манас баатыр чачырап кеткен кыргыз урууларын бириктирип, элин душмандардан коргойт.', 'In the first part, the hero Manas unites the scattered Kyrgyz tribes and defends his people from their enemies.'], ['Анын жанында акылман аялы Каныкей, кеңешчиси Бакай жана кырк чоросу бар.', 'At his side are his wise wife Kanykei, his counsellor Bakai and his forty companions.'], ['Экинчи бөлүгү Манастын уулу Семетейдин, үчүнчүсү небереси Сейтектин тагдыры жөнүндө баяндайт.', 'The second part tells the fate of Manas’s son Semetei, and the third that of his grandson Seitek.']],
      [['Эпос кылымдар бою оозеки түрдө сакталып, манасчылар аркылуу муундан муунга өткөн.', 'For centuries the epic was preserved orally, passed from generation to generation by the manaschy.'], ['Белгилүү манасчылар Сагынбай Орозбак уулу менен Саякбай Каралаевдин айткан варианттары жазылып алынган.', 'The versions recited by the famous manaschy Sagynbai Orozbak uulu and Sayakbai Karalaev were written down.'], ['Саякбай Каралаевдин варианты жарым миллионго жакын саптан турат деп айтылат.', 'Sayakbai Karalaev’s version is said to run to nearly half a million lines.']],
      [['Бүгүн «Манас» кыргыздар үчүн жөн гана поэма эмес — ал элдин тарыхы, философиясы жана ар-намысы.', 'Today, for the Kyrgyz, “Manas” is not just a poem — it is the people’s history, philosophy and honour.'], ['2013-жылы ЮНЕСКО кыргыз эпосторунун үчилтигин адамзаттын материалдык эмес маданий мурасынын тизмесине киргизген.', 'In 2013, UNESCO added the trilogy of Kyrgyz epics to its list of the Intangible Cultural Heritage of Humanity.']]
    ],
    glossary: [['баатырдык', 'heroic'], ['чачыра-', 'scatter'], ['уруу', 'tribe, clan'], ['бириктир-', 'unite'], ['душман', 'enemy'], ['корго-', 'defend, protect'], ['акылман', 'wise'], ['кеңешчи', 'adviser'], ['чоро', 'companion-in-arms'], ['небере', 'grandchild'], ['тагдыр', 'fate'], ['баянда-', 'narrate'], ['оозеки', 'oral'], ['муун', 'generation'], ['сап', 'line (of verse)'], ['ар-намыс', 'honour, dignity'], ['үчилтик', 'trilogy'], ['мурас', 'heritage']],
    quiz: [
      { t: 'mc', q: 'How many parts does the epic have?', o: ['Three', 'Forty', 'One', 'Seven'], why: '[[үч бөлүктөн турат]].' },
      { t: 'mc', q: 'Who is Semetei?', o: ['Manas’s son', 'Manas’s wife', 'Manas’s enemy', 'A manaschy'], why: '[[Манастын уулу Семетей]].' },
      { t: 'mc', q: 'How was the epic passed down for centuries?', o: ['Orally, by manaschy', 'In printed books', 'On stone tablets', 'In songs on the radio'], why: '[[оозеки түрдө… манасчылар аркылуу]].' },
      { t: 'mc', q: 'What happened in 2013?', o: ['UNESCO listed the epic trilogy as intangible heritage.', 'The epic was first written down.', 'A film about Manas was made.', 'The epic was translated into English.'], why: 'The trilogy was added to UNESCO’s list.' }
    ]
  }
  ,
  /* ---- Kyrgyz folk tales: original graded retellings of traditional tales (collection: open.kg) ---- */
  {
    id: 'tale-generous-boy', group: 'tales', level: 'A2', kg: 'Март бала', title: 'The generous boy', about: 'A Kyrgyz folk tale, retold for learners. A khan in disguise tests who is truly generous. Introduces the storytelling past -ыптыр.',
    source: 'https://open.kg/en/about-kyrgyzstan/culture/myths-and-legends/kyrgyz-tales/36383-skazka-o-schedrom-malchike.html',
    paras: [
      [['Илгери бир акылдуу хан болуптур.', 'Long ago there lived a wise khan.'], ['Бир күнү ал вазирлеринен сураптыр: «Ким марттыраак: бай адамбы же кедей адамбы?»', 'One day he asked his viziers: “Who is more generous: a rich person or a poor one?”'], ['Вазирлер: «Албетте, бай адам. Кедейде бере турган эч нерсе жок», – дешиптир.', 'The viziers said: “The rich, of course. A poor man has nothing to give.”']],
      [['Хан эски кийим кийип, вазирлеринин үйүнө барыптыр.', 'The khan put on old clothes and went to his viziers’ homes.'], ['Биринчи вазир ага эски сөөктөрдү ыргытыптыр.', 'The first vizier threw him old bones.'], ['Экинчи вазир катып калган бир кесим нан бериптир.', 'The second gave him a piece of stale bread.'], ['Үчүнчү вазир аны үйүнө да киргизбептир.', 'The third would not even let him in.']],
      [['Кечинде хан бир кичинекей, кыйшык боз үйгө жетиптир.', 'In the evening the khan reached a small, crooked yurt.'], ['Анда бир кемпир жана анын уулу жашаптыр.', 'An old woman and her son lived there.'], ['Бала байдын малын багып, акысына беш кочкор алыптыр.', 'The boy herded a rich man’s animals and had been paid five rams.'], ['Алар конокту жылуу тосуп алышыптыр.', 'They welcomed the guest warmly.']],
      [['Хан: «Мен эт жебейм, жүрөк гана жейм», – дептир.', 'The khan said: “I don’t eat meat, I only eat heart.”'], ['Бала ойлоптур: «Бир жүрөк конокко аз болот».', 'The boy thought: “One heart is too little for a guest.”'], ['Ошондо ал беш кочкорун тең союптур.', 'So he slaughtered all five of his rams.'], ['Хан бир жүрөктү жеп, калган төртөөнү балдарына алып кетиптир.', 'The khan ate one heart and took the other four for his children.']],
      [['Эртеси хан вазирлерин жана баланы ордого чакыртыптыр.', 'The next day the khan called his viziers and the boy to the palace.'], ['Ал сандыкты ачып, сөөктөрдү, нанды жана төрт жүрөктү көрсөтүптүр.', 'He opened a chest and showed the bones, the bread and the four hearts.'], ['«Силер байсыңар, бирок мага сөөк бердиңер. Бул бала болсо акыркы малын аябады», – дептир хан.', '“You are rich, but you gave me bones. This boy did not spare even his last animals,” said the khan.'], ['Ошондон кийин хан баланы өзүнүн жанына кызматка алыптыр.', 'After that the khan took the boy into his own service.'], ['Мартчылык байлыктан эмес, жүрөктөн чыгат.', 'Generosity comes not from wealth but from the heart.']]
    ],
    glossary: [['март', 'generous'], ['кедей', 'poor'], ['вазир', 'vizier, minister'], ['кочкор', 'ram'], ['сой-', 'to slaughter'], ['сандык', 'chest, trunk'], ['-ыптыр / -иптир', 'storytelling past: “long ago he did…, they say”']],
    quiz: [
      { t: 'mc', q: 'What did the viziers believe?', o: ['Only the rich can be generous.', 'Only the poor can be generous.', 'Nobody is generous.', 'The khan is the most generous.'], why: '[[Кедейде бере турган эч нерсе жок]] = a poor man has nothing to give.' },
      { t: 'mc', q: 'What did the boy do for the guest?', o: ['He slaughtered all five of his rams.', 'He gave him bread.', 'He gave him money.', 'He sent him away.'], why: '[[беш кочкорун тең союптур]].' },
      { t: 'mc', q: 'How did the story end?', o: ['The khan took the boy into his service.', 'The boy became a vizier’s servant.', 'The khan punished the boy.', 'The boy left the country.'], why: '[[баланы өзүнүн жанына кызматка алыптыр]].' }
    ]
  },
  {
    id: 'tale-seven-brothers', group: 'tales', level: 'B1', kg: 'Жети бир тууган', title: 'The seven brothers', about: 'A Kyrgyz folk tale, retold for learners. Seven brothers, seven skills, one bow: whose skill matters most? Uses -чу (could, used to) and -ганда.',
    source: 'https://open.kg/en/about-kyrgyzstan/culture/myths-and-legends/kyrgyz-tales/35867-skazka-o-semeryh-bratyah.html',
    paras: [
      [['Илгери бир кедей кемпирдин жети уулу болуптур.', 'Long ago a poor old woman had seven sons.'], ['Ар бир уулунун өзгөчө өнөрү бар экен.', 'Each son had a special skill.'], ['Аталарынан бир гана жаа калыптыр.', 'Their father had left only one bow.'], ['Апасы: «Кимдин өнөрү эң керектүү болсо, жааны ошого берем», – дептир.', 'Their mother said: “I will give the bow to the one whose skill is most needed.”']],
      [['Тун уулу асманда учкан кушту бир атканда түшүрө алчу.', 'The eldest son could bring down a bird flying in the sky with a single shot.'], ['Экинчиси жети жыл мурунку кумурсканын изин таба алчу.', 'The second could find the trail of an ant from seven years before.'], ['Үчүнчүсү алаканын карап, дүйнөдө эмне болуп жатканын көрө алчу.', 'The third could look at his palm and see what was happening in the world.'], ['Төртүнчүсү кайык жасап, деңизди көз ачып-жумганча сүзүп өтө алчу.', 'The fourth could build a boat and cross the sea in the blink of an eye.'], ['Бешинчиси ачка адамдарга тамак таап бере алчу.', 'The fifth could find food for hungry people.'], ['Алтынчысы суунун үстүнөн чуркай алчу.', 'The sixth could run on water.'], ['Жетинчиси жерге буйрук берип, аны ача алчу.', 'The seventh could command the earth to open.']],
      [['Бир туугандар талашып, апасы тандай албаптыр.', 'The brothers argued, and their mother could not choose.'], ['Ошондо алар Болбос хандын элине барышыптыр.', 'So they went to the land of Khan Bolbos.'], ['Ал жерде чоң кайгы бар экен: хандын кызы Актамак жоголуп кетиптир.', 'There was great sorrow there: the khan’s daughter Aktamak had disappeared.']],
      [['Экинчи бир тууган жерден эч кандай из таппаптыр.', 'The second brother found no trail at all on the ground.'], ['«Кызды асман аркылуу алып кетишкен», – дептир ал.', '“The girl was carried off through the sky,” he said.'], ['Үчүнчүсү алаканын карап: «Аны алыскы Тойбос хандын чоң кара кушу алып кеткен», – дептир.', 'The third looked at his palm: “Khan Toybos’s great black bird took her far away,” he said.'], ['Бешинчиси жолго тамак таап, төртүнчүсү кайык жасаптыр.', 'The fifth found food for the road, and the fourth built a boat.'], ['Актамак суу боюна чыкканда, алтынчы бир тууган суунун үстүнөн чуркап барып, аны кайыкка алып келиптир.', 'When Aktamak came down to the water, the sixth brother ran across the water and brought her to the boat.']],
      [['Тойбос хан алардын артынан кара кушун жибериптир.', 'Khan Toybos sent his black bird after them.'], ['Тун уулу бир атканда кушту түшүрүптүр.', 'The eldest son brought the bird down with a single shot.'], ['Анан хан аскер жибериптир.', 'Then the khan sent an army.'], ['Ошондо жетинчи бир тууган жерди ачып, баары жер астына кирип кетишиптир.', 'So the seventh brother opened the earth, and they all went underground.'], ['Аскер куру кол кайтыптыр.', 'The army went back empty-handed.']],
      [['Бир туугандар Актамакты атасына аман-эсен алып келишиптир.', 'The brothers brought Aktamak safely back to her father.'], ['Болбос хан абдан кубанып: «Кимиңердин өнөрүңөр эң керектүү?» – деп сураптыр.', 'Khan Bolbos, overjoyed, asked: “Which of you has the most needed skill?”'], ['Бирок хан да жооп таба албаптыр.', 'But even the khan could not find the answer.'], ['Анткени ар бир өнөр өз убагында керек болгон, ал эми кызды жети бир тууган бирге гана куткара алышкан.', 'Because each skill was needed at its own moment, and the seven brothers could only save the girl together.']]
    ],
    glossary: [['бир тууган', 'brother, sibling'], ['өнөр', 'skill, talent'], ['жаа', 'bow'], ['из', 'trace, trail'], ['алакан', 'palm of the hand'], ['көз ачып-жумганча', 'in the blink of an eye'], ['куру кол', 'empty-handed'], ['-а алчу', 'could (in the past)']],
    quiz: [
      { t: 'mc', q: 'What did the mother promise?', o: ['The bow to the son with the most needed skill.', 'Her yurt to the eldest son.', 'A horse to the fastest son.', 'Money to the youngest son.'], why: '[[Кимдин өнөрү эң керектүү болсо, жааны ошого берем]].' },
      { t: 'mc', q: 'How did the third brother find Aktamak?', o: ['He looked at his palm.', 'He followed her trail.', 'He asked the khan.', 'He climbed a mountain.'], why: '[[алаканын карап]].' },
      { t: 'mc', q: 'Who got the bow in the end?', o: ['Nobody could decide: every skill was needed.', 'The eldest brother.', 'The seventh brother.', 'Khan Bolbos.'], why: 'The khan could not answer: they saved her together.' }
    ]
  },
  {
    id: 'tale-clever-old-man', group: 'tales', level: 'B1', kg: 'Акылдуу карыя', title: 'The clever old man', about: 'A Kyrgyz folk tale, retold for learners. A young khan sends the old away, until an old man’s advice saves his people. Uses -са (if), -гандай (as) and reported speech with деп.',
    source: 'https://open.kg/en/about-kyrgyzstan/culture/myths-and-legends/kyrgyz-tales/36225-skazka-pro-umnogo-starika.html',
    paras: [
      [['Илгери бир жаш хан болуптур.', 'Long ago there was a young khan.'], ['Ал: «Карылар иштебейт, жаштар гана иштейт», – деп ойлоптур.', 'He thought: “The old don’t work, only the young do.”'], ['Ошондуктан ал кырк жаштан ашкан адамдардын баарын өлкөдөн айдап чыгууну буйруптур.', 'So he ordered everyone over forty to be driven out of the country.'], ['Бир жигит атасын аябай жакшы көрчү, ошондуктан аны чоң сандыкка катып коюптур.', 'One young man loved his father dearly, so he hid him in a big chest.']],
      [['Бир жылы хан көчүүнү чечиптир.', 'One year the khan decided to move to new pastures.'], ['Бирок жаңы жерде суу жок экен.', 'But there was no water at the new place.'], ['Эл да, мал да суусап кыйналыптыр.', 'People and animals alike suffered from thirst.'], ['Жигит жашыруун атасынан кеңеш сураптыр.', 'The young man secretly asked his father for advice.'], ['Карыя: «Уйларды талаага айда. Алар кайсы жерде токтоп, жерди тээп, катуу мөөрөсө, ошол жерди каз», – дептир.', 'The old man said: “Drive the cows into the steppe. Wherever they stop, stamp the ground and low loudly, dig there.”']],
      [['Жигит атасы айткандай кылыптыр.', 'The young man did as his father said.'], ['Уйлар бир жерге келип токтоп, катуу мөөрөй баштаптыр.', 'The cows came to a place, stopped and began to low loudly.'], ['Ал жерди казганда, таза суу чыгыптыр.', 'When he dug there, clean water came up.'], ['Эл аман калып, абдан кубаныптыр.', 'The people were saved and rejoiced.']],
      [['Хан жигитти чакырып: «Муну кайдан билдиң?» – деп сураптыр.', 'The khan called the young man and asked: “How did you know this?”'], ['Жигит бир аз ойлонуп, чындыкты айтыптыр: «Мен атамды жашырып койгом. Кыйын учурда андан кеңеш сурайм».', 'The young man thought a little and told the truth: “I hid my father. In hard times I ask him for advice.”'], ['Хан көпкө унчукпай отуруптур.', 'The khan sat silent for a long time.']],
      [['Анан ал карыяны ордого чакыртып, ага таазим кылыптыр.', 'Then he invited the old man to the palace and bowed to him.'], ['«Мен катуу жаңылыптырмын», – дептир хан.', '“I was badly mistaken,” said the khan.'], ['Ошол күндөн баштап ал карыяларды элге кайтарып, алардан дайыма кеңеш сурап туруптур.', 'From that day on he brought the elders back to the people and always asked them for advice.'], ['Хан мындай дептир: «Карылардын акылы – элдин эң чоң байлыгы».', 'The khan said: “The wisdom of the old is a nation’s greatest wealth.”']]
    ],
    glossary: [['карыя', 'old man, elder'], ['айда-', 'to drive (out); to herd'], ['кат-', 'to hide'], ['көч-', 'to move to new pastures'], ['суусап', 'thirsty'], ['мөөрө-', 'to low (of cows)'], ['кеңеш', 'advice'], ['таазим кыл-', 'to bow in respect']],
    quiz: [
      { t: 'mc', q: 'What did the young khan order?', o: ['Everyone over forty must leave the country.', 'Everyone must move to the mountains.', 'Nobody may own cows.', 'All young men must join the army.'], why: '[[кырк жаштан ашкан адамдардын баарын өлкөдөн айдап чыгууну]].' },
      { t: 'mc', q: 'How did the young man find water?', o: ['He dug where the cows stopped and lowed.', 'He followed a river.', 'He asked the khan.', 'He dug next to the palace.'], why: '[[Уйлар … токтоп, … мөөрөсө, ошол жерди каз]].' },
      { t: 'mc', q: 'What did the khan learn?', o: ['The wisdom of the old is a nation’s greatest wealth.', 'Young people work harder.', 'Cows are cleverer than people.', 'A khan must never move.'], why: '[[Карылардын акылы – элдин эң чоң байлыгы]].' }
    ]
  },
  {
    id: 'tale-three-brothers', group: 'tales', level: 'B1', kg: 'Үч бир тууган', title: 'The three brothers', about: 'A Kyrgyz folk tale, retold for learners. Three orphans find a thief with nothing but their wits. Uses улуу / ортончу / кичүү and descriptions with бою, жүзү, көзү.',
    source: 'https://open.kg/en/about-kyrgyzstan/culture/myths-and-legends/kyrgyz-tales/36325-skazka-o-treh-bratyah.html',
    paras: [
      [['Илгери жетим калган үч бир тууган болуптур.', 'Long ago there were three orphaned brothers.'], ['Алардын бир гана өгүзү бар экен.', 'They had only one ox.'], ['Бир күнү кичүү бир тууган уктап калып, өгүз жоголуптур.', 'One day the youngest brother fell asleep, and the ox disappeared.']],
      [['Улуу бир тууган: «Кайгырба, өгүз табылат», – дептир.', 'The eldest brother said: “Don’t grieve, the ox will be found.”'], ['Үчөө ойлонуп, ууру жөнүндө сүйлөшүптүр.', 'The three thought it over and talked about the thief.'], ['Улуусу: «Уурунун бою кыска, жүзү сары», – дептир.', 'The eldest said: “The thief is short, and his face is yellow.”'], ['Ортончусу: «Анын көзү көк», – дептир.', 'The middle one said: “His eyes are blue.”'], ['Кичүүсү: «Анын аты – Курманалы», – дептир.', 'The youngest said: “His name is Kurmanaly.”']],
      [['Бир туугандар ханга барып, жардам сурашыптыр.', 'The brothers went to the khan and asked for help.'], ['Хан бүт элди чогултуптур.', 'The khan gathered all the people.'], ['Бир туугандар бою кыска, жүзү сары, көзү көк бир кишини табышыптыр.', 'The brothers found a short man with a yellow face and blue eyes.'], ['Анын аты чын эле Курманалы экен.', 'His name really was Kurmanaly.'], ['Ал өгүздү уурдаганын мойнуна алыптыр.', 'He admitted that he had stolen the ox.']],
      [['Хан таң калып, бир туугандарды сынап көргүсү келиптир.', 'The khan was amazed and wanted to test the brothers.'], ['Ал бир нерсени чөйчөктүн астына катып: «Мында эмне бар?» – деп сураптыр.', 'He hid something under a bowl and asked: “What is in here?”'], ['Улуусу: «Ал тоголок», – дептир. Ортончусу: «Ал кызыл», – дептир.', 'The eldest said: “It is round.” The middle one said: “It is red.”'], ['Кичүүсү: «Бул – анар», – дептир.', 'The youngest said: “It is a pomegranate.”'], ['Хан чөйчөктү көтөрсө, чын эле анар экен.', 'When the khan lifted the bowl, it really was a pomegranate.']],
      [['Хан алардын акылына суктанып, элди башкарууну аларга тапшырыптыр.', 'The khan admired their intelligence and handed the ruling of the people over to them.'], ['Ошентип, байлыгы жок жетимдер акылы менен элге башчы болушуптур.', 'And so the orphans, who had no wealth, became leaders of the people through their wits.']]
    ],
    glossary: [['жетим', 'orphan'], ['өгүз', 'ox'], ['ууру', 'thief'], ['улуу / ортончу / кичүү', 'eldest / middle / youngest'], ['мойнуна ал-', 'to admit, confess'], ['чөйчөк', 'bowl'], ['анар', 'pomegranate'], ['суктан-', 'to admire']],
    quiz: [
      { t: 'mc', q: 'Why was the ox lost?', o: ['The youngest brother fell asleep.', 'The eldest brother sold it.', 'A wolf ate it.', 'The khan took it.'], why: '[[кичүү бир тууган уктап калып]].' },
      { t: 'mc', q: 'What did the youngest brother know about the thief?', o: ['His name', 'His height', 'His eye colour', 'His village'], why: '[[Анын аты – Курманалы]].' },
      { t: 'mc', q: 'What was under the bowl?', o: ['A pomegranate', 'An apple', 'A stone', 'Nothing'], why: '[[Бул – анар]].' }
    ]
  },
  {
    id: 'tale-wealth-happiness-wisdom', group: 'tales', level: 'B2', kg: 'Байлык, Бакыт жана Акыл', title: 'Wealth, Happiness and Wisdom', about: 'A Kyrgyz folk tale, retold for learners. Three companions argue which of them is strongest, and test it on a young farmer. Uses -ып кал-, ажыра- and abstract nouns in -лык.',
    source: 'https://open.kg/en/about-kyrgyzstan/culture/myths-and-legends/kyrgyz-tales/35881-skazka-o-bogatstve-schaste-i-ume.html',
    paras: [
      [['Илгери Байлык, Бакыт жана Акыл бирге жолго чыгышыптыр.', 'Long ago Wealth, Happiness and Wisdom set off on a journey together.'], ['Жолдо алар: «Кимибиз күчтүүбүз?» – деп талашып калышыптыр.', 'On the way they started arguing: “Which of us is the strongest?”'], ['Акыл: «Менсиз эч ким бай да, бактылуу да боло албайт», – дептир.', 'Wisdom said: “Without me nobody can be rich or happy.”']],
      [['Алар талаада жер айдап жүргөн жаш дыйканды көрүшүптүр.', 'They saw a young farmer ploughing a field.'], ['Байлык анын талаасына батасын бериптир, ошондо жерден алтын менен күмүш чыгыптыр.', 'Wealth blessed his field, and gold and silver came up out of the ground.'], ['Акыл таарынып, дыйкандын акылын алып коюптур.', 'Offended, Wisdom took away the farmer’s wits.']],
      [['Акылы жок дыйкан айылга барып: «Талаама таш өсүп чыкты», – дептир.', 'The witless farmer went to the village and said: “Stones have grown in my field.”'], ['Бир куу бай муну угуп, дыйкандын жерин башка жерге алмаштырып алыптыр.', 'A sly rich man heard this and swapped the farmer’s land for some other land.'], ['Ошентип, дыйкан байлыгынан да, акылынан да ажырап калыптыр.', 'And so the farmer lost both his wealth and his wits.']],
      [['Муну көргөн Бакыт ага жардам бериптир.', 'Seeing this, Happiness helped him.'], ['Жолдон бир кербен өтүп, кербенчилер дыйканды өздөрүнө башчы кылып шайлашыптыр.', 'A caravan passed by, and the caravan men chose the farmer as their leader.'], ['Кербен баягы байдын айылына токтоптур.', 'The caravan stopped at that same rich man’s village.'], ['Бай өзүнүн улуу кызын кербен башчысына берүүгө макул болуптур.', 'The rich man agreed to give his eldest daughter in marriage to the caravan leader.']],
      [['Бирок тойдо дыйкан бир да сөз сүйлөбөптүр.', 'But at the wedding the farmer did not say a single word.'], ['Эл шыбырашып, бай ачууланып, күйөө баланы жазалагысы келиптир.', 'People whispered, and the rich man grew angry and wanted to punish the groom.'], ['Ошондо Байлык менен Бакыт Акылдан жардам сурашыптыр.', 'Then Wealth and Happiness asked Wisdom for help.'], ['Акыл дыйкандын акылын кайтарып, мурдагыдан эки эсе көп бериптир.', 'Wisdom gave the farmer his wits back, twice as many as before.']],
      [['Дыйкан элдин алдында ушунчалык кооз, акылдуу сүйлөптүр, баары таң калышыптыр.', 'The farmer spoke before the people so beautifully and wisely that everyone was amazed.'], ['Бай кубанып, чоң той бериптир.', 'The rich man was delighted and held a great feast.'], ['Ошондон бери эл: «Акылсыз байлык да, бакыт да туруктуу болбойт», – дешет.', 'Since then people say: “Without wisdom, neither wealth nor happiness lasts.”']]
    ],
    glossary: [['байлык', 'wealth'], ['бакыт', 'happiness'], ['акыл', 'wisdom, mind, wits'], ['дыйкан', 'farmer'], ['бата бер-', 'to give a blessing'], ['куу', 'sly, cunning'], ['кербен', 'caravan'], ['ажыра-', 'to lose, be deprived of'], ['күйөө бала', 'groom, son-in-law']],
    quiz: [
      { t: 'mc', q: 'What did Wealth do for the farmer?', o: ['Gold and silver came up in his field.', 'It gave him a caravan.', 'It made him wise.', 'It found him a wife.'], why: '[[жерден алтын менен күмүш чыгыптыр]].' },
      { t: 'mc', q: 'Why did the rich man get angry at the wedding?', o: ['The groom did not say a word.', 'The groom arrived late.', 'The caravan left.', 'The farmer asked for gold.'], why: '[[тойдо дыйкан бир да сөз сүйлөбөптүр]].' },
      { t: 'mc', q: 'What is the moral?', o: ['Without wisdom, wealth and happiness do not last.', 'Wealth is the strongest.', 'Happiness is enough on its own.', 'Never trust a caravan.'], why: '[[Акылсыз байлык да, бакыт да туруктуу болбойт]].' }
    ]
  }

];
