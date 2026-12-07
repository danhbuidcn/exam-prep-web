import { Q, Q2, buildTest, choices, group, letters, romans } from "./lib.mjs";

const P = (label, text) => ({ label, text });
const paragraphLetters = letters("Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D", "Paragraph E", "Paragraph F");

export default buildTest({
  id: "da1831cf-e9b1-473e-ac1d-7f8103185ed7",
  slug: "ielts-r-b3",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu B",
  testNo: 3,
  title: "Reading Academic mẫu B · Test 3",
  topics: ["Lịch sử & Thương mại", "Ngôn ngữ học", "Thành phố & Kiến trúc"],
  sections: [
    {
      partNumber: 1,
      title: "Trade across the ancient Mediterranean",
      topic: "Lịch sử & Thương mại",
      paragraphs: [
        P("A", "From about 1500 BC, merchants around the eastern Mediterranean built a network of sea routes that linked Egypt, Anatolia, Cyprus and the Aegean islands. The journey from one port to another rarely exceeded a few hundred kilometres, so ships usually hugged the coast and anchored at night. Such voyages were seasonal: sailors avoided the winter months, when storms made crossings dangerous, and most cargoes were loaded in spring. Records written on clay tablets mention shipments of grain, oil and metal, which suggests that the trade was carefully organised rather than casual, with officials keeping track of what was sent and received."),
        P("B", "Much of what is known about this trade comes from shipwrecks. One vessel excavated off the southern coast of Anatolia was found to contain around ten tonnes of copper in the form of flat ingots, together with tin, glass beads, ivory, and jars of resin. The mixture of goods suggests that the ship called at several ports, collecting items in each, rather than carrying a single consignment from one place to another."),
        P("C", "Metals were especially important. Copper and tin, when combined, produce bronze, the material for tools and weapons, but the two ores are seldom found together. Copper was mined mainly in Cyprus, while tin had to be brought across great distances, possibly from regions as far away as central Asia. The need to obtain both materials encouraged states to cooperate even when their rulers were not on friendly terms."),
        P("D", "Trade was not limited to raw materials. Fine pottery, perfumed oils and wine were exported from some regions, while others sold grain and textiles. Archaeologists can identify the origin of a clay jar by examining its chemical composition, which differs from one clay source to another. By mapping where jars of known origin were found, researchers have been able to reconstruct which ports traded with each other and how those relationships changed over time."),
        P("E", "The system proved fragile. Around 1200 BC, several major centres were destroyed within a few decades, and many of the long-distance routes collapsed. Scholars debate the cause, suggesting drought, earthquakes, internal rebellion and invasion, and most now believe that a combination of these pressures was responsible. What is clear is that a trading system which had depended on a small number of linked centres could not easily absorb several shocks at once. Recovery was slow, and in some regions written records disappear for several generations."),
      ],
      groups: [
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Ships on these routes usually sailed far away from the coast.", "F", { ev: "ships usually hugged the coast and anchored at night", why: "Đoạn A: tàu thường đi sát bờ và neo lại ban đêm.", kw: ["coast"], pp: [["far away from the coast", "hugged the coast"]] }),
          Q("Sailors generally avoided making voyages in winter.", "T", { ev: "sailors avoided the winter months", why: "Đoạn A: thuỷ thủ tránh các tháng mùa đông vì bão.", kw: ["winter"] }),
          Q("The shipwreck found off the coast of Anatolia carried only one type of cargo.", "F", { ev: "The mixture of goods suggests that the ship called at several ports", why: "Đoạn B: con tàu chở nhiều loại hàng, chứ không chỉ một loại.", kw: ["cargo", "mixture"] }),
          Q("Copper and tin are rarely found in the same place.", "T", { ev: "the two ores are seldom found together", why: "Đoạn C: hai loại quặng hiếm khi nằm cùng chỗ.", kw: ["rarely", "together"], pp: [["rarely found in the same place", "seldom found together"]] }),
          Q("The wine exported from the region was regarded as the finest in the ancient world.", "NG", { ev: "Fine pottery, perfumed oils and wine were exported from some regions", why: "Đoạn D chỉ nói rượu vang được xuất khẩu, không nói về chất lượng so với nơi khác.", kw: ["wine", "finest"] }),
        ]),
        group("sentence_completion", "Complete the sentences. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("The journey from one port to another rarely exceeded a few hundred ___.", "kilometres", { ev: "rarely exceeded a few hundred kilometres", why: "Đoạn A: một chặng hiếm khi vượt quá vài trăm ki-lô-mét.", kw: ["journey", "port"] }),
          Q("The shipwreck contained around ten tonnes of copper in the form of flat ___.", "ingots", { ev: "flat ingots", why: "Đoạn B: đồng ở dạng thỏi dẹt.", kw: ["copper", "flat"] }),
          Q("When copper and tin are combined they produce ___.", "bronze", { ev: "produce bronze", why: "Đoạn C: đồng và thiếc kết hợp cho ra đồng thanh (bronze).", kw: ["combined"] }),
          Q("Tin may have come from regions as far away as ___ Asia.", "central", { ev: "as far away as central Asia", why: "Đoạn C: thiếc có thể đến từ vùng xa như Trung Á.", kw: ["tin", "far away"] }),
          Q("Archaeologists identify the origin of a clay jar by examining its chemical ___.", "composition", { ev: "examining its chemical composition", why: "Đoạn D: xem xét thành phần hoá học của đất sét.", kw: ["clay jar", "chemical"] }),
          Q("Around 1200 BC, several major centres were ___ within a few decades.", "destroyed", { ev: "were destroyed within a few decades", why: "Đoạn E: nhiều trung tâm lớn bị phá huỷ trong vài thập kỷ.", kw: ["1200 BC"] }),
        ], { wordLimit: 2 }),
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("What does the writer conclude from the mixture of goods in the shipwreck?", "B", { choices: choices("The ship had been stolen.", "The ship stopped at several ports.", "The ship was carrying gifts for a ruler."), ev: "the ship called at several ports, collecting items in each", why: "Đoạn B: hàng hoá lẫn lộn cho thấy tàu ghé nhiều cảng và lấy hàng ở mỗi nơi.", kw: ["mixture", "ports"] }),
          Q("What does the writer say about the end of the trading system?", "B", { choices: choices("Scholars agree that drought was the only cause.", "A combination of pressures is thought to be responsible.", "It was caused by invasion alone."), ev: "most now believe that a combination of these pressures was responsible", why: "Đoạn E: đa số học giả cho rằng nhiều áp lực cùng lúc gây ra sự sụp đổ.", kw: ["combination", "responsible"] }),
        ]),
      ],
    },
    {
      partNumber: 2,
      title: "How languages change",
      topic: "Ngôn ngữ học",
      paragraphs: [
        P("A", "All living languages change, though the process is usually too gradual for speakers to notice. A reader today finds the English of five hundred years ago difficult but intelligible, while the English of a thousand years ago looks like a foreign language. Linguists describe change at every level: pronunciation, vocabulary, grammar and meaning."),
        P("B", "Sound change is the most regular. In many cases, a shift affects every word containing a particular sound, so that whole groups of vowels move together over several generations. One celebrated example in the history of English is a series of changes to long vowels, which helps to explain why modern spelling often fails to match pronunciation: the written forms were fixed while the sounds continued to move."),
        P("C", "Vocabulary changes in more obvious ways. Words are borrowed from other languages when speakers meet new objects or ideas, and new words are created by combining or shortening existing ones. Meanings also drift. A word may broaden, as when a term for a specific tool comes to refer to any similar device, or it may narrow, or even acquire an almost opposite sense. Such shifts are usually first adopted by younger speakers and then spread to older ones."),
        P("D", "Why do languages change? Contact between communities is one cause, since speakers who learn a second language often carry habits from their first. Another is a tendency towards ease: frequent phrases are shortened, as in the contraction of 'going to' to 'gonna'. A third factor is social. People adjust the way they speak in order to sound like a group they admire, and these small adjustments accumulate across a community."),
        P("E", "Some people regard change as decay and campaign for the protection of an older standard. Linguists generally reject this view. They point out that no language has ever stopped changing without ceasing to be spoken, and that earlier stages, which now appear elegant, were themselves criticised by contemporaries as careless. Nonetheless, standard forms serve a practical purpose, since they allow people from different regions to communicate in writing and in formal settings."),
        P("F", "Technology adds a new dimension. Digital messages have introduced abbreviations, symbols and pictures that mix written and spoken styles. Early fears that this would harm young people's ability to write properly have not been supported by studies, which suggest that those who send many messages are often skilled at adjusting their style to suit the audience. How far such habits will affect the language in the long term remains an open question."),
      ],
      groups: [
        group("matching_information", "Which paragraph contains the following information? Write the correct letter, A–F. You may use any letter more than once.", [
          Q("a reason why spelling does not match pronunciation", "B", { ev: "why modern spelling often fails to match pronunciation", why: "Đoạn B: chữ viết đã cố định trong khi âm thanh tiếp tục thay đổi.", kw: ["spelling", "pronunciation"] }),
          Q("a comparison between the English of two different periods", "A", { ev: "the English of five hundred years ago difficult but intelligible", why: "Đoạn A: so sánh tiếng Anh cách đây 500 năm và 1000 năm.", kw: ["English", "periods"] }),
          Q("an example of a shortened form of a common phrase", "D", { ev: "the contraction of 'going to' to 'gonna'", why: "Đoạn D: 'going to' rút gọn thành 'gonna'.", kw: ["shortened", "phrase"], pp: [["shortened form", "contraction"]] }),
          Q("a claim that no language has remained unchanged while still in use", "E", { ev: "no language has ever stopped changing without ceasing to be spoken", why: "Đoạn E: ngôn ngữ nào còn được nói thì còn thay đổi.", kw: ["unchanged"] }),
          Q("a description of a word taking on a wider meaning", "C", { ev: "A word may broaden", why: "Đoạn C: một từ có thể mở rộng nghĩa.", kw: ["wider meaning"], pp: [["wider meaning", "broaden"]] }),
          Q("a reference to research on the effects of digital messages on writing ability", "F", { ev: "have not been supported by studies", why: "Đoạn F: nỗi lo về kỹ năng viết của giới trẻ chưa được các nghiên cứu ủng hộ.", kw: ["research", "digital"], pp: [["research", "studies"]] }),
        ], { options: paragraphLetters }),
        group("yes_no_not_given", "Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.", [
          Q("Changes in pronunciation tend to follow a regular pattern.", "Y", { ev: "Sound change is the most regular", why: "Đoạn B: thay đổi âm thanh là loại đều đặn nhất.", kw: ["sound change", "regular"] }),
          Q("Younger speakers are usually the first to adopt changes in meaning.", "Y", { ev: "first adopted by younger speakers", why: "Đoạn C: thay đổi nghĩa thường được người trẻ dùng trước rồi lan sang người già.", kw: ["younger speakers"] }),
          Q("Languages change more quickly today than they did in the past.", "NG", { ev: "All living languages change, though the process is usually too gradual for speakers to notice", why: "Bài không so sánh tốc độ thay đổi hiện nay với quá khứ.", kw: ["quickly"] }),
          Q("Linguists generally agree that language change is a form of decay.", "N", { ev: "Linguists generally reject this view", why: "Đoạn E: các nhà ngôn ngữ học thường bác bỏ quan điểm 'thay đổi là suy thoái'.", kw: ["decay", "linguists"] }),
          Q("Standard forms of a language have no practical value.", "N", { ev: "standard forms serve a practical purpose", why: "Đoạn E: dạng chuẩn có mục đích thực tế, giúp người vùng khác nhau giao tiếp.", kw: ["standard forms", "practical"] }),
        ]),
        group("multiple_choice", "Choose TWO letters, A–E.", [
          Q2("Which TWO causes of language change are mentioned in paragraph D?", ["A", "C"], { choices: choices("contact between communities", "decisions made by governments", "a tendency to shorten frequent phrases", "growth in population", "the invention of printing"), ev: "Contact between communities is one cause, since speakers who learn a second language often carry habits from their first. Another is a tendency towards ease: frequent phrases are shortened", why: "Đoạn D nêu tiếp xúc giữa các cộng đồng và xu hướng rút gọn cụm từ thường dùng.", kw: ["contact", "shortened"] }),
        ]),
      ],
    },
    {
      partNumber: 3,
      title: "Designing buildings for a hotter climate",
      topic: "Thành phố & Kiến trúc",
      paragraphs: [
        P("A", "As global temperatures rise, the demand for cooling is growing faster than almost any other source of energy use in buildings. Air conditioners already account for a significant share of electricity consumption in hot regions, and their numbers are expected to multiply over the coming decades. Because cooling machines release heat into the surrounding streets, a reliance on them can make cities hotter still, creating a cycle that is difficult to break."),
        P("B", "Architects have therefore turned to traditional methods of passive cooling, which keep interiors comfortable without mechanical power. In many hot regions, buildings had thick walls of clay or stone with high thermal mass: the material absorbs heat slowly during the day and releases it at night, when outdoor temperatures drop. Small windows, deep shaded courtyards and narrow streets all reduce the amount of direct sunlight reaching the walls."),
        P("C", "Ventilation is a second principle. Wind towers, which have been used in desert towns for centuries, capture breezes at roof level and channel them downwards, while a rising column of warm air through a tall chimney draws cooler air in through low openings. In modern designs, this stack effect is combined with computer modelling, allowing designers to predict airflow before construction begins and to place openings where they will be most effective."),
        P("D", "Materials and surfaces matter too. Pale roofs reflect a large share of sunlight, and tests have found that a white roof can be up to thirty degrees cooler than a dark one on a summer afternoon. Planting trees or vegetation on walls and roofs adds shade and cools the air as water evaporates from leaves. Some researchers are also developing coatings that radiate heat away into the sky, even under direct sun, although these have not yet been produced at low cost."),
        P("E", "These approaches are not without difficulties. Sealed glass towers, which are fashionable in many cities, trap heat and depend entirely on air conditioning, while traditional techniques may conflict with modern living patterns, because narrow streets and courtyards occupy land that developers prefer to build on. Costs are another barrier: a building designed for natural cooling can be more expensive to plan, since it demands a detailed understanding of local conditions."),
        P("F", "Even so, evidence from several projects shows that careful design can cut energy use dramatically. A housing development in a hot region that combined shading, ventilation and reflective roofs was reported to use about forty per cent less electricity for cooling than comparable nearby blocks. Specialists argue that regulations should require such features in new buildings, and that the knowledge held in traditional architecture deserves to be studied rather than dismissed as outdated."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–F from the list of headings below. Write the correct number, i–viii.", [
          Q("Paragraph A", "iv", { ev: "cooling machines release heat into the surrounding streets", why: "Đoạn A: nhu cầu làm mát tăng và máy lạnh lại làm thành phố nóng thêm.", kw: ["cooling", "cycle"] }),
          Q("Paragraph B", "viii", { ev: "traditional methods of passive cooling", why: "Đoạn B: học các cách làm mát thụ động từ kiến trúc truyền thống.", kw: ["traditional", "passive"] }),
          Q("Paragraph C", "ii", { ev: "Wind towers, which have been used in desert towns for centuries", why: "Đoạn C: thông gió, dẫn gió qua toà nhà.", kw: ["ventilation", "airflow"] }),
          Q("Paragraph D", "vii", { ev: "Pale roofs reflect a large share of sunlight", why: "Đoạn D: màu mái, cây xanh và lớp phủ mới.", kw: ["roofs", "vegetation", "coatings"] }),
          Q("Paragraph E", "i", { ev: "These approaches are not without difficulties", why: "Đoạn E: nêu các trở ngại như đất đai, chi phí và kính kín.", kw: ["difficulties", "barrier"] }),
          Q("Paragraph F", "v", { ev: "careful design can cut energy use dramatically", why: "Đoạn F: kết quả thực tế ủng hộ việc quy định bắt buộc.", kw: ["regulations", "evidence"] }),
        ], {
          options: romans(
            "Obstacles to wider use",
            "Moving air through a building",
            "The history of the air conditioner",
            "A growing need for cooling that adds to the problem",
            "Results that support a change in rules",
            "Why glass was first used in tall buildings",
            "Colour, plants and new coatings",
            "Learning from old methods of keeping cool",
          ),
        }),
        group("summary_completion", "Complete the summary. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Thick walls with high thermal ___ absorb heat slowly during the day.", "mass", { ev: "high thermal mass", why: "Đoạn B: tường dày có khối nhiệt lớn.", kw: ["thick walls", "thermal"] }),
          Q("Wind towers capture breezes at roof level and ___ them downwards.", "channel", { ev: "channel them downwards", why: "Đoạn C: tháp gió bắt gió ở mái và dẫn xuống dưới.", kw: ["wind towers", "downwards"] }),
          Q("Computer ___ allows designers to predict airflow before construction begins.", ["modelling", "modeling"], { ev: "combined with computer modelling", why: "Đoạn C: mô hình máy tính giúp dự đoán luồng gió.", kw: ["computer", "airflow"] }),
          Q("A white roof can be up to thirty ___ cooler than a dark one.", "degrees", { ev: "up to thirty degrees cooler than a dark one", why: "Đoạn D: mái trắng mát hơn mái tối tới 30 độ.", kw: ["white roof", "cooler"] }),
          Q("Water evaporating from ___ cools the air.", "leaves", { ev: "water evaporates from leaves", why: "Đoạn D: nước bay hơi từ lá làm không khí mát hơn.", kw: ["evaporates"] }),
        ], { wordLimit: 2 }),
        group("short_answer", "Answer the questions. Write NO MORE THAN THREE WORDS from the passage for each answer.", [
          Q("Which type of tall building traps heat and depends entirely on air conditioning?", ["sealed glass towers", "glass towers"], { ev: "Sealed glass towers, which are fashionable in many cities, trap heat", why: "Đoạn E: tháp kính kín giữ nhiệt và phụ thuộc hoàn toàn vào máy lạnh.", kw: ["trap heat", "air conditioning"] }),
          Q("What is another barrier to natural-cooling designs, apart from the use of land?", ["costs", "cost"], { ev: "Costs are another barrier", why: "Đoạn E: chi phí là một rào cản nữa.", kw: ["barrier"] }),
          Q("How much less electricity for cooling did the housing development reportedly use?", ["forty per cent", "40 per cent", "40%", "forty percent"], { ev: "about forty per cent less electricity for cooling", why: "Đoạn F: khu nhà ở dùng ít điện làm mát hơn khoảng 40%.", kw: ["less electricity", "development"] }),
        ], { wordLimit: 3 }),
      ],
    },
  ],
});
