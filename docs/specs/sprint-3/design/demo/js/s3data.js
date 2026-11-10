/* Dữ liệu mẫu Sprint 3: từ, cụm, ý tưởng, bài ngữ pháp, bài chính tả. Tự viết, không chép nội dung có bản quyền. */
(function () {
  'use strict';
  var D = window.DATA, T = D.S3 = {};

  D.SCREENS = [
    ['#/ielts/vocab', 'Từ vựng · Thư viện'],
    ['#/ielts/vocab?q=zzz', 'Thư viện · không tìm thấy'],
    ['#/ielts/vocab?tab=decks', 'Từ vựng · Bộ từ'],
    ['#/ielts/vocab?tab=colloc', 'Từ vựng · Collocations'],
    ['#/ielts/vocab?tab=colloc&topic=env', 'Collocations · 1 chủ đề'],
    ['#/ielts/vocab?tab=phrasal', 'Từ vựng · Phrasal verbs'],
    ['#/ielts/vocab?tab=ideas', 'Từ vựng · Ý tưởng'],
    ['#/ielts/vocab?tab=ideas&rewrite=i1', 'Hộp Viết lại theo ý tôi'],
    ['#/ielts/vocab?tab=mine', 'Từ của tôi'],
    ['#/ielts/vocab?tab=mine&empty=1', 'Từ của tôi · rỗng'],
    ['#/ielts/vocab?tab=mine&add=one', 'Hộp Thêm từ · Một từ'],
    ['#/ielts/vocab?tab=mine&add=list', 'Hộp Thêm từ · Danh sách'],
    ['#/ielts/vocab?tab=mine&add=file', 'Hộp Thêm từ · Tải file'],
    ['#/ielts/vocab?tab=mine&edit=w4', 'Hộp Sửa nghĩa'],
    ['#/ielts/vocab?tab=mine&del=w4', 'Hộp Xoá từ'],
    ['#/ielts/vocab?srs=set', 'Cài đặt ôn tập'],
    ['#/ielts/vocab?srs=help', 'Ôn tập · giải thích (?)'],
    ['#/ielts/vocab/review?ex=flip', 'Phiên ôn · Thẻ lật'],
    ['#/ielts/vocab/review?ex=mc', 'Phiên ôn · Trắc nghiệm'],
    ['#/ielts/vocab/review?ex=type', 'Phiên ôn · Gõ từ'],
    ['#/ielts/vocab/review?ex=sentence', 'Phiên ôn · Đặt câu'],
    ['#/ielts/vocab/review?done=1', 'Phiên ôn · Hoàn thành'],
    ['#/ielts/vocab/review?empty=1', 'Phiên ôn · rỗng'],
    ['#/ielts/grammar', 'Ngữ pháp'],
    ['#/ielts/grammar/present-simple', 'Ngữ pháp · chủ đề'],
    ['#/ielts/grammar/present-simple/1', 'Ngữ pháp · bài học'],
    ['#/ielts/grammar/present-simple/1/practice', 'Ngữ pháp · màn luyện'],
    ['#/ielts/grammar/present-simple/1/practice?done=1', 'Ngữ pháp · tổng kết'],
    ['#/ielts/grammar/check', 'Tìm lỗ hổng · giới thiệu'],
    ['#/ielts/grammar/check/run', 'Tìm lỗ hổng · làm bài'],
    ['#/ielts/grammar/check/run?tierdone=1', 'Tìm lỗ hổng · xong tầng'],
    ['#/ielts/grammar/check/result?id=c1', 'Tìm lỗ hổng · bản đồ'],
    ['#/ielts/grammar/mistakes', 'Lỗi sai ngữ pháp'],
    ['#/ielts/grammar/mistakes?empty=1', 'Lỗi sai · rỗng'],
    ['#/ielts/dictation', 'Chính tả · danh sách'],
    ['#/ielts/dictation/d1?mode=full', 'Chính tả · Chép câu'],
    ['#/ielts/dictation/d1?mode=blanks', 'Chính tả · Điền từ'],
    ['#/ielts/dictation/d1?mode=full&audio=err', 'Chính tả · lỗi âm thanh'],
    ['#/ielts/dictation/d1?mode=full&dd=speed', 'Chính tả · chọn tốc độ'],
    ['#/ielts/dictation/d1?mode=full&set=1', 'Chính tả · Cài đặt tự phát lại'],
    ['#/ielts/dictation/d1?done=1', 'Chính tả · tổng kết'],
    ['#/toeic/vocab', 'TOEIC · Từ vựng (rỗng)'],
    ['#/toeic/grammar', 'TOEIC · Ngữ pháp (rỗng)'],
    ['#/toeic/dictation', 'TOEIC · Chính tả (rỗng)']
  ];

  T.TOPICS = ['Gia đình', 'Giáo dục', 'Công việc', 'Sức khoẻ', 'Môi trường', 'Công nghệ', 'Du lịch', 'Thực phẩm', 'Mua sắm', 'Thể thao', 'Nhà cửa', 'Xã hội'];
  // Số từ mỗi cấp trong thư viện (B2–C2 chưa có → "Sắp có")
  T.LEVELS = [['A1', 812], ['A2', 1604], ['B1', 2605], ['B2', 0], ['C1', 0], ['C2', 0]];

  // w: từ · lv: CEFR · pos · ipa · def (EN) · ex · vi · tp: chủ đề · f: biến thể
  function W(id, w, lv, pos, ipa, def, ex, vi, tp, f) { return { id: id, w: w, lv: lv, pos: pos, ipa: ipa, def: def, ex: ex, vi: vi, tp: tp, f: f || [] }; }
  T.WORDS = [
    W('l1', 'ability', 'A2', 'noun', '/əˈbɪl.ə.ti/', 'the skill or power to do something', 'She has the ability to explain hard ideas simply.', 'khả năng', 'Giáo dục', ['abilities']),
    W('l2', 'affect', 'B1', 'verb', '/əˈfekt/', 'to have an influence on someone or something', 'Air pollution affects children the most.', 'ảnh hưởng', 'Môi trường', ['affects', 'affected']),
    W('l3', 'afford', 'B1', 'verb', '/əˈfɔːd/', 'to have enough money to buy something', 'Many students cannot afford a car.', 'đủ khả năng chi trả', 'Mua sắm', ['afforded']),
    W('l4', 'apartment', 'A1', 'noun', '/əˈpɑːt.mənt/', 'a set of rooms for living in, on one floor of a building', 'They live in a small apartment.', 'căn hộ', 'Nhà cửa', ['apartments']),
    W('l5', 'balance', 'B1', 'noun', '/ˈbæl.əns/', 'a state where things have equal importance', 'It is hard to keep a balance between work and family.', 'sự cân bằng', 'Công việc'),
    W('l6', 'benefit', 'B1', 'noun', '/ˈben.ɪ.fɪt/', 'a good effect or advantage', 'Regular exercise has many health benefits.', 'lợi ích', 'Sức khoẻ', ['benefits']),
    W('l7', 'career', 'A2', 'noun', '/kəˈrɪər/', 'the jobs you do during your working life', 'He started his career as a teacher.', 'sự nghiệp', 'Công việc'),
    W('l8', 'climate', 'A2', 'noun', '/ˈklaɪ.mət/', 'the usual weather of a place', 'The climate here is hot and wet.', 'khí hậu', 'Môi trường'),
    W('l9', 'community', 'B1', 'noun', '/kəˈmjuː.nə.ti/', 'the people living in one area', 'The library is important for the local community.', 'cộng đồng', 'Xã hội'),
    W('l10', 'cousin', 'A1', 'noun', '/ˈkʌz.ən/', 'the child of your aunt or uncle', 'My cousin lives in Da Nang.', 'anh chị em họ', 'Gia đình', ['cousins']),
    W('l11', 'device', 'B1', 'noun', '/dɪˈvaɪs/', 'an object made for a special purpose', 'Children spend hours on electronic devices.', 'thiết bị', 'Công nghệ', ['devices']),
    W('l12', 'diet', 'A2', 'noun', '/ˈdaɪ.ət/', 'the food that you usually eat', 'A healthy diet includes fruit and vegetables.', 'chế độ ăn', 'Thực phẩm'),
    W('l13', 'distance', 'A2', 'noun', '/ˈdɪs.təns/', 'the amount of space between two places', 'The distance from my home to school is 5 km.', 'khoảng cách', 'Du lịch'),
    W('l14', 'earn', 'A2', 'verb', '/ɜːn/', 'to get money for work you do', 'She earns more than her brother.', 'kiếm (tiền)', 'Công việc', ['earns', 'earned']),
    W('l15', 'environment', 'B1', 'noun', '/ɪnˈvaɪ.rən.mənt/', 'the air, water and land where people, animals and plants live', 'We must protect the environment.', 'môi trường', 'Môi trường'),
    W('l16', 'equipment', 'B1', 'noun', '/ɪˈkwɪp.mənt/', 'the things needed for an activity', 'The gym has modern equipment.', 'thiết bị, dụng cụ', 'Thể thao'),
    W('l17', 'exercise', 'A1', 'noun', '/ˈek.sə.saɪz/', 'physical activity to stay healthy', 'I do exercise every morning.', 'tập thể dục', 'Sức khoẻ'),
    W('l18', 'experience', 'A2', 'noun', '/ɪkˈspɪə.ri.əns/', 'knowledge you get from doing something', 'Do you have any work experience?', 'kinh nghiệm', 'Công việc'),
    W('l19', 'feature', 'B1', 'noun', '/ˈfiː.tʃər/', 'a typical quality or important part of something', 'The new phone has many useful features.', 'đặc điểm, tính năng', 'Công nghệ', ['features']),
    W('l20', 'flight', 'A2', 'noun', '/flaɪt/', 'a journey in an aircraft', 'Our flight to Tokyo was delayed.', 'chuyến bay', 'Du lịch'),
    W('l21', 'healthy', 'A1', 'adjective', '/ˈhel.θi/', 'good for your health; not ill', 'Fresh vegetables are healthy.', 'khoẻ mạnh, lành mạnh', 'Sức khoẻ'),
    W('l22', 'improve', 'A2', 'verb', '/ɪmˈpruːv/', 'to make something better', 'Reading every day will improve your English.', 'cải thiện', 'Giáo dục', ['improves', 'improved']),
    W('l23', 'ingredient', 'B1', 'noun', '/ɪnˈɡriː.di.ənt/', 'one of the foods used to make a dish', 'Mix all the ingredients together.', 'nguyên liệu', 'Thực phẩm', ['ingredients']),
    W('l24', 'knowledge', 'B1', 'noun', '/ˈnɒl.ɪdʒ/', 'information and understanding you have', 'Teachers share their knowledge with students.', 'kiến thức', 'Giáo dục'),
    W('l25', 'neighbour', 'A2', 'noun', '/ˈneɪ.bər/', 'a person who lives near you', 'Our neighbours are very friendly.', 'hàng xóm', 'Nhà cửa', ['neighbours', 'neighbor']),
    W('l26', 'opportunity', 'B1', 'noun', '/ˌɒp.əˈtʃuː.nə.ti/', 'a chance to do something', 'Studying abroad is a great opportunity.', 'cơ hội', 'Giáo dục', ['opportunities']),
    W('l27', 'parent', 'A1', 'noun', '/ˈpeə.rənt/', 'a mother or father', 'My parents work in a hospital.', 'cha mẹ', 'Gia đình', ['parents']),
    W('l28', 'pollution', 'B1', 'noun', '/pəˈluː.ʃən/', 'damage to air, water or land by harmful things', 'Traffic causes a lot of air pollution.', 'ô nhiễm', 'Môi trường'),
    W('l29', 'price', 'A1', 'noun', '/praɪs/', 'the amount of money you pay for something', 'The price of food is going up.', 'giá', 'Mua sắm', ['prices']),
    W('l30', 'reduce', 'B1', 'verb', '/rɪˈdʒuːs/', 'to make something smaller in size or amount', 'We should reduce plastic waste.', 'giảm', 'Môi trường', ['reduces', 'reduced']),
    W('l31', 'research', 'B1', 'noun', '/rɪˈsɜːtʃ/', 'careful study to find new facts', 'Research shows that sleep helps memory.', 'nghiên cứu', 'Giáo dục'),
    W('l32', 'society', 'B1', 'noun', '/səˈsaɪ.ə.ti/', 'people living together in a country', 'Technology has changed modern society.', 'xã hội', 'Xã hội'),
    W('l33', 'team', 'A1', 'noun', '/tiːm/', 'a group of people who play or work together', 'Our team won the match.', 'đội', 'Thể thao', ['teams']),
    W('l34', 'tourist', 'A2', 'noun', '/ˈtʊə.rɪst/', 'a person who travels for pleasure', 'Hoi An is popular with tourists.', 'khách du lịch', 'Du lịch', ['tourists']),
    W('l35', 'traffic', 'A2', 'noun', '/ˈtræf.ɪk/', 'the cars and other vehicles on a road', 'The traffic is terrible in the morning.', 'giao thông', 'Xã hội'),
    W('l36', 'volunteer', 'B1', 'noun', '/ˌvɒl.ənˈtɪər/', 'a person who works without being paid', 'Volunteers cleaned the beach.', 'tình nguyện viên', 'Xã hội', ['volunteers'])
  ];

  // Bộ từ tự sinh: cấp × chủ đề, ≤ 50 từ
  T.DECKS = [
    { id: 'k1', lv: 'A1', tp: 'Gia đình', n: 38, known: 38, learning: 0 },
    { id: 'k2', lv: 'A1', tp: 'Nhà cửa', n: 45, known: 12, learning: 9 },
    { id: 'k3', lv: 'A1', tp: 'Sức khoẻ', n: 41, known: 0, learning: 6 },
    { id: 'k4', lv: 'A2', tp: 'Công việc', n: 50, known: 4, learning: 10 },
    { id: 'k5', lv: 'A2', tp: 'Du lịch', n: 47, known: 0, learning: 0 },
    { id: 'k6', lv: 'A2', tp: 'Thực phẩm', n: 44, known: 0, learning: 0 },
    { id: 'k7', lv: 'B1', tp: 'Môi trường', n: 50, known: 0, learning: 3 },
    { id: 'k8', lv: 'B1', tp: 'Giáo dục', n: 50, known: 0, learning: 0 },
    { id: 'k9', lv: 'B1', tp: 'Công nghệ', n: 49, known: 0, learning: 0 },
    { id: 'k10', lv: 'B1', tp: 'Xã hội', n: 50, known: 0, learning: 0 }
  ];

  T.COLLOC = [
    { id: 'env', name: 'Môi trường', keys: ['pollution', 'climate', 'waste'], n: 20, known: 3, learning: 4 },
    { id: 'edu', name: 'Giáo dục', keys: ['knowledge', 'skill', 'exam'], n: 20, known: 0, learning: 2 },
    { id: 'work', name: 'Công việc', keys: ['career', 'salary', 'balance'], n: 20, known: 0, learning: 0 },
    { id: 'health', name: 'Sức khoẻ', keys: ['diet', 'exercise', 'stress'], n: 20, known: 0, learning: 0 },
    { id: 'tech', name: 'Công nghệ', keys: ['device', 'online', 'data'], n: 20, known: 0, learning: 0 },
    { id: 'travel', name: 'Du lịch', keys: ['tourist', 'flight', 'culture'], n: 20, known: 0, learning: 0 }
  ];
  T.COLLOC_ITEMS = {
    env: [
      ['reduce pollution', 'giảm ô nhiễm', 'Cities should reduce pollution by improving public transport.'],
      ['climate change', 'biến đổi khí hậu', 'Climate change is one of the biggest problems today.'],
      ['renewable energy', 'năng lượng tái tạo', 'Many countries invest in renewable energy.'],
      ['protect the environment', 'bảo vệ môi trường', 'Everyone has a duty to protect the environment.'],
      ['plastic waste', 'rác thải nhựa', 'Plastic waste ends up in the ocean.'],
      ['carbon emissions', 'khí thải carbon', 'Cars produce large carbon emissions.'],
      ['natural resources', 'tài nguyên thiên nhiên', 'We are using natural resources too quickly.'],
      ['take action', 'hành động', 'Governments must take action now.']
    ]
  };

  // t: sep (Tách được) · insep (Không tách được) · intr (Không tân ngữ) · use: write | speak · formal: từ trang trọng
  T.PHRASAL = [
    { p: 'carry out', pt: 'out', t: 'sep', use: 'write', vi: 'tiến hành', ex: 'Scientists carried out a study on sleep.', tp: 'Giáo dục' },
    { p: 'find out', pt: 'out', t: 'sep', use: 'speak', formal: 'discover', vi: 'tìm ra', ex: 'I found out the shop was closed.', tp: 'Xã hội' },
    { p: 'set up', pt: 'up', t: 'sep', use: 'write', vi: 'thành lập', ex: 'The city set up a recycling programme.', tp: 'Môi trường' },
    { p: 'give up', pt: 'up', t: 'sep', use: 'speak', formal: 'quit', vi: 'từ bỏ', ex: 'He gave up smoking last year.', tp: 'Sức khoẻ' },
    { p: 'cut down on', pt: 'down', t: 'insep', use: 'speak', formal: 'reduce', vi: 'cắt giảm', ex: 'I am trying to cut down on sugar.', tp: 'Sức khoẻ' },
    { p: 'deal with', pt: 'with', t: 'insep', use: 'write', vi: 'giải quyết', ex: 'Governments must deal with traffic problems.', tp: 'Xã hội' },
    { p: 'look after', pt: 'after', t: 'insep', use: 'speak', formal: 'take care of', vi: 'chăm sóc', ex: 'She looks after her grandparents.', tp: 'Gia đình' },
    { p: 'rely on', pt: 'on', t: 'insep', use: 'write', vi: 'dựa vào', ex: 'Many people rely on public transport.', tp: 'Xã hội' },
    { p: 'grow up', pt: 'up', t: 'intr', use: 'speak', formal: 'be raised', vi: 'lớn lên', ex: 'I grew up in a small village.', tp: 'Gia đình' },
    { p: 'break down', pt: 'down', t: 'intr', use: 'speak', formal: 'stop working', vi: 'hỏng', ex: 'Our car broke down on the highway.', tp: 'Du lịch' },
    { p: 'stand out', pt: 'out', t: 'intr', use: 'write', vi: 'nổi bật', ex: 'Her essay stood out from the rest.', tp: 'Giáo dục' },
    { p: 'go up', pt: 'up', t: 'intr', use: 'speak', formal: 'increase', vi: 'tăng', ex: 'Prices went up last month.', tp: 'Mua sắm' }
  ];

  T.IDEAS = [
    { id: 'it', name: 'Trẻ em và công nghệ', kind: 't2', q: 'Children today spend too much time on devices. Do the advantages outweigh the disadvantages?', items: [
      { id: 'i1', side: 'for', claim: 'Devices give children quick access to learning materials.', band: 6.5, why: 'Nêu lợi ích cụ thể, có ví dụ đo được.', ex: 'Online lessons let rural students watch the same lectures as city students.', vi: 'Thiết bị giúp trẻ tiếp cận tài liệu học nhanh.' },
      { id: 'i2', side: 'for', claim: 'Digital skills are necessary for future careers.', band: 7, why: 'Nối hiện tại với hệ quả dài hạn.', ex: 'Most office jobs now require basic computer skills.', vi: 'Kỹ năng số cần cho nghề nghiệp sau này.' },
      { id: 'i3', side: 'against', claim: 'Too much screen time harms sleep and eyesight.', band: 6.5, why: 'Hệ quả sức khoẻ rõ, dễ có bằng chứng.', ex: 'Children who use phones before bed often sleep less.', vi: 'Nhìn màn hình nhiều hại giấc ngủ và mắt.' },
      { id: 'i4', side: 'against', claim: 'Children spend less time playing outside with friends.', band: 6, why: 'Nêu tác động xã hội, nên thêm ví dụ.', ex: 'Parks are emptier after school than ten years ago.', vi: 'Trẻ ít ra ngoài chơi với bạn hơn.' }
    ] },
    { id: 'ip', name: 'Ô nhiễm ở thành phố', kind: 'p3', q: 'What can cities do to reduce pollution?', items: [
      { id: 'i5', side: 'for', claim: 'Better public transport takes cars off the road.', band: 6.5, why: 'Giải pháp cụ thể, nêu cơ chế.', ex: 'Metro lines in big cities carry millions of people a day.', vi: 'Giao thông công cộng tốt giảm xe cá nhân.' },
      { id: 'i6', side: 'against', claim: 'Banning cars would hurt small businesses.', band: 6, why: 'Phản biện hợp lý, nên nêu ai bị ảnh hưởng.', ex: 'Shop owners need vans to deliver goods.', vi: 'Cấm xe sẽ ảnh hưởng tiểu thương.' }
    ] }
  ];

  // Từ đã lưu. m: nghĩa riêng (null = dùng nghĩa thư viện) · lib: id thư viện · due: số ngày tới lần ôn (null = mới, chưa có thẻ)
  T.MINE = [
    { id: 'w1', lib: 'l28', kind: 'word', src: 'library', srcTitle: 'Thư viện', due: 0, state: 'learning' },
    { id: 'w2', lib: 'l15', kind: 'word', src: 'library', srcTitle: 'Thư viện', due: 0, state: 'learning' },
    { id: 'w3', lib: 'l30', kind: 'word', src: 'library', srcTitle: 'Thư viện', due: 3, state: 'learning' },
    { id: 'w4', lib: 'l6', kind: 'word', src: 'reading', srcTitle: 'Đọc · Test 1', due: 0, state: 'learning' },
    { id: 'w5', text: 'urban farming', kind: 'collocation', m: 'nông nghiệp đô thị', src: 'reading', srcTitle: 'Đọc · Test 1', due: null },
    { id: 'w6', text: 'complement', kind: 'word', m: 'bổ sung', src: 'reading', srcTitle: 'Đọc · Test 1', due: null },
    { id: 'w7', lib: 'l13', kind: 'word', src: 'listening', srcTitle: 'Nghe · Test 1', due: 1, state: 'learning' },
    { id: 'w8', text: 'reduce pollution', kind: 'collocation', m: 'giảm ô nhiễm', src: 'library', srcTitle: 'Collocations · Môi trường', due: 25, state: 'known' },
    { id: 'w9', text: 'cut down on', kind: 'phrasal', m: 'cắt giảm', src: 'library', srcTitle: 'Phrasal verbs', due: null },
    { id: 'w10', text: 'sustainable', kind: 'word', m: null, src: 'manual', srcTitle: 'Tự thêm', due: null },
    { id: 'w11', lib: 'l23', kind: 'word', src: 'dictation', srcTitle: 'Chính tả · Ở chợ', due: null },
    { id: 'w12', lib: 'l4', kind: 'word', src: 'deck', srcTitle: 'Bộ từ · A1 Nhà cửa', due: 40, state: 'known' },
    { id: 'w13', lib: 'l25', kind: 'word', src: 'deck', srcTitle: 'Bộ từ · A1 Nhà cửa', due: 0, state: 'learning' },
    { id: 'w14', text: 'commute', kind: 'word', m: 'đi lại (đi làm hằng ngày)', src: 'import', srcTitle: 'Tự thêm', due: null }
  ];
  T.SOURCES = [['all', 'Tất cả'], ['library', 'Thư viện'], ['deck', 'Bộ từ'], ['reading', 'Đọc'], ['listening', 'Nghe'], ['writing', 'Viết'], ['speaking', 'Nói'], ['dictation', 'Chính tả'], ['manual', 'Tự thêm']];

  // Mẫu file nhập (F2 Tải file)
  T.FILES = {
    anki: { name: 'anki-ielts.txt', sep: 'tab', lines: ['# Anki export', 'pollution\tô nhiễm', 'commute\tđi lại hằng ngày', 'resilient\tkiên cường', '<b>crucial</b>\tquan trọng', '', 'benefit\tlợi ích'] },
    quizlet: { name: 'quizlet.csv', sep: ',', lines: ['habitat,môi trường sống', 'diet,chế độ ăn', 'reluctant,miễn cưỡng'] },
    big: { name: 'tu-vung-lon.csv', sep: ',', count: 501 }
  };

  // ═══ Ngữ pháp ═══
  function tp(id, en, vi, lessons, done, mastered) { return { id: id, en: en, vi: vi, lessons: lessons, done: done || 0, mastered: !!mastered }; }
  T.TIERS = [
    { id: 'a', name: 'A1–A2', band: '< 4.0', sets: 4, topics: [
      tp('to-be', 'To be & There is/are', 'Động từ to be', 3, 3, true), tp('present-simple', 'Present Simple', 'Hiện tại đơn', 3, 1), tp('present-continuous', 'Present Continuous', 'Hiện tại tiếp diễn', 3), tp('past-simple', 'Past Simple', 'Quá khứ đơn', 3),
      tp('nouns', 'Nouns & Plurals', 'Danh từ số nhiều', 2), tp('articles-basic', 'Articles', 'Mạo từ', 2), tp('pronouns', 'Pronouns & Possessives', 'Đại từ, sở hữu', 2), tp('can', "Can/Can't", 'Can / Can\'t', 2),
      tp('prep-time-place', 'Prepositions of Time & Place', 'Giới từ thời gian, nơi chốn', 2), tp('questions', 'Question Forms', 'Câu hỏi', 2), tp('comparatives', 'Comparatives & Superlatives', 'So sánh', 2), tp('going-to-will', 'Going to & Will', 'Going to và Will', 2)] },
    { id: 'b', name: 'Nền tảng', band: '4.0–6.0', sets: 7, topics: [
      tp('present-tenses', 'Present Tenses', 'Các thì hiện tại', 3), tp('past-tenses', 'Past Tenses', 'Các thì quá khứ', 3), tp('present-perfect', 'Present Perfect', 'Hiện tại hoàn thành', 3), tp('countable', 'Countable & Uncountable', 'Đếm được, không đếm được', 2),
      tp('articles', 'Articles & Determiners', 'Mạo từ, từ hạn định', 3), tp('adj-adv', 'Adjectives & Adverbs', 'Tính từ, trạng từ', 2), tp('sva', 'Subject–Verb Agreement', 'Hoà hợp chủ ngữ – động từ', 2), tp('passive', 'Passive Voice', 'Câu bị động', 3),
      tp('sentence-types', 'Sentence Types & Punctuation', 'Loại câu, dấu câu', 2), tp('verb-forms', 'Verb Forms', 'Dạng động từ', 2)] },
    { id: 'c', name: 'Phát triển', band: '6.5–7', sets: 5, sample: 'conditionals', topics: [
      tp('future', 'Future Tenses', 'Các thì tương lai', 0), tp('past-perfect', 'Past Perfect', 'Quá khứ hoàn thành', 0), tp('modal-ability', 'Modals: Ability', 'Động từ khuyết thiếu: khả năng', 0), tp('modal-obligation', 'Modals: Obligation', 'Động từ khuyết thiếu: bắt buộc', 0),
      tp('conditionals', 'Conditionals', 'Câu điều kiện', 1), tp('verb-patterns', 'Verb Patterns', 'Mẫu động từ', 0), tp('relative', 'Relative Clauses', 'Mệnh đề quan hệ', 0), tp('comparing', 'Comparing & Contrasting', 'So sánh, đối chiếu', 0),
      tp('prepositions', 'Prepositions', 'Giới từ', 0), tp('complex', 'Complex Sentences', 'Câu phức', 0), tp('academic-passive', 'Academic Passive', 'Bị động học thuật', 0), tp('cohesion', 'Cohesion & Reference', 'Liên kết, quy chiếu', 0)] },
    { id: 'd', name: 'Nâng cao', band: '7.5+', sets: 2, topics: [
      tp('cond-adv', 'Conditionals Advanced', 'Câu điều kiện nâng cao', 0), tp('nominalization', 'Nominalization', 'Danh từ hoá', 1), tp('reported', 'Reported Speech', 'Câu tường thuật', 0),
      tp('inversion', 'Inversion & Fronting', 'Đảo ngữ', 0), tp('cleft', 'Cleft & Emphatic', 'Câu chẻ, nhấn mạnh', 0), tp('hedging', 'Hedging', 'Nói giảm, rào đón', 0)] }
  ];
  T.LESSONS = { 'present-simple': [
    { n: 1, en: 'Habits and facts', vi: 'Thói quen và sự thật', focus: 'Dùng Present Simple cho thói quen, lịch trình và sự thật chung.', state: 'doing', at: 7 },
    { n: 2, en: 'Negatives and questions', vi: 'Phủ định và câu hỏi', focus: "do/does + not, Do/Does … ?", state: 'new' },
    { n: 3, en: 'Third person -s', vi: 'Thêm -s ngôi thứ ba', focus: 'he/she/it + V-s/es', state: 'soon' }
  ] };
  // Bài luyện mẫu (A1–A2: 20 câu, 5 mỗi dạng). k: pick (Nhận diện) · fill (Điền từ) · fix (Sửa lỗi) · trans (Biến đổi câu)
  function G(k, q, a, opts, ex) { return { k: k, q: q, a: a, opts: opts, ex: ex }; }
  T.PRACTICE = [
    G('pick', 'My sister ___ in a bank.', 'B', ['work', 'works', 'is work', 'working'], 'Chủ ngữ ngôi thứ ba số ít (my sister) → động từ thêm -s.'),
    G('pick', 'Water ___ at 100°C.', 'A', ['boils', 'boil', 'is boiling', 'boiled'], 'Sự thật chung → Present Simple.'),
    G('pick', 'They ___ to school by bus every day.', 'C', ['goes', 'is going', 'go', 'gone'], '"every day" = thói quen; chủ ngữ số nhiều → V nguyên mẫu.'),
    G('pick', 'The train ___ at 7 a.m. tomorrow.', 'D', ['leave', 'is leave', 'leaving', 'leaves'], 'Lịch trình cố định → Present Simple dù nói về tương lai.'),
    G('pick', 'He usually ___ coffee in the morning.', 'A', ['drinks', 'drink', 'drinking', 'is drink'], 'usually + Present Simple; he → drinks.'),
    G('fill', 'She ___ (watch) TV every evening.', ['watches'], null, 'Động từ tận cùng -ch → thêm -es.'),
    G('fill', 'My parents ___ (live) in Hue.', ['live'], null, 'Chủ ngữ số nhiều → không thêm -s.'),
    G('fill', 'The shop ___ (open) at 9 a.m.', ['opens'], null, 'Lịch cố định, ngôi thứ ba số ít → opens.'),
    G('fill', 'He ___ (study) English on Mondays.', ['studies'], null, 'Phụ âm + y → bỏ y thêm -ies.'),
    G('fill', 'We ___ (not / like) spicy food.', ["don't like", 'do not like'], null, 'Phủ định với We → do not + V.'),
    G('fix', 'She go to work by bike.', ['She goes to work by bike.'], null, 'She → goes.'),
    G('fix', 'My brother don\'t eat meat.', ["My brother doesn't eat meat.", 'My brother does not eat meat.'], null, 'Ngôi thứ ba số ít → doesn\'t.'),
    G('fix', 'The sun rises in the east.', ['__ok__'], null, 'Câu đã đúng: sự thật chung, rises.'),
    G('fix', 'Does he works here?', ['Does he work here?'], null, 'Sau Does dùng V nguyên mẫu.'),
    G('fix', 'Cats likes fish.', ['Cats like fish.'], null, 'Cats số nhiều → like.'),
    G('trans', 'He plays tennis. (→ phủ định)', ["He doesn't play tennis.", 'He does not play tennis.'], null, 'doesn\'t + V nguyên mẫu.'),
    G('trans', 'They live near the sea. (→ câu hỏi)', ['Do they live near the sea?'], null, 'Do + chủ ngữ + V?'),
    G('trans', 'I am always late. (→ dùng "never" thay "always")', ['I am never late.'], null, 'never đứng sau to be.'),
    G('trans', 'She has breakfast at 7. (→ hỏi "What time")', ['What time does she have breakfast?'], null, 'What time + does + S + V?'),
    G('trans', 'The museum opens on Sundays. (→ phủ định)', ["The museum doesn't open on Sundays.", 'The museum does not open on Sundays.'], null, 'doesn\'t open.')
  ];
  T.KIND = { pick: 'Nhận diện', fill: 'Điền từ', fix: 'Sửa lỗi', trans: 'Biến đổi câu' };

  // Tìm lỗ hổng: tầng A1–A2, mỗi bài 1 câu (mẫu 10 câu)
  T.CHECK = [
    ['To be', 'There ___ two books on the table.', ['is', 'are', 'be', 'am'], 1],
    ['Present Simple', 'He ___ football on Sundays.', ['play', 'playing', 'plays', 'is play'], 2],
    ['Present Continuous', 'Look! It ___ .', ['rains', 'is raining', 'rain', 'rained'], 1],
    ['Past Simple', 'We ___ to Hanoi last year.', ['go', 'goes', 'gone', 'went'], 3],
    ['Nouns & Plurals', 'I bought three ___ .', ['box', 'boxs', 'boxes', 'boxies'], 2],
    ['Articles', 'She is ___ engineer.', ['a', 'an', 'the', '—'], 1],
    ['Pronouns', 'This bag is ___ .', ['my', 'me', 'mine', 'I'], 2],
    ["Can/Can't", 'She ___ swim very well.', ['can', 'cans', 'can to', 'is can'], 0],
    ['Prepositions', 'The meeting is ___ Monday.', ['in', 'at', 'on', 'by'], 2],
    ['Comparatives', 'This road is ___ than that one.', ['long', 'longer', 'more long', 'longest'], 1]
  ];
  T.CHECK_RESULT = { tier: 'A1–A2 → Nền tảng', right: 17, total: 22, fix: 5, mastered: 7,
    start: ['Present Simple', 'Bài 2 · Phủ định và câu hỏi', 'present-simple'],
    rows: [['To be & There is/are', [1, 1, 1]], ['Present Simple', [1, 0, 1]], ['Present Continuous', [1, 1, 1]], ['Past Simple', [1, 1, 0]], ['Articles', [1, 1]], ['Pronouns & Possessives', [1, 1]], ['Present Perfect', [0, 1, 0]], ['Passive Voice', [1, 1, -1]], ['Countable & Uncountable', [1, 0]], ['Articles & Determiners', [-1, -1, -1]]] };

  T.MISTAKES = [
    { tp: 'Present Simple', lesson: 'Bài 1 · Thói quen và sự thật', k: 'fill', q: 'He ___ (study) English on Mondays.', you: 'studys', a: 'studies', ex: 'Phụ âm + y → bỏ y thêm -ies.', times: 2 },
    { tp: 'Present Simple', lesson: 'Bài 1 · Thói quen và sự thật', k: 'fix', q: "My brother don't eat meat.", you: "My brother don't eats meat.", a: "My brother doesn't eat meat.", ex: "Ngôi thứ ba số ít → doesn't + V nguyên mẫu.", times: 1 },
    { tp: 'Present Simple', lesson: 'Bài 1 · Thói quen và sự thật', k: 'pick', q: 'The train ___ at 7 a.m. tomorrow.', you: 'B. is leave', a: 'D. leaves', ex: 'Lịch trình cố định → Present Simple.', times: 1 },
    { tp: 'To be & There is/are', lesson: 'Bài 2 · There is / There are', k: 'pick', q: 'There ___ a lot of people here.', you: 'A. is', a: 'B. are', ex: 'people là số nhiều → are.', times: 1 },
    { tp: 'Luyện tập tổng hợp', lesson: 'A1–A2 · Bộ 1', k: 'trans', q: 'She has breakfast at 7. (→ hỏi "What time")', you: 'What time she has breakfast?', a: 'What time does she have breakfast?', ex: 'What time + does + S + V?', times: 1 }
  ];

  // ═══ Chính tả ═══
  var DTP = ['Ở chợ', 'Gia đình tôi', 'Đi làm', 'Thời tiết', 'Kỳ nghỉ', 'Trường học', 'Nấu ăn', 'Thể thao', 'Thành phố', 'Sức khoẻ'];
  T.DICT = [];
  ['A1', 'A2', 'B1'].forEach(function (lv, li) {
    DTP.forEach(function (n, i) { T.DICT.push({ id: 'd' + (li * 10 + i + 1), name: n, lv: lv, tp: T.TOPICS[i % 12], n: 8, dur: (li + 1) * 40 + i * 3, done: li === 0 && i === 0 ? 3 : li === 0 && i === 1 ? 8 : 0, last: li === 0 && i === 1 ? 92 : null }); });
  });
  T.DICT[0].name = 'Ở chợ';
  // k: chỉ số từ khoá cho chế độ Điền từ · vi: bản dịch
  T.SENT = [
    { s: 'I go to the market every Saturday.', k: [1, 4], vi: 'Tôi đi chợ mỗi thứ Bảy.' },
    { s: 'The fruit here is fresh and cheap.', k: [1, 5, 7], vi: 'Trái cây ở đây tươi và rẻ.' },
    { s: 'A kilo of mangoes costs ten dollars.', k: [3, 4, 5], vi: 'Một ký xoài giá mười đô la.' },
    { s: 'Can I pay by card, please?', k: [2, 4], vi: 'Tôi trả bằng thẻ được không?' },
    { s: 'The seller gives me a small discount.', k: [1, 6], vi: 'Người bán giảm giá cho tôi một chút.' },
    { s: 'I need some ingredients for dinner.', k: [3, 5], vi: 'Tôi cần vài nguyên liệu cho bữa tối.' },
    { s: 'The market closes at noon on Sundays.', k: [2, 4, 6], vi: 'Chợ đóng cửa lúc trưa vào Chủ nhật.' },
    { s: 'We carry everything home in a basket.', k: [1, 6], vi: 'Chúng tôi mang mọi thứ về nhà trong giỏ.' }
  ];
  T.NUM = { ten: '10', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9' };

  T.SEED = {
    tab: 'library',
    mine: T.MINE.map(function (x) { return Object.assign({}, x); }),
    saved: { l28: 'w1', l15: 'w2', l30: 'w3', l6: 'w4', l13: 'w7', l23: 'w11', l4: 'w12', l25: 'w13' },
    savedColloc: { 'reduce pollution': 1 },
    myIdeas: [],
    srs: { mode: 'mix', size: 40, ex: ['flip', 'mc', 'type'] },
    lang: 'vi',           // Công tắc giải thích bài ngữ pháp
    gdone: {},            // câu đã đúng lần đầu: 'topic/lesson:i'
    fixed: {},            // lỗi đã sửa
    dict: {}              // 'd1' → {at: câu đang làm}
  };
  D.SEED.s3 = T.SEED;
})();
