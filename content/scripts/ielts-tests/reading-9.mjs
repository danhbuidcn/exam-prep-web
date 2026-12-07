import { Q, Q2, buildTest, choices, group, letters, romans, TFNG, YNNG } from "./lib.mjs";

const P = (label, text) => ({ label, text });
const paragraphLetters = letters("Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D", "Paragraph E", "Paragraph F");

export default buildTest({
  id: "89f1dd90-0493-4b2e-a2c4-7816f93c5e92",
  slug: "ielts-r-b6",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu B",
  testNo: 6,
  title: "Reading Academic mẫu B · Test 6",
  topics: ["Giáo dục", "Địa chất & Thiên tai", "Kinh tế & Thương mại"],
  sections: [
    {
      partNumber: 1,
      title: "Learning through play",
      topic: "Giáo dục",
      paragraphs: [
        P("A", "For much of the twentieth century, nurseries were regarded mainly as places where children were kept safe while their parents worked. Education was thought to begin at school, and activities such as building with blocks or pretending to run a shop were seen as amusements that filled time before real lessons started. That view has changed considerably, and many countries now treat the years from birth to five as the most important period for learning."),
        P("B", "The change owes much to brain research. At birth, a baby's brain contains far more connections between nerve cells than it will need, and during the first years the connections that are used often become stronger while those that are not are gradually removed. Because this process is fastest in early childhood, experiences during these years have an unusually large influence on later abilities. Researchers stress, however, that development continues throughout life, and that early disadvantage can be reduced by later support."),
        P("C", "Play is central to this learning. When children take turns in a game, they practise waiting and listening; when they invent a story with a doll or a toy car, they use new words and imagine other people's feelings. A long-term study followed groups of children who attended nurseries emphasising free play and compared them with groups who had more formal teaching at the same age. By the age of ten, the children who had been allowed to play showed similar reading levels but were rated by teachers as more cooperative and more confident in solving problems."),
        P("D", "Not all play is equally valuable, and educators distinguish between free play, which children direct themselves, and guided play, in which an adult sets up a space and asks occasional questions. Evidence suggests that guided play is particularly effective for early mathematics: a teacher who places a set of shells and trays in a sand area and asks how many more are needed prompts counting without turning the activity into a lesson. Too much adult control, on the other hand, can remove the enjoyment that makes children persist."),
        P("E", "The role of parents is also being reconsidered. Surveys show that many parents feel under pressure to buy educational toys and to teach letters and numbers before their child enters school. Specialists respond that the most useful thing at home is conversation: children whose parents talk with them regularly, ask questions and read aloud learn vocabulary faster than those who are simply given expensive equipment. A simple routine, such as sharing a book before bed, can be more valuable than any device."),
        P("F", "Policy makers face practical difficulties. High-quality early education requires well-trained staff, small groups and safe spaces, all of which are expensive, and in many countries nursery workers are among the lowest-paid in the education system. Some governments have responded by raising qualifications and salaries, but critics point out that the benefits will appear only years later, which makes it difficult for politicians to attract public support."),
      ],
      groups: [
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("In the past, nurseries were mainly seen as", "B", { choices: choices("places to teach reading.", "places for children to stay safe while parents worked.", "places for research into the brain."), ev: "places where children were kept safe while their parents worked", why: "Đoạn A: nhà trẻ từng chỉ được coi là nơi giữ trẻ an toàn khi cha mẹ đi làm.", kw: ["nurseries"] }),
          Q("What happens to the connections in a baby's brain?", "B", { choices: choices("The ones that are not used become stronger.", "The ones that are used often become stronger.", "There are fewer of them at birth than later."), ev: "the connections that are used often become stronger", why: "Đoạn B: các kết nối được dùng thường xuyên trở nên mạnh hơn.", kw: ["connections"] }),
          Q("By the age of ten, the children who had played freely were", "C", { choices: choices("reading better than other children.", "better at mathematics.", "rated by teachers as more cooperative."), ev: "were rated by teachers as more cooperative", why: "Đoạn C: giáo viên đánh giá nhóm chơi tự do hợp tác tốt hơn; trình độ đọc tương tự.", kw: ["ten"] }),
        ]),
        group("multiple_choice", "Choose TWO letters, A–E. Which TWO things do specialists say are most useful at home?", [
          Q2("Most useful things at home", ["A", "D"], { choices: choices("regular conversation with children", "buying educational toys", "teaching numbers before school", "reading aloud", "using electronic devices"), ev: "children whose parents talk with them regularly, ask questions and read aloud learn vocabulary faster", why: "Đoạn E: cha mẹ trò chuyện thường xuyên và đọc to giúp trẻ học từ vựng nhanh hơn.", kw: ["talk", "read aloud"], pp: [["regular conversation", "talk with them regularly"]] }),
        ]),
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Many countries now see the years before the age of five as especially important for learning.", "T", { ev: "many countries now treat the years from birth to five as the most important period for learning", why: "Đoạn A: nhiều nước coi giai đoạn từ sơ sinh đến 5 tuổi là quan trọng nhất.", kw: ["important"] }),
          Q("Early disadvantage can never be reduced.", "F", { ev: "early disadvantage can be reduced by later support", why: "Đoạn B: bất lợi thuở nhỏ có thể được giảm bằng hỗ trợ về sau.", kw: ["disadvantage"] }),
          Q("Guided play can help young children learn early mathematics.", "T", { ev: "guided play is particularly effective for early mathematics", why: "Đoạn D: chơi có hướng dẫn đặc biệt hiệu quả với toán sớm.", kw: ["guided play"] }),
          Q("Most governments have raised the salaries of nursery staff.", "NG", { ev: "Some governments have responded by raising qualifications and salaries", why: "Đoạn F chỉ nói một số chính phủ làm vậy; không nói phần lớn.", kw: ["governments"] }),
        ]),
        group("short_answer", "Answer the questions. Write NO MORE THAN THREE WORDS from the passage for each answer.", [
          Q("What kind of play involves an adult who asks occasional questions?", "guided play", { ev: "guided play, in which an adult sets up a space and asks occasional questions", why: "Đoạn D: người lớn đặt câu hỏi thỉnh thoảng là chơi có hướng dẫn.", kw: ["adult", "questions"] }),
          Q("What do children invent with a doll or a toy car?", ["a story", "story"], { ev: "invent a story with a doll or a toy car", why: "Đoạn C: trẻ bịa ra một câu chuyện với búp bê hay xe đồ chơi.", kw: ["invent"] }),
          Q("What bedtime routine is described as more valuable than any device?", ["sharing a book", "sharing a book before bed"], { ev: "sharing a book before bed", why: "Đoạn E: cùng đọc sách trước khi ngủ có thể giá trị hơn mọi thiết bị.", kw: ["bedtime"], pp: [["bedtime", "before bed"]] }),
          Q("Which workers are among the lowest-paid in the education system?", ["nursery workers", "nursery staff"], { ev: "nursery workers are among the lowest-paid", why: "Đoạn F: nhân viên nhà trẻ thuộc nhóm lương thấp nhất ngành giáo dục.", kw: ["lowest-paid"] }),
        ], { wordLimit: 3 }),
      ],
    },
    {
      partNumber: 2,
      title: "Listening to a sleeping volcano",
      topic: "Địa chất & Thiên tai",
      paragraphs: [
        P("A", "Volcanic eruptions have shaped human history, burying towns, cooling the climate and, in some cases, fertilising farmland for centuries afterwards. Hundreds of millions of people live within a hundred kilometres of an active volcano, and many of them are in countries with limited resources for emergency planning. Because eruptions cannot be prevented, the best protection is a reliable warning, and this has become the main goal of modern volcano science."),
        P("B", "Before an eruption, magma, the molten rock beneath the surface, rises through cracks in the crust. This movement produces small earthquakes, and instruments called seismometers record them. A sudden increase in the number of tremors, or a change in their pattern from sharp snaps to a continuous hum, often signals that magma is moving close to the surface. Seismic monitoring is therefore the foundation of most warning systems."),
        P("C", "Other signs are visible in the shape of the ground itself. As magma gathers, the slopes of a volcano may swell by a few centimetres, a change too small to see but easily detected by satellite radar and by precise positioning devices fixed to the rock. Scientists also measure the gases released from vents. A rise in the proportion of sulphur dioxide compared with carbon dioxide, for instance, may indicate that fresh magma is near, since sulphur dioxide escapes only when the molten rock is close to the surface."),
        P("D", "Even so, forecasting remains uncertain. Many volcanoes show restlessness for months or years without erupting, while others give only a few hours' notice. A warning that proves false carries a cost: communities are evacuated, farms are abandoned and trust is damaged, so that people may ignore the next alert. Officials therefore use alert levels, from green to red, which describe the state of the volcano without insisting on a prediction of exact timing."),
        P("E", "In recent years, scientists have added new techniques. Drones fly into crater areas that are too dangerous for people and collect gas samples and thermal images. Machine-learning programs examine years of seismic records to look for patterns that humans might miss. A few observatories are also experimenting with fibre-optic cables, which can turn an ordinary telecommunications line into thousands of tiny sensors along its length."),
        P("F", "Technology alone, however, does not save lives. Studies of past disasters show that casualties were highest where residents did not understand the alert system or did not trust the authorities, even when the instruments had worked correctly. Programmes that teach schoolchildren evacuation routes and invite villagers to help maintain the monitoring equipment have therefore become an important part of preparation."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–F from the list of headings below. Write the correct number, i–viii.", [
          Q("Paragraph A", "ii", { ev: "the best protection is a reliable warning", why: "Đoạn A: không thể ngăn núi lửa phun nên cảnh báo đáng tin mới là bảo vệ tốt nhất.", kw: ["A"] }),
          Q("Paragraph B", "i", { ev: "A sudden increase in the number of tremors", why: "Đoạn B: các cơn rung chấn tăng đột ngột là dấu hiệu sớm.", kw: ["B"] }),
          Q("Paragraph C", "iii", { ev: "the slopes of a volcano may swell by a few centimetres", why: "Đoạn C: đo sự thay đổi của mặt đất và của khí thải.", kw: ["C"] }),
          Q("Paragraph D", "iv", { ev: "A warning that proves false carries a cost", why: "Đoạn D: dự báo còn bất định và cảnh báo sai gây tốn kém.", kw: ["D"] }),
          Q("Paragraph E", "v", { ev: "scientists have added new techniques", why: "Đoạn E: các kỹ thuật mới như máy bay không người lái và cáp quang.", kw: ["E"] }),
          Q("Paragraph F", "vi", { ev: "casualties were highest where residents did not understand the alert system", why: "Đoạn F: hiểu biết và niềm tin của người dân quan trọng cho an toàn.", kw: ["F"] }),
        ], {
          options: romans(
            "Tremors as an early signal",
            "Why a warning matters more than prevention",
            "Changes in the ground and in gas",
            "The uncertainty and cost of forecasting",
            "New tools for an old problem",
            "Public understanding as part of safety",
            "The history of famous eruptions",
            "How volcanic ash improves farmland",
          ),
        }),
        group("sentence_completion", "Complete the sentences. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("The foundation of most warning systems is ___ monitoring.", "seismic", { ev: "Seismic monitoring is therefore the foundation of most warning systems", why: "Đoạn B: giám sát địa chấn là nền tảng của hầu hết hệ thống cảnh báo.", kw: ["foundation"] }),
          Q("Magma rises through cracks in the ___.", "crust", { ev: "rises through cracks in the crust", why: "Đoạn B: magma dâng lên qua các vết nứt trong vỏ Trái Đất.", kw: ["cracks"] }),
          Q("Changes in the shape of the ground can be detected by satellite ___.", "radar", { ev: "detected by satellite radar", why: "Đoạn C: thay đổi nhỏ của sườn núi được phát hiện bằng radar vệ tinh.", kw: ["satellite"] }),
          Q("A rise in ___ compared with carbon dioxide may show that fresh magma is near.", "sulphur dioxide", { ev: "A rise in the proportion of sulphur dioxide compared with carbon dioxide", why: "Đoạn C: tỉ lệ lưu huỳnh đioxit tăng cho thấy magma mới ở gần.", kw: ["gas"] }),
          Q("A false warning can damage ___.", "trust", { ev: "trust is damaged", why: "Đoạn D: cảnh báo sai làm mất lòng tin của người dân.", kw: ["false"] }),
          Q("Drones collect gas samples and ___ images.", "thermal", { ev: "gas samples and thermal images", why: "Đoạn E: máy bay không người lái thu mẫu khí và ảnh nhiệt.", kw: ["drones"] }),
          Q("Fibre-optic cables can act as thousands of tiny ___.", "sensors", { ev: "thousands of tiny sensors", why: "Đoạn E: cáp quang có thể biến thành hàng nghìn cảm biến nhỏ.", kw: ["fibre-optic"] }),
        ], { wordLimit: 2 }),
      ],
    },
    {
      partNumber: 3,
      title: "The hidden fragility of global supply chains",
      topic: "Kinh tế & Thương mại",
      paragraphs: [
        P("A", "A modern smartphone contains parts from dozens of countries, and a single delay at one factory can halt production on another continent. Such arrangements, known as global supply chains, developed rapidly from the 1980s as falling transport costs and the removal of trade barriers made it cheaper to produce each component wherever it could be made best. The result was a long period of low prices for consumers and rising profits for firms, and for several decades few managers had reason to question the system."),
        P("B", "The dominant management philosophy of this period was just-in-time production, in which companies hold very small stocks of materials and order parts only when they are needed. This approach reduces storage costs and the risk of being left with unsold goods. Its weakness is that it leaves little margin for error: when a port closes, a factory floods or a pandemic stops workers from travelling, shortages appear within days. The disruptions of the early 2020s, when shipping containers were stranded far from where they were needed, demonstrated this vividly."),
        P("C", "Economists describe the underlying problem as a trade-off between efficiency and resilience. An efficient chain is lean, with no spare capacity; a resilient chain keeps extra stock, extra suppliers and extra routes, all of which cost money in normal times. Since the benefits of resilience appear only when something goes wrong, individual firms have tended to underinvest in it. Each company hopes that a crisis will strike its rivals rather than itself, and few customers are willing to pay a higher price for protection against events that may never occur."),
        P("D", "A further difficulty is that firms often know little about their suppliers' own suppliers. A manufacturer may have contracts with ten companies it trusts, yet discover during a crisis that eight of them depend on a single small factory for one key component. Such hidden concentrations of risk are hard to detect because relationships beyond the first tier are rarely recorded. Some companies have begun to employ software that maps supplier networks using shipping and customs data, but the information remains incomplete."),
        P("E", "Responses to these weaknesses vary. Some firms are moving production closer to their main markets, a strategy known as reshoring or nearshoring, while others are simply adding more suppliers in different regions. Governments have joined in, offering subsidies for domestic production of items regarded as strategically important, such as medical supplies and semiconductors. Critics warn that such policies could raise prices, provoke retaliation from trading partners and, paradoxically, create new concentrations of risk if they encourage the building of too few large factories."),
        P("F", "It is unlikely, in the view of most analysts, that global supply chains will simply be reversed. The advantages of specialisation are too large, and no country can produce everything efficiently. The more probable outcome is a gradual rebalancing, in which firms accept somewhat higher costs in exchange for greater flexibility, and in which information about supplier networks becomes an asset as valuable as the products themselves."),
      ],
      groups: [
        group("yes_no_not_given", "Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.", [
          Q("Global supply chains grew partly because moving goods became cheaper.", "Y", { ev: "falling transport costs and the removal of trade barriers made it cheaper to produce", why: "Đoạn A: chi phí vận tải giảm và rào cản thương mại được bỏ giúp chuỗi cung ứng phát triển.", kw: ["transport"], pp: [["moving goods became cheaper", "falling transport costs"]] }),
          Q("Just-in-time production removes all the risks that a company faces.", "N", { ev: "it leaves little margin for error", why: "Đoạn B: phương pháp này giảm một số rủi ro nhưng để lại rất ít khoảng an toàn khi có sự cố.", kw: ["risk"] }),
          Q("Firms have generally spent too little on resilience.", "Y", { ev: "individual firms have tended to underinvest in it", why: "Đoạn C: các công ty có xu hướng đầu tư chưa đủ cho khả năng chống chịu.", kw: ["resilience"], pp: [["spent too little", "underinvest"]] }),
          Q("Customers are generally willing to pay more for protection against rare events.", "N", { ev: "few customers are willing to pay a higher price", why: "Đoạn C: rất ít khách hàng chịu trả giá cao hơn để phòng sự kiện hiếm.", kw: ["customers"] }),
          Q("Companies that use supplier-mapping software have avoided shortages.", "NG", { ev: "Some companies have begun to employ software that maps supplier networks", why: "Đoạn D chỉ nói một số công ty bắt đầu dùng phần mềm; không nói họ tránh được thiếu hụt.", kw: ["software"] }),
          Q("Global supply chains are likely to be largely reversed.", "N", { ev: "It is unlikely, in the view of most analysts, that global supply chains will simply be reversed", why: "Đoạn F: đa số nhà phân tích cho rằng chuỗi cung ứng toàn cầu khó bị đảo ngược.", kw: ["reversed"] }),
        ]),
        group("matching_information", "Which paragraph contains the following information? Write the correct letter, A–F. You may use any letter more than once.", [
          Q("an example of a problem in one place stopping work elsewhere", "A", { ev: "a single delay at one factory can halt production on another continent", why: "Đoạn A: một sự chậm trễ ở một nhà máy làm dừng sản xuất ở châu lục khác.", kw: ["delay"], pp: [["stopping work elsewhere", "halt production on another continent"]] }),
          Q("a risk that firms fail to see because relationships are not recorded", "D", { ev: "relationships beyond the first tier are rarely recorded", why: "Đoạn D: rủi ro tập trung bị che giấu vì các mối quan hệ ngoài nhà cung cấp cấp một ít được ghi lại.", kw: ["recorded"] }),
          Q("a reason why a company may not pay for extra protection", "C", { ev: "Each company hopes that a crisis will strike its rivals rather than itself", why: "Đoạn C: mỗi công ty hy vọng khủng hoảng sẽ ảnh hưởng đối thủ chứ không phải mình.", kw: ["rivals"] }),
          Q("a forecast about the likely long-term outcome", "F", { ev: "The more probable outcome is a gradual rebalancing", why: "Đoạn F: kết quả khả dĩ hơn là sự tái cân bằng dần dần.", kw: ["outcome"] }),
        ], { options: paragraphLetters }),
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("What weakness of just-in-time production does the writer identify?", "B", { choices: choices("It makes storage very expensive.", "It leaves little room for mistakes.", "It relies on slow ships."), ev: "leaves little margin for error", why: "Đoạn B: điểm yếu là gần như không có biên độ cho sai sót.", kw: ["weakness"] }),
          Q("What does the writer say about a resilient supply chain?", "A", { choices: choices("It involves costs even when nothing goes wrong.", "It is cheaper than an efficient chain.", "It needs fewer suppliers."), ev: "all of which cost money in normal times", why: "Đoạn C: chuỗi chống chịu tốn tiền cả khi thời bình.", kw: ["resilient"], pp: [["even when nothing goes wrong", "in normal times"]] }),
          Q("The example of the manufacturer with ten suppliers shows that", "A", { choices: choices("risk may be concentrated in an unexpected place.", "firms deliberately hide information.", "ten suppliers are too few."), ev: "eight of them depend on a single small factory for one key component", why: "Đoạn D: tám trong mười nhà cung cấp phụ thuộc vào một nhà máy nhỏ duy nhất.", kw: ["suppliers"] }),
          Q("According to critics, government subsidies might", "B", { choices: choices("lower prices.", "provoke retaliation from trading partners.", "reduce the number of medical supplies."), ev: "provoke retaliation from trading partners", why: "Đoạn E: người phê bình cảnh báo trợ cấp có thể gây trả đũa từ đối tác thương mại.", kw: ["critics"] }),
        ]),
      ],
    },
  ],
});
