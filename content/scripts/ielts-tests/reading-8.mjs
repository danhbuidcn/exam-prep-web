import { Q, Q2, buildTest, choices, group, letters, romans, TFNG, YNNG } from "./lib.mjs";

const P = (label, text) => ({ label, text });
const paragraphLetters = letters("Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D", "Paragraph E", "Paragraph F");

export default buildTest({
  id: "b77db6c0-b079-489f-bd22-943426d4df64",
  slug: "ielts-r-b5",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu B",
  testNo: 5,
  title: "Reading Academic mẫu B · Test 5",
  topics: ["Khí hậu & Môi trường", "Lịch sử y học", "Công nghệ & Việc làm"],
  sections: [
    {
      partNumber: 1,
      title: "The slow retreat of the mountain glaciers",
      topic: "Khí hậu & Môi trường",
      paragraphs: [
        P("A", "Glaciers are large bodies of ice that form where more snow falls in winter than melts in summer. Over many years, the weight of the upper layers presses the lower snow into dense ice, and when the mass becomes thick enough it begins to flow slowly downhill under its own weight. There are around 200,000 glaciers worldwide outside the two great ice sheets of Greenland and Antarctica, and together they hold enough water to raise global sea level by about thirty centimetres if they melted completely."),
        P("B", "Scientists measure the health of a glacier by its mass balance, which is the difference between the snow it gains and the ice it loses in a year. For most of the twentieth century, many glaciers were close to balance, with gains and losses roughly equal. Since the 1990s, however, the great majority have been losing more than they gain. Satellite records show that the rate of loss has roughly doubled over two decades, and in some mountain ranges, such as the European Alps, small glaciers are likely to disappear before the end of this century."),
        P("C", "The consequences reach well beyond the mountains. Millions of people in valleys and on plains depend on glacial meltwater for drinking, farming and electricity. In the short term, melting increases river flow, which can seem like a benefit. In the longer term, however, a glacier that has shrunk past a certain point produces less water each year, a stage known as peak water. Several river systems in Central Asia and South America are thought to be approaching this point or to have already passed it."),
        P("D", "Melting also creates hazards. Water collects at the front of a retreating glacier and forms lakes that are held back only by loose piles of rock and gravel. If such a barrier collapses, the lake can empty within hours, sending a wall of water and debris down the valley. Authorities in several countries now use satellite images to identify the lakes most at risk and have installed alarm systems that warn villages downstream."),
        P("E", "Researchers also study glaciers as archives of the past. Each year's snowfall traps tiny bubbles of air, and by drilling long cylinders of ice, scientists can analyse the gases in the bubbles to reconstruct the atmosphere of hundreds of thousands of years ago. As glaciers shrink, this record is disappearing, and a few teams have begun to store ice cores in a frozen vault in Antarctica so that future generations can still examine them."),
        P("F", "Slowing the retreat will depend mainly on reducing greenhouse gas emissions, but some communities are trying more direct measures. In Peru and Switzerland, for instance, farmers and engineers have covered small areas of ice with white blankets that reflect sunlight, and in the Himalayas villagers have built artificial ice structures to store winter water for spring planting. These efforts are small in scale, and experts agree that they can protect a few sites at most rather than reverse a global trend."),
      ],
      groups: [
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Glaciers form in places where winter snowfall exceeds summer melting.", "T", { ev: "where more snow falls in winter than melts in summer", why: "Đoạn A: băng hà hình thành nơi tuyết rơi mùa đông nhiều hơn lượng tan mùa hè.", kw: ["form", "snow"], pp: [["winter snowfall exceeds summer melting", "more snow falls in winter than melts in summer"]] }),
          Q("The figure of 200,000 glaciers includes the ice sheets of Greenland and Antarctica.", "F", { ev: "outside the two great ice sheets of Greenland and Antarctica", why: "Đoạn A: con số 200.000 là các băng hà nằm ngoài hai tảng băng lớn, nên không bao gồm chúng.", kw: ["200,000"] }),
          Q("Throughout the twentieth century, glaciers lost more ice than they gained.", "F", { ev: "many glaciers were close to balance, with gains and losses roughly equal", why: "Đoạn B: trong phần lớn thế kỷ 20 nhiều băng hà gần như cân bằng; mất băng nhiều hơn chỉ từ thập niên 1990.", kw: ["twentieth century"] }),
          Q("The Alps are losing ice faster than any other mountain range.", "NG", { ev: "in some mountain ranges, such as the European Alps", why: "Đoạn B chỉ nêu dãy Alps là ví dụ; không so sánh tốc độ mất băng với nơi khác.", kw: ["Alps"] }),
          Q("Higher river flow caused by melting is not expected to last.", "T", { ev: "a glacier that has shrunk past a certain point produces less water each year", why: "Đoạn C: ngắn hạn dòng chảy tăng, nhưng về lâu dài băng hà đã thu nhỏ cho ít nước hơn mỗi năm.", kw: ["river flow"], pp: [["not expected to last", "In the longer term"]] }),
          Q("Some authorities have set up alarm systems to warn people about lake floods.", "T", { ev: "have installed alarm systems that warn villages downstream", why: "Đoạn D: một số nước đã lắp hệ thống cảnh báo cho các làng phía hạ lưu.", kw: ["alarm"] }),
        ]),
        group("note_completion", "Complete the notes. Write ONE WORD AND/OR A NUMBER from the passage for each answer.", [
          Q("The weight of the upper layers presses the lower snow into dense ___", "ice", { ev: "presses the lower snow into dense ice", why: "Đoạn A: sức nặng nén tuyết bên dưới thành băng đặc.", kw: ["dense"] }),
          Q("If all glaciers melted, sea level could rise by about ___ centimetres", ["30", "thirty"], { ev: "by about thirty centimetres", why: "Đoạn A: mực nước biển tăng khoảng ba mươi centimet.", kw: ["sea level"] }),
          Q("Since the 1990s the rate of loss has roughly ___", "doubled", { ev: "has roughly doubled over two decades", why: "Đoạn B: tốc độ mất băng đã tăng gấp đôi.", kw: ["rate"] }),
          Q("Meltwater is used for drinking, farming and ___", "electricity", { ev: "drinking, farming and electricity", why: "Đoạn C: nước băng tan dùng để uống, tưới tiêu và làm điện.", kw: ["meltwater"] }),
          Q("Retreating glaciers form ___ held back by loose rock and gravel", "lakes", { ev: "forms lakes that are held back only by loose piles", why: "Đoạn D: băng hà lùi tạo ra các hồ bị chặn bởi đá rời.", kw: ["retreating"] }),
          Q("Ice traps tiny bubbles of ___ which scientists analyse", "air", { ev: "traps tiny bubbles of air", why: "Đoạn E: tuyết mỗi năm giữ lại các bọt khí nhỏ.", kw: ["bubbles"] }),
          Q("Artificial ice structures store winter water for spring ___", "planting", { ev: "store winter water for spring planting", why: "Đoạn F: dân làng trữ nước mùa đông để dùng cho vụ gieo trồng mùa xuân.", kw: ["spring"] }),
        ], { wordLimit: 1 }),
      ],
    },
    {
      partNumber: 2,
      title: "How hospitals learned to be clean",
      topic: "Lịch sử y học",
      paragraphs: [
        P("A", "Until the middle of the nineteenth century, a hospital was a place many patients feared rather than trusted. Wards were crowded and poorly ventilated, and surgeons often operated in everyday clothes, wiping their instruments on aprons that were stiff with the stains of earlier operations. Wealthy families preferred to be treated at home, and it was common for more than one patient in four to die after major surgery, usually from infection rather than from the operation itself."),
        P("B", "At that time the dominant explanation of disease was the theory of miasma, the belief that illness was caused by foul air rising from rotting matter. Doctors therefore concentrated on ventilation and on removing bad smells, which sometimes helped by accident, since cleaner wards also contained fewer germs. The idea that tiny living organisms could be carried from one patient to another on hands and tools was, for many years, regarded as unlikely and even insulting to the medical profession."),
        P("C", "Evidence against the old view accumulated slowly. Some physicians noticed that women who gave birth in hospitals where doctors moved directly from examining the dead to delivering babies fell ill far more often than those attended by midwives. When the doctors began washing their hands in a chlorine solution, deaths in these wards fell sharply. Yet the practice spread slowly, partly because the explanation offered for it did not fit the accepted theory."),
        P("D", "A more complete argument was made when laboratory work showed that microscopic organisms were responsible for decay and for many diseases. A surgeon who learned of this work began spraying carbolic acid over wounds and instruments, and he later reported that infections in his ward had almost disappeared. Not every colleague was convinced, and the heavy spray irritated the skin and lungs of the staff, so the method was gradually replaced by heating instruments in steam, a procedure called sterilisation."),
        P("E", "By the 1890s, rubber gloves, surgical masks and gowns that could be boiled had become part of the routine in many operating theatres. Nursing also changed. Training schools taught nurses to keep records, to clean floors and bedding on a fixed timetable, and to isolate patients with infectious diseases; hospital death rates fell as a result, and nursing gained recognition as a respected profession."),
        P("F", "The lesson of this history is not that the problem has been solved. Modern hospitals still report that a significant number of patients acquire an infection during treatment, and studies show that staff clean their hands on fewer than half of the occasions when they should. Hospitals now use reminders, electronic monitoring and even competition between wards to improve the figure, and the results suggest that changing habits is harder than discovering facts."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–F from the list of headings below. Write the correct number, i–viii.", [
          Q("Paragraph A", "iii", { ev: "a hospital was a place many patients feared rather than trusted", why: "Đoạn A: bệnh viện là nơi bệnh nhân sợ hơn là tin — 'Frightening places for the sick'.", kw: ["A"] }),
          Q("Paragraph B", "ii", { ev: "the theory of miasma, the belief that illness was caused by foul air", why: "Đoạn B: thuyết miasma cho rằng bệnh do không khí hôi — một lý thuyết dựa trên không khí.", kw: ["B"] }),
          Q("Paragraph C", "v", { ev: "Evidence against the old view accumulated slowly", why: "Đoạn C: các quan sát dần phản bác quan điểm cũ.", kw: ["C"] }),
          Q("Paragraph D", "iv", { ev: "began spraying carbolic acid over wounds and instruments", why: "Đoạn D: phun axit carbolic, một giải pháp hoá học dựa trên nghiên cứu phòng thí nghiệm.", kw: ["D"] }),
          Q("Paragraph E", "vi", { ev: "Training schools taught nurses to keep records", why: "Đoạn E: quy trình mới và nghề điều dưỡng được công nhận.", kw: ["E"] }),
          Q("Paragraph F", "i", { ev: "changing habits is harder than discovering facts", why: "Đoạn F: thói quen cũ vẫn còn đến nay; thay đổi thói quen khó hơn khám phá sự thật.", kw: ["F"] }),
        ], {
          options: romans(
            "The persistence of old habits today",
            "A theory based on the air",
            "Frightening places for the sick",
            "A chemical answer from the laboratory",
            "Observations that challenged accepted ideas",
            "New routines and a respected new profession",
            "The cost of building modern hospitals",
            "The invention of the microscope",
          ),
        }),
        group("matching_information", "Which paragraph contains the following information? Write the correct letter, A–F. You may use any letter more than once.", [
          Q("a substance that was applied to wounds by spraying", "D", { ev: "spraying carbolic acid over wounds and instruments", why: "Đoạn D: axit carbolic được phun lên vết thương và dụng cụ.", kw: ["spraying"] }),
          Q("a comparison between two groups of mothers", "C", { ev: "fell ill far more often than those attended by midwives", why: "Đoạn C: sản phụ sinh ở nơi bác sĩ khám tử thi bị bệnh nhiều hơn nhóm có nữ hộ sinh.", kw: ["comparison"], pp: [["groups of mothers", "women who gave birth"]] }),
          Q("a statement that a high proportion of patients died after operations", "A", { ev: "more than one patient in four to die after major surgery", why: "Đoạn A: hơn một phần tư bệnh nhân chết sau đại phẫu.", kw: ["proportion"], pp: [["died after operations", "die after major surgery"]] }),
          Q("a figure showing how often hygiene rules are followed today", "F", { ev: "staff clean their hands on fewer than half of the occasions when they should", why: "Đoạn F: nhân viên rửa tay chưa đến một nửa số lần cần thiết.", kw: ["hygiene"] }),
          Q("a belief that was thought to be offensive to doctors", "B", { ev: "regarded as unlikely and even insulting to the medical profession", why: "Đoạn B: ý tưởng vi sinh vật lây qua tay bị coi là xúc phạm giới y khoa.", kw: ["offensive"], pp: [["offensive", "insulting"]] }),
          Q("a disadvantage of a method that was later abandoned", "D", { ev: "the heavy spray irritated the skin and lungs of the staff", why: "Đoạn D: phun nhiều gây kích ứng da và phổi nhân viên nên bị thay thế.", kw: ["disadvantage"] }),
          Q("a reference to the training of nursing staff", "E", { ev: "Training schools taught nurses to keep records", why: "Đoạn E: các trường đào tạo dạy điều dưỡng ghi chép và vệ sinh.", kw: ["training"] }),
        ], { options: paragraphLetters }),
      ],
    },
    {
      partNumber: 3,
      title: "Machines at work: rethinking automation",
      topic: "Công nghệ & Việc làm",
      paragraphs: [
        P("A", "Every wave of automation has provoked the same fear: that machines will take away the work that people rely on for a living. Nineteenth-century textile workers broke looms in protest, and in the twentieth century the arrival of computers prompted similar anxiety. The latest technologies, particularly systems able to write, translate and analyse images, have revived the debate, because they threaten not only routine manual tasks but also tasks once considered to require education and judgement."),
        P("B", "Economists have traditionally argued that fears of mass unemployment are exaggerated. Their reasoning is that technology lowers the cost of production, so prices fall, consumers have more to spend, and new industries emerge to employ displaced workers. History appears to support this view: most of the occupations that exist today, from software testing to wind-turbine maintenance, were unknown a century ago. However, the same economists admit that the transition can be painful, since the new jobs often appear in different places and demand different skills from the ones that disappeared."),
        P("C", "A more detailed approach is to study tasks rather than whole occupations. Most jobs consist of a bundle of activities, and automation tends to take over some of them while leaving others untouched. A radiologist, for example, may spend part of the day studying scans, which software can increasingly do, and the rest of the day talking to patients and colleagues, which it cannot. Researchers who analyse jobs this way usually find that few occupations are likely to vanish completely; many more will be reshaped, with people spending less time on routine duties and more on the remainder."),
        P("D", "This reshaping is not necessarily beneficial for workers. If a tool allows a junior employee to perform at the level of an experienced one, the employer may decide that fewer experienced staff are needed, and wages for the group may stagnate. Some studies suggest that the benefits of new tools go first to the least experienced, narrowing the gap within a firm, while others warn that gains flow mainly to the owners of the technology. The evidence is mixed, partly because the tools are changing faster than researchers can measure their effects."),
        P("E", "Education systems face an uncomfortable question. If factual knowledge and basic writing are easy to produce by machine, what should schools emphasise? A growing number of educators propose that the answer lies in skills that are harder to automate, such as working in teams, evaluating the reliability of information and adapting to unfamiliar problems. Sceptics reply that such skills cannot be taught in the abstract; they develop only through deep knowledge of a subject, which is precisely what the new tools may tempt students to skip."),
        P("F", "Ultimately, the outcome will be determined less by what machines are capable of than by decisions that societies make. Governments can choose whether to tax labour or capital more heavily, firms can choose whether to use technology to replace staff or to support them, and workers can organise to influence the pace of change. To treat the future of work as a matter of technical destiny, therefore, is to overlook the part that human choices play."),
      ],
      groups: [
        group("yes_no_not_given", "Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.", [
          Q("The newest technologies threaten only routine manual tasks.", "N", { ev: "they threaten not only routine manual tasks but also tasks once considered to require education and judgement", why: "Đoạn A: công nghệ mới đe doạ cả việc cần học vấn và phán đoán, không chỉ việc tay chân.", kw: ["only", "manual"] }),
          Q("Past experience gives some support to the view that new jobs replace old ones.", "Y", { ev: "History appears to support this view", why: "Đoạn B: lịch sử dường như ủng hộ quan điểm kinh tế học truyền thống.", kw: ["history"], pp: [["Past experience", "History"]] }),
          Q("Most occupations will disappear completely because of automation.", "N", { ev: "few occupations are likely to vanish completely", why: "Đoạn C: rất ít nghề biến mất hoàn toàn; phần lớn được định hình lại.", kw: ["disappear"], pp: [["disappear completely", "vanish completely"]] }),
          Q("The effect of new tools on pay is still uncertain.", "Y", { ev: "The evidence is mixed", why: "Đoạn D: bằng chứng còn lẫn lộn nên tác động chưa rõ.", kw: ["uncertain"], pp: [["uncertain", "mixed"]] }),
          Q("Schools should stop teaching basic writing.", "NG", { ev: "If factual knowledge and basic writing are easy to produce by machine, what should schools emphasise?", why: "Đoạn E chỉ đặt câu hỏi nên nhấn mạnh gì; tác giả không nói nên bỏ dạy viết cơ bản.", kw: ["schools"] }),
        ]),
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("What do economists admit about the effects of technology?", "B", { choices: choices("Their predictions have been proved wrong.", "The change may be hard for some workers.", "New jobs usually appear in the same places."), ev: "the transition can be painful", why: "Đoạn B: các nhà kinh tế thừa nhận giai đoạn chuyển đổi có thể đau đớn.", kw: ["economists", "transition"] }),
          Q("The radiologist is mentioned in paragraph C to show that", "A", { choices: choices("a job contains tasks that differ in how easily they can be automated.", "doctors will soon be replaced by software.", "talking to patients is a routine duty."), ev: "which software can increasingly do, and the rest of the day talking to patients and colleagues, which it cannot", why: "Đoạn C: một phần công việc có thể tự động hoá, phần còn lại thì không.", kw: ["radiologist"] }),
          Q("According to sceptics, skills such as teamwork", "C", { choices: choices("are already performed by machines.", "should be taught as separate subjects.", "grow out of deep knowledge of a subject."), ev: "they develop only through deep knowledge of a subject", why: "Đoạn E: người hoài nghi nói các kỹ năng chỉ phát triển nhờ kiến thức sâu về một môn.", kw: ["sceptics"] }),
        ]),
        group("multiple_choice", "Choose TWO letters, A–E. Which TWO choices does the writer say can influence the effects of technology?", [
          Q2("Choices that influence the effects of technology", ["A", "C"], { choices: choices("whether labour or capital is taxed more heavily", "whether new machines are banned", "whether firms use technology to replace staff or support them", "whether children learn to write by hand", "whether universities slow down their research"), ev: "Governments can choose whether to tax labour or capital more heavily, firms can choose whether to use technology to replace staff or to support them", why: "Đoạn F: chính phủ chọn đánh thuế lao động hay vốn; doanh nghiệp chọn thay thế hay hỗ trợ nhân viên.", kw: ["choose", "tax"] }),
        ]),
        group("summary_completion", "Complete the summary using the list of words, A–G, below. Write the correct letter, A–G.", [
          Q("Economists argue that technology lowers the ___ of production, so prices fall.", "A", { ev: "technology lowers the cost of production", why: "Đoạn B: công nghệ làm giảm chi phí sản xuất.", kw: ["lowers"] }),
          Q("New jobs often appear in different ___ from the ones that disappeared.", "B", { ev: "appear in different places", why: "Đoạn B: việc mới thường xuất hiện ở những nơi khác.", kw: ["different"] }),
          Q("New jobs also demand different ___ from the old ones.", "C", { ev: "demand different skills from the ones that disappeared", why: "Đoạn B: việc mới đòi hỏi kỹ năng khác.", kw: ["demand"] }),
          Q("Researchers now study ___ rather than whole occupations.", "D", { ev: "to study tasks rather than whole occupations", why: "Đoạn C: cách tiếp cận chi tiết hơn là xem xét từng nhiệm vụ.", kw: ["study"] }),
        ], { options: letters("cost", "places", "skills", "tasks", "wages", "industries", "buildings") }),
      ],
    },
  ],
});
