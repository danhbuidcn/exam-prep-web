import { Q, Q2, buildTest, choices, group, letters, romans } from "./lib.mjs";

const P = (label, text) => ({ label, text });

export default buildTest({
  id: "662a5002-63d7-4ad2-a0ce-b193e513c1a1",
  slug: "ielts-r-b7",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu B",
  testNo: 7,
  title: "Reading Academic mẫu B · Test 7",
  topics: ["Du lịch & Di sản", "Khoa học thần kinh", "Vũ trụ"],
  sections: [
    {
      partNumber: 1,
      title: "Tourism and the future of heritage sites",
      topic: "Du lịch & Di sản",
      paragraphs: [
        P("A", "Heritage sites such as ancient cities, cathedrals and national parks attract hundreds of millions of visitors each year. For local economies the benefits are obvious: visitors pay for hotels, guides and meals, and in some regions tourism provides more than a third of all jobs. Yet the very popularity that supports these places is increasingly seen as a threat to them, and the problem has acquired a name: overtourism."),
        P("B", "The damage takes several forms. Physical wear is the most visible: millions of footsteps polish stone floors until the surface is lost, and the breath and body heat of crowds raise humidity inside caves and tombs, encouraging mould to grow on painted walls. Some sites have already responded by closing their original chambers and opening exact replicas nearby, so that visitors can still see the art without harming it."),
        P("C", "Less obvious is the damage to communities. In several popular historic towns, rents have risen so sharply that long-term residents can no longer afford to live in their own neighbourhoods. Shops that once sold bread and tools are replaced by those selling souvenirs, and the town gradually becomes a stage set rather than a living place. Some residents report that they avoid the centre in summer because the narrow streets are too crowded to cross."),
        P("D", "Authorities have tried various remedies. Limiting the number of daily tickets is the most direct, and several sites now require visitors to reserve a time slot weeks in advance. Others raise prices at peak periods, on the principle that the visitors who pay more will be fewer. A third approach is to charge a daily fee to visitors who stay only a few hours, such as cruise passengers, since they spend little in local businesses yet add considerably to the crowds."),
        P("E", "Each remedy has critics. Quotas can be unfair to young and low-income travellers who cannot book far in advance, and higher prices may mean that heritage becomes a luxury of the wealthy. Some tourism specialists therefore recommend spreading demand rather than reducing it: promoting lesser-known sites, encouraging travel outside the summer months and publishing real-time crowd information so that visitors can choose quieter hours. Early trials of such schemes show that visitors are willing to change plans when they are given clear information."),
        P("F", "There is also a more philosophical question about what visitors seek. Surveys suggest that many travellers value an experience they regard as authentic, yet the arrival of large numbers of them tends to change the thing they came to see. Managers of heritage sites increasingly argue that the aim should not be to preserve a place unchanged but to find a balance in which visitors, residents and the monument itself can all continue to exist."),
      ],
      groups: [
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Tourism provides more than a third of all jobs in every region that has heritage sites.", "F", { ev: "in some regions tourism provides more than a third of all jobs", why: "Đoạn A: chỉ ở một số vùng, không phải mọi vùng.", kw: ["third", "jobs"] }),
          Q("The popularity of heritage sites is now seen by many people as a danger to them.", "T", { ev: "is increasingly seen as a threat to them", why: "Đoạn A: sự nổi tiếng ngày càng bị xem là mối đe doạ với chính các di sản.", kw: ["threat"], pp: [["a danger", "a threat"]] }),
          Q("Visitors prefer replicas of painted chambers to the original ones.", "NG", { ev: "opening exact replicas nearby, so that visitors can still see the art without harming it", why: "Đoạn B nói có nơi mở bản sao, nhưng không nói du khách thích bản sao hơn bản gốc.", kw: ["replicas"] }),
          Q("Residents of popular historic towns have gained from rising rents.", "F", { ev: "rents have risen so sharply that long-term residents can no longer afford to live in their own neighbourhoods", why: "Đoạn C: giá thuê tăng khiến cư dân lâu năm không còn đủ tiền ở lại.", kw: ["rents"] }),
          Q("Some authorities charge a daily fee to visitors who stay only a few hours.", "T", { ev: "charge a daily fee to visitors who stay only a few hours", why: "Đoạn D: một cách là thu phí hằng ngày với khách chỉ ở vài giờ.", kw: ["daily fee"] }),
          Q("Limiting daily tickets has halved the crowds at most sites.", "NG", { ev: "Limiting the number of daily tickets is the most direct", why: "Đoạn D chỉ nói giới hạn vé là cách trực tiếp nhất, không nêu kết quả giảm một nửa.", kw: ["tickets"] }),
          Q("Visitors will change their plans if they are given clear information.", "T", { ev: "visitors are willing to change plans when they are given clear information", why: "Đoạn E: các thử nghiệm sớm cho thấy du khách sẵn lòng đổi kế hoạch khi có thông tin rõ ràng.", kw: ["plans"], pp: [["will change their plans", "are willing to change plans"]] }),
        ]),
        group("sentence_completion", "Complete the sentences. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Visitors pay for hotels, guides and ___.", "meals", { ev: "hotels, guides and meals", why: "Đoạn A: du khách trả tiền khách sạn, hướng dẫn viên và bữa ăn.", kw: ["pay"] }),
          Q("Millions of footsteps polish stone ___ until the surface is lost.", "floors", { ev: "polish stone floors", why: "Đoạn B: hàng triệu bước chân làm mòn sàn đá.", kw: ["footsteps"] }),
          Q("Humidity encourages ___ to grow on painted walls.", "mould", { ev: "encouraging mould to grow on painted walls", why: "Đoạn B: độ ẩm khiến nấm mốc phát triển trên tường vẽ.", kw: ["humidity"] }),
          Q("Shops that sold bread and tools are replaced by those selling ___.", "souvenirs", { ev: "those selling souvenirs", why: "Đoạn C: cửa hàng bánh mì và dụng cụ bị thay bằng cửa hàng quà lưu niệm.", kw: ["shops"] }),
          Q("Several sites require visitors to reserve a ___ weeks in advance.", "time slot", { ev: "reserve a time slot weeks in advance", why: "Đoạn D: du khách phải đặt trước một khung giờ nhiều tuần.", kw: ["reserve"] }),
          Q("Quotas can be unfair to young and ___ travellers.", ["low-income", "low income"], { ev: "young and low-income travellers", why: "Đoạn E: hạn ngạch bất công với du khách trẻ và thu nhập thấp.", kw: ["unfair"] }),
        ], { wordLimit: 2 }),
      ],
    },
    {
      partNumber: 2,
      title: "Why music moves us",
      topic: "Khoa học thần kinh",
      paragraphs: [
        P("A", "Music exists in every known human society, and archaeologists have found flutes made from bird bone and mammoth ivory that are more than thirty thousand years old. This universality has led some researchers to ask whether music is merely a pleasant by-product of other abilities or an adaptation with a purpose of its own. The question remains unresolved, but brain imaging has begun to show how music is processed, and the findings suggest that listening is far from a passive activity."),
        P("B", "Unlike a spoken sentence, which is handled mainly in a few specialised regions, a piece of music engages many parts of the brain at once. Separate areas analyse pitch, rhythm and volume, others store memories linked to a tune, and still others control movement, which explains why listeners tap their feet without intending to. When people play an instrument, the activity is even wider, since hearing, touch, vision and fine movement must be coordinated within fractions of a second."),
        P("C", "Music also affects emotion. When listeners hear a passage they find especially moving, scans show activity in regions associated with reward, the same regions that respond to food and other pleasures. In one experiment, volunteers reported shivers down the spine at certain moments in a piece, and these moments were often points where the music did something unexpected, such as a sudden change of key. Researchers conclude that part of the pleasure lies in the balance between prediction and surprise: the brain constantly anticipates what comes next, and is rewarded when expectation is met in an unexpected way."),
        P("D", "Training in music appears to have lasting effects. Children who take regular lessons for several years show differences in brain structure compared with those who do not, particularly in areas that link hearing to movement. Some studies also report that these children perform better in tests of memory and of recognising speech in noisy rooms. It is not yet clear, however, whether lessons cause these advantages or whether children who already have strong abilities are more likely to be given lessons, and researchers urge caution."),
        P("E", "Music has also found a place in medicine. Patients recovering from stroke who have lost the ability to speak can sometimes sing familiar songs, apparently because singing uses different networks from speech, and therapists use this fact to help them rebuild words. In care homes, playing songs from their youth can calm people with dementia and prompt memories that conversation cannot reach. Such outcomes have encouraged hospitals in several countries to employ trained music therapists."),
        P("F", "Despite these promising results, specialists warn against exaggeration. The popular claim that listening to classical music makes babies more intelligent has not been supported by careful research, and effects found in the laboratory are often small. What the evidence does support is more modest but still significant: music is a powerful tool for attention, emotion and memory, and the opportunity to learn it should not depend on a family's wealth."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs B–F from the list of headings below. Write the correct number, i–vii.", [
          Q("Paragraph B", "i", { ev: "a piece of music engages many parts of the brain at once", why: "Đoạn B: âm nhạc huy động nhiều vùng não cùng lúc.", kw: ["B"] }),
          Q("Paragraph C", "ii", { ev: "the balance between prediction and surprise", why: "Đoạn C: cảm xúc, hệ thưởng và vai trò của sự bất ngờ.", kw: ["C"] }),
          Q("Paragraph D", "iii", { ev: "Training in music appears to have lasting effects", why: "Đoạn D: học nhạc có tác động lâu dài lên cấu trúc não.", kw: ["D"] }),
          Q("Paragraph E", "iv", { ev: "Music has also found a place in medicine", why: "Đoạn E: âm nhạc được dùng trong y tế và chăm sóc.", kw: ["E"] }),
          Q("Paragraph F", "v", { ev: "specialists warn against exaggeration", why: "Đoạn F: các chuyên gia khuyên thận trọng, tránh phóng đại.", kw: ["F"] }),
        ], {
          options: romans(
            "The wide range of brain regions involved",
            "Emotion, reward and the role of surprise",
            "Lasting changes linked to lessons",
            "Applications in healthcare",
            "A cautious conclusion",
            "The origins of the first instruments",
            "How musicians earn a living",
          ),
        }),
        group("summary_completion", "Complete the summary using the list of words, A–H, below. Write the correct letter, A–H.", [
          Q("Children who take regular lessons show differences in brain ___.", "A", { ev: "differences in brain structure compared with those who do not", why: "Đoạn D: trẻ học nhạc có khác biệt về cấu trúc não.", kw: ["lessons"] }),
          Q("These differences are found in areas that link hearing to ___.", "B", { ev: "areas that link hearing to movement", why: "Đoạn D: các vùng nối thính giác với vận động.", kw: ["link"] }),
          Q("After a stroke, some patients who cannot speak can still ___ familiar songs.", "C", { ev: "can sometimes sing familiar songs", why: "Đoạn E: bệnh nhân đột quỵ mất khả năng nói đôi khi vẫn hát được.", kw: ["stroke"] }),
          Q("In care homes, songs from their youth can calm people with ___.", "D", { ev: "calm people with dementia", why: "Đoạn E: nhạc thời trẻ làm dịu người bị sa sút trí tuệ.", kw: ["care homes"] }),
        ], { options: letters("structure", "movement", "sing", "dementia", "speech", "noise", "hospital", "wealth") }),
        group("short_answer", "Answer the questions. Write NO MORE THAN THREE WORDS from the passage for each answer.", [
          Q("Besides bird bone, what were some ancient flutes made from?", "mammoth ivory", { ev: "flutes made from bird bone and mammoth ivory", why: "Đoạn A: sáo cổ làm từ xương chim và ngà voi ma mút.", kw: ["flutes"] }),
          Q("What do listeners do without intending to?", ["tap their feet", "tap feet"], { ev: "listeners tap their feet without intending to", why: "Đoạn B: người nghe vô thức gõ chân theo nhạc.", kw: ["intending"], pp: [["without intending to", "without intending to"]] }),
          Q("What kind of change in a piece often caused shivers?", ["change of key", "a change of key", "sudden change of key", "a sudden change of key"], { ev: "such as a sudden change of key", why: "Đoạn C: những thời điểm bất ngờ như đổi giọng đột ngột gây nổi da gà.", kw: ["shivers"] }),
          Q("Which trained professionals are employed by hospitals in several countries?", "music therapists", { ev: "employ trained music therapists", why: "Đoạn E: bệnh viện thuê các nhà trị liệu bằng âm nhạc.", kw: ["hospitals"] }),
        ], { wordLimit: 3 }),
      ],
    },
    {
      partNumber: 3,
      title: "The crowded sky above us",
      topic: "Vũ trụ",
      paragraphs: [
        P("A", "Since the first satellite was launched in 1957, humans have placed many thousands of objects into orbit. Most of them are no longer active. Abandoned rocket stages, dead satellites and fragments from collisions continue to circle the Earth at speeds of around seven kilometres a second, fast enough for a paint fleck to damage a spacecraft window. Tracking networks currently follow tens of thousands of pieces larger than a mobile phone, but estimates suggest there are millions of smaller fragments that cannot be tracked."),
        P("B", "The danger lies not in any single object but in the possibility of chain reactions. When two objects collide, they break into hundreds of fragments, each of which can strike others and produce still more fragments. This scenario, in which collisions generate debris faster than it can fall back to Earth, was first described by a scientist in the late 1970s and is known as the cascade effect. Many experts believe that in the busiest orbits, around eight hundred kilometres above the planet, the process may already have begun."),
        P("C", "Orbit height determines how long debris remains. In low orbits, thin traces of atmosphere slow the objects gradually and pull them down to burn up within a few years. Above about a thousand kilometres, however, this drag is negligible, and debris can circle for centuries. Consequently, a satellite left in a high orbit effectively becomes a permanent hazard unless it is moved."),
        P("D", "The risk has grown as the number of satellites has increased. Companies are now launching networks of thousands of small satellites to provide internet access, and the number of active satellites has more than doubled in a few years. Operators insist that their satellites are designed to manoeuvre automatically around threats and to descend and burn up at the end of their lives. Critics reply that these systems must work perfectly for years, and that a failure in one satellite could threaten many others."),
        P("E", "Regulators have introduced rules, but enforcement is difficult. Guidelines recommend that satellites in low orbit be removed within a fixed number of years after the end of their mission. Several countries have since shortened the period, though compliance is uneven, and there is no international body with the power to impose penalties. Space is also a domain where activities by one nation can affect all others, which makes agreement hard to reach when countries disagree about military and commercial priorities."),
        P("F", "Technical solutions are under development. Some companies are testing spacecraft equipped with nets, harpoons or robotic arms to capture large dead objects and drag them into the atmosphere. Such missions are expensive and raise legal questions, since a satellite remains the property of its owner even when it no longer functions, and removing it without permission could be treated as an act of aggression. Many specialists therefore argue that the cheapest and most effective policy is prevention: designing satellites that can be disposed of safely before they are launched."),
      ],
      groups: [
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Most objects now in orbit are still active.", "F", { ev: "Most of them are no longer active", why: "Đoạn A: phần lớn vật thể trên quỹ đạo không còn hoạt động.", kw: ["active"] }),
          Q("A tiny fleck of paint is capable of damaging a spacecraft.", "T", { ev: "fast enough for a paint fleck to damage a spacecraft window", why: "Đoạn A: một mảnh sơn nhỏ cũng đủ làm hỏng cửa sổ tàu vũ trụ.", kw: ["paint"] }),
          Q("The cascade effect was first described in the twenty-first century.", "F", { ev: "was first described by a scientist in the late 1970s", why: "Đoạn B: hiệu ứng dây chuyền được mô tả từ cuối thập niên 1970.", kw: ["cascade"] }),
          Q("Debris in very high orbits can remain there for hundreds of years.", "T", { ev: "debris can circle for centuries", why: "Đoạn C: trên khoảng một nghìn ki-lô-mét, mảnh vỡ có thể quay hàng thế kỷ.", kw: ["centuries"], pp: [["hundreds of years", "centuries"]] }),
          Q("Satellite internet companies launch more satellites than government agencies do.", "NG", { ev: "Companies are now launching networks of thousands of small satellites to provide internet access", why: "Đoạn D không so sánh số vệ tinh của công ty với cơ quan chính phủ.", kw: ["companies"] }),
        ]),
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("According to paragraph B, what makes the situation dangerous?", "B", { choices: choices("the size of individual objects", "the possibility of chain reactions of collisions", "the rising number of launches"), ev: "The danger lies not in any single object but in the possibility of chain reactions", why: "Đoạn B: nguy hiểm nằm ở khả năng phản ứng dây chuyền, không phải từng vật.", kw: ["danger"] }),
          Q("What does the writer say about objects in low orbits?", "B", { choices: choices("They remain for centuries.", "They are pulled down within a few years.", "They cannot be tracked."), ev: "pull them down to burn up within a few years", why: "Đoạn C: ở quỹ đạo thấp, khí quyển kéo vật thể xuống trong vài năm.", kw: ["low orbits"] }),
          Q("What do critics say about the systems designed by satellite operators?", "A", { choices: choices("They have to work reliably for a long time.", "They are too small to manoeuvre.", "They stop satellites from descending."), ev: "these systems must work perfectly for years", why: "Đoạn D: người phê bình nói các hệ thống phải hoạt động hoàn hảo nhiều năm.", kw: ["critics"] }),
        ]),
        group("multiple_choice", "Choose TWO letters, A–E. Which TWO difficulties of removing dead satellites are mentioned?", [
          Q2("Difficulties of removing dead satellites", ["A", "B"], { choices: choices("The missions are expensive.", "There are legal questions about ownership.", "The nets break in the atmosphere.", "There are too few dead satellites to test on.", "The atmosphere is too thin to help."), ev: "Such missions are expensive and raise legal questions", why: "Đoạn F: các nhiệm vụ đắt đỏ và gây ra vấn đề pháp lý về quyền sở hữu.", kw: ["expensive", "legal"] }),
        ]),
        group("sentence_completion", "Complete the sentences. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Debris circles the Earth at around seven ___ a second.", "kilometres", { ev: "around seven kilometres a second", why: "Đoạn A: mảnh vỡ bay khoảng bảy ki-lô-mét mỗi giây.", kw: ["speed"] }),
          Q("In low orbits, thin traces of ___ slow the objects gradually.", "atmosphere", { ev: "thin traces of atmosphere slow the objects", why: "Đoạn C: khí quyển loãng làm vật thể chậm dần.", kw: ["slow"] }),
          Q("There is no international ___ with the power to impose penalties.", "body", { ev: "no international body with the power to impose penalties", why: "Đoạn E: không có cơ quan quốc tế nào đủ quyền xử phạt.", kw: ["penalties"] }),
          Q("Some spacecraft use nets, harpoons or robotic ___ to capture large dead objects.", "arms", { ev: "nets, harpoons or robotic arms", why: "Đoạn F: tàu vũ trụ dùng lưới, lao hoặc cánh tay robot.", kw: ["capture"] }),
        ], { wordLimit: 2 }),
      ],
    },
  ],
});
