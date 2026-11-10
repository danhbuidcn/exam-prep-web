import { Q, buildTest, choices, group, letters, romans, TFNG } from "./lib.mjs";

const P = (label, text) => ({ label, text });
const paragraphLetters = letters("Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D", "Paragraph E", "Paragraph F");

export default buildTest({
  id: "efda6ebf-1f3f-4175-8f7d-f78e21ce5dee",
  slug: "ielts-r-a1",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu A",
  testNo: 1,
  title: "Reading Academic mẫu A · Test 1",
  topics: ["Động vật & Thiên nhiên", "Tâm lý & Hành vi", "Kinh doanh & Công việc"],
  sections: [
    {
      partNumber: 1,
      title: "The return of the beaver",
      topic: "Động vật & Thiên nhiên",
      paragraphs: [
        P("A", "Beavers were once found across most of Europe, but by the beginning of the twentieth century they had been hunted almost to extinction for their fur and for a substance called castoreum, which was used in perfume and medicine. In Britain they had disappeared by the sixteenth century."),
        P("B", "Since the 1920s, conservation groups have released beavers in more than twenty countries. The results have been better than expected. In Germany, numbers rose from about two hundred animals to over thirty thousand in less than a century, and in Poland beavers now live along almost every major river."),
        P("C", "The animals are often called ecosystem engineers because their dams change the landscape. A dam slows the flow of a stream, which creates ponds. These ponds trap sediment and clean the water, and they provide homes for fish, frogs and insects. Researchers in Scotland found that streams with beaver dams contained three times as many amphibians as nearby streams without them."),
        P("D", "Not everyone welcomes the animals, however. Farmers complain that flooded fields reduce their harvests, and some foresters say that beavers kill valuable trees. In response, several regions have introduced compensation schemes, and engineers have developed flow devices: pipes through the dam that keep the water at a safe level. Early evidence suggests that these measures reduce conflict, although they require regular maintenance."),
      ],
      groups: [
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Beavers were hunted mainly for their meat.", "NG", { ev: "hunted almost to extinction for their fur and for a substance called castoreum", why: "Bài chỉ nói săn vì lông và castoreum; không nhắc đến thịt.", kw: ["meat"] }),
          Q("Beavers had disappeared from Britain before the twentieth century.", "T", { ev: "they had disappeared by the sixteenth century", why: "Ở Anh chúng biến mất từ thế kỷ 16.", kw: ["disappeared"], pp: [["before the twentieth century", "by the sixteenth century"]] }),
          Q("Conservation groups have released beavers in fewer than twenty countries.", "F", { ev: "in more than twenty countries", why: "Bài nói hơn hai mươi nước, trái với 'ít hơn'.", kw: ["released"] }),
          Q("Beaver numbers grew faster in Germany than in Poland.", "NG", { ev: "in Poland beavers now live along almost every major river", why: "Bài không so sánh tốc độ tăng giữa hai nước.", kw: ["faster"] }),
          Q("Beaver dams make streams flow more slowly.", "T", { ev: "A dam slows the flow of a stream", why: "Đập làm dòng chảy chậm lại.", kw: ["slowly"], pp: [["flow more slowly", "slows the flow"]] }),
          Q("Streams with beaver dams in Scotland had fewer amphibians than other streams.", "F", { ev: "three times as many amphibians", why: "Suối có đập có nhiều lưỡng cư gấp ba lần, không phải ít hơn.", kw: ["amphibians"] }),
          Q("All farmers support compensation schemes.", "NG", { ev: "several regions have introduced compensation schemes", why: "Bài không nói nông dân có ủng hộ hay không.", kw: ["support"] }),
        ]),
        group("sentence_completion", "Complete the sentences. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Beavers were hunted for their fur and for a substance called ___.", "castoreum", { ev: "a substance called castoreum", why: "Chất đó tên là castoreum.", kw: ["substance"] }),
          Q("Beavers are often described as ecosystem ___.", "engineers", { ev: "ecosystem engineers", why: "Cụm gốc: ecosystem engineers.", kw: ["described"] }),
          Q("Ponds made by dams trap ___ and clean the water.", "sediment", { ev: "trap sediment and clean the water", why: "Ao chắn lại trầm tích và làm sạch nước.", kw: ["trap"] }),
          Q("Some foresters say that beavers kill valuable ___.", "trees", { ev: "beavers kill valuable trees", why: "Một số người làm rừng nói hải ly giết cây có giá trị.", kw: ["foresters"] }),
          Q("Several regions have introduced ___ schemes.", "compensation", { ev: "compensation schemes", why: "Các vùng đưa ra chương trình bồi thường.", kw: ["regions"] }),
          Q("Flow devices require regular ___.", "maintenance", { ev: "require regular maintenance", why: "Thiết bị điều tiết cần bảo trì thường xuyên.", kw: ["devices"] }),
        ], { wordLimit: 2 }),
      ],
    },
    {
      partNumber: 2,
      title: "The psychology of queues",
      topic: "Tâm lý & Hành vi",
      paragraphs: [
        P("A", "Few people enjoy waiting, yet the average person will spend around two years of their life in queues. Psychologists who study this subject have found that the length of a wait matters less than how it feels."),
        P("B", "One well-known finding concerns occupied time. In a famous study of airport passengers, complaints fell sharply when the airline moved the baggage carousel further from the gate, so that passengers walked for six minutes and then waited only two. The wait was identical in total; it simply felt shorter because people were moving."),
        P("C", "Uncertainty is another factor. People are far more patient when they are told how long they must wait. Theme parks now display estimated waiting times beside each ride, and some deliberately overestimate them, so that visitors feel pleased when they reach the front earlier than promised."),
        P("D", "Fairness also shapes our reactions. A single line feeding several counters is generally seen as fairer than separate lines, because nobody can watch a neighbouring line move faster. Banks and post offices have used this system for decades, and many shoppers now expect it."),
        P("E", "Technology has changed the experience. Restaurants send text messages when a table is ready, allowing customers to leave and return, and hospitals use screens to show patients their position. However, researchers warn that removing the queue entirely can reduce the sense that service is worth waiting for, since a long line is sometimes taken as a sign of quality."),
        P("F", "Looking forward, some designers argue that the aim should not be to eliminate waiting but to improve it. Music, mirrors and even small gardens have been used to make waiting areas pleasant, and early results suggest that satisfaction can rise even when waiting times stay the same."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–F from the list of headings below. Write the correct number, i–viii.", [
          Q("Paragraph A", "vii", { ev: "Few people enjoy waiting", why: "Đoạn A: ít ai thích chờ nhưng ai cũng phải chờ — 'An unpopular but unavoidable activity'.", kw: ["A"] }),
          Q("Paragraph B", "i", { ev: "it simply felt shorter because people were moving", why: "Đoạn B: đi bộ khiến thời gian chờ có vẻ ngắn hơn — cách làm thời gian trôi nhanh bất ngờ.", kw: ["B"] }),
          Q("Paragraph C", "v", { ev: "People are far more patient when they are told how long they must wait", why: "Đoạn C: biết trước thời gian chờ thì kiên nhẫn hơn.", kw: ["C"] }),
          Q("Paragraph D", "ii", { ev: "A single line feeding several counters is generally seen as fairer", why: "Đoạn D: một hàng chung được xem là công bằng hơn.", kw: ["D"] }),
          Q("Paragraph E", "vi", { ev: "Restaurants send text messages when a table is ready", why: "Đoạn E: công nghệ thay đổi trải nghiệm chờ.", kw: ["E"] }),
          Q("Paragraph F", "iii", { ev: "the aim should not be to eliminate waiting but to improve it", why: "Đoạn F: mục tiêu là cải thiện việc chờ, không phải xoá bỏ.", kw: ["F"] }),
        ], {
          options: romans(
            "A surprising way to make time pass",
            "Why a single line seems more just",
            "Making waiting a better experience",
            "The cost of ignoring customers",
            "Telling people how long to wait",
            "How devices have altered waiting",
            "An unpopular but unavoidable activity",
            "The danger of long delays",
          ),
        }),
        group("matching_information", "Which paragraph contains the following information? Write the correct letter, A–F. You may use any letter more than once.", [
          Q("a reference to people being given deliberately long estimates", "C", { ev: "some deliberately overestimate them", why: "Đoạn C: công viên giải trí cố ý báo thời gian lâu hơn thực tế.", kw: ["estimates"], pp: [["deliberately long estimates", "deliberately overestimate"]] }),
          Q("the amount of time people spend queuing in a lifetime", "A", { ev: "around two years of their life in queues", why: "Đoạn A: trung bình người ta mất khoảng hai năm đời mình để xếp hàng.", kw: ["lifetime"] }),
          Q("a suggestion that making a queue disappear may harm how service is seen", "E", { ev: "a long line is sometimes taken as a sign of quality", why: "Đoạn E: hàng dài đôi khi được coi là dấu hiệu chất lượng.", kw: ["harm"] }),
          Q("a description of an experiment involving walking", "B", { ev: "passengers walked for six minutes and then waited only two", why: "Đoạn B: thí nghiệm ở sân bay, hành khách đi bộ sáu phút.", kw: ["experiment"], pp: [["experiment", "study"]] }),
          Q("a prediction about how waiting areas could develop", "F", { ev: "Looking forward", why: "Đoạn F nhìn về tương lai thiết kế khu vực chờ.", kw: ["prediction"] }),
          Q("a system long used in financial institutions", "D", { ev: "Banks and post offices have used this system for decades", why: "Đoạn D: ngân hàng và bưu điện dùng hệ thống hàng đợi chung nhiều thập kỷ.", kw: ["financial"], pp: [["financial institutions", "Banks"]] }),
          Q("a method of alerting customers when service is ready", "E", { ev: "text messages when a table is ready", why: "Đoạn E: nhà hàng gửi tin nhắn khi bàn sẵn sàng.", kw: ["alerting"] }),
        ], { options: paragraphLetters }),
      ],
    },
    {
      partNumber: 3,
      title: "Rethinking the working week",
      topic: "Kinh doanh & Công việc",
      paragraphs: [
        P("A", "The standard five-day working week is less than a century old. It became common in the 1930s, when factory owners discovered that shorter hours did not reduce output, and that rested workers made fewer mistakes. Today, a growing number of companies are asking whether the time has come for another reduction."),
        P("B", "The most extensive trial so far took place in Iceland between 2015 and 2019, involving about 2,500 workers in offices, schools and hospitals. Employees worked thirty-five to thirty-six hours instead of forty, with no cut in pay. Researchers concluded that productivity stayed the same or improved in most workplaces, while workers reported lower stress and better health."),
        P("C", "A larger British trial in 2022 involved sixty-one companies and around 2,900 employees. Participating firms used different approaches: some closed on Fridays, while others allowed staff to choose their day off. After six months, only three companies decided not to continue. Revenue, on average, rose slightly, and the number of people leaving jobs fell by more than half."),
        P("D", "Critics, however, raise several concerns. Most trials involve office-based work, which can be done in fewer, more focused hours. In hospitals or restaurants, where staff must be present for fixed periods, shorter weeks may require hiring extra workers, increasing costs. Some economists also point out that the firms joining the trials were already enthusiastic, which may explain the positive results."),
        P("E", "Supporters reply that the evidence is strong enough to justify wider experiments, and that governments should help by funding pilots. They add that the debate is not only about productivity. If people have more free time, they argue, communities may benefit through volunteering, and the environment may gain as commuting falls. Whether these claims prove correct will become clear only as more industries take part."),
      ],
      groups: [
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("Why did factory owners accept shorter hours in the 1930s?", "B", { choices: choices("They wanted to employ fewer people.", "They found that output did not fall.", "They were required to by law."), ev: "shorter hours did not reduce output", why: "Họ nhận ra giờ làm ngắn hơn không làm giảm sản lượng.", kw: ["1930s"] }),
          Q("What is true of the Iceland trial?", "C", { choices: choices("Workers' pay was reduced.", "It only involved office workers.", "Workers said they felt less stressed."), ev: "workers reported lower stress and better health", why: "Công nhân báo cáo ít căng thẳng hơn; lương không giảm; có cả trường học và bệnh viện.", kw: ["Iceland"] }),
          Q("What did most companies in the British trial do after six months?", "B", { choices: choices("They stopped the trial.", "They decided to continue.", "They changed to a different day off."), ev: "only three companies decided not to continue", why: "Chỉ ba trong sáu mươi mốt công ty không tiếp tục, nên đa số tiếp tục.", kw: ["six months"] }),
          Q("What is the critics' concern about hospitals and restaurants?", "A", { choices: choices("Shorter weeks may require extra staff.", "Employees dislike change.", "Customers prefer longer opening hours."), ev: "shorter weeks may require hiring extra workers", why: "Nơi phải có người trực cố định có thể cần thuê thêm nhân viên.", kw: ["hospitals"] }),
        ]),
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("The five-day week has existed for more than a hundred years.", "F", { ev: "less than a century old", why: "Tuần làm việc 5 ngày chưa đầy một thế kỷ.", kw: ["hundred"] }),
          Q("The Iceland trial included people working in schools.", "T", { ev: "workers in offices, schools and hospitals", why: "Thử nghiệm có văn phòng, trường học và bệnh viện.", kw: ["schools"] }),
          Q("Companies in the 2022 British trial earned less money on average.", "F", { ev: "Revenue, on average, rose slightly", why: "Doanh thu trung bình tăng nhẹ.", kw: ["earned"], pp: [["earned less money", "Revenue rose"]] }),
          Q("In every company in the British trial, staff could choose their day off.", "F", { ev: "some closed on Fridays, while others allowed staff to choose their day off", why: "Chỉ một số công ty cho nhân viên chọn ngày nghỉ; số khác đóng cửa thứ Sáu.", kw: ["every"] }),
          Q("Governments have already agreed to fund pilot schemes.", "NG", { ev: "governments should help by funding pilots", why: "Bài chỉ nói người ủng hộ cho rằng chính phủ nên tài trợ, không nói đã đồng ý.", kw: ["governments"] }),
        ]),
        group("summary_completion", "Complete the summary. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Critics note that most trials involve ___ work, which can be done in fewer hours.", ["office-based", "office based"], { ev: "office-based work", why: "Phần lớn thử nghiệm là công việc văn phòng.", kw: ["critics"] }),
          Q("Hiring extra workers would raise ___.", "costs", { ev: "increasing costs", why: "Thuê thêm người làm chi phí tăng.", kw: ["raise"], pp: [["raise", "increasing"]] }),
          Q("Some economists say that firms joining the trials were already ___.", "enthusiastic", { ev: "were already enthusiastic", why: "Các công ty tham gia vốn đã nhiệt tình.", kw: ["economists"] }),
          Q("Supporters say ___ may benefit through volunteering.", "communities", { ev: "communities may benefit through volunteering", why: "Cộng đồng có thể hưởng lợi nhờ hoạt động tình nguyện.", kw: ["volunteering"] }),
          Q("They also say the ___ may gain as commuting falls.", "environment", { ev: "the environment may gain as commuting falls", why: "Môi trường có thể hưởng lợi khi việc đi lại giảm.", kw: ["commuting"] }),
        ], { wordLimit: 2 }),
      ],
    },
  ],
});
