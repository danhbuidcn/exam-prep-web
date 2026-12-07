import { Q, Q2, buildTest, choices, group, letters, romans, TFNG, YNNG } from "./lib.mjs";

const P = (label, text) => ({ label, text });

export default buildTest({
  id: "9c26859a-941a-4264-b2c6-4c34f8da7aa5",
  slug: "ielts-r-b1",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu B",
  testNo: 1,
  title: "Reading Academic mẫu B · Test 1",
  topics: ["Đại dương & Khoa học", "Lịch sử & Văn hoá", "Tâm lý & Hành vi"],
  sections: [
    {
      partNumber: 1,
      title: "Mapping the deep ocean floor",
      topic: "Đại dương & Khoa học",
      paragraphs: [
        P("A", "Although oceans cover more than seventy per cent of the planet, the seabed is mapped in far less detail than the surface of the Moon. Until the twentieth century, sailors measured depth by lowering a weighted rope, a slow task that produced only one reading at a time. A voyage of several weeks might yield a few hundred measurements, and large regions of the deep sea were simply left blank on charts."),
        P("B", "The first major change came with echo sounding in the 1920s. A ship sends a pulse of sound downwards and records how long it takes to return from the bottom; since the speed of sound in water is known, the depth can be calculated. Early devices measured a single point beneath the hull, but modern multibeam systems send out a fan of beams and can survey a strip of seabed several kilometres wide in one pass."),
        P("C", "Satellites offer a different approach. They cannot see through water, but the pull of gravity is slightly stronger above large underwater mountains, which attract extra water and cause the sea surface to rise by a few metres. Radar instruments detect these tiny bumps, and scientists convert them into a rough picture of the terrain below. The resolution is poor, showing features no smaller than about five kilometres across, but it covers the entire globe."),
        P("D", "To fill in the detail, a collaborative programme was launched with the aim of producing a complete map of the seabed within two decades. Organisers have asked commercial ships, which already cross the oceans, to switch on their sonar and share the data they collect. They are also encouraging the use of autonomous vessels, which can travel for months without a crew. So far, about one fifth of the ocean floor has been mapped at high resolution, up from six per cent when the programme began."),
        P("E", "A complete map would have practical uses. Engineers need accurate seabed data to lay telecommunications cables and to avoid areas prone to underwater landslides. Climate scientists use it to model how deep currents carry heat around the planet, since ridges and valleys steer the flow of water. Some researchers also hope that detailed charts will help locate unknown species, because many animals gather around seamounts, where nutrients are brought to the surface. Even so, mapping alone cannot explain what lives in the deep; that will require expeditions with cameras and sample collectors."),
      ],
      groups: [
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Measuring depth with a weighted rope gave one reading at a time.", "T", { ev: "a slow task that produced only one reading at a time", why: "Đoạn A: dùng dây có vật nặng thì mỗi lần chỉ đo được một điểm.", kw: ["rope", "one reading"], pp: [["gave one reading at a time", "produced only one reading at a time"]] }),
          Q("Echo sounding was first used in the nineteenth century.", "F", { ev: "The first major change came with echo sounding in the 1920s", why: "Đoạn B: dò âm xuất hiện vào thập niên 1920, tức thế kỷ 20.", kw: ["echo sounding"] }),
          Q("Multibeam systems can survey a wider area than early echo sounders.", "T", { ev: "send out a fan of beams and can survey a strip of seabed several kilometres wide in one pass", why: "Đoạn B: thiết bị cũ chỉ đo một điểm, đa tia quét cả dải rộng nhiều ki-lô-mét.", kw: ["multibeam", "wider"] }),
          Q("Satellites can see the seabed directly through the water.", "F", { ev: "They cannot see through water", why: "Đoạn C: vệ tinh không nhìn xuyên được nước.", kw: ["satellites", "see through"] }),
          Q("Autonomous vessels are cheaper to operate than crewed ships.", "NG", { ev: "autonomous vessels, which can travel for months without a crew", why: "Đoạn D chỉ nói tàu tự hành đi được nhiều tháng không cần thuỷ thủ đoàn; không so sánh chi phí.", kw: ["cheaper"] }),
          Q("Commercial ships have been asked to share their sonar data.", "T", { ev: "asked commercial ships, which already cross the oceans, to switch on their sonar and share the data they collect", why: "Đoạn D: các tàu thương mại được đề nghị bật sonar và chia sẻ dữ liệu.", kw: ["commercial ships", "share"] }),
        ]),
        group("note_completion", "Complete the notes. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("The speed of sound in water is ___, so depth can be worked out from the return time of a pulse.", "known", { ev: "since the speed of sound in water is known", why: "Đoạn B: vì tốc độ âm thanh trong nước đã biết nên tính được độ sâu.", kw: ["speed of sound"] }),
          Q("Modern multibeam systems send out a ___ of beams.", "fan", { ev: "send out a fan of beams", why: "Đoạn B: hệ thống phát ra một chùm tia hình quạt.", kw: ["beams"] }),
          Q("Large underwater mountains attract extra ___, which raises the sea surface.", "water", { ev: "which attract extra water and cause the sea surface to rise", why: "Đoạn C: núi ngầm hút thêm nước làm mặt biển nhô lên.", kw: ["mountains", "sea surface"] }),
          Q("Satellite radar picks up tiny ___ on the sea surface.", "bumps", { ev: "Radar instruments detect these tiny bumps", why: "Đoạn C: radar phát hiện những chỗ nhô nhỏ trên mặt biển.", kw: ["radar", "tiny"] }),
          Q("Engineers use seabed data to lay ___.", "telecommunications cables", { ev: "to lay telecommunications cables", why: "Đoạn E: kỹ sư cần dữ liệu để đặt cáp viễn thông.", kw: ["engineers", "lay"] }),
          Q("Climate scientists study how deep currents carry ___ around the planet.", "heat", { ev: "how deep currents carry heat around the planet", why: "Đoạn E: dòng chảy sâu mang nhiệt đi khắp hành tinh.", kw: ["climate", "currents"] }),
          Q("Many animals gather around ___, where nutrients rise to the surface.", "seamounts", { ev: "many animals gather around seamounts", why: "Đoạn E: nhiều loài tụ tập quanh núi ngầm.", kw: ["animals", "gather"] }),
        ], { wordLimit: 2 }),
      ],
    },
    {
      partNumber: 2,
      title: "The spread of the printing press",
      topic: "Lịch sử & Văn hoá",
      paragraphs: [
        P("A", "Before the middle of the fifteenth century, every book in Europe was copied by hand. Monks and professional scribes could produce only a few pages a day, so a single volume might take months and cost as much as a house. Libraries were therefore small, and most people never owned a book at all."),
        P("B", "Around 1450, a goldsmith in the German city of Mainz developed a printing system based on movable metal type. Individual letters were cast in an alloy of lead, tin and antimony, arranged in a frame, inked and pressed onto paper. After a page had been printed, the letters could be taken apart and reused. Earlier printers in East Asia had used carved blocks and ceramic type, but the metal alphabet suited the small number of characters in European scripts."),
        P("C", "The new technology spread with remarkable speed. By 1500, printing workshops had been established in more than 250 towns, and historians estimate that between ten and twenty million volumes had been produced. Most of the early printers were merchants as well as craftsmen, and they chose cities with good trade links, such as Venice, Paris and Lyon, so that their books could be sold over a wide area."),
        P("D", "Prices fell sharply. A printed book cost perhaps one tenth of a handwritten copy, and this allowed universities, lawyers and prosperous traders to build private collections. Printers also began to standardise spelling and punctuation, because a single typeface and a fixed layout were easier to produce than the individual styles of scribes. Over time, regional spellings became closer to one another."),
        P("E", "Not everyone welcomed the change. Some scribes lost their income, and a number of religious and political authorities feared that cheap pamphlets would spread ideas they could not control. Several governments introduced licensing systems that required printers to obtain permission before publishing, and a few books were banned entirely. These controls were often difficult to enforce, since a banned text could be reprinted in another town within weeks."),
        P("F", "The long-term effects were considerable. As more people learned to read, demand grew for schools, and scientific results could be shared accurately, with identical diagrams and tables appearing in every copy. Historians disagree about how far the press itself caused the great intellectual changes of the period, but most accept that it made them far harder to suppress."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–F from the list of headings below. Write the correct number, i–viii.", [
          Q("Paragraph A", "ii", { ev: "every book in Europe was copied by hand", why: "Đoạn A: sách chép tay, mất nhiều tháng và đắt như một căn nhà, nên rất hiếm.", kw: ["rare", "expensive"] }),
          Q("Paragraph B", "vi", { ev: "movable metal type", why: "Đoạn B: phát minh chữ kim loại có thể tháo ra dùng lại.", kw: ["metal", "reused"] }),
          Q("Paragraph C", "iv", { ev: "printing workshops had been established in more than 250 towns", why: "Đoạn C: xưởng in mọc lên nhanh, sản lượng tăng mạnh.", kw: ["workshops", "growth"] }),
          Q("Paragraph D", "vii", { ev: "Printers also began to standardise spelling and punctuation", why: "Đoạn D: sách rẻ hơn và chính tả dần thống nhất.", kw: ["cheaper", "spelling"] }),
          Q("Paragraph E", "i", { ev: "Several governments introduced licensing systems", why: "Đoạn E: nhà nước đưa ra giấy phép và cấm sách để hạn chế in ấn.", kw: ["limit", "licensing"] }),
          Q("Paragraph F", "v", { ev: "As more people learned to read, demand grew for schools", why: "Đoạn F: hệ quả lâu dài với giáo dục và khoa học.", kw: ["schools", "scientific"] }),
        ], {
          options: romans(
            "Efforts to limit what could be printed",
            "A time when books were rare and expensive",
            "The first use of paper in Europe",
            "Rapid growth in workshops and output",
            "Lasting consequences for education and science",
            "An invention using reusable metal letters",
            "Cheaper books and more regular language",
            "A rivalry between printers and merchants",
          ),
        }),
        group("sentence_completion", "Complete the sentences. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Before printing, a single handwritten volume might cost as much as a ___.", "house", { ev: "cost as much as a house", why: "Đoạn A: một cuốn sách chép tay có thể đắt bằng một căn nhà.", kw: ["cost", "handwritten"] }),
          Q("The letters used in Mainz were cast in an ___ of lead, tin and antimony.", "alloy", { ev: "an alloy of lead, tin and antimony", why: "Đoạn B: chữ đúc từ hợp kim chì, thiếc và antimon.", kw: ["cast", "lead"] }),
          Q("Early printers chose cities with good trade ___.", "links", { ev: "good trade links", why: "Đoạn C: họ chọn thành phố có đường buôn bán thuận lợi.", kw: ["cities", "trade"] }),
          Q("Cheaper books let prosperous traders build private ___.", "collections", { ev: "build private collections", why: "Đoạn D: thương nhân giàu có xây dựng bộ sưu tập sách riêng.", kw: ["traders", "private"] }),
          Q("Several governments introduced ___ systems that required permission before publishing.", "licensing", { ev: "licensing systems that required printers to obtain permission", why: "Đoạn E: chính phủ lập hệ thống cấp phép.", kw: ["permission", "governments"], pp: [["required permission", "required printers to obtain permission"]] }),
        ], { wordLimit: 2 }),
        group("multiple_choice", "Choose TWO letters, A–E.", [
          Q2("Which TWO actions taken by authorities are mentioned in paragraph E?", ["A", "C"], { choices: choices("Some books were banned entirely.", "Printing workshops were closed down.", "Printers had to obtain permission to publish.", "Paper was taxed more heavily.", "Scribes were given new jobs."), ev: "licensing systems that required printers to obtain permission before publishing, and a few books were banned entirely", why: "Đoạn E nêu hai biện pháp: bắt xin phép trước khi xuất bản và cấm hẳn một vài cuốn sách.", kw: ["authorities", "banned", "permission"] }),
        ]),
      ],
    },
    {
      partNumber: 3,
      title: "How memories are rebuilt",
      topic: "Tâm lý & Hành vi",
      paragraphs: [
        P("A", "Most people imagine that memory works like a recording: an experience is stored in the brain and later played back unchanged. Psychologists have long rejected this picture. A memory is better described as a reconstruction, assembled each time it is recalled from fragments of sensory detail, emotion and general knowledge. This explains why two people who witness the same event can give accounts that differ in important respects, with both feeling entirely certain they are correct."),
        P("B", "The reconstructive view gained support from experiments in which volunteers watched film of a traffic accident and were then asked questions containing different verbs. Those asked how fast the cars were going when they 'smashed' into each other gave higher estimates than those who heard the word 'hit', and a week later many of the first group recalled seeing broken glass that had never appeared. The wording of a question, it seems, can leave a trace within the memory itself."),
        P("C", "Confidence is not a reliable guide to accuracy. In studies of vivid recollections of public events, such as the announcement of a major disaster, participants were asked to write down their experiences within days and again several years later. Many produced detailed new versions that contradicted the originals, yet rated themselves as highly confident. The vividness of such 'flashbulb' memories seems to reflect the emotion felt at the time rather than the truth of the details."),
        P("D", "Why would the brain work in this way? One proposal is that the system evolved to serve the future rather than the past. Remembering is useful mainly because it helps us imagine and plan; a flexible store of building blocks can be recombined to picture events that have not yet happened. Brain-scanning studies lend some support to this idea, since largely the same regions become active when people recall a past event as when they imagine a future one."),
        P("E", "The same flexibility creates risks in the legal system. Eyewitness testimony has traditionally been treated as powerful evidence, yet reviews of wrongful convictions have found that mistaken identification played a part in a large proportion of cases. Some courts now advise juries that confidence is a poor indicator of accuracy, and police forces in several countries have changed the way they conduct line-ups, for example by showing faces one at a time rather than together."),
        P("F", "Not all researchers accept the most extreme conclusions. Some argue that the emphasis on error is exaggerated, pointing out that everyday memory is generally accurate about the broad outline of events, and that serious distortions occur mainly under conditions such as long delays or leading questions. Others add that it is unhelpful to describe the system as faulty, since occasional mistakes may be the price of a design that is efficient and adaptable. The debate is likely to continue as imaging techniques improve."),
      ],
      groups: [
        group("multiple_choice", "Choose the correct letter, A, B, C or D.", [
          Q("According to paragraph A, two witnesses of the same event may", "B", { choices: choices("both give completely accurate accounts.", "give different accounts while feeling certain they are right.", "deliberately change the facts of what they saw.", "forget the event entirely within days."), ev: "can give accounts that differ in important respects, with both feeling entirely certain they are correct", why: "Đoạn A: hai nhân chứng kể khác nhau nhưng đều chắc chắn mình đúng.", kw: ["witnesses", "certain"] }),
          Q("What happened to volunteers who heard the word 'smashed'?", "A", { choices: choices("They gave higher estimates of speed.", "They refused to answer the question.", "They remembered less of the film.", "They gave lower estimates of speed."), ev: "gave higher estimates than those who heard the word 'hit'", why: "Đoạn B: nhóm nghe từ 'smashed' ước tính tốc độ cao hơn.", kw: ["smashed", "estimates"] }),
          Q("What does the writer suggest about 'flashbulb' memories?", "B", { choices: choices("They are always accurate.", "Their vividness reflects emotion rather than truth.", "They fade within a few days.", "They are shared by large groups of people."), ev: "reflect the emotion felt at the time rather than the truth of the details", why: "Đoạn C: độ sống động phản ánh cảm xúc lúc đó chứ không phải độ chính xác.", kw: ["flashbulb", "emotion"] }),
          Q("What is the main idea of the proposal in paragraph D?", "B", { choices: choices("Memory mainly exists to record the past.", "Memory is chiefly useful for planning the future.", "Imagination interferes with memory.", "Future events are easy to predict."), ev: "the system evolved to serve the future rather than the past", why: "Đoạn D: trí nhớ tiến hoá để phục vụ tương lai.", kw: ["future", "proposal"] }),
        ]),
        group("yes_no_not_given", "Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.", [
          Q("Psychologists today generally see memory as a reconstruction rather than a recording.", "Y", { ev: "A memory is better described as a reconstruction", why: "Đoạn A: các nhà tâm lý bác bỏ hình ảnh 'ghi âm' và coi trí nhớ là sự tái dựng.", kw: ["reconstruction"] }),
          Q("People who feel certain about a memory are usually accurate.", "N", { ev: "Confidence is not a reliable guide to accuracy", why: "Đoạn C: sự tự tin không phải thước đo đáng tin về độ chính xác.", kw: ["confidence", "accuracy"] }),
          Q("More than a hundred volunteers took part in the traffic accident experiments.", "NG", { ev: "volunteers watched film of a traffic accident", why: "Đoạn B không nói số lượng người tham gia.", kw: ["volunteers"] }),
          Q("The brain is similarly active when recalling the past and imagining the future.", "Y", { ev: "largely the same regions become active when people recall a past event as when they imagine a future one", why: "Đoạn D: các vùng não gần như giống nhau trong hai trường hợp.", kw: ["brain", "regions"], pp: [["similarly active", "largely the same regions become active"]] }),
          Q("Eyewitness evidence has caused more wrongful convictions than any other kind of evidence.", "NG", { ev: "mistaken identification played a part in a large proportion of cases", why: "Đoạn E chỉ nói nhận dạng sai góp phần trong nhiều vụ, không so sánh với loại bằng chứng khác.", kw: ["wrongful convictions"] }),
          Q("All researchers accept the most extreme conclusions about memory error.", "N", { ev: "Not all researchers accept the most extreme conclusions", why: "Đoạn F: không phải mọi nhà nghiên cứu chấp nhận kết luận cực đoan.", kw: ["researchers", "extreme"] }),
        ]),
        group("summary_completion", "Complete the summary using the list of words, A–G, below. Write the correct letter.", [
          Q("Memory is assembled from ___ of sensory detail, emotion and knowledge.", "G", { ev: "assembled each time it is recalled from fragments of sensory detail", why: "Đoạn A: trí nhớ được ghép lại từ các mảnh chi tiết giác quan.", kw: ["assembled", "fragments"] }),
          Q("In studies of public events, many people produced new versions of their memories yet showed high ___.", "C", { ev: "rated themselves as highly confident", why: "Đoạn C: họ vẫn tự đánh giá là rất tự tin.", kw: ["confident"] }),
          Q("Some police forces have changed the way they conduct ___.", "D", { ev: "the way they conduct line-ups", why: "Đoạn E: cảnh sát đổi cách tổ chức nhận dạng.", kw: ["police", "conduct"] }),
          Q("Serious distortions occur mainly under conditions such as long ___ or leading questions.", "E", { ev: "such as long delays or leading questions", why: "Đoạn F: sai lệch nghiêm trọng chủ yếu khi để quá lâu hoặc bị hỏi gợi ý.", kw: ["distortions", "long"] }),
        ], { options: letters("emotion", "experiments", "confidence", "line-ups", "delays", "identification", "fragments") }),
      ],
    },
  ],
});
