import { Q, buildTest, choices, group, letters } from "./lib.mjs";

const P = (label, text) => ({ label, text });

export default buildTest({
  id: "d6f9cb5a-b0be-465d-a3fd-2ce9c9bc61cb",
  slug: "ielts-r-g3",
  skill: "reading",
  module: "general",
  series: "Bộ mẫu A",
  testNo: 3,
  title: "Reading General mẫu A · Test 3",
  topics: ["Đời sống hằng ngày", "Kinh doanh & Công việc", "Lịch sử"],
  sections: [
    {
      partNumber: 1,
      title: "Notices in the neighbourhood",
      topic: "Đời sống hằng ngày",
      paragraphs: [
        P("A", "Library notice. Books can be returned to the front desk or to the box outside. Fines apply after three weeks, at 20 pence per day. Children's books are exempt from fines."),
        P("B", "Swimming pool. Lane swimming takes place from 6 to 8 am and from 5 to 7 pm. Entry is free for children under five. Lockers need a one-pound coin, which is refunded when the key is returned."),
        P("C", "Bus service 42. From 1 September the first bus leaves at 6.15 am and the last at 10.45 pm. Buses run every 20 minutes on weekdays, and every 40 minutes on Sundays."),
        P("D", "Community garden. Volunteers are wanted on Saturdays from 9 until 12. Tools are provided, but please bring gloves and a water bottle. There is free tea afterwards."),
        P("E", "Recycling centre. Open daily from 8 until 5 except on Christmas Day. Garden waste is accepted free of charge, but there is a fee for builders' rubble and old fridges. Vans need a permit."),
      ],
      groups: [
        group("matching_information", "Which notice contains the following information? Write the correct letter, A–E. You may use any letter more than once.", [
          Q("money that will be given back", "B", { ev: "which is refunded when the key is returned", why: "Thông báo B: đồng xu 1 bảng ở tủ khoá được hoàn lại khi trả chìa.", kw: ["refund"], pp: [["given back", "refunded"]] }),
          Q("a charge for getting rid of heavy items", "E", { ev: "there is a fee for builders' rubble and old fridges", why: "Thông báo E: tính phí với xà bần xây dựng và tủ lạnh cũ.", kw: ["charge"], pp: [["charge", "fee"]] }),
          Q("free refreshments", "D", { ev: "There is free tea afterwards", why: "Thông báo D: có trà miễn phí sau buổi làm.", kw: ["refreshments"], pp: [["refreshments", "tea"]] }),
          Q("a change to a timetable", "C", { ev: "From 1 September the first bus leaves at 6.15 am", why: "Thông báo C: lịch xe buýt đổi từ 1/9.", kw: ["timetable"] }),
          Q("no payment for very young children", "B", { ev: "Entry is free for children under five", why: "Thông báo B: trẻ dưới 5 tuổi vào miễn phí.", kw: ["young"] }),
          Q("a penalty for being late", "A", { ev: "Fines apply after three weeks", why: "Thông báo A: trả sách quá ba tuần bị phạt.", kw: ["penalty"], pp: [["penalty", "fines"]] }),
          Q("a requirement for special permission", "E", { ev: "Vans need a permit", why: "Thông báo E: xe tải nhỏ cần giấy phép.", kw: ["permission"], pp: [["permission", "permit"]] }),
        ], { options: letters("Library notice", "Swimming pool", "Bus service 42", "Community garden", "Recycling centre") }),
        group("sentence_completion", "Complete the sentences. Write ONE WORD AND/OR A NUMBER from the notices for each answer.", [
          Q("Library fines start after ___ weeks.", ["3", "three"], { ev: "Fines apply after three weeks", why: "Phạt bắt đầu sau ba tuần.", kw: ["fines"] }),
          Q("The fine is ___ pence per day.", ["20", "twenty"], { ev: "at 20 pence per day", why: "Mức phạt 20 xu mỗi ngày.", kw: ["pence"] }),
          Q("Evening lane swimming ends at ___ pm.", ["7", "seven"], { ev: "from 5 to 7 pm", why: "Bơi theo làn buổi tối từ 5 đến 7 giờ.", kw: ["evening"] }),
          Q("On weekdays, buses run every ___ minutes.", ["20", "twenty"], { ev: "every 20 minutes on weekdays", why: "Ngày thường 20 phút một chuyến.", kw: ["weekdays"] }),
          Q("Garden volunteers should bring gloves and a ___ bottle.", "water", { ev: "please bring gloves and a water bottle", why: "Tình nguyện viên mang găng tay và chai nước.", kw: ["volunteers"] }),
          Q("The recycling centre is closed on ___ Day.", "Christmas", { ev: "except on Christmas Day", why: "Trung tâm tái chế đóng cửa ngày Giáng sinh.", kw: ["closed"] }),
          Q("Garden waste is accepted ___ of charge.", "free", { ev: "accepted free of charge", why: "Rác vườn nhận miễn phí.", kw: ["accepted"] }),
        ], { wordLimit: 1 }),
      ],
    },
    {
      partNumber: 2,
      title: "Flexible working at the company",
      topic: "Kinh doanh & Công việc",
      paragraphs: [
        P("A", "All employees who have completed six months of service may apply for flexible working. This includes changing the hours you start and finish, working some days from home, or compressing a full week into four longer days."),
        P("B", "Applications must be made in writing to your line manager at least eight weeks before you wish the change to begin. You should explain what you are asking for and how you think your team's work will be affected."),
        P("C", "Your manager will meet you within fourteen days to discuss the request. You may bring a colleague or union representative. If your manager cannot agree, they must explain the business reasons in writing, for example extra costs or a drop in customer service."),
        P("D", "If a request is approved, there is a trial period of three months. During this time either side may end the arrangement with one week's notice. At the end, your manager will review how well it has worked and confirm the change in your contract if both sides are satisfied."),
        P("E", "Employees working from home are expected to be available by phone and email during agreed core hours, which are 10.00 to 15.00 on all working days. The company will provide a laptop but not furniture. You are responsible for ensuring that your workspace is safe, and an annual checklist will be sent to you."),
        P("F", "Employees may make one request in any twelve-month period. If your request is refused, you can appeal to the Human Resources department within ten days. A senior manager who was not involved in the first decision will hear your appeal."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–F from the list of headings below. Write the correct number, i–viii.", [
          Q("Paragraph A", "ii", { ev: "All employees who have completed six months of service may apply", why: "Đoạn A nói ai đủ điều kiện nộp đơn.", kw: ["A"] }),
          Q("Paragraph B", "iv", { ev: "Applications must be made in writing", why: "Đoạn B mô tả cách làm đơn đề nghị.", kw: ["B"] }),
          Q("Paragraph C", "v", { ev: "Your manager will meet you within fourteen days", why: "Đoạn C nói về cuộc gặp với quản lý.", kw: ["C"] }),
          Q("Paragraph D", "vi", { ev: "there is a trial period of three months", why: "Đoạn D nói về giai đoạn thử nghiệm ba tháng.", kw: ["D"] }),
          Q("Paragraph E", "iii", { ev: "You are responsible for ensuring that your workspace is safe", why: "Đoạn E nêu trách nhiệm khi làm việc tại nhà.", kw: ["E"] }),
          Q("Paragraph F", "i", { ev: "you can appeal to the Human Resources department within ten days", why: "Đoạn F nói cách khiếu nại khi bị từ chối.", kw: ["F"] }),
        ], {
          options: [
            { key: "i", text: "How to appeal against a refusal" },
            { key: "ii", text: "Who may ask" },
            { key: "iii", text: "Responsibilities when working at home" },
            { key: "iv", text: "The process of making a request" },
            { key: "v", text: "What happens at the meeting" },
            { key: "vi", text: "A period to test the arrangement" },
            { key: "vii", text: "Training for managers" },
            { key: "viii", text: "Pay during the trial" },
          ],
        }),
        group("true_false_not_given", "Do the following statements agree with the information in the text? Write TRUE, FALSE or NOT GIVEN.", [
          Q("An employee needs six months of service before applying.", "T", { ev: "completed six months of service", why: "Phải đủ sáu tháng làm việc mới được nộp đơn.", kw: ["six months"] }),
          Q("A request can be made by telephone.", "F", { ev: "must be made in writing", why: "Đơn phải làm bằng văn bản.", kw: ["telephone"] }),
          Q("The manager will meet the employee within two weeks.", "T", { ev: "within fourteen days", why: "Mười bốn ngày bằng hai tuần.", kw: ["two weeks"], pp: [["two weeks", "fourteen days"]] }),
          Q("Employees may bring someone with them to the meeting.", "T", { ev: "You may bring a colleague or union representative", why: "Nhân viên có thể đưa đồng nghiệp hoặc đại diện công đoàn đi cùng.", kw: ["bring"], pp: [["someone", "a colleague or union representative"]] }),
          Q("Either side can end the trial period with one week's notice.", "T", { ev: "either side may end the arrangement with one week's notice", why: "Cả hai bên đều có thể chấm dứt với thông báo một tuần.", kw: ["notice"] }),
          Q("The company supplies a desk and chair to home workers.", "F", { ev: "The company will provide a laptop but not furniture", why: "Công ty cấp máy tính xách tay, không cấp nội thất.", kw: ["desk"], pp: [["desk and chair", "furniture"]] }),
          Q("Most refused requests are approved after an appeal.", "NG", { ev: "A senior manager who was not involved in the first decision will hear your appeal", why: "Bài không cho biết kết quả của các lần khiếu nại.", kw: ["most"] }),
        ]),
      ],
    },
    {
      partNumber: 3,
      title: "The story of the postage stamp",
      topic: "Lịch sử",
      paragraphs: [
        P("A", "Until the middle of the nineteenth century, sending a letter in Britain was expensive, and it was the person receiving the letter, not the sender, who paid. The cost depended on the distance travelled and the number of sheets of paper, and for a poor family a single letter could cost a day's wages. Many people refused to accept letters, and some devised secret codes written on the envelope so that the news could be read without paying."),
        P("B", "A teacher named Rowland Hill proposed a simple reform. He argued that the real cost of carrying a letter was tiny, and that most of the expense came from complicated handling. His plan was a flat rate of one penny for any letter, wherever it was going, paid in advance by the sender using a small adhesive label. Officials were doubtful, and several predicted that the post office would lose money."),
        P("C", "The Penny Black, the world's first adhesive postage stamp, went on sale in May 1840. It carried a portrait of the young Queen Victoria, chosen because her face was hard to forge. Within a year, the number of letters posted had nearly doubled, and within a decade it had more than quadrupled."),
        P("D", "Other countries quickly followed. Switzerland and Brazil issued stamps in 1843, and the United States in 1847. Early stamps had no perforations, so clerks had to cut them apart with scissors; the perforated sheet that we know today was introduced in 1854, and was invented by an Irishman, Henry Archer."),
        P("E", "Today, stamps have become a hobby for collectors, who prize errors and rarities. One well-known example is the Inverted Jenny, an American stamp from 1918 with an aeroplane printed upside down, of which only one hundred exist. One of them sold at auction for over a million dollars. Yet the volume of letters is falling in most countries, and some postal services now issue stamps mainly to be collected rather than used."),
      ],
      groups: [
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("In the early nineteenth century, who normally paid for a letter in Britain?", "B", { choices: choices("the sender", "the person receiving it", "the post office"), ev: "it was the person receiving the letter, not the sender, who paid", why: "Người nhận chứ không phải người gửi là người trả tiền.", kw: ["paid"] }),
          Q("What was Rowland Hill's main argument?", "A", { choices: choices("Carrying a letter costs very little.", "Letters should be free.", "Stamps should show the Queen."), ev: "the real cost of carrying a letter was tiny", why: "Hill cho rằng chi phí thực sự để chuyển thư rất nhỏ.", kw: ["argument"] }),
          Q("Why was Queen Victoria's portrait used on the Penny Black?", "B", { choices: choices("She asked for it.", "Her face was difficult to copy.", "She was very popular."), ev: "chosen because her face was hard to forge", why: "Chân dung được chọn vì khó làm giả.", kw: ["portrait"] }),
          Q("What happened to the number of letters after the Penny Black appeared?", "A", { choices: choices("It nearly doubled within a year.", "It fell by half.", "It stayed the same."), ev: "the number of letters posted had nearly doubled", why: "Trong vòng một năm số thư gần như tăng gấp đôi.", kw: ["number"] }),
        ]),
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Some people used codes on envelopes to avoid paying.", "T", { ev: "devised secret codes written on the envelope", why: "Một số người nghĩ ra mật mã viết trên phong bì để khỏi trả tiền.", kw: ["codes"] }),
          Q("Post office officials were enthusiastic about Hill's plan.", "F", { ev: "Officials were doubtful", why: "Các quan chức nghi ngờ chứ không hào hứng.", kw: ["enthusiastic"] }),
          Q("Switzerland issued stamps before the United States.", "T", { ev: "Switzerland and Brazil issued stamps in 1843, and the United States in 1847", why: "Thụy Sĩ phát hành năm 1843, Mỹ năm 1847.", kw: ["before"] }),
          Q("Henry Archer came from Scotland.", "F", { ev: "invented by an Irishman, Henry Archer", why: "Archer là người Ireland.", kw: ["Scotland"] }),
          Q("Rowland Hill received a reward from the government.", "NG", { ev: "A teacher named Rowland Hill proposed a simple reform", why: "Bài không nói Hill có được thưởng hay không.", kw: ["reward"] }),
        ]),
        group("sentence_completion", "Complete the sentences. Write ONE WORD from the passage for each answer.", [
          Q("The cost of a letter depended on the distance and the number of ___ of paper.", "sheets", { ev: "the number of sheets of paper", why: "Giá thư tính theo khoảng cách và số tờ giấy.", kw: ["cost"] }),
          Q("The Penny Black went on sale in ___ 1840.", "May", { ev: "went on sale in May 1840", why: "Penny Black phát hành tháng 5 năm 1840.", kw: ["sale"] }),
          Q("Early stamps had to be cut apart with ___.", "scissors", { ev: "cut them apart with scissors", why: "Tem thời đầu phải cắt rời bằng kéo.", kw: ["cut"] }),
          Q("One Inverted Jenny stamp sold for over a million ___.", "dollars", { ev: "sold at auction for over a million dollars", why: "Một tem Inverted Jenny bán được hơn một triệu đô la.", kw: ["sold"] }),
        ], { wordLimit: 1 }),
      ],
    },
  ],
});
