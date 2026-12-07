import { Q, Q2, buildTest, choices, group, letters, romans, TFNG, YNNG } from "./lib.mjs";

const P = (label, text) => ({ label, text });
const paragraphLetters = letters("Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D", "Paragraph E", "Paragraph F");

export default buildTest({
  id: "28e46819-6c67-4767-a926-c7824d6c0236",
  slug: "ielts-r-b2",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu B",
  testNo: 2,
  title: "Reading Academic mẫu B · Test 2",
  topics: ["Đô thị & Nông nghiệp", "Động vật & Thiên nhiên", "Kinh tế & Xã hội"],
  sections: [
    {
      partNumber: 1,
      title: "Farming in the city",
      topic: "Đô thị & Nông nghiệp",
      paragraphs: [
        P("A", "By 2050, it is expected that about two thirds of the world's people will live in towns and cities, and feeding them will require food to travel ever greater distances. Urban agriculture, which means growing food within or close to built-up areas, is one response. It ranges from small vegetable plots on allotments to large commercial farms housed in disused warehouses, and it has attracted growing interest from planners and investors alike."),
        P("B", "The simplest form is the community garden. Residents of a neighbourhood share a patch of land, often a vacant lot, and divide the harvest. Studies in several cities report that such gardens improve diets because people eat more fresh vegetables when they have grown them personally. Organisers also point to social benefits, since neighbours who might never otherwise meet work side by side. However, yields are generally modest, and a garden seldom supplies more than a small fraction of a family's food."),
        P("C", "Rooftop farms make use of space that would otherwise be wasted. A layer of soil on a flat roof provides insulation, reducing the energy needed to heat a building in winter and cool it in summer, and plants absorb rainwater that would otherwise rush into overloaded drains. Against this, the weight of a rooftop garden can be considerable, and many older buildings cannot support it without expensive strengthening."),
        P("D", "The most technologically advanced approach is the vertical farm, where crops are stacked in layers under artificial light, with roots supplied with water and nutrients rather than soil. Because the environment is fully controlled, such farms can produce harvests throughout the year, use up to ninety per cent less water than open fields, and avoid pesticides. Their weakness is energy. Lighting and climate control are costly, and several early companies closed after electricity prices rose."),
        P("E", "Because of this cost, vertical farms tend to concentrate on crops with high value and a short life on the shelf, such as salad leaves and herbs, rather than staple foods like wheat or rice. Supporters accept that cities will never become self-sufficient. Their argument is that fresh produce grown close to customers can reduce waste, since less is lost during transport, and may build resilience if supply chains are disrupted by storms or strikes."),
        P("F", "Policy makers have begun to respond. Some municipalities now relax planning rules to allow farming on public land, while others offer tax reductions to building owners who convert unused roofs. Experts caution, however, that urban agriculture should be judged by realistic goals. Its greatest value may lie not in the quantity of food produced but in educating city residents about where their meals come from."),
      ],
      groups: [
        group("matching_information", "Which paragraph contains the following information? Write the correct letter, A–F. You may use any letter more than once.", [
          Q("a comparison between the water used in indoor farms and in open fields", "D", { ev: "use up to ninety per cent less water than open fields", why: "Đoạn D: trang trại thẳng đứng dùng ít nước hơn tới 90% so với ruộng ngoài trời.", kw: ["water", "open fields"] }),
          Q("a reference to the social contact that gardening encourages", "B", { ev: "neighbours who might never otherwise meet work side by side", why: "Đoạn B: hàng xóm vốn không gặp nhau nay làm việc cạnh nhau.", kw: ["social", "neighbours"], pp: [["social contact", "neighbours who might never otherwise meet"]] }),
          Q("an explanation of why a building may need reinforcing before it can host plants", "C", { ev: "many older buildings cannot support it without expensive strengthening", why: "Đoạn C: nhiều toà nhà cũ không chịu nổi sức nặng nếu không gia cố tốn kém.", kw: ["reinforcing"], pp: [["reinforcing", "strengthening"]] }),
          Q("a statement that urban farms cannot meet all of a city's food needs", "E", { ev: "cities will never become self-sufficient", why: "Đoạn E: những người ủng hộ thừa nhận thành phố sẽ không bao giờ tự cung tự cấp.", kw: ["self-sufficient"] }),
          Q("mention of financial incentives offered to property owners", "F", { ev: "tax reductions to building owners who convert unused roofs", why: "Đoạn F: giảm thuế cho chủ nhà biến mái trống thành nơi trồng trọt.", kw: ["financial", "owners"], pp: [["financial incentives", "tax reductions"], ["property owners", "building owners"]] }),
          Q("a prediction about the proportion of people living in cities", "A", { ev: "about two thirds of the world's people will live in towns and cities", why: "Đoạn A: dự kiến khoảng hai phần ba dân số thế giới sống ở đô thị.", kw: ["prediction", "two thirds"] }),
        ], { options: paragraphLetters }),
        group("summary_completion", "Complete the summary. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Vertical farms grow crops in stacked layers under ___ light.", "artificial", { ev: "stacked in layers under artificial light", why: "Đoạn D: cây xếp tầng dưới ánh sáng nhân tạo.", kw: ["stacked", "light"] }),
          Q("Their roots are supplied with water and ___ rather than soil.", "nutrients", { ev: "water and nutrients rather than soil", why: "Đoạn D: rễ được cấp nước và chất dinh dưỡng thay vì đất.", kw: ["roots", "soil"] }),
          Q("Because conditions are controlled, farms can produce harvests throughout the ___.", "year", { ev: "produce harvests throughout the year", why: "Đoạn D: môi trường kiểm soát nên thu hoạch quanh năm.", kw: ["harvests"] }),
          Q("The main weakness of vertical farms is ___.", "energy", { ev: "Their weakness is energy", why: "Đoạn D: điểm yếu là năng lượng.", kw: ["weakness"] }),
          Q("Vertical farms often focus on crops such as salad leaves and ___.", "herbs", { ev: "such as salad leaves and herbs", why: "Đoạn E: chủ yếu rau xà lách và các loại thảo mộc.", kw: ["salad leaves"] }),
        ], { wordLimit: 2 }),
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("What does the writer say about the yield of community gardens?", "C", { choices: choices("It is greater than that of rooftop farms.", "It is enough to feed most families.", "It is usually a small part of a family's food."), ev: "a garden seldom supplies more than a small fraction of a family's food", why: "Đoạn B: một khu vườn hiếm khi cung cấp quá một phần nhỏ thực phẩm của gia đình.", kw: ["yield", "fraction"] }),
          Q("According to experts, urban agriculture is most valuable for", "B", { choices: choices("replacing farming in the countryside.", "teaching city residents about food.", "producing staple crops cheaply."), ev: "educating city residents about where their meals come from", why: "Đoạn F: giá trị lớn nhất là giáo dục cư dân thành phố về nguồn gốc thực phẩm.", kw: ["educating", "value"] }),
        ]),
      ],
    },
    {
      partNumber: 2,
      title: "How birds find their way",
      topic: "Động vật & Thiên nhiên",
      paragraphs: [
        P("A", "Every year, billions of birds travel between breeding grounds in the north and wintering areas thousands of kilometres to the south. Some journeys are extraordinary. A small seabird may cover more than seventy thousand kilometres in a round trip, while certain songbirds, weighing less than a coin, cross entire oceans without stopping. How such creatures find their way has puzzled observers for centuries."),
        P("B", "Early naturalists assumed that migration was learned, with young birds following their parents. Careful observation soon showed otherwise. In many species, the young leave after the adults and travel alone, yet they reach the correct destination. Experiments with caged birds revealed that they become restless at the right season and orient themselves in the direction of their normal route, which suggests that at least part of the plan is inherited."),
        P("C", "The sun provides one guide. Birds that fly by day can judge direction from the position of the sun, allowing for the time of day by means of an internal clock. At night, many species use the pattern of stars; in laboratory tests, birds shown an artificial sky that was rotated adjusted their direction as expected. Interestingly, young birds appear to learn the centre of rotation of the stars during their first summer rather than memorise particular constellations."),
        P("D", "A third source of information is the Earth's magnetic field. Researchers believe that some birds possess light-sensitive molecules in their eyes that react to the field, effectively allowing them to see its direction, although the exact mechanism remains under debate. Other evidence points to tiny particles of iron in the beak. Both systems may operate together, and they probably act as a back-up when clouds hide the sun and stars."),
        P("E", "Experience improves accuracy. Studies of tracked birds show that inexperienced individuals tend to drift off course in strong winds, whereas adults correct their route and arrive more precisely. Older birds may also remember landmarks, such as coastlines and mountain ranges, and use smell to recognise places near their destination. The combination of inherited direction and learned detail therefore seems to give the best results."),
        P("F", "Human activity now interferes with these skills. Bright lights in cities attract and confuse night migrants, causing many to collide with buildings, and electromagnetic noise from equipment has been shown in tests to disturb the orientation of some species. Conservation groups encourage cities to switch off unnecessary lighting during peak migration weeks, a simple measure that has reduced collisions in several places."),
      ],
      groups: [
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Some songbirds can cross oceans without stopping.", "T", { ev: "cross entire oceans without stopping", why: "Đoạn A: một số chim hót bay qua cả đại dương không nghỉ.", kw: ["songbirds", "oceans"] }),
          Q("Young birds always travel together with their parents.", "F", { ev: "the young leave after the adults and travel alone", why: "Đoạn B: ở nhiều loài chim non đi sau và đi một mình.", kw: ["parents", "alone"] }),
          Q("Caged birds become restless at the time of year when migration normally takes place.", "T", { ev: "they become restless at the right season", why: "Đoạn B: chim nuôi nhốt trở nên bồn chồn đúng mùa di cư.", kw: ["restless", "season"], pp: [["time of year when migration normally takes place", "the right season"]] }),
          Q("Young birds memorise particular constellations during their first summer.", "F", { ev: "rather than memorise particular constellations", why: "Đoạn C: chim non học tâm quay của các vì sao, không phải ghi nhớ từng chòm sao.", kw: ["constellations"] }),
          Q("Scientists fully understand how birds sense the magnetic field.", "F", { ev: "the exact mechanism remains under debate", why: "Đoạn D: cơ chế chính xác vẫn còn tranh luận.", kw: ["mechanism", "understand"] }),
          Q("More birds migrate at night than during the day.", "NG", { ev: "At night, many species use the pattern of stars", why: "Đoạn C chỉ nói nhiều loài dùng sao vào ban đêm, không so sánh số lượng ngày và đêm.", kw: ["night", "more"] }),
        ]),
        group("short_answer", "Answer the questions. Write NO MORE THAN THREE WORDS from the passage for each answer.", [
          Q("How far may a small seabird travel in a round trip?", ["seventy thousand kilometres", "70,000 kilometres", "70 000 kilometres"], { ev: "more than seventy thousand kilometres in a round trip", why: "Đoạn A: một loài chim biển nhỏ bay hơn bảy mươi nghìn ki-lô-mét.", kw: ["seabird", "round trip"] }),
          Q("What do day-flying birds use to allow for the time of day?", "internal clock", { ev: "by means of an internal clock", why: "Đoạn C: đồng hồ sinh học bên trong giúp chim tính theo giờ trong ngày.", kw: ["time of day"] }),
          Q("What do some birds have in their eyes that react to the magnetic field?", "light-sensitive molecules", { ev: "light-sensitive molecules in their eyes", why: "Đoạn D: các phân tử nhạy sáng trong mắt phản ứng với từ trường.", kw: ["eyes", "molecules"] }),
          Q("What do adult birds do in strong winds that inexperienced birds do not?", ["correct their route", "correct route"], { ev: "adults correct their route", why: "Đoạn E: chim trưởng thành chỉnh lại lộ trình, chim non thì trôi lệch.", kw: ["strong winds", "adults"] }),
          Q("What do older birds use to recognise places near their destination?", "smell", { ev: "use smell to recognise places near their destination", why: "Đoạn E: chim già dùng khứu giác để nhận ra nơi gần đích.", kw: ["recognise", "destination"] }),
        ], { wordLimit: 3 }),
        group("multiple_choice", "Choose TWO letters, A–E.", [
          Q2("Which TWO effects of human activity on migrating birds are mentioned in paragraph F?", ["A", "C"], { choices: choices("Many birds collide with buildings.", "Birds lose their sense of smell.", "Equipment can disturb the orientation of some species.", "Birds leave cities for colder regions.", "Nesting sites are destroyed."), ev: "causing many to collide with buildings, and electromagnetic noise from equipment has been shown in tests to disturb the orientation of some species", why: "Đoạn F nêu hai tác động: va vào toà nhà và nhiễu điện từ làm chim lệch hướng.", kw: ["collide", "orientation"] }),
        ]),
      ],
    },
    {
      partNumber: 3,
      title: "Why cities make people richer",
      topic: "Kinh tế & Xã hội",
      paragraphs: [
        P("A", "Economists have long observed that cities are more productive than rural areas. Workers in large cities typically earn more than similar workers elsewhere, and a doubling of a city's population is often associated with a rise in output per person of several per cent. Understanding why has become a central question in the study of regional development, since the answer influences decisions about where governments invest in housing and transport."),
        P("B", "One explanation is sharing. In a city, a large number of firms can use the same facilities, such as ports, universities and specialised repair services, which would be too costly for a small town to maintain. A second explanation is matching. A larger labour market makes it easier for employers to find workers with exactly the right skills, and for workers to find jobs that suit them, so less talent is wasted."),
        P("C", "The third explanation, learning, is harder to measure. When many people work in the same area, ideas pass between them through casual conversation, shared suppliers and movement of staff from one company to another. Studies of firms in dense business districts suggest that those located close together are more likely to adopt new methods than isolated ones, although it is difficult to separate the effect of learning from that of simple competition."),
        P("D", "Critics point out that the benefits of density come with costs. Housing in successful cities is expensive, and in some places the extra income earned by workers is largely absorbed by rent. Long commutes and congestion also reduce the advantage. Some economists therefore argue that the measured gain in productivity overstates the real gain in well-being, particularly for people on lower incomes."),
        P("E", "Some of these costs result from policy rather than from density itself. Where planning rules limit the height of buildings or the amount of land available for development, housing supply cannot respond to demand, and prices rise sharply. Several studies indicate that relaxing such restrictions would allow more people to move to productive cities, raising national output, although local residents often oppose new construction near their homes."),
        P("F", "A final question concerns the effect of remote work. If employees can perform their tasks from anywhere, the benefits of proximity may weaken. Early surveys suggest, however, that many firms still value face-to-face contact for training and creative projects, and that workers in the early stage of their careers gain most from being present. The likely outcome is not the disappearance of cities but a more flexible pattern in which people attend the office on some days and work elsewhere on others."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–F from the list of headings below. Write the correct number, i–viii.", [
          Q("Paragraph A", "iii", { ev: "a doubling of a city's population is often associated with a rise in output per person", why: "Đoạn A: dân số thành phố tăng gấp đôi đi cùng năng suất bình quân tăng.", kw: ["size", "output"] }),
          Q("Paragraph B", "viii", { ev: "A larger labour market makes it easier for employers to find workers", why: "Đoạn B: dùng chung cơ sở vật chất và ghép đúng người đúng việc.", kw: ["sharing", "matching"] }),
          Q("Paragraph C", "v", { ev: "ideas pass between them through casual conversation", why: "Đoạn C: ý tưởng lan truyền nhờ tiếp xúc giữa người với người.", kw: ["ideas", "learning"] }),
          Q("Paragraph D", "iv", { ev: "the extra income earned by workers is largely absorbed by rent", why: "Đoạn D: lương cao hơn bị tiền thuê nhà nuốt mất.", kw: ["rent", "costs"] }),
          Q("Paragraph E", "i", { ev: "Where planning rules limit the height of buildings", why: "Đoạn E: quy định quy hoạch hạn chế xây dựng đẩy giá nhà lên.", kw: ["planning rules", "prices"] }),
          Q("Paragraph F", "vii", { ev: "If employees can perform their tasks from anywhere", why: "Đoạn F: làm việc từ xa có làm thay đổi bức tranh không.", kw: ["remote work"] }),
        ], {
          options: romans(
            "How regulation can raise the price of housing",
            "Why small towns are growing faster",
            "A pattern linking city size and output",
            "When higher pay is cancelled out by living costs",
            "Ideas that spread through contact",
            "The history of urban planning laws",
            "Will working from home change the picture?",
            "Shared resources and a better fit between worker and job",
          ),
        }),
        group("yes_no_not_given", "Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.", [
          Q("Workers in large cities generally earn more than similar workers elsewhere.", "Y", { ev: "Workers in large cities typically earn more than similar workers elsewhere", why: "Đoạn A: người lao động ở thành phố lớn thường kiếm nhiều hơn.", kw: ["earn more"] }),
          Q("A small town could easily afford to maintain a port or a university.", "N", { ev: "which would be too costly for a small town to maintain", why: "Đoạn B: những thứ này quá tốn kém với một thị trấn nhỏ.", kw: ["small town", "costly"], pp: [["could easily afford", "too costly"]] }),
          Q("In some places, housing costs take up much of the extra income city workers earn.", "Y", { ev: "the extra income earned by workers is largely absorbed by rent", why: "Đoạn D: thu nhập tăng thêm phần lớn bị tiền thuê nhà hấp thụ.", kw: ["rent", "income"], pp: [["take up", "absorbed"]] }),
          Q("Governments should remove all limits on building height.", "NG", { ev: "Several studies indicate that relaxing such restrictions would allow more people to move to productive cities", why: "Đoạn E chỉ nêu các nghiên cứu về việc nới lỏng, tác giả không đề xuất bỏ hết giới hạn.", kw: ["governments", "remove"] }),
          Q("Remote work will probably cause cities to disappear.", "N", { ev: "The likely outcome is not the disappearance of cities", why: "Đoạn F: kết quả khả dĩ không phải là thành phố biến mất.", kw: ["disappear"] }),
        ]),
        group("sentence_completion", "Complete the sentences. Write ONE WORD from the passage for each answer.", [
          Q("Firms located close together are more likely to adopt new ___ than isolated ones.", "methods", { ev: "more likely to adopt new methods than isolated ones", why: "Đoạn C: doanh nghiệp gần nhau dễ áp dụng phương pháp mới hơn.", kw: ["adopt", "isolated"] }),
          Q("Local residents often oppose new ___ near their homes.", "construction", { ev: "oppose new construction near their homes", why: "Đoạn E: cư dân địa phương hay phản đối xây dựng mới gần nhà.", kw: ["oppose", "homes"] }),
          Q("Workers in the early stage of their careers gain most from being ___.", "present", { ev: "gain most from being present", why: "Đoạn F: người mới vào nghề được lợi nhất khi có mặt tại văn phòng.", kw: ["early stage", "careers"] }),
        ], { wordLimit: 1 }),
      ],
    },
  ],
});
