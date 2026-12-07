import { Q, Q2, buildTest, choices, group, letters, romans } from "./lib.mjs";

const P = (label, text) => ({ label, text });
const paragraphLetters = letters("Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D", "Paragraph E", "Paragraph F");

export default buildTest({
  id: "a878b9f2-6def-49ee-9f7c-6f6e44f05efb",
  slug: "ielts-r-b8",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu B",
  testNo: 8,
  title: "Reading Academic mẫu B · Test 8",
  topics: ["Ngôn ngữ & Văn hoá", "Dinh dưỡng", "Thiên văn học"],
  sections: [
    {
      partNumber: 1,
      title: "When a language falls silent",
      topic: "Ngôn ngữ & Văn hoá",
      paragraphs: [
        P("A", "There are currently around seven thousand languages in the world, but they are very unevenly distributed. Fewer than two hundred of them are spoken by more than a million people, while about half have fewer than ten thousand speakers. Linguists estimate that, unless current trends change, between a third and a half of all languages may fall out of use by the end of this century, and in some regions a language is lost on average every few weeks."),
        P("B", "Languages seldom disappear because of a single event. More often, the process is gradual and follows a recognisable pattern. Parents begin using a dominant language, often the language of school and employment, with their children, who learn the older language only partially. The next generation hears it rarely and speaks it not at all. Within three generations, a community that was fully fluent may retain only a few elderly speakers."),
        P("C", "Economic pressure is the most common cause. Speakers who migrate to cities in search of work find that the minority language has no value in offices and shops, and parents come to see it as a handicap for their children. Government policy has sometimes added to the pressure: in several countries during the twentieth century, children were punished for speaking their home language at school, and a sense of shame still surrounds the language in some families."),
        P("D", "Why should the loss matter? One argument concerns knowledge. Many small languages contain detailed vocabulary for local plants, animals and weather, which reflects generations of observation. When the language disappears, this information may be lost with it, unless it has been written down. A second argument concerns identity: for many communities a language carries songs, stories and humour that are difficult to translate and that bind people together."),
        P("E", "Some sceptics reply that language loss is a natural process that has occurred throughout history, and that a world with fewer languages would communicate more easily. Linguists answer that the present rate is far higher than in earlier periods, and that nothing prevents people from speaking two languages. Indeed, research on bilingual children suggests that they may find it easier to switch attention between tasks, so there is no evidence that keeping a heritage language holds a child back."),
        P("F", "Revival efforts show that decline is not always irreversible. In New Zealand, immersion nurseries run by community members have helped to raise the number of young speakers, and in Wales the language is now taught to all school pupils. Technology also helps: recording projects, mobile keyboards and dictionary applications allow small communities to create material for their own use. Even so, specialists warn that revival needs time, funding and, above all, the commitment of families to speak the language at home."),
      ],
      groups: [
        group("yes_no_not_given", "Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.", [
          Q("Most of the world's languages have more than a million speakers.", "N", { ev: "Fewer than two hundred of them are spoken by more than a million people", why: "Đoạn A: chưa đến hai trăm ngôn ngữ có hơn một triệu người nói, nên đa số không phải vậy.", kw: ["million"] }),
          Q("Languages usually disappear because of one sudden event.", "N", { ev: "Languages seldom disappear because of a single event", why: "Đoạn B: ngôn ngữ hiếm khi biến mất vì một sự kiện duy nhất.", kw: ["sudden", "single event"], pp: [["one sudden event", "a single event"]] }),
          Q("Economic pressure is the main reason why minority languages are abandoned.", "Y", { ev: "Economic pressure is the most common cause", why: "Đoạn C: áp lực kinh tế là nguyên nhân phổ biến nhất.", kw: ["economic"], pp: [["the main reason", "the most common cause"]] }),
          Q("It was wrong for governments to punish children for speaking their home language.", "NG", { ev: "children were punished for speaking their home language at school", why: "Đoạn C chỉ nêu sự việc; tác giả không đưa ra nhận định đúng hay sai.", kw: ["punish"] }),
          Q("Bilingual children are held back in their learning.", "N", { ev: "no evidence that keeping a heritage language holds a child back", why: "Đoạn E: không có bằng chứng cho thấy giữ tiếng mẹ đẻ gây cản trở cho trẻ.", kw: ["bilingual"] }),
          Q("The revival of a language depends greatly on families speaking it at home.", "Y", { ev: "the commitment of families to speak the language at home", why: "Đoạn F: điều quan trọng nhất là sự cam kết của các gia đình dùng ngôn ngữ ở nhà.", kw: ["families"] }),
        ]),
        group("note_completion", "Complete the notes. Write NO MORE THAN TWO WORDS AND/OR A NUMBER from the passage for each answer.", [
          Q("Number of languages in the world: about ___", ["seven thousand", "7,000", "7000"], { ev: "around seven thousand languages in the world", why: "Đoạn A: khoảng bảy nghìn ngôn ngữ.", kw: ["number"] }),
          Q("About half have fewer than ___ speakers", ["ten thousand", "10,000", "10000"], { ev: "fewer than ten thousand speakers", why: "Đoạn A: khoảng một nửa có chưa đến mười nghìn người nói.", kw: ["half"] }),
          Q("Parents use the language of ___ and employment with their children", "school", { ev: "the language of school and employment", why: "Đoạn B: cha mẹ dùng ngôn ngữ của trường học và việc làm với con.", kw: ["parents"] }),
          Q("A fluent community may keep only a few elderly speakers within ___ generations", ["three", "3"], { ev: "Within three generations", why: "Đoạn B: trong vòng ba thế hệ.", kw: ["generations"] }),
          Q("Migrants find the minority language has no value in ___ and shops", "offices", { ev: "no value in offices and shops", why: "Đoạn C: ngôn ngữ thiểu số không có giá trị ở văn phòng và cửa hàng.", kw: ["migrate"] }),
          Q("Small languages have detailed words for plants, animals and ___", "weather", { ev: "local plants, animals and weather", why: "Đoạn D: từ vựng chi tiết về thực vật, động vật và thời tiết.", kw: ["vocabulary"] }),
          Q("In New Zealand, immersion ___ have helped to raise the number of young speakers", "nurseries", { ev: "immersion nurseries run by community members", why: "Đoạn F: các nhà trẻ hoà nhập ngôn ngữ do cộng đồng điều hành.", kw: ["New Zealand"] }),
        ], { wordLimit: 2 }),
      ],
    },
    {
      partNumber: 2,
      title: "Eating by the clock",
      topic: "Dinh dưỡng",
      paragraphs: [
        P("A", "Most people think about nutrition in terms of what they eat, but a growing number of researchers are asking when. The field, sometimes called chrononutrition, starts from the observation that almost every organ in the body follows a daily rhythm controlled by internal clocks. These clocks prepare the body for activity at certain times: the digestive system, for instance, is more ready to process food during the day than in the middle of the night."),
        P("B", "Evidence comes from studies of shift workers, who eat at times that conflict with their body clocks. Compared with people working regular daytime hours, shift workers have higher rates of weight gain and of conditions that affect blood sugar. This might simply reflect lifestyle, since night workers sleep less and may choose convenient, unhealthy foods. To separate these factors, researchers have carried out laboratory experiments in which volunteers ate identical meals at different times of day under controlled conditions."),
        P("C", "The results were striking. When the same meal was eaten in the evening rather than the morning, blood sugar levels rose higher and stayed elevated for longer, and the body burned slightly fewer calories in digesting it. Volunteers who were forced to eat late at night also reported feeling hungrier the next day. Scientists suggest that this occurs because hormones that regulate appetite are themselves affected by the clock."),
        P("D", "Several trials have therefore tested whether eating within a limited number of hours each day, known as time-restricted eating, brings benefits. In one trial, participants who limited their meals to a ten-hour window lost a small amount of weight and slept better, even though they were not asked to reduce calories. Other trials found no advantage over simply eating less, and the differences between studies are probably due to variations in how the groups were selected and how long they were followed."),
        P("E", "Specialists caution against drawing firm conclusions. Most trials last only a few weeks or months, involve small numbers of people, and rely on participants to report what they ate honestly. Moreover, the best timing may differ from person to person: some people are naturally early risers, while others function best late in the day, and a schedule that suits one type could be unsuitable for the other."),
        P("F", "For now, researchers offer modest advice. Eating the largest meal earlier in the day and avoiding heavy food shortly before bedtime appear to be sensible, low-risk habits, and they match what traditional diets in many countries already do. But nutrition scientists emphasise that timing is likely to be less important than the overall quality and quantity of food, and that no schedule can compensate for a poor diet."),
      ],
      groups: [
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("What is the starting point of chrononutrition?", "B", { choices: choices("People eat too much late at night.", "Almost every organ follows a daily rhythm.", "Digestion is slower in children."), ev: "almost every organ in the body follows a daily rhythm controlled by internal clocks", why: "Đoạn A: gần như mọi cơ quan đều theo nhịp ngày đêm do đồng hồ nội tại điều khiển.", kw: ["rhythm"] }),
          Q("Why did researchers carry out laboratory experiments?", "A", { choices: choices("to separate the effect of body clocks from lifestyle", "to prove that night workers sleep less", "to test new kinds of food"), ev: "To separate these factors, researchers have carried out laboratory experiments", why: "Đoạn B: thí nghiệm giúp tách tác động của đồng hồ sinh học khỏi lối sống.", kw: ["experiments"] }),
          Q("What happened when the same meal was eaten in the evening?", "A", { choices: choices("Blood sugar rose higher.", "More calories were burned.", "Volunteers felt less hungry."), ev: "blood sugar levels rose higher and stayed elevated for longer", why: "Đoạn C: ăn buổi tối làm đường huyết tăng cao hơn và kéo dài hơn.", kw: ["evening"] }),
        ]),
        group("multiple_choice", "Choose TWO letters, A–E. Which TWO reasons do specialists give for caution about the results?", [
          Q2("Reasons for caution", ["A", "C"], { choices: choices("Most trials last only a short time.", "Participants were not allowed to sleep.", "Trials usually involve small numbers of people.", "The meals used were unusual.", "Researchers disagree about how to measure calories."), ev: "Most trials last only a few weeks or months, involve small numbers of people", why: "Đoạn E: các thử nghiệm ngắn và có ít người tham gia nên chưa thể kết luận chắc chắn.", kw: ["trials", "small numbers"] }),
        ]),
        group("matching_information", "Which paragraph contains the following information? Write the correct letter, A–F. You may use any letter more than once.", [
          Q("a reference to people whose working hours conflict with their natural rhythms", "B", { ev: "shift workers, who eat at times that conflict with their body clocks", why: "Đoạn B: công nhân làm ca ăn vào giờ trái với đồng hồ sinh học.", kw: ["shift workers"] }),
          Q("an explanation of why the findings of different studies may vary", "D", { ev: "the differences between studies are probably due to variations in how the groups were selected", why: "Đoạn D: khác biệt giữa các nghiên cứu có thể do cách chọn nhóm và thời gian theo dõi.", kw: ["differences"], pp: [["findings may vary", "differences between studies"]] }),
          Q("a statement that a recommended habit matches traditional practice", "F", { ev: "they match what traditional diets in many countries already do", why: "Đoạn F: thói quen được khuyên khớp với chế độ ăn truyền thống ở nhiều nước.", kw: ["traditional"] }),
          Q("a suggestion that the best schedule may depend on the type of person", "E", { ev: "the best timing may differ from person to person", why: "Đoạn E: thời điểm ăn tốt nhất có thể khác nhau tuỳ người.", kw: ["person to person"] }),
        ], { options: paragraphLetters }),
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("The digestive system is better prepared for food in the daytime than at midnight.", "T", { ev: "more ready to process food during the day than in the middle of the night", why: "Đoạn A: hệ tiêu hoá sẵn sàng xử lý thức ăn vào ban ngày hơn giữa đêm.", kw: ["digestive"] }),
          Q("Night workers generally sleep more than daytime workers.", "F", { ev: "night workers sleep less", why: "Đoạn B: người làm đêm ngủ ít hơn.", kw: ["sleep"] }),
          Q("Participants in the ten-hour trial were told to reduce their calories.", "F", { ev: "even though they were not asked to reduce calories", why: "Đoạn D: họ không được yêu cầu giảm calo.", kw: ["ten-hour"] }),
          Q("Early risers are healthier than people who function best late in the day.", "NG", { ev: "some people are naturally early risers, while others function best late in the day", why: "Đoạn E chỉ nói có người dậy sớm, có người làm việc tốt vào buổi tối; không so sánh sức khoẻ.", kw: ["early risers"] }),
        ]),
      ],
    },
    {
      partNumber: 3,
      title: "Seeing the invisible universe",
      topic: "Thiên văn học",
      paragraphs: [
        P("A", "For most of history, astronomy meant looking at the sky with the eye, and later with telescopes that gather visible light. But visible light is only a narrow band of the electromagnetic spectrum, which also includes radio waves, infrared, ultraviolet, X-rays and gamma rays. Objects in space emit energy across this whole range, and each type of radiation carries different information. Observing in only one band is like trying to appreciate an orchestra by listening to the violins alone."),
        P("B", "The first observations beyond visible light came in the 1930s, when an engineer investigating interference on radio communications detected a steady hiss that rose and fell once a day, and traced it to the centre of the Milky Way. Radio astronomy grew rapidly after the Second World War, using large dishes to detect signals from gas clouds, distant galaxies and the glow left over from the early universe. Radio waves pass easily through dust, so these instruments can reveal regions hidden from ordinary telescopes."),
        P("C", "Other wavelengths posed a greater problem, because the atmosphere blocks most of them. X-rays and gamma rays are absorbed high above the ground, and much of the infrared is absorbed by water vapour. Astronomers therefore had to place instruments on mountains, in balloons and eventually on satellites. The move into space was costly, but it revealed features of the universe that nobody had predicted, including violent events in which stars collapse and material spirals into black holes, heated to millions of degrees."),
        P("D", "Infrared telescopes have proved especially valuable for studying the birth of stars and planets. Young stars form inside thick clouds of dust that block visible light but allow infrared to pass, so a picture that appears black in one wavelength may be crowded with objects in another. Infrared also allows astronomers to observe very distant galaxies, since the expansion of the universe stretches light from them into longer wavelengths, shifting it from the visible towards the infrared."),
        P("E", "Combining observations from different instruments is now routine. A single exploding star may be studied by radio dishes, optical telescopes and X-ray satellites within hours of its discovery, each contributing a separate part of the story. Computers merge the data into composite images in which colours represent wavelengths the eye cannot see, a process that some astronomers admit involves choices about presentation as well as measurement."),
        P("F", "The most recent addition is not a form of light at all. Detectors that sense ripples in space itself, caused by the collision of massive objects such as black holes, have opened a new channel of observation. Astronomers hope to combine these signals with traditional observations, and the first events seen both ways have already helped to settle questions about the origin of heavy elements such as gold. Many believe that future discoveries will come less from larger telescopes than from the combination of different kinds of information."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–F from the list of headings below. Write the correct number, i–viii.", [
          Q("Paragraph A", "ii", { ev: "Observing in only one band is like trying to appreciate an orchestra by listening to the violins alone", why: "Đoạn A: chỉ quan sát một dải ánh sáng là không đủ, ví như chỉ nghe violin của cả dàn nhạc.", kw: ["A"] }),
          Q("Paragraph B", "iii", { ev: "detected a steady hiss that rose and fell once a day", why: "Đoạn B: một tín hiệu radio được phát hiện đã mở ra ngành thiên văn vô tuyến.", kw: ["B"] }),
          Q("Paragraph C", "i", { ev: "Other wavelengths posed a greater problem, because the atmosphere blocks most of them", why: "Đoạn C: khí quyển chặn phần lớn bước sóng nên phải đưa thiết bị lên vũ trụ.", kw: ["C"] }),
          Q("Paragraph D", "v", { ev: "Young stars form inside thick clouds of dust", why: "Đoạn D: hồng ngoại xuyên qua bụi để nhìn thấy sự ra đời của các ngôi sao.", kw: ["D"] }),
          Q("Paragraph E", "vi", { ev: "Computers merge the data into composite images", why: "Đoạn E: máy tính hợp nhất dữ liệu từ nhiều thiết bị.", kw: ["E"] }),
          Q("Paragraph F", "vii", { ev: "Detectors that sense ripples in space itself", why: "Đoạn F: máy dò sóng trong chính không gian là cách quan sát hoàn toàn mới.", kw: ["F"] }),
        ], {
          options: romans(
            "An obstacle that pushed instruments into space",
            "Why one type of light is not enough",
            "A signal that began a new branch of astronomy",
            "Mapping the stars of the southern hemisphere",
            "Seeing through dust to the birth of stars",
            "Merging data from several sources",
            "A different way of detecting events in space",
            "The cost of building large mirrors",
          ),
        }),
        group("summary_completion", "Complete the summary. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Radio waves pass easily through ___, so radio telescopes can reveal hidden regions.", "dust", { ev: "Radio waves pass easily through dust", why: "Đoạn B: sóng vô tuyến xuyên qua bụi nên thấy được vùng bị che khuất.", kw: ["radio waves"] }),
          Q("Because the atmosphere blocks most wavelengths, instruments were placed on mountains, in ___ and on satellites.", "balloons", { ev: "on mountains, in balloons and eventually on satellites", why: "Đoạn C: thiết bị được đặt trên núi, khinh khí cầu rồi vệ tinh.", kw: ["mountains"] }),
          Q("Much of the infrared is absorbed by ___.", "water vapour", { ev: "much of the infrared is absorbed by water vapour", why: "Đoạn C: phần lớn tia hồng ngoại bị hơi nước hấp thụ.", kw: ["infrared"] }),
          Q("Young stars form inside dust clouds that block ___ light but allow infrared to pass.", "visible", { ev: "block visible light but allow infrared to pass", why: "Đoạn D: đám mây bụi chặn ánh sáng nhìn thấy nhưng cho hồng ngoại đi qua.", kw: ["dust clouds"] }),
          Q("The expansion of the universe stretches light from distant galaxies into longer ___.", "wavelengths", { ev: "stretches light from them into longer wavelengths", why: "Đoạn D: sự giãn nở của vũ trụ kéo giãn ánh sáng thành bước sóng dài hơn.", kw: ["expansion"] }),
        ], { wordLimit: 2 }),
        group("short_answer", "Answer the questions. Write NO MORE THAN THREE WORDS from the passage for each answer.", [
          Q("What kind of signal, rising and falling once a day, was detected by an engineer in the 1930s?", ["a steady hiss", "steady hiss", "hiss"], { ev: "detected a steady hiss that rose and fell once a day", why: "Đoạn B: kỹ sư phát hiện một tiếng rì rì ổn định lên xuống mỗi ngày.", kw: ["1930s", "engineer"] }),
          Q("What do computers merge into composite images?", ["the data", "data"], { ev: "Computers merge the data into composite images", why: "Đoạn E: máy tính hợp nhất dữ liệu thành ảnh tổng hợp.", kw: ["composite"] }),
          Q("What do the newest detectors sense ripples in?", "space itself", { ev: "sense ripples in space itself", why: "Đoạn F: máy dò mới cảm nhận gợn sóng trong chính không gian.", kw: ["ripples"] }),
        ], { wordLimit: 3 }),
      ],
    },
  ],
});
