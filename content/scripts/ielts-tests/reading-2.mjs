import { Q, buildTest, choices, group, YNNG, TFNG } from "./lib.mjs";

const P = (label, text) => ({ label, text });

export default buildTest({
  id: "8b83a9e3-8152-4b88-a973-44d27dc17fdd",
  slug: "ielts-r-a2",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu A",
  testNo: 2,
  title: "Reading Academic mẫu A · Test 2",
  topics: ["Sức khoẻ", "Lịch sử", "Thành phố & Kiến trúc"],
  sections: [
    {
      partNumber: 1,
      title: "Why teenagers sleep late",
      topic: "Sức khoẻ",
      paragraphs: [
        P("A", "Parents have long complained that teenagers sleep too late and wake too reluctantly. Research suggests that this is not laziness. During adolescence the body clock shifts: the brain releases the sleep hormone melatonin about two hours later than it does in children or adults, so a teenager may not feel sleepy until after eleven at night."),
        P("B", "Unfortunately, most schools start early, often before half past eight. Studies suggest that teenagers need between eight and ten hours of sleep, yet surveys find that the average student gets fewer than seven on school nights. The shortfall builds up during the week, and many young people try to repay it by sleeping until noon at weekends, which in turn makes it harder to fall asleep on Sunday evening."),
        P("C", "The consequences are serious. Tired students find it harder to concentrate and are more likely to feel anxious or low in mood. Researchers in the United States also found that drowsy teenage drivers are involved in a greater share of car accidents than any other age group on the road, a finding that has alarmed safety experts."),
        P("D", "Several school districts have experimented with later starts. In one American district, moving the first lesson from 7.30 to 8.30 led to a rise in attendance and a modest improvement in exam results. Critics argue that later starts disrupt after-school sport and the working hours of parents, and that the benefits may fade once students adjust their routines. The evidence on this point is still limited."),
        P("E", "Meanwhile, sleep specialists recommend that young people take simple steps themselves: keeping screens out of the bedroom, avoiding caffeine in the afternoon, and keeping a similar bedtime throughout the week. These measures cannot change the body clock, but they may reduce the damage while schedules remain as they are."),
      ],
      groups: [
        group("yes_no_not_given", "Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.", [
          Q("Teenagers who sleep late are simply lazy.", "N", { ev: "this is not laziness", why: "Tác giả nói rõ đây không phải sự lười biếng mà do đồng hồ sinh học thay đổi.", kw: ["lazy"] }),
          Q("Melatonin is released later in teenagers than in children.", "Y", { ev: "about two hours later than it does in children or adults", why: "Não thiếu niên tiết melatonin muộn hơn khoảng hai giờ.", kw: ["melatonin"] }),
          Q("Sleeping late at weekends solves the problem of lost sleep.", "N", { ev: "makes it harder to fall asleep on Sunday evening", why: "Ngủ bù cuối tuần làm tối Chủ nhật khó ngủ hơn, không giải quyết được vấn đề.", kw: ["solves"] }),
          Q("Drowsy teenage drivers cause a larger share of accidents than other age groups.", "Y", { ev: "a greater share of car accidents than any other age group", why: "Tài xế tuổi teen buồn ngủ gây tỷ lệ tai nạn lớn hơn mọi nhóm tuổi khác.", kw: ["accidents"] }),
          Q("Later school starts always bring large improvements in exam results.", "N", { ev: "a modest improvement in exam results", why: "Cải thiện chỉ ở mức khiêm tốn và bằng chứng còn hạn chế.", kw: ["always"], pp: [["large improvements", "modest improvement"]] }),
          Q("Most parents support later school start times.", "NG", { ev: "Critics argue that later starts disrupt after-school sport and the working hours of parents", why: "Bài không nói phụ huynh nói chung có ủng hộ hay không.", kw: ["parents"] }),
        ], { options: YNNG }),
        group("note_completion", "Complete the notes. Write ONE WORD AND/OR A NUMBER from the passage for each answer.", [
          Q("Melatonin is released about ___ hours later in teenagers", ["2", "two"], { ev: "about two hours later", why: "Melatonin tiết muộn hơn khoảng hai giờ.", kw: ["hours"] }),
          Q("A typical teenager is not sleepy until after ___ at night", ["11", "eleven"], { ev: "until after eleven at night", why: "Thiếu niên thường chưa buồn ngủ trước mười một giờ đêm.", kw: ["sleepy"] }),
          Q("Teenagers need between eight and ___ hours of sleep", ["10", "ten"], { ev: "between eight and ten hours of sleep", why: "Cần từ tám đến mười giờ ngủ.", kw: ["need"] }),
          Q("The average student gets fewer than ___ hours on school nights", ["7", "seven"], { ev: "fewer than seven on school nights", why: "Học sinh trung bình ngủ chưa đủ bảy giờ vào đêm đi học.", kw: ["average"] }),
          Q("Tired students are more likely to feel ___", "anxious", { ev: "more likely to feel anxious", why: "Học sinh mệt dễ lo âu hơn.", kw: ["tired"] }),
          Q("Later starts in one district led to higher ___", "attendance", { ev: "led to a rise in attendance", why: "Đi học muộn hơn làm tỷ lệ chuyên cần tăng.", kw: ["later starts"] }),
          Q("Specialists advise keeping screens out of the ___", "bedroom", { ev: "keeping screens out of the bedroom", why: "Chuyên gia khuyên không đưa màn hình vào phòng ngủ.", kw: ["screens"] }),
        ], { wordLimit: 1 }),
      ],
    },
    {
      partNumber: 2,
      title: "The secret of Roman concrete",
      topic: "Lịch sử",
      paragraphs: [
        P("A", "Many Roman buildings are still standing after two thousand years. The Pantheon in Rome, completed around AD 126, has the largest unreinforced concrete dome in the world, and harbours built by Roman engineers continue to stand in the sea. Modern concrete, by comparison, often begins to crack within fifty years."),
        P("B", "For a long time, scholars assumed that the secret lay in volcanic ash. The Romans mixed lime with ash from the area around Pozzuoli, near Naples, together with chunks of rock. When water was added, a chemical reaction formed a binding material that hardened underwater, a property that made the concrete ideal for ports."),
        P("C", "Recent research, however, points to a further factor. In 2023 a team of scientists examined samples from a wall in Privernum and found small white lumps of lime scattered through the mixture. Earlier researchers had dismissed these lumps as evidence of careless mixing. The new team suggested instead that they were deliberately included."),
        P("D", "Their reasoning was that when a crack opens and water enters, it reaches the lumps and dissolves some of the lime. The lime then recrystallises and fills the gap. In a laboratory test, concrete made by the Roman method healed a crack within two weeks, while concrete without lime lumps did not heal at all."),
        P("E", "Whether the Romans understood this process is unclear. Ancient writers describe hot mixing, in which lime is added to the mixture while still hot, and the researchers believe this explains the lumps. But no surviving text states that the aim was to repair cracks, and some historians remain doubtful."),
        P("F", "Even so, the finding has attracted the interest of the building industry. Cement production is responsible for around eight per cent of the world's carbon emissions, and concrete that lasts for centuries would need to be replaced far less often. A start-up company is now testing a self-healing concrete based on the Roman recipe, although results have not yet been published."),
      ],
      groups: [
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("The dome of the Pantheon contains steel reinforcement.", "F", { ev: "the largest unreinforced concrete dome in the world", why: "Mái vòm không có cốt thép (unreinforced).", kw: ["steel"] }),
          Q("Modern concrete often cracks within fifty years.", "T", { ev: "often begins to crack within fifty years", why: "Bê tông hiện đại thường bắt đầu nứt trong vòng năm mươi năm.", kw: ["modern"] }),
          Q("Roman concrete could harden underwater.", "T", { ev: "hardened underwater", why: "Chất kết dính của người La Mã cứng lại dưới nước.", kw: ["underwater"] }),
          Q("The volcanic ash was brought from another country.", "NG", { ev: "ash from the area around Pozzuoli, near Naples", why: "Bài chỉ nói tro lấy ở vùng Pozzuoli, không nói nhập từ nước khác.", kw: ["country"] }),
          Q("The 2023 research team studied a wall in Privernum.", "T", { ev: "samples from a wall in Privernum", why: "Nhóm nghiên cứu năm 2023 lấy mẫu từ một bức tường ở Privernum.", kw: ["2023"] }),
          Q("Earlier researchers believed the lime lumps showed careless mixing.", "T", { ev: "dismissed these lumps as evidence of careless mixing", why: "Các nhà nghiên cứu trước coi cục vôi là bằng chứng trộn ẩu.", kw: ["earlier"] }),
          Q("The researchers are certain the Romans meant to make self-healing concrete.", "F", { ev: "Whether the Romans understood this process is unclear", why: "Bài nói chưa rõ người La Mã có hiểu quá trình này không.", kw: ["certain"] }),
        ]),
        group("short_answer", "Answer the questions. Write NO MORE THAN THREE WORDS AND/OR A NUMBER from the passage for each answer.", [
          Q("What did the Romans mix with lime?", ["volcanic ash", "ash"], { ev: "The Romans mixed lime with ash", why: "Họ trộn vôi với tro núi lửa.", kw: ["mix"] }),
          Q("What does water entering a crack partly dissolve?", "lime", { ev: "dissolves some of the lime", why: "Nước làm tan một phần vôi.", kw: ["dissolve"] }),
          Q("How long did the Roman-method concrete take to heal a crack in the laboratory?", ["two weeks", "2 weeks"], { ev: "healed a crack within two weeks", why: "Bê tông kiểu La Mã tự liền vết nứt trong hai tuần.", kw: ["heal"] }),
          Q("What kind of mixing do ancient writers describe?", "hot mixing", { ev: "Ancient writers describe hot mixing", why: "Các tác giả cổ mô tả kỹ thuật trộn nóng.", kw: ["ancient"] }),
          Q("What proportion of the world's carbon emissions comes from cement production?", ["eight per cent", "8 per cent", "8%", "eight percent"], { ev: "around eight per cent of the world's carbon emissions", why: "Sản xuất xi măng gây khoảng 8% lượng phát thải carbon.", kw: ["emissions"] }),
          Q("What is a start-up company currently testing?", ["self-healing concrete", "a self-healing concrete"], { ev: "testing a self-healing concrete", why: "Một công ty khởi nghiệp đang thử bê tông tự liền.", kw: ["start-up"] }),
        ], { wordLimit: 3 }),
      ],
    },
    {
      partNumber: 3,
      title: "Moving through the city",
      topic: "Thành phố & Kiến trúc",
      paragraphs: [
        P("A", "Cities have always been shaped by the way people move through them. The nineteenth-century railway brought workers in from the suburbs; the twentieth-century car pushed cities outwards, and by the 1960s many planners were building wide roads through the middle of old districts. Today the pressure is in the opposite direction. Traffic jams cost the average driver in a large city around a hundred hours a year, and air pollution from vehicles is linked to thousands of early deaths."),
        P("B", "One response has been to charge drivers for entering the centre. London introduced a congestion charge in 2003, and traffic fell by about fifteen per cent in the first year. Stockholm's scheme, launched in 2007, had an even larger effect, although it was opposed at first. When citizens were allowed to vote on it after a seven-month trial, a narrow majority supported keeping it."),
        P("C", "A second response is to make walking and cycling safer. Copenhagen, where nearly half of commuters travel by bicycle, has built separated cycle lanes on most main roads. Planners there stress that people cycle not because of a love of exercise but because it is the quickest option; when the infrastructure is right, convenience does the persuading."),
        P("D", "Public transport is a third strategy, but cost is a barrier. Building a metro line may cost over a billion dollars per ten kilometres. Some cities have therefore chosen bus rapid transit, in which buses run in dedicated lanes at a fraction of the price. Bogotá's system now carries more than two million passengers each day and has been copied across Latin America."),
        P("E", "Looking ahead, many experts expect self-driving vehicles to change the picture, but opinion is divided. Optimists believe that shared autonomous taxis could reduce the number of cars, since a car now stays parked for around ninety-five per cent of its life. Sceptics warn that cheap, comfortable robot taxis might lure people away from buses and bicycles, and so increase congestion. Which view is correct may depend less on technology than on the rules that cities decide to apply."),
      ],
      groups: [
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("What does the writer say about the car in the twentieth century?", "B", { choices: choices("It reduced the size of cities.", "It pushed cities outwards.", "It replaced the railway completely."), ev: "the twentieth-century car pushed cities outwards", why: "Ô tô đẩy thành phố mở rộng ra ngoài.", kw: ["car"] }),
          Q("In the first year of London's congestion charge, traffic", "A", { choices: choices("fell by about fifteen per cent.", "stayed the same.", "rose slightly."), ev: "traffic fell by about fifteen per cent in the first year", why: "Lưu lượng giảm khoảng 15% trong năm đầu.", kw: ["London"] }),
          Q("What happened after the Stockholm trial?", "B", { choices: choices("The scheme was cancelled.", "A narrow majority voted to keep it.", "A large majority voted against it."), ev: "a narrow majority supported keeping it", why: "Đa số sít sao ủng hộ giữ lại sau thời gian thử nghiệm.", kw: ["Stockholm"] }),
          Q("According to Copenhagen planners, people cycle mainly because", "B", { choices: choices("they enjoy exercise.", "it is the quickest way to travel.", "they are concerned about the environment."), ev: "because it is the quickest option", why: "Người dân đạp xe vì đó là cách nhanh nhất, không phải vì thích tập thể dục.", kw: ["cycle"] }),
          Q("What does the writer conclude about self-driving vehicles?", "C", { choices: choices("They will certainly reduce traffic.", "They will certainly increase congestion.", "The result may depend on the rules cities apply."), ev: "may depend less on technology than on the rules that cities decide to apply", why: "Kết quả phụ thuộc vào quy định của thành phố hơn là công nghệ.", kw: ["conclude"] }),
        ]),
        group("sentence_completion", "Complete the sentences. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("In the 1960s many planners built wide ___ through old districts.", "roads", { ev: "building wide roads through the middle of old districts", why: "Nhiều nhà quy hoạch xây đường rộng xuyên khu phố cổ.", kw: ["1960s"] }),
          Q("Air pollution from vehicles is linked to thousands of ___ deaths.", "early", { ev: "thousands of early deaths", why: "Ô nhiễm liên quan đến hàng nghìn ca tử vong sớm.", kw: ["pollution"] }),
          Q("Copenhagen has built separated ___ on most main roads.", ["cycle lanes", "bicycle lanes"], { ev: "separated cycle lanes on most main roads", why: "Copenhagen xây làn đường dành riêng cho xe đạp.", kw: ["Copenhagen"] }),
          Q("A metro line may cost over a ___ dollars per ten kilometres.", "billion", { ev: "over a billion dollars per ten kilometres", why: "Một tuyến metro có thể tốn hơn một tỷ đô la cho mười ki-lô-mét.", kw: ["metro"] }),
          Q("In Bogotá, buses run in ___ lanes.", "dedicated", { ev: "buses run in dedicated lanes", why: "Xe buýt chạy trên làn riêng.", kw: ["Bogotá"] }),
        ], { wordLimit: 2 }),
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("A car is parked for most of its life.", "T", { ev: "a car now stays parked for around ninety-five per cent of its life", why: "Xe hơi đỗ khoảng 95% vòng đời.", kw: ["parked"] }),
          Q("Bogotá's bus system has been copied in other parts of Latin America.", "T", { ev: "has been copied across Latin America", why: "Hệ thống của Bogotá được nhân rộng khắp Mỹ Latinh.", kw: ["copied"] }),
          Q("The Stockholm trial lasted for a year.", "F", { ev: "a seven-month trial", why: "Thử nghiệm kéo dài bảy tháng, không phải một năm.", kw: ["trial"] }),
          Q("Most city taxi companies already use self-driving vehicles.", "NG", { ev: "many experts expect self-driving vehicles to change the picture", why: "Bài chỉ nói các chuyên gia kỳ vọng xe tự lái thay đổi bức tranh; không nói các hãng taxi đã dùng.", kw: ["taxi"] }),
        ], { options: TFNG }),
      ],
    },
  ],
});
