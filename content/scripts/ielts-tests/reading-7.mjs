import { Q, Q2, buildTest, choices, group, letters, romans } from "./lib.mjs";

const P = (label, text) => ({ label, text });
const paragraphLetters = letters("Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D", "Paragraph E", "Paragraph F");

export default buildTest({
  id: "48cc88ad-315c-4772-b323-d46575cb17ab",
  slug: "ielts-r-b4",
  skill: "reading",
  module: "academic",
  series: "Bộ mẫu B",
  testNo: 4,
  title: "Reading Academic mẫu B · Test 4",
  topics: ["Vật liệu & Môi trường", "Lịch sử & Khoa học", "Đại dương & Khoa học"],
  sections: [
    {
      partNumber: 1,
      title: "Bamboo as a building material",
      topic: "Vật liệu & Môi trường",
      paragraphs: [
        P("A", "Bamboo is technically a grass, yet some species grow taller than a three-storey building and can add up to a metre in height in a single day. This speed is its greatest attraction as a building material. A timber tree may need decades to mature, whereas a bamboo plant reaches usable size in three to five years, and when its stems are cut, the root system continues to produce new shoots without replanting."),
        P("B", "The strength of bamboo has long been recognised in the regions where it grows naturally. Its stems are hollow and divided by solid joints, a structure that resists bending and allows slender poles to carry heavy loads. Tests in engineering laboratories have shown that, weight for weight, the tensile strength of some bamboo fibres is comparable with that of steel, although individual poles vary considerably and must be graded before use."),
        P("C", "Using bamboo in buildings presents difficulties. Untreated stems are attacked by insects and fungi, and in damp conditions a pole may last only a few years. Traditional builders soaked cut poles in water or smoked them over fires, while modern workshops apply borax-based solutions that make the sugars in the stem unattractive to pests. Another problem is the round, tapering shape of the stems, which makes it hard to join them securely. Steel bolts and cement-filled joints have been developed to solve this."),
        P("D", "A more recent development is engineered bamboo, in which stems are split into strips, treated, and glued under pressure to form boards and beams of uniform size. These products can be handled with ordinary carpentry tools and are accepted more easily by building regulations, which were written for standard materials. The process, however, uses adhesives and considerable energy, and critics note that it reduces some of the environmental advantages of the plant in its natural form."),
        P("E", "Whether bamboo will become widely used outside its home regions depends on several factors. Growers need guaranteed buyers before planting large areas, and designers need reliable data on strength and durability. Governments could encourage the industry by including bamboo in official building codes. Supporters believe that, if these obstacles are removed, the plant could replace a meaningful share of the concrete and steel currently used in housing, with a lower impact on the climate. Sceptics reply that transporting poles over long distances would cancel much of that benefit."),
      ],
      groups: [
        group("matching_headings", "Choose the correct heading for paragraphs A–E from the list of headings below. Write the correct number, i–vii.", [
          Q("Paragraph A", "iv", { ev: "a bamboo plant reaches usable size in three to five years", why: "Đoạn A: tre lớn rất nhanh, đạt kích cỡ dùng được sau 3–5 năm.", kw: ["speed", "years"] }),
          Q("Paragraph B", "vii", { ev: "a structure that resists bending and allows slender poles to carry heavy loads", why: "Đoạn B: cấu trúc rỗng có đốt đặc tạo nên độ bền tự nhiên.", kw: ["strength", "hollow"] }),
          Q("Paragraph C", "iii", { ev: "Untreated stems are attacked by insects and fungi", why: "Đoạn C: nêu vấn đề mối mọt, nấm và khó nối, cùng cách khắc phục.", kw: ["problems", "treated"] }),
          Q("Paragraph D", "i", { ev: "engineered bamboo, in which stems are split into strips", why: "Đoạn D: tre ép thành ván, dầm công nghiệp.", kw: ["engineered", "boards"] }),
          Q("Paragraph E", "v", { ev: "Growers need guaranteed buyers before planting large areas", why: "Đoạn E: những điều kiện cần có để tre được dùng rộng rãi.", kw: ["factors", "depends"] }),
        ], {
          options: romans(
            "Manufactured boards as an alternative to raw poles",
            "The decline of the timber industry",
            "Overcoming problems of decay and construction",
            "A plant that grows with remarkable speed",
            "Conditions needed for wider adoption",
            "A comparison of bamboo with the cost of steel",
            "Natural features that give bamboo its strength",
          ),
        }),
        group("true_false_not_given", "Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.", [
          Q("Some bamboo plants can grow very quickly.", "T", { ev: "can add up to a metre in height in a single day", why: "Đoạn A: có loài tre cao thêm tới một mét trong một ngày.", kw: ["grow", "quickly"], pp: [["grow very quickly", "add up to a metre in a single day"]] }),
          Q("Bamboo roots must be replanted after the stems are cut.", "F", { ev: "the root system continues to produce new shoots without replanting", why: "Đoạn A: rễ tiếp tục mọc chồi mới mà không cần trồng lại.", kw: ["replanted", "roots"] }),
          Q("Bamboo poles must be graded because their strength varies.", "T", { ev: "individual poles vary considerably and must be graded before use", why: "Đoạn B: từng cây khác nhau nhiều nên phải phân loại trước khi dùng.", kw: ["graded", "vary"] }),
          Q("Engineered bamboo costs less than ordinary timber.", "NG", { ev: "These products can be handled with ordinary carpentry tools", why: "Đoạn D không đề cập giá của tre công nghiệp so với gỗ.", kw: ["cost", "timber"] }),
        ]),
        group("short_answer", "Answer the questions. Write NO MORE THAN THREE WORDS from the passage for each answer.", [
          Q("What are bamboo stems divided by, helping them to resist bending?", "solid joints", { ev: "divided by solid joints", why: "Đoạn B: thân tre rỗng nhưng chia bởi các đốt đặc.", kw: ["divided", "joints"] }),
          Q("What kind of solutions do modern workshops apply to protect poles from pests?", ["borax-based solutions", "borax-based"], { ev: "apply borax-based solutions", why: "Đoạn C: xưởng hiện đại dùng dung dịch gốc borax.", kw: ["workshops", "pests"] }),
          Q("What do critics say engineered bamboo reduces?", "environmental advantages", { ev: "reduces some of the environmental advantages of the plant", why: "Đoạn D: người phê bình nói nó làm giảm lợi thế môi trường của cây.", kw: ["critics", "reduces"], pp: [["critics say", "critics note"]] }),
          Q("What could governments include bamboo in to encourage the industry?", ["building codes", "official building codes"], { ev: "including bamboo in official building codes", why: "Đoạn E: chính phủ có thể đưa tre vào quy chuẩn xây dựng chính thức.", kw: ["governments", "encourage"] }),
        ], { wordLimit: 3 }),
      ],
    },
    {
      partNumber: 2,
      title: "The long search for a standard measure",
      topic: "Lịch sử & Khoa học",
      paragraphs: [
        P("A", "Every society that trades needs units of measurement, and the earliest were taken from the human body. The cubit, used in ancient Egypt and Mesopotamia, was the distance from the elbow to the tip of the middle finger, while the foot, the hand and the pace need no explanation. The difficulty was obvious: bodies differ, and a merchant with long arms could cheat a customer without breaking any rule."),
        P("B", "To limit such disputes, rulers began to fix their own standards. A royal cubit was kept as a rod of black granite in ancient Egypt, and official copies were issued to builders, who were expected to check their working rods against it regularly. In medieval Europe, local lords and towns kept metal bars and weights in public buildings, but the values often differed from one market to the next, so a pound in one city might be heavier than in another."),
        P("C", "Variety within a single country created serious inefficiencies. By the eighteenth century, one large European state was thought to use hundreds of thousands of different units, many with the same name but different values. Tax collectors, engineers and scientists complained that the system hindered trade and made it difficult to compare results from different laboratories."),
        P("D", "The turning point came in the 1790s, when a group of scientists proposed a decimal system, in which each unit is related to the next by a factor of ten. The base unit of length, the metre, was defined as a fraction of the distance from the pole to the equator along a meridian, a choice intended to make the standard 'for all people, for all time' because it did not rely on any ruler or country. Two surveyors spent several years measuring an arc of the meridian in order to fix its value."),
        P("E", "Adoption was slow. Many citizens kept using old units, and in some countries legislation was needed before the new system was accepted. During the nineteenth century, however, scientific societies and international exhibitions promoted its advantages, and an international treaty in 1875 established an organisation to maintain common standards. Prototype bars and cylinders of metal were distributed to member states and compared periodically with a master copy."),
        P("F", "Modern definitions depend on constants of nature rather than objects. The metre is now defined by the distance light travels in a tiny fraction of a second, and the second itself by the vibrations of atoms. Because these properties are the same everywhere, any laboratory with suitable equipment can reproduce the standard without referring to a physical artefact that might be damaged, lost or slowly change in mass."),
      ],
      groups: [
        group("multiple_choice", "Choose the correct letter, A, B, C or D.", [
          Q("What problem with units based on the body does the writer identify?", "B", { choices: choices("They were too small for large objects.", "Differences between people allowed unfair dealing.", "They were quickly forgotten by traders.", "Rulers banned their use in markets."), ev: "a merchant with long arms could cheat a customer without breaking any rule", why: "Đoạn A: cơ thể mỗi người khác nhau nên thương nhân tay dài có thể gian lận mà không phạm luật.", kw: ["body", "cheat"] }),
          Q("What were builders in ancient Egypt expected to do with their copies of the royal cubit?", "C", { choices: choices("Keep them hidden from merchants.", "Return them each year to the ruler.", "Check their working rods against them regularly.", "Sell them to builders in other cities."), ev: "expected to check their working rods against it regularly", why: "Đoạn B: thợ xây phải đối chiếu thước làm việc với bản chuẩn thường xuyên.", kw: ["builders", "check"] }),
          Q("Why was the metre defined as a fraction of a meridian?", "A", { choices: choices("So that it would not depend on any one ruler or country.", "So that it could be copied easily by builders.", "So that it matched the old unit used by tax collectors.", "So that surveyors could complete their work quickly."), ev: "because it did not rely on any ruler or country", why: "Đoạn D: để chuẩn không phụ thuộc vào bất kỳ nhà cai trị hay quốc gia nào.", kw: ["metre", "meridian"], pp: [["not depend on", "did not rely on"]] }),
          Q("What is the main advantage of modern definitions based on constants of nature?", "D", { choices: choices("They use fewer units than older systems.", "They are cheaper to teach in schools.", "They no longer need international agreement.", "They can be reproduced by any suitably equipped laboratory."), ev: "any laboratory with suitable equipment can reproduce the standard", why: "Đoạn F: phòng thí nghiệm nào có thiết bị phù hợp cũng tái tạo được chuẩn.", kw: ["reproduce", "laboratory"] }),
        ]),
        group("note_completion", "Complete the notes. Write NO MORE THAN TWO WORDS from the passage for each answer.", [
          Q("Cubit: distance from the elbow to the tip of the ___ finger", "middle", { ev: "tip of the middle finger", why: "Đoạn A: khuỷu tay đến đầu ngón giữa.", kw: ["cubit", "elbow"] }),
          Q("Royal cubit in Egypt: a rod of black ___", "granite", { ev: "black granite", why: "Đoạn B: thước vua làm bằng đá granit đen.", kw: ["royal cubit", "rod"] }),
          Q("Medieval Europe: metal bars and weights kept in ___ buildings", "public", { ev: "kept metal bars and weights in public buildings", why: "Đoạn B: thanh kim loại và quả cân được giữ trong các toà nhà công cộng.", kw: ["medieval", "weights"] }),
          Q("Decimal system: each unit is related to the next by a factor of ___", "ten", { ev: "a factor of ten", why: "Đoạn D: mỗi đơn vị liên hệ với đơn vị kế tiếp theo hệ số mười.", kw: ["decimal", "factor"] }),
          Q("1875 treaty: set up an ___ to maintain common standards", ["organisation", "organization"], { ev: "established an organisation to maintain common standards", why: "Đoạn E: hiệp ước năm 1875 lập ra một tổ chức duy trì chuẩn chung.", kw: ["treaty", "1875"] }),
        ], { wordLimit: 2 }),
        group("matching_information", "Which paragraph contains the following information? Write the correct letter, A–F. You may use any letter more than once.", [
          Q("a reference to difficulties caused by different units sharing the same name", "C", { ev: "many with the same name but different values", why: "Đoạn C: nhiều đơn vị trùng tên nhưng giá trị khác nhau.", kw: ["same name", "different values"] }),
          Q("an explanation of how copies of a standard were shared between countries", "E", { ev: "Prototype bars and cylinders of metal were distributed to member states", why: "Đoạn E: các mẫu chuẩn bằng kim loại được chuyển tới các nước thành viên.", kw: ["copies", "distributed"], pp: [["shared", "distributed"], ["countries", "member states"]] }),
          Q("a description of the effort needed to determine the value of a new unit", "D", { ev: "Two surveyors spent several years measuring an arc of the meridian", why: "Đoạn D: hai nhà trắc địa mất nhiều năm đo cung kinh tuyến.", kw: ["effort", "surveyors"] }),
          Q("a mention of the use of parts of the body as a basis for measurement", "A", { ev: "the earliest were taken from the human body", why: "Đoạn A: các đơn vị đầu tiên lấy từ cơ thể người.", kw: ["body", "earliest"] }),
        ], { options: paragraphLetters }),
      ],
    },
    {
      partNumber: 3,
      title: "Listening to the sea",
      topic: "Đại dương & Khoa học",
      paragraphs: [
        P("A", "The ocean is far from silent. Beneath the surface, waves, rain, earthquakes and the calls of animals create a constant background of noise, and because water carries sound about four times faster than air, these signals can travel enormous distances. Marine scientists have therefore turned to underwater microphones, known as hydrophones, as a way of studying places that are too deep, too remote or too dark to observe directly."),
        P("B", "Hydrophones have transformed the study of whales. Many species depend on sound for navigation, hunting and communication, and a single recorder anchored to the seabed can monitor the calls of animals over an area of hundreds of square kilometres for months. Researchers can identify species from the pattern of their calls, count individuals, and track seasonal movements without ever seeing the animals. In some regions, recordings have revealed whales in places where visual surveys had found none."),
        P("C", "Sound can also reveal the health of other ecosystems. A healthy coral reef is surprisingly noisy, filled with the snapping and grunting of shrimps and fish, and young fish larvae have been shown to swim towards reef sounds when choosing a place to settle. Damaged reefs are much quieter. Some teams have placed loudspeakers on degraded reefs to broadcast recordings of healthy ones, and early trials suggest that this attracts more fish than silent control sites, though it is not clear whether the effect lasts."),
        P("D", "Human activity has made the ocean louder. Commercial shipping produces low-frequency noise that spreads across entire basins, and the seismic surveys used to search for oil and gas generate powerful blasts every few seconds. Studies suggest that noise can cause animals to change their calls, to leave important feeding areas, or to lose the ability to detect predators. Because the effects are gradual and difficult to see, they have long received less attention than visible forms of pollution such as plastic."),
        P("E", "Possible solutions exist. Ships can be fitted with propellers designed to reduce bubbles, which are a major source of noise, and slowing a vessel by a few knots can cut its noise considerably. Some ports offer lower fees to quieter ships, and shipping lanes can be moved away from habitats where animals feed or breed. Such measures are inexpensive compared with the cost of redesigning entire fleets, though they depend on agreement between countries."),
        P("F", "Listening technology continues to advance. Cheaper recorders and artificial intelligence programs that can sort millions of hours of recordings automatically are now available, which allows small research groups to take part in work that once required large budgets. Scientists emphasise, however, that sound should be combined with other kinds of observation, since silence does not necessarily mean absence, and an animal may be present but quiet."),
      ],
      groups: [
        group("yes_no_not_given", "Do the following statements agree with the claims of the writer? Write YES, NO or NOT GIVEN.", [
          Q("Sound travels faster through water than through air.", "Y", { ev: "water carries sound about four times faster than air", why: "Đoạn A: nước truyền âm nhanh gấp khoảng bốn lần không khí.", kw: ["faster", "water"] }),
          Q("Hydrophones are useful in places that are difficult to observe directly.", "Y", { ev: "too deep, too remote or too dark to observe directly", why: "Đoạn A: chúng dùng cho nơi quá sâu, xa hoặc tối để quan sát trực tiếp.", kw: ["hydrophones", "difficult"] }),
          Q("Visual surveys find whales more reliably than sound recordings do.", "N", { ev: "recordings have revealed whales in places where visual surveys had found none", why: "Đoạn B: ghi âm phát hiện cá voi ở nơi khảo sát bằng mắt không thấy.", kw: ["visual surveys", "recordings"] }),
          Q("Fish larvae prefer to settle on reefs with a lot of plant growth.", "NG", { ev: "young fish larvae have been shown to swim towards reef sounds when choosing a place to settle", why: "Đoạn C chỉ nói ấu trùng bơi về phía âm thanh rạn san hô, không nhắc đến thực vật.", kw: ["larvae", "plant"] }),
          Q("Noise pollution has received as much attention as plastic pollution.", "N", { ev: "have long received less attention than visible forms of pollution such as plastic", why: "Đoạn D: ô nhiễm tiếng ồn lâu nay ít được chú ý hơn rác nhựa.", kw: ["attention", "plastic"] }),
        ]),
        group("summary_completion", "Complete the summary using the list of words, A–G, below. Write the correct letter.", [
          Q("Propellers can be designed to reduce ___, which are a major source of noise.", "A", { ev: "reduce bubbles, which are a major source of noise", why: "Đoạn E: chân vịt thiết kế để giảm bọt khí, nguồn gây ồn lớn.", kw: ["propellers", "noise"] }),
          Q("Some ports offer lower ___ to quieter ships.", "B", { ev: "lower fees to quieter ships", why: "Đoạn E: một số cảng giảm phí cho tàu êm hơn.", kw: ["ports", "quieter"] }),
          Q("Shipping ___ can be moved away from habitats where animals feed or breed.", "C", { ev: "shipping lanes can be moved away from habitats", why: "Đoạn E: có thể dời tuyến hàng hải khỏi nơi động vật kiếm ăn hoặc sinh sản.", kw: ["moved", "habitats"] }),
          Q("Artificial intelligence ___ can sort millions of hours of recordings automatically.", "E", { ev: "artificial intelligence programs that can sort millions of hours of recordings", why: "Đoạn F: chương trình trí tuệ nhân tạo tự động phân loại hàng triệu giờ ghi âm.", kw: ["artificial intelligence", "sort"] }),
          Q("Cheaper ___ now allow small research groups to take part in the work.", "G", { ev: "Cheaper recorders", why: "Đoạn F: máy ghi rẻ hơn giúp nhóm nghiên cứu nhỏ tham gia.", kw: ["cheaper", "small research groups"] }),
        ], { options: letters("bubbles", "fees", "lanes", "speeds", "programs", "fleets", "recorders") }),
        group("multiple_choice", "Choose TWO letters, A–E.", [
          Q2("Which TWO effects of noise on animals are mentioned in paragraph D?", ["A", "C"], { choices: choices("They may change their calls.", "They may stop breeding entirely.", "They may leave important feeding areas.", "They may grow to a larger size.", "They may migrate earlier in the year."), ev: "to change their calls, to leave important feeding areas", why: "Đoạn D nêu hai tác động: đổi tiếng kêu và rời khu kiếm ăn quan trọng.", kw: ["noise", "animals"] }),
        ]),
        group("multiple_choice", "Choose the correct letter, A, B or C.", [
          Q("What can researchers do with the pattern of whale calls?", "B", { choices: choices("Measure the depth of the ocean.", "Identify the species of whale.", "Predict the arrival of storms."), ev: "identify species from the pattern of their calls", why: "Đoạn B: dựa vào mẫu tiếng kêu để xác định loài.", kw: ["pattern", "calls"] }),
          Q("What do scientists emphasise about sound in paragraph F?", "C", { choices: choices("It should replace all visual methods.", "It is only useful for studying whales.", "It should be combined with other kinds of observation."), ev: "sound should be combined with other kinds of observation", why: "Đoạn F: nên kết hợp âm thanh với các hình thức quan sát khác.", kw: ["emphasise", "combined"] }),
        ]),
      ],
    },
  ],
});
