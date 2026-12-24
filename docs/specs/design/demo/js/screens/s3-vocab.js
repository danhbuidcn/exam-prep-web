/* Phân hệ S3 · Từ vựng (docs/specs/sprint-3: F1 trang Từ vựng, F2 Từ của tôi, F3 Ôn, F9 Nhóm từ + mục từ). Màn: tài liệu docs/specs/design/screens/s3-vocab.md.
   Route (tiền tố /ielts/vocab):
     ?tab=groups|review|mine|lib   trang Từ vựng (groups: ?type=all|root|topic|family|collocation|synonym · ?soon=1 mở sẵn mục Sắp có)
     /root/pend                    tổng quan gốc -pend-/-pens- (gốc to ở giữa + bảng 14 từ)
     /group/<id>?step=hook|passage|card|contrast|match|fill|coll|form|listen|recall|write|done[&i=n]   phiên học nhóm (màn làm bài)
     /word/<từ>                    mục từ đầy đủ (Thư viện)
     /review?kind=review|new       ôn bằng câu ngữ cảnh; kind=new = phiên học nhóm tiếp theo (từ Đường học: &from=road&node=…)
   Tham số xem trước (chụp ảnh): r=ok|bad (đã trả lời) · state=loading|error|empty · q=<tìm> · more=1.
   Mọi class CSS bắt đầu bằng "s3v-" (css/s3-vocab.css). Nội dung mục từ do Claude tự viết (learner's-dictionary), không chép Oxford/Cambridge. */
(function () {
  'use strict';
  var ID = 's3-vocab', PRE = 's3v';
  var store = function () { return EP.api().store(ID); };

  // ═══ Dữ liệu mẫu ═══
  // Mục từ. parts = [[chữ, 'r' gốc | 'a' tiền tố/hậu tố, nghĩa]] · why = vì sao ra nghĩa · memo = nguồn gốc chỉ là mẹo nhớ.
  // Trong ví dụ: *từ* = từ khoá (tô đỏ). fam = [[từ, loại]] · vs = so sánh · mis = lỗi hay gặp · take = ghi nhớ.
  var W = {};
  function def(id, o) { o.id = id; W[id] = o; }
  var ROOT_NOTE = 'Gốc Latin: pendere = treo, cân; pensare = cân nhắc. Tiền tố, hậu tố và nghĩa "vì sao" do Claude tự viết cho người học.';

  // ── Gốc -pend-/-pens- · nhóm 1: treo ──
  def('pending', { pos: 'adj', cefr: 'B2', ipa: '/ˈpendɪŋ/', us: '/ˈpendɪŋ/', core: 1,
    parts: [['pend', 'r', 'treo'], ['ing', 'a', 'đang']],
    why: 'pend = treo, -ing = đang. Việc gì đó "đang treo" ở đó: chưa quyết xong, chưa giải quyết.',
    def: 'waiting to be decided or settled', vi: 'đang chờ xử lý, chưa giải quyết',
    idea: 'pending = còn treo đó, chưa chốt.', scene: 'Một tờ đơn nằm trên bàn, chưa ai ký.',
    ex: [['My visa application is still *pending*, so I cannot book a flight.', 'Đơn xin visa của tôi vẫn đang chờ xử lý nên tôi chưa đặt vé được.'], ['The payment will stay *pending* until the bank confirms it.', 'Khoản thanh toán sẽ ở trạng thái chờ cho đến khi ngân hàng xác nhận.']],
    col: ['pending approval', 'a pending case', 'remain pending', 'the decision is pending'],
    fam: [['pend', 'v'], ['pending', 'adj'], ['suspend', 'v']],
    mis: { w: 'pending of approval', r: 'pending approval', n: 'pending đứng ngay trước danh từ, không cần "of".' },
    take: 'pending = "còn treo", chưa chốt.' });
  def('pendant', { pos: 'n', cefr: 'C1', ipa: '/ˈpendənt/', us: '/ˈpendənt/', core: 0,
    parts: [['pend', 'r', 'treo'], ['ant', 'a', 'vật làm việc đó']],
    why: 'pend = treo; -ant tạo danh từ chỉ vật làm việc đó. Vật cứ "treo lủng lẳng" trên sợi dây là mặt dây chuyền.',
    def: 'a piece of jewellery that hangs from a chain around the neck', vi: 'mặt dây chuyền, mề đay',
    idea: 'pendant = vật treo trên cổ.', scene: 'Một chiếc lá bạc nhỏ đung đưa trước ngực.',
    ex: [['She wore a silver *pendant* in the shape of a leaf.', 'Cô ấy đeo mặt dây chuyền bạc hình chiếc lá.'], ['He lost the *pendant* his grandmother gave him.', 'Anh ấy làm mất mặt dây chuyền bà tặng.']],
    col: ['a silver pendant', 'a heart-shaped pendant', 'wear a pendant'],
    vs: { w: 'pending', a: 'a gold *pendant* (mặt dây chuyền)', b: 'a *pending* order (đơn hàng đang chờ)', note: 'Hai từ đọc gần giống nhau, nhưng pendant là danh từ (vật), pending là tính từ (trạng thái).' },
    take: 'pendant = vật treo; chỉ cần nhận ra khi đọc.' });
  def('pendulum', { pos: 'n', cefr: 'C1', ipa: '/ˈpendjələm/', us: '/ˈpendʒələm/', core: 0, memo: 1,
    parts: [['pend', 'r', 'treo'], ['ulum', 'a', 'vật nhỏ']],
    why: 'pend = treo. Vật treo đung đưa qua lại là con lắc. Phần -ulum: mẹo nhớ "vật nhỏ", không chắc từ nguyên.',
    def: 'a weight hanging from a fixed point that swings back and forth, often in a clock', vi: 'con lắc',
    idea: 'pendulum = vật treo đung đưa.', scene: 'Quả lắc đồng hồ gõ nhịp sau lớp kính.',
    ex: [['The *pendulum* of the old clock swings once every second.', 'Con lắc của chiếc đồng hồ cũ đung đưa mỗi giây một lần.'], ['Public opinion often swings like a *pendulum*.', 'Dư luận thường đung đưa như một con lắc.']],
    ext: { a: 'con lắc đồng hồ', b: 'xu hướng đổi chiều qua lại (nghĩa bóng)', ex: 'The *pendulum* has swung back towards traditional education.', exVi: 'Con lắc đã xoay lại về phía giáo dục truyền thống.' },
    col: ['swing like a pendulum', 'the pendulum swings back', 'a pendulum clock'],
    take: 'pendulum = vật treo, đung đưa; nghĩa bóng = xu hướng đổi chiều.' });
  def('suspend', { pos: 'v', cefr: 'B2', ipa: '/səˈspend/', us: '/səˈspend/', core: 1,
    parts: [['sus', 'a', 'dưới (dạng của sub-)'], ['pend', 'r', 'treo']],
    why: 'sus- (dưới) + pend (treo) = treo lơ lửng bên dưới. Cái gì bị treo lơ lửng thì không chạy tiếp được: tạm dừng, rồi đình chỉ.',
    def: 'to stop something for a period of time, or to stop a person from working or studying for a time', vi: 'đình chỉ, tạm hoãn; treo lơ lửng',
    idea: 'suspend = treo lại, không cho chạy tiếp (tạm thời).', scene: 'Chiếc đèn xanh bị treo giữa không trung, xe không đi tiếp được.',
    pat: 'suspend sth · be suspended from sth',
    ex: [['The school *suspended* him for a week after the fight.', 'Trường đình chỉ học của cậu ấy một tuần sau vụ đánh nhau.'], ['Flights were *suspended* because of the typhoon.', 'Các chuyến bay bị hoãn vì bão.']],
    ext: { a: 'treo lơ lửng (vật)', b: 'tạm dừng một việc / đình chỉ một người', ex: 'The company *suspended* its service for repairs.', exVi: 'Công ty tạm ngừng dịch vụ để sửa chữa.' },
    col: ['suspend flights', 'suspend a service', 'be suspended from school', 'a suspended sentence'],
    fam: [['suspend', 'v'], ['suspension', 'n'], ['suspended', 'adj']],
    mis: { w: 'He was suspended to school.', r: 'He was suspended from school.', n: 'bị đình chỉ khỏi nơi nào dùng from.' },
    take: 'suspend = treo lại, dừng tạm thời.' });
  def('suspension', { pos: 'n', cefr: 'C1', ipa: '/səˈspenʃən/', us: '/səˈspenʃən/', core: 0,
    parts: [['sus', 'a', 'dưới'], ['pens', 'r', 'treo (pend → pens)'], ['ion', 'a', 'sự…']],
    why: '-ion biến động từ thành danh từ: sự đình chỉ. Chú ý gốc đổi pend → pens: chữ d thành s trước -ion (cũng như trong expensive, compensation).',
    def: 'the act of stopping something for a time, or a period when someone is not allowed to work or study', vi: 'sự đình chỉ, sự tạm hoãn',
    idea: 'suspend (làm) → suspension (sự việc đó).', scene: 'Tấm thông báo "Tạm ngừng hoạt động" dán trước cửa.',
    ex: [['The *suspension* of the train service lasted three days.', 'Việc tạm ngừng tàu kéo dài ba ngày.'], ['The footballer received a two-match *suspension*.', 'Cầu thủ bị treo giò hai trận.']],
    col: ['a temporary suspension', 'suspension of a service', 'face suspension'],
    fam: [['suspend', 'v'], ['suspension', 'n']],
    take: 'pend → pens: gốc đổi chữ cuối khi thêm -ion, -ive, -ate.' });
  def('depend', { pos: 'v', cefr: 'B1', ipa: '/dɪˈpend/', us: '/dɪˈpend/', core: 1,
    parts: [['de', 'a', 'từ trên xuống'], ['pend', 'r', 'treo']],
    why: 'de- (từ trên xuống) + pend (treo) = treo lủng lẳng vào một thứ khác. Cái gì treo vào thứ khác thì sống nhờ nó: phụ thuộc.',
    def: 'to be decided or controlled by something else', vi: 'phụ thuộc, tuỳ thuộc; dựa vào',
    idea: 'depend = treo mình vào một thứ khác.', scene: 'Chiếc diều treo trên sợi dây trong tay bạn: gió đổi, diều đổi.',
    pat: 'depend on sth/sb',
    ex: [['Whether we go hiking *depends* on the weather.', 'Chúng ta có đi leo núi hay không còn tuỳ vào thời tiết.'], ['Many families in the village *depend* on fishing.', 'Nhiều gia đình trong làng sống dựa vào nghề đánh cá.']],
    col: ['depend on', 'it all depends', 'depends on whether', 'depend heavily on'],
    fam: [['depend', 'v'], ['dependent', 'adj'], ['dependence', 'n'], ['independent', 'adj']],
    mis: { w: 'It depends of the weather.', r: 'It depends on the weather.', n: 'depend luôn đi với on.' },
    take: 'depend on = treo vào, nên "phụ thuộc vào".' });

  // ── Gốc -pend-/-pens- · nhóm 2: cân, trả ──
  def('expend', { pos: 'v', cefr: 'C1', ipa: '/ɪkˈspend/', us: '/ɪkˈspend/', core: 0,
    parts: [['ex', 'a', 'ra'], ['pend', 'r', 'cân, trả']],
    why: 'ex- (ra) + pend (cân, trả). Ngày xưa trả tiền bằng cách cân vàng bạc, nên "cân ra" là trả ra, chi ra: tiền, sức lực, thời gian.',
    def: 'to use or spend a lot of time, money or energy on something', vi: 'dành ra, tiêu hao (tiền, sức, thời gian)',
    idea: 'expend = spend theo cách trang trọng: cân ra, trả ra.', scene: 'Người thợ đặt từng thỏi bạc lên đĩa cân để trả.',
    ex: [['She *expended* a great deal of energy trying to fix the problem.', 'Cô ấy dồn rất nhiều sức lực để sửa vấn đề.'], ['The company *expended* millions on advertising.', 'Công ty chi hàng triệu cho quảng cáo.']],
    col: ['expend energy', 'expend effort', 'expend resources'],
    vs: { w: 'spend', a: 'The firm *expended* millions on research. (viết, trang trọng)', b: 'The firm *spent* millions on research. (nói, thông thường)', note: 'Nghĩa như nhau; expend trang trọng hơn và thường đi với energy, effort, resources.' },
    take: 'expend = spend trang trọng.' });
  def('expense', { pos: 'n', cefr: 'B1', ipa: '/ɪkˈspens/', us: '/ɪkˈspens/', core: 1,
    parts: [['ex', 'a', 'ra'], ['pens', 'r', 'cân, trả'], ['e', 'a', 'danh từ']],
    why: 'Khoản "đã cân ra, đã trả ra" là chi phí. Đây là dạng danh từ của cùng ý với expend.',
    def: 'money that you spend on something', vi: 'chi phí, khoản chi',
    idea: 'expense = khoản tiền đã trả ra.', scene: 'Hoá đơn tiền thuê nhà đặt cạnh ví đã mỏng đi.',
    ex: [['Travel is our biggest *expense* each month.', 'Đi lại là khoản chi lớn nhất của chúng tôi mỗi tháng.'], ['The company paid all my *expenses* for the trip.', 'Công ty trả mọi chi phí cho chuyến đi của tôi.']],
    ext: { a: 'khoản tiền đã chi', b: 'cái giá phải trả (sức khoẻ, thời gian)', ex: 'He built the business at the *expense* of his health.', exVi: 'Anh ấy gây dựng việc kinh doanh đánh đổi bằng sức khoẻ.' },
    col: ['living expenses', 'travel expenses', 'cut expenses', 'at the expense of'],
    fam: [['expend', 'v'], ['expense', 'n'], ['expensive', 'adj'], ['expenditure', 'n']],
    vs: { w: 'expenditure', a: 'Rent is my biggest *expense*. (từng khoản)', b: 'Government *expenditure* rose by 5%. (tổng, trang trọng)', note: 'expense đếm được, từng khoản; expenditure là tổng chi, dùng nhiều trong Writing Task 1.' },
    take: 'expense = một khoản đã trả ra.' });
  def('expenditure', { pos: 'n', cefr: 'C1', ipa: '/ɪkˈspendɪtʃə/', us: '/ɪkˈspendɪtʃɚ/', core: 1, memo: 1,
    parts: [['ex', 'a', 'ra'], ['pend', 'r', 'cân, trả'], ['iture', 'a', 'kết quả']],
    why: 'Gộp mọi khoản đã trả ra thành một tổng: tổng chi tiêu. Phần -iture: mẹo nhớ "kết quả của việc chi", không phải từ nguyên chặt chẽ.',
    def: 'the total amount of money that a government, company or person spends', vi: 'tổng chi tiêu, chi ngân sách',
    idea: 'expenditure = cộng hết các expense lại.', scene: 'Cột "Chi" của cả năm trong bảng báo cáo ngân sách.',
    ex: [['Government *expenditure* on education rose by 5% last year.', 'Chi ngân sách cho giáo dục năm ngoái tăng 5%.'], ['Reducing *expenditure* is the best way to save money.', 'Giảm chi tiêu là cách tiết kiệm tiền tốt nhất.']],
    col: ['government expenditure', 'public expenditure', 'expenditure on sth', 'cut expenditure'],
    tip: 'Writing Task 1 (biểu đồ chi tiêu): "Government expenditure on health rose steadily."',
    take: 'expenditure = tổng chi, trang trọng; còn từng khoản là expense.' });
  def('expensive', { pos: 'adj', cefr: 'A2', ipa: '/ɪkˈspensɪv/', us: '/ɪkˈspensɪv/', core: 1,
    parts: [['ex', 'a', 'ra'], ['pens', 'r', 'cân, trả'], ['ive', 'a', 'có tính']],
    why: '-ive = có tính chất. Cái gì mà "phải trả ra nhiều" thì đắt.',
    def: 'costing a lot of money', vi: 'đắt (tiền)',
    idea: 'expensive = phải trả ra nhiều.', scene: 'Chiếc đồng hồ trong tủ kính có thẻ giá rất dài.',
    ex: [['Houses in the city centre are too *expensive* for young people.', 'Nhà ở trung tâm quá đắt với người trẻ.'], ['It was an *expensive* mistake.', 'Đó là một sai lầm đắt giá.']],
    col: ['very expensive', 'prohibitively expensive', 'expensive to run', 'an expensive mistake'],
    mis: { w: 'The price is expensive.', r: 'The price is high. / The product is expensive.', n: 'Hàng hoá thì "đắt" (expensive), còn giá thì "cao" (high).' },
    take: 'expensive: hàng đắt; giá thì high.' });
  def('pensive', { pos: 'adj', cefr: 'C1', ipa: '/ˈpensɪv/', us: '/ˈpensɪv/', core: 0,
    parts: [['pens', 'r', 'cân nhắc'], ['ive', 'a', 'có tính']],
    why: 'Ở đây pens là "cân nhắc trong đầu" (cùng gốc pensare), -ive = có tính. Người hay cân đo suy nghĩ thì trầm ngâm.',
    def: 'thinking deeply about something, often in a quiet or sad way', vi: 'trầm ngâm, đăm chiêu',
    idea: 'pensive = đang cân nhắc trong đầu.', scene: 'Một người ngồi cạnh cửa sổ, tay chống cằm, không nói gì.',
    ex: [['He sat by the window, *pensive* and silent.', 'Anh ngồi cạnh cửa sổ, trầm ngâm và lặng lẽ.'], ['She gave me a *pensive* look before she answered.', 'Cô ấy nhìn tôi đăm chiêu rồi mới trả lời.']],
    col: ['a pensive mood', 'a pensive look', 'look pensive'],
    take: 'pensive = cân nhắc trong đầu, trầm ngâm.' });
  def('compensate', { pos: 'v', cefr: 'B2', ipa: '/ˈkɒmpenseɪt/', us: '/ˈkɑːmpenseɪt/', core: 1,
    parts: [['com', 'a', 'cùng nhau'], ['pens', 'r', 'cân'], ['ate', 'a', 'làm cho']],
    why: 'com- (cùng) + pens (cân) + -ate (làm cho): làm cho hai đĩa cân ngang nhau. Mất bên này thì bù bên kia: đền bù.',
    def: 'to give someone money because they lost something, or to make up for something bad', vi: 'bồi thường; bù đắp',
    idea: 'compensate = làm cho hai đĩa cân ngang nhau lại.', scene: 'Một đĩa cân bị lệch, người ta thêm quả cân vào đĩa còn lại.',
    pat: 'compensate (sb) for sth',
    ex: [['The airline *compensated* passengers for the long delay.', 'Hãng bay bồi thường cho hành khách vì chuyến bay trễ lâu.'], ['Her enthusiasm *compensates* for her lack of experience.', 'Sự nhiệt tình của cô ấy bù cho việc thiếu kinh nghiệm.']],
    col: ['compensate for', 'compensate sb for sth', 'fully compensated'],
    fam: [['compensate', 'v'], ['compensation', 'n']],
    mis: { w: 'compensate the delay', r: 'compensate for the delay', n: 'bù cho cái gì → compensate for.' },
    take: 'compensate = làm cân bằng lại.' });
  def('compensation', { pos: 'n', cefr: 'C1', ipa: '/ˌkɒmpenˈseɪʃən/', us: '/ˌkɑːmpenˈseɪʃən/', core: 0,
    parts: [['com', 'a', 'cùng nhau'], ['pens', 'r', 'cân'], ['ation', 'a', 'sự…']],
    why: 'compensate + -ation = sự làm cân bằng lại: khoản tiền đền bù, hoặc điều làm tình huống xấu đỡ hơn.',
    def: 'money paid to someone for harm or loss, or something that makes a bad situation better', vi: 'tiền bồi thường; sự bù đắp',
    idea: 'compensation = thứ đặt lên đĩa cân để bù lại.', scene: 'Phong bì tiền đền bù đặt trên bàn giải quyết khiếu nại.',
    ex: [['The workers received *compensation* for their injuries.', 'Công nhân nhận tiền bồi thường cho thương tích.'], ['One *compensation* of living alone is the freedom.', 'Một điều bù lại của việc sống một mình là sự tự do.']],
    col: ['claim compensation', 'receive compensation', 'in compensation for', 'a compensation package'],
    tip: 'Writing Task 2 (lương, việc làm): "a generous compensation package".',
    take: 'compensation = tiền/điều bù lại.' });
  def('dispense', { pos: 'v', cefr: 'C1', ipa: '/dɪˈspens/', us: '/dɪˈspens/', core: 0,
    parts: [['dis', 'a', 'chia ra'], ['pens', 'r', 'cân'], ['e', 'a', 'động từ']],
    why: 'dis- (chia ra) + pens (cân): cân ra từng phần rồi phát đi, như dược sĩ cân thuốc. Rộng ra: phân phát. dispense with = gạt sang một bên, không dùng nữa.',
    def: 'to give out something, especially medicine or money, in measured amounts', vi: 'phân phát; pha chế và cấp (thuốc)',
    idea: 'dispense = cân ra từng phần rồi phát.', scene: 'Dược sĩ đổ thuốc ra từng hộp nhỏ theo đơn.',
    ext: { a: 'phân phát (thuốc, nước, tiền)', b: 'dispense with: bỏ đi, không cần đến', ex: 'We can *dispense* with the formalities.', exVi: 'Chúng ta có thể bỏ qua các thủ tục.' },
    ex: [['The machine *dispenses* hot drinks and snacks.', 'Chiếc máy bán ra đồ uống nóng và đồ ăn nhẹ.'], ['Pharmacists are trained to *dispense* medicine safely.', 'Dược sĩ được đào tạo để cấp thuốc an toàn.']],
    col: ['dispense medicine', 'dispense advice', 'dispense with', 'a soap dispenser'],
    take: 'dispense = cân ra rồi phát; dispense with = gạt đi.' });

  // ── Chủ đề: Rác thải và ô nhiễm (từ lô thử B1) ──
  def('waste', { pos: 'n', cefr: 'B1', ipa: '/weɪst/', us: '/weɪst/', core: 1,
    def: 'things that are no longer needed and are thrown away', vi: 'rác thải, chất thải',
    idea: 'waste = thứ bị bỏ đi.', scene: 'Thùng chất thải của nhà máy đầy ắp cạnh dòng sông.', pat: 'household / industrial waste (không đếm được)',
    ex: [['Factories must not pour their *waste* into rivers.', 'Nhà máy không được đổ chất thải xuống sông.'], ['Each family produces about one kilo of plastic *waste* a week.', 'Mỗi gia đình thải ra khoảng một ki-lô-gam rác nhựa mỗi tuần.']],
    ext: { a: 'rác thải (danh từ)', b: 'sự lãng phí thời gian, tiền bạc', ex: 'Watching that film was a complete *waste* of time.', exVi: 'Xem phim đó đúng là phí thời gian.' },
    col: ['household waste', 'industrial waste', 'food waste', 'a waste of time'],
    fam: [['waste', 'n'], ['waste', 'v'], ['wasteful', 'adj']],
    vs: { w: 'rubbish', a: 'Factories release toxic *waste*. (viết, trang trọng)', b: 'Take the *rubbish* out, please. (nói, đời thường)', note: 'waste gồm cả chất thải công nghiệp; rubbish là rác sinh hoạt.' },
    mis: { w: 'Factories release many wastes.', r: 'Factories release a lot of waste.', n: 'waste (chất thải) thường không đếm được.' },
    tip: 'Task 2 môi trường: "reduce household waste", "dispose of industrial waste".',
    take: 'waste = rác trang trọng (viết); lãng phí cũng là waste.' });
  def('rubbish', { pos: 'n', cefr: 'B1', ipa: '/ˈrʌbɪʃ/', us: '/ˈrʌbɪʃ/', core: 0,
    def: 'things that you throw away because you no longer want them', vi: 'rác (sinh hoạt hằng ngày)',
    idea: 'rubbish = rác trong nhà, ngoài đường.', scene: 'Túi rác đen đặt trước cửa chờ xe thu gom.',
    ex: [['Please do not leave *rubbish* on the beach.', 'Xin đừng để rác lại trên bãi biển.'], ['Who takes the *rubbish* out in your house?', 'Ở nhà bạn ai đi đổ rác?']],
    col: ['throw away rubbish', 'a rubbish bin', 'rubbish collection'],
    mis: { w: 'There are many rubbishes on the street.', r: 'There is a lot of rubbish on the street.', n: 'rubbish không đếm được.' },
    take: 'rubbish = rác đời thường; trong bài viết nên dùng waste.' });
  def('dump', { pos: 'v', cefr: 'B1', ipa: '/dʌmp/', us: '/dʌmp/', core: 1,
    def: 'to get rid of something you do not want, often where this is not allowed', vi: 'đổ, vứt bỏ (bừa bãi)',
    idea: 'dump = đổ thẳng cả đống xuống.', scene: 'Chiếc xe tải lùi sát bờ sông và đổ cả đống rác xuống.', pat: 'dump sth in/into sth',
    ex: [['Some companies *dump* chemicals into the sea at night.', 'Một số công ty lén đổ hoá chất xuống biển ban đêm.'], ['He *dumped* his bag on the sofa and went to bed.', 'Anh ấy quẳng túi lên ghế rồi đi ngủ.']],
    col: ['dump waste', 'illegally dumped', 'dump chemicals'],
    mis: { w: 'They dump the waste to the river.', r: 'They dump the waste into the river.', n: 'dump sth in/into nơi nào đó, không dùng to.' },
    tip: 'Task 2: "factories that dump toxic waste should be heavily fined".',
    take: 'dump = đổ bừa; throw away mới là vứt đúng chỗ.' });
  def('recycling', { pos: 'n', cefr: 'B1', ipa: '/ˌriːˈsaɪklɪŋ/', us: '/ˌriːˈsaɪklɪŋ/', core: 1,
    def: 'the process of treating used things so that they can be used again', vi: 'sự tái chế',
    idea: 'recycling = cho đồ cũ một vòng đời mới.', scene: 'Chai nhựa cũ đi vào máy và ra thành sợi vải.',
    ex: [['*Recycling* is still not common in many Vietnamese cities.', 'Ở nhiều thành phố Việt Nam, việc tái chế vẫn chưa phổ biến.'], ['Put the bottles in the *recycling* bin, not the normal one.', 'Bỏ chai vào thùng tái chế, đừng bỏ vào thùng thường.']],
    col: ['a recycling bin', 'a recycling centre', 'encourage recycling'],
    fam: [['recycle', 'v'], ['recycling', 'n'], ['recyclable', 'adj']],
    mis: { w: 'We should recycling plastic.', r: 'We should recycle plastic.', n: 'sau should dùng động từ recycle; recycling là danh từ.' },
    take: 'recycling = danh từ (sự tái chế); recycle = động từ.' });
  def('pollutant', { pos: 'n', cefr: 'B1', ipa: '/pəˈluːtənt/', us: '/pəˈluːtənt/', core: 0,
    def: 'a substance that makes air, water or soil dirty and harmful', vi: 'chất gây ô nhiễm',
    idea: 'pollutant = tác nhân gây ô nhiễm.', scene: 'Khói đen từ ống khói nhà máy bay lên bầu trời.',
    ex: [['Cars release *pollutants* such as carbon monoxide into the air.', 'Ô tô thải ra các chất gây ô nhiễm như carbon monoxide vào không khí.'], ['Scientists found high levels of *pollutants* in the lake.', 'Các nhà khoa học thấy hàm lượng chất ô nhiễm cao trong hồ.']],
    col: ['air pollutants', 'harmful pollutants', 'release pollutants'],
    fam: [['pollute', 'v'], ['pollution', 'n'], ['pollutant', 'n']],
    mis: { w: 'Factories release pollution substances.', r: 'Factories release pollutants.', n: 'chất gây ô nhiễm là pollutant; pollution là tình trạng ô nhiễm.' },
    take: 'pollutant = thứ gây ô nhiễm; pollution = tình trạng.' });
  def('atmosphere', { pos: 'n', cefr: 'B1', ipa: '/ˈætməsfɪə/', us: '/ˈætməsfɪr/', core: 0,
    def: 'the layer of gases around the earth', vi: 'khí quyển; bầu không khí',
    idea: 'atmosphere = lớp khí bao quanh trái đất.', scene: 'Lớp khí xanh mỏng bao quanh quả địa cầu nhìn từ vũ trụ.',
    ex: [['Burning coal sends carbon dioxide into the *atmosphere*.', 'Đốt than thải khí CO2 vào khí quyển.'], ['I love the relaxed *atmosphere* of Hoi An at night.', 'Tôi thích bầu không khí thư thái của Hội An về đêm.']],
    ext: { a: 'khí quyển (lớp khí quanh trái đất)', b: 'bầu không khí, cảm giác của một nơi', ex: 'There was a friendly *atmosphere* in the office.', exVi: 'Văn phòng có bầu không khí thân thiện.' },
    col: ["the earth's atmosphere", 'into the atmosphere', 'a relaxed atmosphere'],
    mis: { w: 'The atmosphere in Hanoi is very polluted.', r: 'The air in Hanoi is very polluted.', n: 'không khí ta thở ở một thành phố là air.' },
    take: 'atmosphere = khí quyển (cả lớp) hoặc bầu không khí (cảm giác).' });

  // ── Họ từ: pollute ──
  def('pollute', { pos: 'v', cefr: 'B1', ipa: '/pəˈluːt/', us: '/pəˈluːt/', core: 1,
    def: 'to make air, water or land dirty and harmful', vi: 'làm ô nhiễm',
    idea: 'pollute = làm bẩn môi trường.', scene: 'Dòng nước trong chuyển màu đục khi ống xả chảy xuống.', pat: 'pollute sth (with sth)',
    ex: [['Factories along the river *pollute* the water with chemicals.', 'Các nhà máy dọc sông làm ô nhiễm nước bằng hoá chất.'], ['Motorbikes *pollute* the air in Hanoi.', 'Xe máy làm ô nhiễm không khí ở Hà Nội.']],
    col: ['pollute the air', 'pollute rivers', 'heavily polluted'],
    fam: [['pollute', 'v'], ['pollution', 'n'], ['polluted', 'adj'], ['pollutant', 'n'], ['polluter', 'n']],
    mis: { w: 'pollute environment', r: 'pollute the environment', n: 'environment chỉ môi trường chung nên cần the.' },
    take: 'pollute là gốc; các từ còn lại chỉ đổi đuôi.' });
  def('pollution', { pos: 'n', cefr: 'B1', ipa: '/pəˈluːʃən/', us: '/pəˈluːʃən/', core: 1,
    def: 'the harmful substances in air, water or soil, or the act of making them dirty', vi: 'sự ô nhiễm',
    idea: 'pollute + -ion = tình trạng bị ô nhiễm.', scene: 'Bầu trời xám và khẩu trang trên mặt mọi người.',
    ex: [['Air *pollution* is a serious problem in Hanoi.', 'Ô nhiễm không khí là vấn đề nghiêm trọng ở Hà Nội.'], ['Plastic *pollution* is harming marine life.', 'Ô nhiễm nhựa đang gây hại cho sinh vật biển.']],
    col: ['air pollution', 'noise pollution', 'plastic pollution', 'reduce pollution'],
    mis: { w: 'There are many pollutions in the city.', r: 'There is a lot of pollution in the city.', n: 'pollution thường không đếm được.' },
    take: '-ion: hành động hoặc tình trạng; pollution không đếm được.' });
  def('polluted', { pos: 'adj', cefr: 'B1', ipa: '/pəˈluːtɪd/', us: '/pəˈluːtɪd/', core: 1,
    def: 'made dirty and harmful by chemicals or waste', vi: 'bị ô nhiễm',
    idea: 'pollute + -ed = bị làm ô nhiễm.', scene: 'Con sông đục ngầu, không còn cá.',
    ex: [['The river is so *polluted* that nothing can live in it.', 'Con sông ô nhiễm đến mức không sinh vật nào sống nổi.'], ['Hanoi is one of the most *polluted* cities in Asia.', 'Hà Nội là một trong những thành phố ô nhiễm nhất châu Á.']],
    col: ['heavily polluted', 'badly polluted', 'polluted air'],
    mis: { w: 'The air is pollution.', r: 'The air is polluted.', n: 'sau to be cần tính từ polluted, không phải danh từ.' },
    take: '-ed = bị: polluted = bị ô nhiễm.' });
  def('polluter', { pos: 'n', cefr: 'B2', ipa: '/pəˈluːtə/', us: '/pəˈluːtɚ/', core: 0,
    def: 'a person or company that pollutes the environment', vi: 'người / doanh nghiệp gây ô nhiễm',
    idea: 'pollute + -er = bên gây ô nhiễm.', scene: 'Biển cảnh báo đặt trước cổng nhà máy bị phạt.',
    ex: [['The government wants *polluters* to pay for cleaning the river.', 'Chính phủ muốn bên gây ô nhiễm phải trả tiền dọn sông.'], ['Big *polluters* should be fined heavily.', 'Các bên gây ô nhiễm lớn nên bị phạt nặng.']],
    col: ['a big polluter', 'the polluter pays', 'major polluters'],
    tip: 'Task 2: "the polluter pays principle" là cụm rất ăn điểm.',
    take: '-er = người hoặc tổ chức làm việc đó.' });

  // ── Collocation: make / take / pay ──
  def('make a decision', { pos: 'col', cefr: 'B1', ipa: '/meɪk ə dɪˈsɪʒən/', us: '/meɪk ə dɪˈsɪʒən/', core: 1,
    def: 'to choose what to do after thinking about it', vi: 'đưa ra quyết định',
    idea: 'make = tạo ra thứ chưa có: quyết định, tiến bộ, lỗi.', scene: 'Một người đặt bút khoanh vào đáp án cuối cùng.',
    ex: [['It took her a week to *make a decision* about the job.', 'Cô ấy mất một tuần mới quyết định về công việc.'], ['Never *make* a big *decision* when you are angry.', 'Đừng bao giờ đưa ra quyết định lớn khi đang giận.']],
    col: ['make a difficult decision', 'make a final decision'],
    mis: { w: 'do a decision', r: 'make a decision', n: 'quyết định là thứ ta tạo ra nên dùng make.' },
    take: 'make + kết quả bạn tạo ra.' });
  def('make progress', { pos: 'col', cefr: 'B1', ipa: '/meɪk ˈprəʊgres/', us: '/meɪk ˈprɑːgres/', core: 1,
    def: 'to get better, or to get closer to finishing something', vi: 'tiến bộ, đạt tiến triển',
    idea: 'make progress = tạo ra tiến bộ.', scene: 'Điểm số trên biểu đồ nhích lên từng tuần.',
    ex: [['She is *making* good *progress* in her speaking.', 'Cô ấy đang tiến bộ tốt ở kỹ năng nói.'], ['We have not *made* much *progress* on the project.', 'Chúng tôi chưa tiến triển nhiều ở dự án.']],
    col: ['make good progress', 'make steady progress'],
    mis: { w: 'do progress / a progress', r: 'make progress', n: 'progress không đếm được: không có a / -s.' },
    take: 'make progress; progress không đếm được.' });
  def('take a risk', { pos: 'col', cefr: 'B1', ipa: '/teɪk ə rɪsk/', us: '/teɪk ə rɪsk/', core: 1,
    def: 'to do something that may have a bad result', vi: 'liều, chấp nhận rủi ro',
    idea: 'take = nhận lấy lên mình: rủi ro, trách nhiệm, cơ hội.', scene: 'Một người bước lên chiếc cầu treo mỏng manh.',
    ex: [['Young people are often ready to *take risks*.', 'Người trẻ thường sẵn sàng liều.'], ['He *took a* big *risk* by leaving his job.', 'Anh ấy liều lớn khi bỏ việc.']],
    col: ['take a big risk', 'take risks', 'not worth the risk'],
    mis: { w: 'make a risk', r: 'take a risk', n: 'rủi ro là thứ ta nhận lấy: take.' },
    take: 'take + thứ bạn nhận lấy lên mình.' });
  def('take responsibility', { pos: 'col', cefr: 'B2', ipa: '/teɪk rɪˌspɒnsəˈbɪləti/', us: '/teɪk rɪˌspɑːnsəˈbɪləti/', core: 1,
    def: 'to accept that you are the person who must deal with something', vi: 'nhận trách nhiệm', pat: 'take responsibility for sth',
    idea: 'take responsibility = nhận phần việc về mình.', scene: 'Người quản lý bước lên trước micro: "Đây là lỗi của tôi."',
    ex: [['The manager *took responsibility* for the mistake.', 'Quản lý nhận trách nhiệm về sai sót.'], ['Parents must *take responsibility* for their children.', 'Cha mẹ phải chịu trách nhiệm về con cái.']],
    col: ['take full responsibility', 'take responsibility for'],
    mis: { w: 'take responsibility of the mistake', r: 'take responsibility for the mistake', n: 'sau responsibility dùng for.' },
    take: 'take responsibility for sth.' });
  def('pay attention', { pos: 'col', cefr: 'B1', ipa: '/peɪ əˈtenʃən/', us: '/peɪ əˈtenʃən/', core: 1,
    def: 'to watch, listen to or think about something carefully', vi: 'chú ý', pat: 'pay attention to sth',
    idea: 'pay = trả ra: sự chú ý cũng là thứ ta bỏ ra.', scene: 'Cả lớp nhìn lên bảng, không ai cúi xuống điện thoại.',
    ex: [['Please *pay attention* to the instructions.', 'Xin hãy chú ý đến hướng dẫn.'], ['Drivers must *pay* close *attention* to the road.', 'Tài xế phải chú ý kỹ đến đường.']],
    col: ['pay close attention', 'pay attention to', 'attract attention'],
    mis: { w: 'pay attention on the lesson', r: 'pay attention to the lesson', n: 'pay attention to, không dùng on / at.' },
    take: 'pay attention to: sự chú ý là thứ ta "trả".' });
  def('pay a visit', { pos: 'col', cefr: 'B2', ipa: '/peɪ ə ˈvɪzɪt/', us: '/peɪ ə ˈvɪzɪt/', core: 0,
    def: 'to go and see a person or a place', vi: 'đến thăm', pat: 'pay a visit to sb/sth',
    idea: 'pay a visit = ghé thăm (hơi trang trọng).', scene: 'Một người cầm giỏ quà gõ cửa nhà ông bà.',
    ex: [['We *paid a visit* to the old town on Sunday.', 'Chúng tôi ghé thăm khu phố cổ vào Chủ nhật.'], ['The minister will *pay a visit* to the school.', 'Bộ trưởng sẽ đến thăm trường.']],
    col: ['pay a visit to', 'pay a short visit'],
    mis: { w: 'pay visit to my uncle', r: 'pay a visit to my uncle', n: 'cần có a trước visit.' },
    take: 'pay a visit to = đến thăm.' });

  // ── Đồng nghĩa: các từ "tăng" ──
  def('increase', { pos: 'v', cefr: 'B1', ipa: '/ɪnˈkriːs/', us: '/ɪnˈkriːs/', core: 1,
    def: 'to become bigger in number or amount, or to make something bigger', vi: 'tăng; làm tăng', pat: 'increase (by / from…to…) · increase sth',
    idea: 'increase = từ chung nhất, ai cũng dùng được.', scene: 'Cột số liệu trên biểu đồ cao dần.',
    ex: [['The number of tourists *increased* by 20% last year.', 'Số khách du lịch năm ngoái tăng 20%.'], ['The shop *increased* its prices in May.', 'Cửa hàng tăng giá vào tháng Năm.']],
    col: ['increase sharply', 'increase by 10%', 'a steady increase'],
    mis: { w: 'The price increased by 5 percents.', r: 'The price increased by 5 percent.', n: 'percent không thêm -s sau số.' },
    tip: 'Task 1: mở bài bằng increase, đổi sang soar / surge khi muốn nhấn mức độ.',
    take: 'increase: chung, dùng được cả có tân ngữ.' });
  def('rise', { pos: 'v', cefr: 'B1', ipa: '/raɪz/', us: '/raɪz/', core: 1,
    def: 'to go up, or to become higher in number or level', vi: 'tăng lên', pat: 'rise (by / to / from) — không có tân ngữ',
    idea: 'rise = tự nó đi lên; rose, risen.', scene: 'Mặt trời từ từ nhô lên khỏi đường chân trời.',
    ex: [['Oil prices *rose* sharply in March.', 'Giá dầu tăng mạnh vào tháng Ba.'], ['Sea levels are *rising* every year.', 'Mực nước biển dâng lên mỗi năm.']],
    col: ['rise sharply', 'rise by 5%', 'rise to'],
    fam: [['rise', 'v'], ['raise', 'v']],
    mis: { w: 'Prices were risen by 5%.', r: 'Prices rose by 5%. / The company raised prices.', n: 'rise không có bị động và không có tân ngữ; cần tân ngữ thì dùng raise.' },
    take: 'rise: tự tăng, không tân ngữ.' });
  def('grow', { pos: 'v', cefr: 'A2', ipa: '/grəʊ/', us: '/groʊ/', core: 0,
    def: 'to become bigger or more over time, in a natural or steady way', vi: 'tăng trưởng, lớn lên',
    idea: 'grow = lớn dần như cây.', scene: 'Một mầm cây nhích cao qua từng tuần.',
    ex: [['The population *grew* steadily over ten years.', 'Dân số tăng đều trong mười năm.'], ['The company has *grown* from 5 to 200 employees.', 'Công ty đã lớn từ 5 lên 200 nhân viên.']],
    col: ['grow steadily', 'grow rapidly', 'grow from…to…'],
    take: 'grow: tăng dần, tự nhiên.' });
  def('soar', { pos: 'v', cefr: 'B2', ipa: '/sɔː/', us: '/sɔːr/', core: 1,
    def: 'to rise very quickly to a high level', vi: 'tăng vọt',
    idea: 'soar = chim vút lên cao.', scene: 'Con đại bàng lao thẳng lên bầu trời.',
    ex: [['House prices *soared* in the early 2000s.', 'Giá nhà tăng vọt đầu những năm 2000.'], ['Sales *soared* after the advert appeared.', 'Doanh số tăng vọt sau khi quảng cáo xuất hiện.']],
    col: ['soar to', 'soaring prices', 'soaring demand'],
    tip: 'Task 1: dùng soar cho đường tăng gần như thẳng đứng.',
    take: 'soar: tăng rất nhanh và rất cao.' });
  def('surge', { pos: 'v', cefr: 'C1', ipa: '/sɜːdʒ/', us: '/sɝːdʒ/', core: 0,
    def: 'to increase suddenly and strongly', vi: 'tăng đột ngột',
    idea: 'surge = sóng dâng bất ngờ.', scene: 'Con sóng dâng lên rất nhanh sát bờ đê.',
    ex: [['Demand for masks *surged* when the virus spread.', 'Nhu cầu khẩu trang tăng đột ngột khi virus lan ra.'], ['There was a *surge* in online shopping last year.', 'Năm ngoái mua sắm trực tuyến tăng vọt.']],
    col: ['a surge in demand', 'surge in', 'surge ahead'],
    take: 'surge: tăng đột ngột, mạnh.' });

  var POS = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', col: 'collocation' };
  var TYPES = { root: ['Gốc từ', 'layers'], topic: ['Chủ đề', 'hash'], family: ['Họ từ', 'sparkles'], collocation: ['Collocation', 'list'], synonym: ['Đồng nghĩa', 'repeat'] };

  // Nhóm từ chơi được. diag = dữ liệu sơ đồ nhóm theo kiểu. ex = bài luyện (mcq: q, o, a = đáp án đúng, why).
  var G = {};
  G['pend-hang'] = { type: 'root', cefr: 'B2', title: 'Gốc -pend-: treo', short: 'Gốc -pend-: treo', minutes: 8, root: 'pend', part: '1/2',
    words: ['pending', 'pendant', 'pendulum', 'suspend', 'suspension', 'depend'],
    hook: 'Vì sao "depend" (phụ thuộc), "suspend" (đình chỉ) và "pendant" (mặt dây chuyền) lại nghe như người nhà?',
    link: 'Cả sáu từ cùng có hình ảnh một vật treo lơ lửng. Nghĩa khác nhau chỉ vì tiền tố và hậu tố bẻ hình ảnh đó sang hướng khác.',
    passage: ["My grandfather's workshop smelled of oil and old wood. On the wall, a brass [[pendulum]] swung slowly behind the glass of his clock. He always wore a small silver [[pendant]] that my grandmother gave him. \"Many repairs are still [[pending]],\" he would say, pointing at a pile of broken watches. \"Whether I finish them [[depends|depend]] on my eyes.\" One winter, a heavy storm forced him to [[suspend]] his work for a month. The [[suspension]] was hard for him, but when spring came, the clock started ticking again.",
      'Xưởng của ông tôi có mùi dầu máy và gỗ cũ. Trên tường, một con lắc bằng đồng đung đưa chậm rãi sau kính chiếc đồng hồ. Ông luôn đeo một mặt dây chuyền bạc nhỏ do bà tặng. "Nhiều đồ vẫn đang chờ sửa," ông hay nói, chỉ vào đống đồng hồ hỏng. "Tôi sửa xong hay không còn tuỳ vào đôi mắt." Một mùa đông, cơn bão lớn buộc ông phải tạm dừng công việc một tháng. Việc đình chỉ ấy làm ông buồn, nhưng khi xuân đến, chiếc đồng hồ lại tích tắc.'],
    contrast: null,
    ex: {
      fill: { q: 'My visa application is still ___, so I cannot book a flight yet.', o: ['pending', 'pendant', 'suspension'], a: 0, why: 'pending = còn "treo", chưa được quyết. pendant là mặt dây chuyền.' },
      coll: { q: 'Chọn câu đúng:', o: ['It depends on the weather.', 'It depends of the weather.', 'It depends to the weather.'], a: 0, why: 'depend luôn đi với on: "treo vào" thứ khác.' },
      form: { kind: 'Đổi dạng từ', q: 'The ___ of the train service lasted three days. (suspend)', o: ['suspension', 'suspended', 'suspender'], a: 0, why: 'Chỗ trống cần danh từ: suspend + -ion = suspension. Chú ý pend → pens.' },
      listen: { say: 'pendulum', hint: 'Nghe rồi gõ lại từ (con lắc đồng hồ).', w: 'pendulum' },
      recall: { q: 'Hình ảnh chung của cả nhóm -pend- này là gì?', o: ['Một vật treo lơ lửng, chưa rơi hẳn', 'Một vật chạy rất nhanh', 'Một thứ bị cắt đứt'], a: 0, why: 'pending, suspend, depend, pendant, pendulum đều là "treo".' }
    } };
  G['pend-weigh'] = { type: 'root', cefr: 'B2', title: 'Gốc -pens-/-pend-: cân, trả', short: 'Gốc -pens-: cân, trả', minutes: 10, root: 'pend', part: '2/2',
    words: ['expend', 'expense', 'expenditure', 'expensive', 'pensive', 'compensate', 'compensation', 'dispense'],
    hook: 'Vì sao "expensive" (đắt), "pensive" (trầm ngâm) và "compensate" (đền bù) lại cùng một gốc?',
    link: 'Ngày xưa người ta cân vàng bạc để trả tiền, và cân đo trong đầu để suy nghĩ. Cả tám từ đều mang hình ảnh "đặt lên cân".',
    passage: ["Linh sat at her desk, [[pensive]] and quiet, looking at her budget. Her monthly [[expenses|expense]] were higher than she expected. Rent was the biggest cost, and the flat was [[expensive]] for a student. She did not want to [[expend]] more energy on part-time jobs, but her total [[expenditure]] kept growing. Then an email arrived: the airline would pay her [[compensation]] for the cancelled flight. \"That will [[compensate]] for the deposit I lost,\" she smiled. The next day, a machine at the bank [[dispenses|dispense]] her cash in seconds.",
      'Linh ngồi bên bàn, trầm ngâm và lặng lẽ, nhìn bảng ngân sách của mình. Các khoản chi hằng tháng cao hơn cô nghĩ. Tiền thuê nhà là khoản lớn nhất, và căn hộ thì đắt với một sinh viên. Cô không muốn bỏ thêm sức vào việc làm thêm, nhưng tổng chi tiêu cứ tăng. Rồi một email đến: hãng bay sẽ trả cô tiền bồi thường cho chuyến bay bị huỷ. "Khoản đó sẽ bù cho tiền cọc đã mất," cô mỉm cười. Hôm sau, một chiếc máy ở ngân hàng nhả tiền mặt cho cô trong vài giây.'],
    contrast: { title: 'Ba từ về tiền: expense · expenditure · expend', rows: [['expense', 'từng khoản chi, đếm được', 'Rent is my biggest *expense*.'], ['expenditure', 'tổng chi, trang trọng (Task 1)', 'Government *expenditure* rose by 5%.'], ['expend', 'động từ: dành ra tiền, sức', 'She *expended* a lot of energy.']] },
    ex: {
      fill: { q: 'Houses in the city centre are too ___ for young people.', o: ['expensive', 'pensive', 'expenditure'], a: 0, why: 'Chỗ trống cần tính từ chỉ giá: expensive. pensive là "trầm ngâm" nên sai nghĩa.' },
      coll: { q: 'Chọn câu đúng:', o: ['The airline compensated passengers for the delay.', 'The airline compensated the delay passengers.', 'The airline compensated passengers of the delay.'], a: 0, why: 'compensate sb for sth: đền bù cho ai về điều gì.' },
      form: { kind: 'Đoán nghĩa từ cấu tạo', q: 'dis- (chia ra) + pens (cân): "dispense" ban đầu nghĩa là gì?', o: ['cân ra từng phần rồi phát', 'cân nhắc rất lâu', 'trả tiền trước'], a: 0, why: 'Dược sĩ cân thuốc thành từng phần để phát: dispense = phân phát.' },
      listen: { say: 'expenditure', hint: 'Nghe rồi gõ lại từ (tổng chi tiêu).', w: 'expenditure' },
      recall: { q: 'Hình ảnh chung của cả tám từ là gì?', o: ['Đặt lên cân: cân để trả, cân để nghĩ', 'Treo lên cao', 'Cắt thành từng mảnh'], a: 0, why: 'pens/pend ở nhóm này = cân. Trả tiền = cân vàng bạc; trầm ngâm = cân nhắc.' }
    } };
  G['topic-waste'] = { type: 'topic', cefr: 'B1', title: 'Rác thải và ô nhiễm', short: 'Rác thải và ô nhiễm', minutes: 9,
    words: ['waste', 'rubbish', 'dump', 'recycling', 'pollutant', 'atmosphere'],
    hook: 'Vì sao "waste" và "rubbish" đều là rác mà không thay nhau được?',
    link: 'Cả sáu từ cùng kể một câu chuyện: rác sinh ra, bị đổ đi hoặc được tái chế, và phần còn lại bay vào khí quyển.',
    diag: [['Cái bị bỏ đi', ['waste', 'rubbish']], ['Việc người ta làm', ['dump', 'recycling']], ['Hậu quả', ['pollutant', 'atmosphere']]],
    passage: ['Every day, a city of eight million people produces thousands of tonnes of [[waste]]. In many places, the [[rubbish]] is simply buried or burned, and some people still [[dump]] plastic bags in canals at night. Burning waste releases dangerous [[pollutants|pollutant]] into the [[atmosphere]]. Some districts have started [[recycling]] programmes, and schools now teach children to sort paper, glass and plastic. If more people join in, the city could become much cleaner within ten years.',
      'Mỗi ngày, một thành phố tám triệu dân thải ra hàng nghìn tấn rác. Ở nhiều nơi, rác chỉ được chôn hoặc đốt, và vẫn có người lén vứt túi ni lông xuống kênh ban đêm. Đốt rác thải các chất ô nhiễm nguy hiểm vào khí quyển. Một số quận đã bắt đầu chương trình tái chế, và trường học giờ dạy trẻ phân loại giấy, thuỷ tinh và nhựa. Nếu nhiều người cùng tham gia, thành phố có thể sạch hơn nhiều trong mười năm.'],
    contrast: { title: 'waste · rubbish · dump', rows: [['waste', 'chất thải nói chung, trang trọng, hợp với Writing', 'Factories must treat their *waste*.'], ['rubbish', 'rác sinh hoạt, thân mật, hợp với Speaking', 'Take the *rubbish* out, please.'], ['dump', 'động từ: đổ bừa chất thải đi', 'Some firms *dump* chemicals at night.']] },
    ex: {
      fill: { q: 'Some companies ___ toxic chemicals into the sea at night.', o: ['dump', 'recycle', 'waste'], a: 0, why: 'Đổ bừa xuống biển = dump. recycle là tái chế (tốt), không hợp nghĩa.' },
      coll: { q: 'Chọn câu đúng:', o: ['They dump the waste into the river.', 'They dump the waste to the river.', 'They dump the waste at the river into.'], a: 0, why: 'dump sth in/into nơi nào đó.' },
      form: { kind: 'Chọn từ đúng nghĩa', q: 'Cars release ___ such as carbon monoxide into the air.', o: ['pollutants', 'pollution', 'polluted'], a: 0, why: 'Chất gây ô nhiễm (đếm được) là pollutants; pollution là tình trạng.' },
      listen: { say: 'atmosphere', hint: 'Nghe rồi gõ lại từ (khí quyển).', w: 'atmosphere' },
      recall: { q: '"Take the ___ out, please." (nói với người nhà)', o: ['rubbish', 'waste', 'pollutant'], a: 0, why: 'Đời thường, rác trong nhà: rubbish. waste dùng cho bài viết, chất thải công nghiệp.' }
    } };
  G['family-pollute'] = { type: 'family', cefr: 'B1', title: 'Họ từ của pollute', short: 'Họ từ: pollute', minutes: 7,
    words: ['pollute', 'pollution', 'polluted', 'pollutant', 'polluter'],
    hook: 'Một gốc pollute, năm từ: làm sao biết khi nào dùng từ nào?',
    link: 'Chỉ đổi đuôi: -ion (tình trạng), -ed (bị), -ant (chất), -er (người làm). Biết đuôi là biết loại từ.',
    diag: { base: 'pollute', forms: [['-ion', 'pollution', 'n', 'tình trạng'], ['-ed', 'polluted', 'adj', 'bị …'], ['-ant', 'pollutant', 'n', 'chất gây ra'], ['-er', 'polluter', 'n', 'bên làm']] },
    passage: ['Factories that [[pollute]] rivers cause serious damage. The [[pollution]] harms fish and farms, and the water becomes badly [[polluted]]. Scientists measure each [[pollutant]] to find the cause, and the government now says every [[polluter]] must pay for the clean-up.',
      'Nhà máy làm ô nhiễm sông gây thiệt hại nghiêm trọng. Ô nhiễm hại cá và nông trại, và nước trở nên bị ô nhiễm nặng. Các nhà khoa học đo từng chất gây ô nhiễm để tìm nguyên nhân, và chính phủ nay nói mọi bên gây ô nhiễm phải trả tiền dọn dẹp.'],
    contrast: { title: 'Đuôi nào, loại từ nào', rows: [['-ion', 'danh từ: hành động, tình trạng', 'Air *pollution* is a problem.'], ['-ed', 'tính từ: bị …', 'The river is *polluted*.'], ['-ant / -er', 'danh từ: chất / bên làm', 'Big *polluters* should be fined.']] },
    ex: {
      fill: { q: 'The river is so ___ that nothing can live in it.', o: ['polluted', 'pollution', 'pollutant'], a: 0, why: 'Sau "is so" cần tính từ: polluted (bị ô nhiễm).' },
      coll: { q: 'Chọn câu đúng:', o: ['There is a lot of pollution in the city.', 'There are many pollutions in the city.', 'There is a pollution in the city.'], a: 0, why: 'pollution là danh từ không đếm được: a lot of pollution.' },
      form: { kind: 'Đổi dạng từ', q: 'Big ___ should pay for cleaning the river. (pollute)', o: ['polluters', 'pollutions', 'polluted'], a: 0, why: 'Chỗ trống cần danh từ chỉ bên gây ra: pollute + -er = polluter(s).' },
      listen: { say: 'pollutant', hint: 'Nghe rồi gõ lại từ (chất gây ô nhiễm).', w: 'pollutant' },
      recall: { q: 'Đuôi nào biến pollute thành "chất gây ô nhiễm"?', o: ['-ant (pollutant)', '-ion (pollution)', '-ed (polluted)'], a: 0, why: '-ant chỉ chất / tác nhân; -ion chỉ tình trạng; -ed là bị.' }
    } };
  G['coll-make-take-pay'] = { type: 'collocation', cefr: 'B1', title: 'make · take · pay', short: 'Collocation: make · take · pay', minutes: 8,
    words: ['make a decision', 'make progress', 'take a risk', 'take responsibility', 'pay attention', 'pay a visit'],
    hook: 'Vì sao nói "make a decision" nhưng "take a risk" và "pay attention"?',
    link: 'Không có quy tắc cứng, nhưng có mẹo: make = tạo ra, take = nhận lấy, pay = bỏ ra. Gom theo động từ thì nhớ cả cụm.',
    diag: [['make', 'tạo ra', ['make a decision', 'make progress']], ['take', 'nhận lấy', ['take a risk', 'take responsibility']], ['pay', 'bỏ ra', ['pay attention', 'pay a visit']]],
    passage: ['Last year I had to [[make a decision|make a decision]] about my career. It was hard to [[take a risk|take a risk]], but I wanted to [[make progress|make progress]]. My manager asked me to [[take responsibility|take responsibility]] for a new team, so I started to [[pay attention|pay attention]] to every detail. Before I left, I went to [[pay a visit|pay a visit]] to my old teacher.',
      'Năm ngoái tôi phải đưa ra quyết định về sự nghiệp. Liều thì khó, nhưng tôi muốn tiến bộ. Quản lý nhờ tôi nhận trách nhiệm một nhóm mới, nên tôi bắt đầu chú ý từng chi tiết. Trước khi đi, tôi ghé thăm người thầy cũ.'],
    contrast: { title: 'Ba động từ, ba kiểu "đi cùng"', rows: [['make', 'kết quả bạn tạo ra', 'make a *decision*, make *progress*'], ['take', 'thứ bạn nhận lấy lên mình', 'take a *risk*, take *responsibility*'], ['pay', 'thứ bạn bỏ ra', 'pay *attention*, pay a *visit*']] },
    ex: {
      fill: { q: 'It took her a week to ___ a decision about the job.', o: ['make', 'take', 'do'], a: 0, why: 'Quyết định là thứ ta tạo ra: make a decision.' },
      coll: { q: 'Chọn cụm đúng:', o: ['take a risk', 'make a risk', 'do a risk'], a: 0, why: 'Rủi ro là thứ ta nhận lấy: take a risk.' },
      form: { kind: 'Chọn giới từ đúng', q: 'Please pay attention ___ the instructions.', o: ['to', 'on', 'at'], a: 0, why: 'pay attention to sth.' },
      listen: { say: 'responsibility', hint: 'Nghe rồi gõ lại từ (trách nhiệm).', w: 'responsibility' },
      recall: { q: 'Mẹo nào đúng cho "pay"?', o: ['pay = thứ bạn bỏ ra (attention, a visit)', 'pay = thứ bạn tạo ra', 'pay = chỉ dùng với tiền'], a: 0, why: 'pay attention, pay a visit: sự chú ý, thời gian cũng là thứ ta "trả".' }
    } };
  G['syn-increase'] = { type: 'synonym', cefr: 'B2', title: 'Các từ "tăng"', short: 'Đồng nghĩa: tăng', minutes: 8,
    words: ['increase', 'rise', 'grow', 'soar', 'surge'],
    hook: 'Task 1 cứ dùng "increase" mãi thì mất điểm. Năm từ "tăng" này khác nhau thế nào?',
    link: 'Khác nhau ở tốc độ (từ từ hay vọt lên) và ở việc có tân ngữ hay không. Xếp theo thang để chọn đúng từ.',
    diag: [['grow', 1, 'từ từ, tự nhiên'], ['increase', 2, 'chung nhất'], ['rise', 2, 'tự đi lên'], ['soar', 4, 'rất nhanh, rất cao'], ['surge', 5, 'đột ngột, mạnh']],
    passage: ['Between 2010 and 2020, the number of tourists [[increase|increased]] by 20%. The population of the city [[grew|grew]] steadily, and prices [[rose|rise]] every year. Then house prices [[soared|soar]] after the new airport opened, and demand for flats [[surge|surged]] in just one month.',
      'Từ 2010 đến 2020, số khách du lịch tăng 20%. Dân số thành phố tăng đều, và giá cả tăng mỗi năm. Rồi giá nhà tăng vọt sau khi sân bay mới mở, và nhu cầu mua căn hộ tăng đột ngột chỉ trong một tháng.'],
    contrast: { title: 'Thang từ "tăng"', rows: [['increase', 'chung; có thể có tân ngữ', 'The shop *increased* its prices.'], ['rise', 'tự tăng; không tân ngữ, không bị động', 'Prices *rose* by 5%.'], ['soar', 'tăng rất nhanh, lên rất cao', 'Prices *soared* to a record high.'], ['surge', 'tăng đột ngột, mạnh', 'Demand *surged* last week.']] },
    ex: {
      fill: { q: 'House prices ___ to a record high after the airport opened.', o: ['soared', 'grew', 'increased'], a: 0, why: 'Tăng rất nhanh, lên rất cao: soar. grew là tăng dần.' },
      coll: { q: 'Chọn câu đúng:', o: ['Prices rose by 5%.', 'Prices were risen by 5%.', 'The company rose prices.'], a: 0, why: 'rise không có bị động và không có tân ngữ; cần tân ngữ thì dùng raise.' },
      form: { kind: 'Chọn từ theo tốc độ', q: 'Demand for masks ___ suddenly when the virus spread.', o: ['surged', 'grew', 'rose slowly'], a: 0, why: 'Tăng đột ngột và mạnh: surge.' },
      listen: { say: 'increase', hint: 'Nghe rồi gõ lại từ (tăng).', w: 'increase' },
      recall: { q: 'Từ nào có tân ngữ: "The shop ___ its prices."?', o: ['increased', 'rose', 'soared'], a: 0, why: 'increase dùng được có tân ngữ; rise và soar thì không.' }
    } };

  // Nhóm chỉ hiện trên bản đồ (chưa có nội dung trong demo)
  var CATALOG = ['pend-hang', 'pend-weigh', 'topic-waste', 'family-pollute', 'coll-make-take-pay', 'syn-increase'];
  var OTHER = [
    { id: 'x-weather', type: 'topic', cefr: 'A2', title: 'Thời tiết xấu', n: 7 }, { id: 'x-trip', type: 'topic', cefr: 'A2', title: 'Chuyến đi nước ngoài', n: 8 },
    { id: 'x-un', type: 'root', cefr: 'B1', title: 'Tiền tố un- / dis- / re-', n: 8 }, { id: 'x-exam', type: 'topic', cefr: 'B1', title: 'Ôn thi', n: 8 },
    { id: 'x-dohave', type: 'collocation', cefr: 'B1', title: 'do · have · get', n: 6 }, { id: 'x-spect', type: 'root', cefr: 'B2', title: 'Gốc -spect-: nhìn', n: 7 },
    { id: 'x-important', type: 'synonym', cefr: 'B2', title: 'Các từ "quan trọng"', n: 5 }, { id: 'x-decide', type: 'family', cefr: 'B2', title: 'Họ từ của decide', n: 5 }
  ];
  var ROOTS = [
    { id: 'pend', form: '-pend-', alt: '-pens-', mean: 'treo · cân · trả', words: 14, groups: ['pend-hang', 'pend-weigh'] },
    { id: 'spect', form: '-spect-', alt: '', mean: 'nhìn', words: 7, soon: 1 },
    { id: 'dict', form: '-dict-', alt: '', mean: 'nói', words: 7, soon: 1 }
  ];
  // Thứ tự bảng 14 từ trên màn tổng quan gốc: 2 cột × 7 hàng như ảnh mẫu
  var PEND_TABLE = ['pending', 'expense', 'pendant', 'expenditure', 'pendulum', 'expensive', 'suspend', 'pensive', 'suspension', 'compensate', 'depend', 'compensation', 'expend', 'dispense'];
  var AFFIX = [['sus- (sub-)', 'dưới'], ['de-', 'từ trên xuống'], ['ex-', 'ra'], ['com-', 'cùng nhau'], ['dis-', 'chia ra'], ['-ing', 'đang'], ['-ant', 'vật làm việc đó'], ['-ion / -ation', 'sự …'], ['-ive', 'có tính …'], ['-ate', 'làm cho']];

  // Ôn bằng câu ngữ cảnh: recog = chọn nghĩa của từ trong câu · apply = điền từ vào chỗ trống
  var REVIEW = [
    { k: 'recog', w: 'dump', sent: 'The company was fined for *dumping* toxic chemicals into the river.', q: 'Từ in đậm nghĩa là gì?', o: ['đổ bừa, vứt bỏ', 'tái chế', 'làm sạch', 'đo lường'], a: 0 },
    { k: 'apply', w: 'suspend', sent: 'Flights were ___ because of the typhoon.', hint: 'to stop something for a period of time', o: ['suspended', 'compensated', 'expended', 'depended'], a: 0 },
    { k: 'recog', w: 'compensate', sent: 'The airline *compensated* passengers for the long delay.', q: 'Từ in đậm nghĩa là gì?', o: ['bồi thường', 'hoãn lại', 'thông báo', 'giảm giá'], a: 0 },
    { k: 'apply', w: 'depend', sent: 'Whether we go hiking ___ the weather.', hint: 'to be decided by something else', o: ['depends on', 'depends of', 'depends to', 'depends in'], a: 0 },
    { k: 'recog', w: 'expenditure', sent: 'Government *expenditure* on education rose by 5% last year.', q: 'Từ in đậm nghĩa là gì?', o: ['tổng chi tiêu', 'thu nhập', 'khoản nợ', 'thuế'], a: 0 },
    { k: 'apply', w: 'rubbish', sent: 'Please do not leave ___ on the beach.', hint: 'things you throw away', o: ['rubbish', 'pollutant', 'atmosphere', 'expense'], a: 0 }
  ];
  var MINE = [
    ['suspend', 'đình chỉ, tạm hoãn', 'Nhóm từ', 'Hôm nay'], ['depend', 'phụ thuộc', 'Nhóm từ', 'Mai'], ['dump', 'đổ, vứt bỏ bừa bãi', 'Nhóm từ', 'Mai'],
    ['landscape', 'phong cảnh', 'Đọc · Test 1', '3 ngày'], ['sustain', 'duy trì', 'Đọc · Test 1', '3 ngày'], ['itinerary', 'lịch trình', 'Nghe · Test 2', '5 ngày'],
    ['deadline', 'hạn chót', 'Tự thêm', 'Hôm nay'], ['revise', 'ôn lại', 'Tự thêm', '1 tuần'], ['mitigate', '', 'Viết', 'Thiếu nghĩa']
  ];
  var LV_ORDER = ['A2', 'B1', 'B2', 'C1'];

  // ═══ Trạng thái giao diện (bộ nhớ, không lưu) ═══
  var ui = { gq: '', vfilt: false, hash: null, ans: {}, mt: {}, typed: {}, wr: {}, trans: {}, lim: 24, typ: 'all', libLv: 'all', q: '', src: 'all', add: { w: '', m: '' }, edit: '', fb: false, refocus: false, bound: false };

  // ═══ Tiện ích ═══
  function E(s) { return EP.ui.esc(s); }
  function IC(n, s) { return EP.ui.ic(n, s); }
  function kw(s) { return E(s).replace(/\*([^*]+)\*/g, '<b class="s3v-kw">$1</b>'); }
  function passageHtml(t) {
    return E(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (m, s, l) {
      return '<button type="button" class="s3v-pw" data-act="s3v:peek" data-w="' + E(l || s) + '">' + s + '</button>';
    });
  }
  function done() { return store().get('done', ['topic-waste']); }
  function markDone(id) { var d = done(); if (d.indexOf(id) < 0) { d.push(id); store().set('done', d); } }
  function rq(q) { var o = []; ['from', 'node', 's', 'rm'].forEach(function (k) { if (q[k]) o.push(k + '=' + encodeURIComponent(q[k])); }); return o; }
  function url(path, params, q) {
    var p = [];
    Object.keys(params || {}).forEach(function (k) { if (params[k] != null && params[k] !== '') p.push(k + '=' + encodeURIComponent(params[k])); });
    p = p.concat(rq(q || {}));
    return path + (p.length ? '?' + p.join('&') : '');
  }
  function groupOf(w) { var r = null; CATALOG.forEach(function (id) { if (!r && G[id].words.indexOf(w) >= 0) r = id; }); return r; }
  function nextGroup() { var d = done(), r = null; CATALOG.forEach(function (id) { if (!r && d.indexOf(id) < 0) r = id; }); return r || CATALOG[0]; }
  function posChip(p) { return '<span class="chip mut">' + POS[p] + '</span>'; }
  function colored(id) {
    var e = W[id]; if (!e || !e.parts) return E(id);
    return e.parts.map(function (p) { return '<span class="' + (p[1] === 'r' ? 's3v-r' : 's3v-a') + '">' + E(p[0]) + '</span>'; }).join('');
  }
  function say(id) { return { w: id, ipa: W[id] ? W[id].ipa : '' }; }
  function chosen(key, ex, q) {
    if (ui.ans[key] != null) return ui.ans[key];
    if (q.r === 'ok') return ex.a;
    if (q.r === 'bad') return (ex.a + 1) % ex.o.length;
    return null;
  }
  function stem(p) { return p.length > 6 ? p.slice(0, -2) : p.length > 4 ? p.slice(0, -1) : p; }
  function usedWord(text, w) {
    return w.split(' ').filter(function (p) { return p.length > 3 || w.indexOf(' ') < 0; }).every(function (p) { return new RegExp('\\b' + stem(p), 'i').test(text); });
  }
  var SAMPLE = { 'pend-hang': 'The school had to suspend the lesson, and whether we continue depends on the weather.', 'pend-weigh': 'The airline paid compensation, so the expensive ticket was not a big expense.',
    'topic-waste': 'Factories should stop dumping waste into the river.', 'family-pollute': 'Polluters must reduce the pollution they cause.',
    'coll-make-take-pay': 'I had to make a decision and take a risk.', 'syn-increase': 'House prices soared while the population grew steadily.' };

  // ═══ Mục từ (thẻ từ) ═══
  function sec(label, body, cls) { return '<section class="s3v-sec' + (cls ? ' ' + cls : '') + '"><h3>' + label + '</h3>' + body + '</section>'; }
  function partsEq(e) {
    var ri = 0; e.parts.forEach(function (p, i) { if (p[1] === 'r' && !ri) ri = i; });
    var chips = e.parts.map(function (p, i) {
      var t = p[1] === 'r' ? p[0] : (i < ri ? p[0] + '-' : '-' + p[0]);
      return '<span class="s3v-pt ' + (p[1] === 'r' ? 'rt' : 'af') + '"><b>' + E(t) + '</b><small>' + E(p[2]) + '</small></span>';
    }).join('<span class="s3v-pl" aria-hidden="true">+</span>');
    return '<div class="s3v-eq" role="group" aria-label="Cấu tạo từ">' + chips + '</div>';
  }
  function famChain(e, cur) {
    return '<div class="s3v-fam">' + e.fam.map(function (f, i) {
      var link = W[f[0]] && f[0] !== cur;
      var inner = '<b>' + E(f[0]) + '</b><small>' + f[1] + '</small>';
      return (i ? '<span class="s3v-fa" aria-hidden="true">' + IC('chev', 14) + '</span>' : '') +
        (link ? '<a class="s3v-fi" href="#/ielts/vocab/word/' + encodeURIComponent(f[0]) + '">' + inner + '</a>' : '<span class="s3v-fi' + (f[0] === cur ? ' cur' : '') + '">' + inner + '</span>');
    }).join('') + '</div>';
  }
  function wordCard(id) {
    var e = W[id], h = '';
    h += '<header class="s3v-wh"><div class="s3v-wt"><h2 class="s3v-word">' + (e.parts ? colored(id) : E(id)) + '</h2><div class="s3v-wm">' + posChip(e.pos) + '<span class="chip">' + e.cefr + '</span>' +
      (e.core ? '<span class="chip warn">' + IC('star', 12) + ' Cốt lõi</span>' : '<span class="chip mut">Nhận ra khi đọc</span>') + '</div></div>' +
      '<div class="s3v-au"><button type="button" class="s3v-sp" data-act="s3v:say" data-w="' + E(id) + '" data-v="UK" aria-label="Nghe giọng Anh">' + IC('volume', 16) + '<span>UK</span><code>' + E(e.ipa) + '</code></button>' +
      '<button type="button" class="s3v-sp" data-act="s3v:say" data-w="' + E(id) + '" data-v="US" aria-label="Nghe giọng Mỹ">' + IC('volume', 16) + '<span>US</span><code>' + E(e.us || e.ipa) + '</code></button></div></header>';
    if (e.parts) h += sec('Cấu tạo và vì sao ra nghĩa này', partsEq(e) + '<p class="s3v-why">' + E(e.why) + '</p>' + (e.memo ? '<p class="s3v-memo">' + IC('info', 14) + '<span>Mẹo nhớ: một phần ở đây chỉ để dễ nhớ, không chắc là từ nguyên.</span></p>' : ''), 's3v-sec-why');
    h += sec('Nghĩa', '<p class="s3v-def">' + E(e.def) + '</p><p class="s3v-vi"><b>' + E(e.vi) + '</b></p>' + (e.pat ? '<p class="s3v-pat">' + IC('pen', 14) + '<span>Mẫu câu: <code>' + E(e.pat) + '</code></span></p>' : ''));
    h += '<div class="s3v-two"><div class="s3v-box idea"><small>Nhớ nhanh</small><p>' + E(e.idea) + '</p></div><div class="s3v-box scene"><small>Cảnh</small><p>' + E(e.scene) + '</p></div></div>';
    h += sec('Ví dụ', '<ul class="s3v-ex">' + e.ex.map(function (x) { return '<li><p class="s3v-en">' + kw(x[0]) + '</p><p class="s3v-vi2">' + E(x[1]) + '</p></li>'; }).join('') + '</ul>');
    if (e.ext) h += sec('Không chỉ … mà còn …', '<div class="s3v-ext"><span class="s3v-ea">' + E(e.ext.a) + '</span><span class="s3v-ear" aria-hidden="true">' + IC('chev', 16) + '</span><span class="s3v-eb">' + E(e.ext.b) + '</span></div><ul class="s3v-ex"><li><p class="s3v-en">' + kw(e.ext.ex) + '</p><p class="s3v-vi2">' + E(e.ext.exVi) + '</p></li></ul>');
    if (e.fam) h += sec('Họ từ', famChain(e, id));
    if (e.col) h += sec('Collocation', '<div class="s3v-chips">' + e.col.map(function (c) { return '<span class="s3v-cc">' + E(c) + '</span>'; }).join('') + '</div>');
    if (e.vs) h += sec('So sánh với ' + E(e.vs.w), '<div class="s3v-vs"><p class="s3v-en">' + kw(e.vs.a) + '</p><p class="s3v-en alt">' + kw(e.vs.b) + '</p></div><p class="s3v-vi2">' + E(e.vs.note) + '</p>');
    if (e.mis) h += sec('Lỗi hay gặp', '<div class="s3v-mis"><p class="bad">' + IC('x', 14) + '<span>' + E(e.mis.w) + '</span></p><p class="good">' + IC('check', 14) + '<span>' + E(e.mis.r) + '</span></p><small>' + E(e.mis.n) + '</small></div>');
    if (e.tip) h += '<p class="s3v-tip"><span class="chip sk-w">IELTS</span><span>' + E(e.tip) + '</span></p>';
    h += '<div class="s3v-take">' + IC('bookmark', 18) + '<p><small>Ghi nhớ</small>' + E(e.take) + '</p></div>';
    return '<article class="card s3v-wc"><div class="s3v-wcb">' + h + '</div></article>';
  }
  // Mục từ thu gọn (sau mỗi câu ôn, bấm từ trong đoạn văn)
  function miniEntry(id) {
    var e = W[id]; if (!e) return '';
    return '<div class="s3v-mini"><div class="s3v-mh"><b class="s3v-mw0">' + (e.parts ? colored(id) : E(id)) + '</b>' + posChip(e.pos) + '<span class="chip">' + e.cefr + '</span><code>' + E(e.ipa) + '</code></div>' +
      '<p class="s3v-def">' + E(e.def) + '</p><p class="s3v-vi"><b>' + E(e.vi) + '</b></p>' + (e.parts ? '<p class="s3v-why">' + E(e.why) + '</p>' : '') +
      '<p class="s3v-en">' + kw(e.ex[0][0]) + '</p><p class="s3v-vi2">' + E(e.ex[0][1]) + '</p>' +
      '<div class="s3v-chips">' + e.col.slice(0, 3).map(function (c) { return '<span class="s3v-cc">' + E(c) + '</span>'; }).join('') + '</div></div>';
  }

  // ═══ Sơ đồ nhóm (mỗi kiểu một cách trình bày) ═══
  function diagram(id) {
    var g = G[id], d = g.diag, h = '';
    if (g.type === 'root') {
      h = '<div class="s3v-dg dr"><div class="s3v-dbig"><span class="s3v-r">-pend-</span><small>' + (g.part === '1/2' ? 'treo' : 'cân · trả') + '</small></div><ul class="s3v-dw">' + g.words.map(function (w) {
        return '<li><span class="s3v-dwd">' + colored(w) + '</span><small>' + E(W[w].vi.split(';')[0].split(',')[0]) + '</small></li>';
      }).join('') + '</ul></div>';
    } else if (g.type === 'topic') {
      h = '<div class="s3v-dg dt"><div class="s3v-dtc">' + E(g.title) + '</div><div class="s3v-dtk">' + d.map(function (k) {
        return '<div class="s3v-dk"><b>' + E(k[0]) + '</b><div>' + k[1].map(function (w) { return '<span class="s3v-cc">' + E(w) + '</span>'; }).join('') + '</div></div>';
      }).join('') + '</div></div>';
    } else if (g.type === 'family') {
      h = '<div class="s3v-dg df"><div class="s3v-dfb">pollute<small>verb · gốc</small></div><ul class="s3v-dfl">' + d.forms.map(function (f) {
        return '<li><span class="s3v-dsuf">' + f[0] + '</span><span class="s3v-fa" aria-hidden="true">' + IC('chev', 16) + '</span><b>' + f[1] + '</b><small>' + f[2] + ' · ' + f[3] + '</small></li>';
      }).join('') + '</ul></div>';
    } else if (g.type === 'collocation') {
      h = '<div class="s3v-dg dc">' + d.map(function (c) {
        return '<div class="s3v-dcol"><b>' + c[0] + '</b><small>' + c[1] + '</small><ul>' + c[2].map(function (w) { return '<li>' + E(w.replace(c[0] + ' ', '')) + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div>';
    } else {
      h = '<div class="s3v-dg ds" role="img" aria-label="Thang mức độ tăng">' + d.map(function (r) {
        return '<div class="s3v-dsr"><b>' + r[0] + '</b><span class="s3v-dsb"><i style="width:' + (r[1] * 20) + '%"></i></span><small>' + r[2] + '</small></div>';
      }).join('') + '<p class="s3v-dsn"><span>chậm</span><span>nhanh · mạnh</span></p></div>';
    }
    return h;
  }

  // ═══ Phiên học nhóm ═══
  function stepsOf(id) {
    var g = G[id], s = [{ k: 'hook' }, { k: 'passage' }];
    g.words.forEach(function (w, i) { s.push({ k: 'card', i: i }); });
    if (g.contrast) s.push({ k: 'contrast' });
    ['match', 'fill', 'coll', 'form', 'listen', 'recall', 'write', 'done'].forEach(function (k) { s.push({ k: k }); });
    return s;
  }
  function stepIdx(steps, k, i) { for (var j = 0; j < steps.length; j++) if (steps[j].k === k && (k !== 'card' || steps[j].i === i)) return j; return 0; }
  function stepUrl(id, st, q) { return url('/ielts/vocab/group/' + id, { step: st.k, i: st.i }, q); }
  var PH = { match: ['1/5', 'Nối từ với nghĩa'], fill: ['2/5', 'Điền từ vào câu'], coll: ['3/5', 'Chọn câu đúng'], form: ['4/5', ''], listen: ['5/5', 'Nghe và gõ từ'] };
  function stepLabel(g, st) {
    var n = g.words.length;
    if (st.k === 'hook') return 'Mở đầu'; if (st.k === 'passage') return 'Đọc đoạn văn';
    if (st.k === 'card') return 'Thẻ từ ' + (st.i + 1) + '/' + n; if (st.k === 'contrast') return 'Phân biệt';
    if (PH[st.k]) return 'Luyện ' + PH[st.k][0]; if (st.k === 'recall') return 'Câu hỏi đầu'; if (st.k === 'write') return 'Dùng từ'; return 'Xong nhóm';
  }
  function foot(prev, next, nextLabel, disabled, q, id) {
    return '<div class="s3v-foot">' + (prev ? EP.ui.btn('Quay lại', { kind: 'ghost', icon: 'chevl', act: 's3v:go', data: { p: stepUrl(id, prev, q) } }) : '<span></span>') +
      (next ? EP.ui.btn(nextLabel || 'Tiếp', { kind: 'pri', act: 's3v:go', data: { p: stepUrl(id, next, q) }, disabled: disabled }) : '') + '</div>';
  }
  function fbBox(ok, text) { return '<div class="s3v-fb ' + (ok ? 'ok' : 'no') + '" role="status">' + IC(ok ? 'check' : 'alert', 18) + '<div><b>' + (ok ? 'Chính xác' : 'Chưa đúng') + '</b><p>' + text + '</p></div></div>'; }
  function blankQ(qs, fill) { return E(qs).replace('___', fill ? '<span class="s3v-blank on">' + E(fill) + '</span>' : '<span class="s3v-blank" aria-label="chỗ trống"></span>'); }

  function mcqBody(id, k, q, kind) {
    var g = G[id], ex = g.ex[k], key = id + ':' + k, ch = chosen(key, ex, q), ans = ch != null;
    var lab = kind || ex.kind || ({ fill: 'Điền từ', coll: 'Chọn câu đúng', recall: 'Quay lại câu hỏi đầu' }[k]);
    var opts = ex.o.map(function (t, j) {
      var cls = 'opt s3v-o' + (ans ? (j === ex.a ? ' s3v-ok' : j === ch ? ' s3v-no' : '') : '');
      return '<button type="button" class="' + cls + '" data-act="s3v:pick" data-k="' + k + '" data-j="' + j + '"' + (ans ? ' aria-disabled="true"' : '') + '><b>' + E(t) + '</b></button>';
    }).join('');
    var win = ex.o[ex.a], wlem = W[win] ? win : (W[win.replace(/s$/, '')] ? win.replace(/s$/, '') : null);
    var h = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">' + E(lab) + '</span></div><p class="s3v-qt">' + blankQ(ex.q, ans && k === 'fill' ? win : '') + '</p><div class="opts s3v-opts" role="group">' + opts + '</div>' +
      (ans ? fbBox(ch === ex.a, E(ex.why)) + (wlem ? miniEntry(wlem) : '') : '') + '</section>';
    return { html: h, ok: ans };
  }
  function matchBody(id, q) {
    var g = G[id], st = ui.mt[id] || (ui.mt[id] = { sel: null, done: {}, wrong: null });
    if (q.r && !st.pre) { st.pre = 1; g.words.forEach(function (w) { st.done[w] = 1; }); }
    var n = g.words.filter(function (w) { return st.done[w]; }).length, all = n === g.words.length;
    var defs = g.words.slice(2).concat(g.words.slice(0, 2)).reverse();
    var left = g.words.map(function (w) {
      return '<button type="button" class="s3v-mw1' + (st.done[w] ? ' ok' : '') + (st.sel === w ? ' on' : '') + '" data-act="s3v:mw" data-w="' + E(w) + '"' + (st.done[w] ? ' aria-disabled="true"' : '') + '>' + (st.done[w] ? IC('check', 14) : '') + '<span>' + E(w) + '</span></button>';
    }).join('');
    var right = defs.map(function (w) {
      return '<button type="button" class="s3v-md1' + (st.done[w] ? ' ok' : '') + (st.wrong === w ? ' bad' : '') + '" data-act="s3v:md" data-w="' + E(w) + '"' + (st.done[w] ? ' aria-disabled="true"' : '') + '>' + E(W[w].def) + '</button>';
    }).join('');
    var h = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">Nối từ với nghĩa</span><span class="hint">' + n + '/' + g.words.length + '</span></div>' +
      '<p class="s3v-qt">Bấm một từ, rồi bấm nghĩa tiếng Anh đúng của nó.</p><div class="s3v-mt"><div class="s3v-mcol">' + left + '</div><div class="s3v-mcol">' + right + '</div></div>' +
      (all ? fbBox(true, 'Nối đúng cả ' + g.words.length + ' từ.') : (st.wrong ? '<p class="s3v-nb" role="status">Chưa khớp. Thử nghĩa khác.</p>' : '')) + '</section>';
    return { html: h, ok: all };
  }
  function listenBody(id, q) {
    var g = G[id], ex = g.ex.listen, key = id + ':listen', t = ui.typed[key];
    if (!t && q.r) t = { v: q.r === 'ok' ? ex.w : 'pendulm', ok: q.r === 'ok' };
    var fld = EP.ui.field({ label: 'Gõ từ bạn nghe được', name: 'ans', value: t ? t.v : '', placeholder: 'Gõ từ ở đây', disabled: !!t });
    var h = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">Nghe và gõ từ</span></div><p class="s3v-qt">' + E(ex.hint) + '</p>' +
      '<button type="button" class="s3v-play" data-act="s3v:say" data-w="' + E(ex.say) + '" aria-label="Nghe từ">' + IC('volume', 28) + '<span>Nghe</span></button>' + fld +
      (t ? fbBox(t.ok, 'Đáp án: <b class="s3v-kw">' + E(ex.w) + '</b>') + miniEntry(ex.w) : EP.ui.btn('Kiểm tra', { kind: 'pri', act: 's3v:check', icon: 'check' })) + '</section>';
    return { html: h, ok: !!t };
  }
  function writeBody(id, q) {
    var g = G[id], wr = ui.wr[id] || (ui.wr[id] = { text: '', res: null });
    if (q.r && !wr.res) { wr.text = SAMPLE[id]; wr.res = grade(id, wr.text); }
    var chips = '<div class="s3v-chips">' + g.words.map(function (w) { return '<span class="s3v-cc' + (wr.res && wr.res.used.indexOf(w) >= 0 ? ' used' : '') + '">' + E(w) + '</span>'; }).join('') + '</div>';
    var res = '';
    if (wr.res) {
      var r = wr.res;
      res = r.used.length >= 2
        ? '<div class="s3v-fb ok" role="status">' + IC('check', 18) + '<div><b>Dùng đúng ' + r.used.length + ' từ: ' + E(r.used.join(', ')) + '</b><p>Câu rõ nghĩa và đúng ngữ pháp. Gợi ý nhỏ: thêm một trạng từ hoặc mệnh đề lý do để câu giàu hơn.</p></div></div>'
        : '<div class="s3v-fb no" role="status">' + IC('alert', 18) + '<div><b>Chưa đủ từ của nhóm</b><p>Câu mới dùng ' + r.used.length + ' từ. Hãy dùng ít nhất 2 từ trong danh sách trên.</p></div></div>';
    }
    var h = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">Dùng từ</span><span class="chip sk-w">AI chấm</span></div><p class="s3v-qt">Viết 1 câu có ít nhất 2 từ của nhóm.</p>' + chips +
      EP.ui.field({ label: 'Câu của bạn', name: 'sent', multiline: true, value: wr.text, placeholder: 'vd. ' + SAMPLE[id] }) +
      '<div class="s3v-btns">' + EP.ui.btn('Chấm câu', { kind: wr.res ? 'out' : 'pri', act: 's3v:grade', icon: 'sparkles' }) + '</div>' + res + '</section>';
    return { html: h, ok: !!wr.res };
  }
  function grade(id, text) { return { used: G[id].words.filter(function (w) { return usedWord(text, w); }) }; }

  function session(id, q, A) {
    var g = G[id]; if (!g) return null;
    var steps = stepsOf(id), k = q.step || 'hook', i = +q.i || 0, idx = stepIdx(steps, k, i), st = steps[idx], prev = steps[idx - 1], next = steps[idx + 1], body = '', gate = false, nl = 'Tiếp';
    var T = TYPES[g.type];
    if (k === 'hook') {
      body = '<section class="s3v-hook"><p class="s3v-eyebrow">' + IC(T[1], 14) + ' ' + T[0] + ' · ' + g.cefr + ' · ' + g.words.length + ' từ' + (g.part ? ' · nhóm ' + g.part : '') + '</p><h1>' + E(g.title) + '</h1>' +
        '<blockquote class="s3v-hq">' + E(g.hook) + '</blockquote></section>' + EP.ui.card(diagram(id) + '<p class="s3v-link">' + E(g.link) + '</p>', { cls: 's3v-dcard' }) +
        '<p class="hint s3v-meta">Học xong: +' + g.words.length + ' từ vào ôn tập · khoảng ' + g.minutes + ' phút</p>';
      nl = 'Bắt đầu học';
    } else if (k === 'passage') {
      var showVi = ui.trans[id];
      body = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">Đọc đoạn văn</span><button type="button" class="btn ghost sm" data-act="s3v:say" data-w="' + E(g.words[0]) + '">' + IC('volume', 16) + '<span>Nghe cả đoạn</span></button></div>' +
        '<p class="hint">Bấm từ tô đậm để xem nghĩa.</p><p class="s3v-pass">' + passageHtml(g.passage[0]) + '</p>' +
        '<button type="button" class="s3v-tr" data-act="s3v:trans" aria-expanded="' + !!showVi + '">' + IC(showVi ? 'chevu' : 'chevd', 16) + '<span>' + (showVi ? 'Ẩn bản dịch' : 'Xem bản dịch') + '</span></button>' + (showVi ? '<p class="s3v-pass vi">' + E(g.passage[1]) + '</p>' : '') + '</section>';
      nl = 'Học từ đầu tiên';
    } else if (k === 'card') {
      body = wordCard(g.words[i]);
      nl = next && next.k === 'card' ? 'Từ tiếp: ' + g.words[i + 1] : 'Tiếp';
    } else if (k === 'contrast') {
      var c = g.contrast;
      body = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">Phân biệt</span></div><h2 class="s3v-ct">' + E(c.title) + '</h2><ul class="s3v-tbl">' + c.rows.map(function (r) {
        return '<li><b>' + E(r[0]) + '</b><span>' + E(r[1]) + '</span><p class="s3v-en">' + kw(r[2]) + '</p></li>';
      }).join('') + '</ul></section>';
    } else {
      var b = k === 'match' ? matchBody(id, q) : k === 'listen' ? listenBody(id, q) : k === 'write' ? writeBody(id, q) : k === 'done' ? null : mcqBody(id, k, q, k === 'form' ? g.ex.form.kind : null);
      if (b) { body = b.html; gate = !b.ok; }
      if (k === 'write') { nl = ui.wr[id] && ui.wr[id].res ? 'Hoàn thành' : 'Bỏ qua'; gate = false; }
      if (k === 'done') body = doneBody(id, q, A);
    }
    var fromRoad = q.from === 'road';
    var o = { back: fromRoad ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Từ vựng', href: '#/ielts/vocab' }, title: g.short,
      q: { label: stepLabel(g, st), bar: Math.round(idx / (steps.length - 1) * 100) }, body: body + (k === 'done' ? '' : foot(prev, next, nl, gate, q, id)) };
    return { full: true, active: 'vocab', html: A.ui.examFrame(o) };
  }
  function doneBody(id, q, A) {
    var g = G[id], n = g.words.length, answered = ['fill', 'coll', 'form', 'recall'].filter(function (k) { return ui.ans[id + ':' + k] != null; });
    var right = answered.filter(function (k) { return ui.ans[id + ':' + k] === g.ex[k].a; }).length, pct = answered.length ? Math.round(right / answered.length * 100) : 100;
    markDone(id);
    var nx = CATALOG.filter(function (x) { return x !== id && done().indexOf(x) < 0; })[0], fromRoad = q.from === 'road';
    var btns = fromRoad ? EP.ui.btn('Về Lộ trình', { kind: 'pri', act: 'r:finish', icon: 'check', wide: true })
      : EP.ui.btn('Về Từ vựng', { kind: 'pri', act: 's3v:go', data: { p: '/ielts/vocab' }, wide: true }) + (nx ? EP.ui.btn('Học nhóm tiếp theo', { kind: 'out', act: 's3v:go', data: { p: url('/ielts/vocab/group/' + nx, { step: 'hook' }, {}) }, wide: true }) : '');
    return '<section class="card s3v-done"><span class="s3v-dic">' + IC('party', 40) + '</span><h1>Xong nhóm "' + E(g.title) + '"</h1><p class="s3v-xp">+25 XP</p>' +
      '<div class="s3v-stats"><div><b>' + n + '</b><small>Từ mới</small></div><div><b>' + pct + '%</b><small>Chính xác lần đầu</small></div><div><b>' + n * 2 + '</b><small>Thẻ vào ôn tập</small></div></div>' +
      '<p class="hint">' + n + ' từ đã vào ôn tập: mỗi từ có thẻ Nhận diện và thẻ Vận dụng.</p><div class="s3v-chips">' + g.words.map(function (w) { return '<span class="s3v-cc">' + E(w) + '</span>'; }).join('') + '</div><div class="s3v-btns col">' + btns + '</div></section>';
  }

  // ═══ Trang Từ vựng ═══
  // Khối "Hôm nay" (giống thẻ Bước của Đường học): 2 việc theo thứ tự, việc hiện tại có nút chính.
  function today(A) {
    var ng = nextGroup(), g = G[ng], rv = store().get('reviewed', false);
    var prev = g.words.slice(0, 4).map(function (w) { return '<span class="s3v-cc">' + (g.type === 'root' ? colored(w) : E(w)) + '</span>'; }).join('');
    var tasks = [
      { done: rv, icon: 'repeat', t: 'Ôn 12 từ đến hạn', m: '7 Nhận diện · 5 Vận dụng · 10 phút', b: 'Bắt đầu ôn', p: '/ielts/vocab/review?kind=review' },
      { done: false, icon: 'layers', t: 'Học nhóm mới: ' + g.title, m: TYPES[g.type][0] + ' · ' + g.cefr + ' · ' + g.words.length + ' từ · ' + g.minutes + ' phút', b: 'Học', p: url('/ielts/vocab/group/' + ng, { step: 'hook' }, {}), prev: prev }
    ];
    var cur = tasks[0].done ? 1 : 0, n = tasks.filter(function (x) { return x.done; }).length;
    return '<section class="s3v-hero" aria-label="Hôm nay"><div class="s3v-hh"><div><small>Hôm nay</small><b>' + n + '/2 việc · khoảng 18 phút</b></div>' +
      '<span class="s3v-hseg" aria-hidden="true">' + tasks.map(function (x, i) { return '<i class="' + (x.done ? 'on' : i === cur ? 'cur' : '') + '"></i>'; }).join('') + '</span></div>' +
      '<ol class="s3v-tasks">' + tasks.map(function (x, i) {
        return '<li class="' + (x.done ? 'done' : i === cur ? 'cur' : '') + '"><span class="s3v-tic" aria-hidden="true">' + IC(x.done ? 'check' : x.icon, 20) + '</span><div class="s3v-tx"><b>' + E(x.t) + '</b><small>' + E(x.m) + '</small>' + (x.prev ? '<div class="s3v-wp">' + x.prev + '</div>' : '') + '</div>' +
          A.ui.btn(x.done ? 'Làm lại' : x.b, { kind: x.done ? 'ghost' : i === cur ? 'pri' : 'out', act: 's3v:go', data: { p: x.p } }) + '</li>';
      }).join('') + '</ol></section>';
  }
  // Cột phải (máy tính ≥ 1024): lịch ôn, tiến độ, Từ của tôi. Màn hẹp ẩn như Đường học.
  function rail(A) {
    var d = done(), learned = 0; d.forEach(function (id) { if (G[id]) learned += G[id].words.length; });
    var due = [['Hôm nay', 12], ['Ngày mai', 8], ['Thứ Sáu', 15], ['Tuần sau', 31]], mx = 31;
    var mine = MINE.length + store().get('added', []).length - store().get('gone', []).length;
    return '<aside class="s3v-rail" aria-label="Tóm tắt từ vựng">' +
      '<section class="s3v-rc2"><h2>' + IC('calendar', 18) + ' Lịch ôn</h2><ul class="s3v-due2">' + due.map(function (x, i) {
        return '<li' + (i ? '' : ' class="on"') + '><span>' + x[0] + '</span><i><b style="width:' + Math.round(x[1] / mx * 100) + '%"></b></i><em>' + x[1] + '</em></li>';
      }).join('') + '</ul></section>' +
      '<section class="s3v-rc2"><h2>' + IC('trophy', 18) + ' Tiến độ</h2><div class="s3v-big"><b>' + learned + '</b><span>từ đã học</span></div>' +
      '<div class="s3v-kv"><span>Nhóm đã học</span><b>' + d.length + '/' + CATALOG.length + '</b></div>' + A.ui.bar(Math.round(d.length / CATALOG.length * 100)) +
      '<div class="s3v-kv"><span>Đã nhớ chắc</span><b>3 từ</b></div></section>' +
      '<section class="s3v-rc2"><h2>' + IC('bookmark', 18) + ' Từ của tôi</h2><div class="s3v-kv"><span>' + mine + ' từ đã lưu</span><span class="chip warn">1 thiếu nghĩa</span></div>' +
      '<div class="s3v-btns">' + A.ui.btn('Xem', { kind: 'out', sm: 1, act: 's3v:tab', data: { v: 'mine' } }) + A.ui.btn('Thêm từ', { kind: 'ghost', sm: 1, icon: 'plus', act: 's3v:add' }) + '</div></section></aside>';
  }
  function typeIcon(t) { return '<span class="s3v-ti t-' + t + '" aria-hidden="true">' + IC(TYPES[t][1], 20) + '</span>'; }
  function groupCard(id, A) {
    var g = G[id], isDone = done().indexOf(id) >= 0, isNext = !isDone && id === nextGroup(), words = g.words.slice(0, 3);
    var prev = words.map(function (w) { return '<span class="s3v-cc">' + (g.type === 'root' ? colored(w) : E(w)) + '</span>'; }).join('') + (g.words.length > 3 ? '<span class="s3v-cc more">+' + (g.words.length - 3) + '</span>' : '');
    return '<article class="card s3v-gc' + (isDone ? ' done' : '') + (isNext ? ' next' : '') + '">' + typeIcon(g.type) + '<div class="s3v-gb"><a class="s3v-gt" href="#/ielts/vocab/group/' + id + '?step=hook" data-act="s3v:go" data-p="' + E(url('/ielts/vocab/group/' + id, { step: 'hook' }, {})) + '">' + E(g.title) + '</a>' +
      '<div class="s3v-gm"><span>' + TYPES[g.type][0] + '</span><span>' + g.cefr + '</span><span>' + g.words.length + ' từ</span><span>' + g.minutes + ' phút</span></div><div class="s3v-wp">' + prev + '</div></div>' +
      '<div class="s3v-gs">' + (isDone ? '<span class="chip ok">' + IC('check', 12) + ' Đã học</span>' : isNext ? '<span class="chip">Tiếp theo</span>' : '') + A.ui.btn(isDone ? 'Học lại' : 'Học', { kind: isDone ? 'ghost' : isNext ? 'pri' : 'out', sm: 1, act: 's3v:go', data: { p: url('/ielts/vocab/group/' + id, { step: 'hook' }, {}) } }) + '</div></article>';
  }
  // Gốc từ đang có nội dung: 1 thẻ ngang (gốc to · nghĩa · tiến độ · Xem gốc). Gốc "Sắp có" gom xuống cuối trang.
  function rootCards(A) {
    var d = done();
    return ROOTS.filter(function (r) { return !r.soon; }).map(function (r) {
      var n = r.groups.filter(function (x) { return d.indexOf(x) >= 0; }).length, pct = Math.round(n / r.groups.length * 100);
      return '<a class="card s3v-rootw" href="#/ielts/vocab/root/' + r.id + '" data-act="s3v:go" data-p="/ielts/vocab/root/' + r.id + '"><span class="s3v-rf"><span class="s3v-r">' + r.form + '</span>' + (r.alt ? '<small>' + r.alt + '</small>' : '') + '</span>' +
        '<span class="s3v-rwm"><b>Gốc từ: ' + r.mean + '</b><small>' + r.words + ' từ · ' + r.groups.length + ' nhóm · ' + n + '/' + r.groups.length + ' nhóm đã học</small>' + A.ui.bar(pct) + '</span><span class="s3v-rgo">Xem gốc' + IC('chev', 16) + '</span></a>';
    }).join('');
  }
  function groupsTab(q, A) {
    var typ = ui.typ;
    var types = [['all', 'Tất cả'], ['root', 'Gốc từ'], ['topic', 'Chủ đề'], ['family', 'Họ từ'], ['collocation', 'Collocation'], ['synonym', 'Đồng nghĩa']];
    var h = '<div class="s3v-filt pills">' + A.ui.seg(types, typ, 's3v:type') + '</div>';
    if (typ === 'all' || typ === 'root') h += rootCards(A);
    var live = CATALOG.filter(function (id) { return typ === 'all' || G[id].type === typ; });
    var soon = OTHER.filter(function (o) { return typ === 'all' || o.type === typ; })
      .concat(typ === 'all' || typ === 'root' ? ROOTS.filter(function (r) { return r.soon && !OTHER.some(function (o) { return o.title.indexOf(r.form) >= 0; }); }).map(function (r) { return { type: 'root', cefr: '', title: 'Gốc ' + r.form + ': ' + r.mean, n: r.words }; }) : []);
    var names = { A2: 'A2 · Cơ bản', B1: 'B1 · Nền tảng', B2: 'B2 · Phát triển', C1: 'C1' };
    if (!live.length) h += A.ui.empty({ title: 'Chưa có nhóm loại này', desc: 'Nhóm loại này đang soạn. Xem danh sách Sắp có bên dưới.', icon: 'layers' });
    LV_ORDER.forEach(function (lv) {
      var rows = live.filter(function (id) { return G[id].cefr === lv; }); if (!rows.length) return;
      h += '<section class="s3v-lvs"><h2 class="s3v-h2">' + names[lv] + ' <span class="hint">' + rows.length + ' nhóm</span></h2><div class="s3v-glist">' + rows.map(function (id) { return groupCard(id, A); }).join('') + '</div></section>';
    });
    if (soon.length) h += '<details class="s3v-soon"' + (q.soon === '1' ? ' open' : '') + '><summary>' + IC('chevd', 16) + ' Sắp có · ' + soon.length + ' nhóm</summary><ul>' + soon.map(function (o) {
      return '<li>' + typeIcon(o.type) + '<span><b>' + E(o.title) + '</b><small>' + TYPES[o.type][0] + (o.cefr ? ' · ' + o.cefr : '') + ' · ' + o.n + ' từ</small></span></li>';
    }).join('') + '</ul></details>';
    return h;
  }
  function reviewTab(A) {
    var r = REVIEW[0];
    return '<div class="s3v-rvgrid"><section class="card s3v-rvsum"><div class="chead"><span class="cic">' + IC('repeat', 20) + '</span><div><h2>12 từ đến hạn hôm nay</h2><p class="desc">7 thẻ Nhận diện · 5 thẻ Vận dụng</p></div></div><div class="cbody">' +
      '<ul class="s3v-due"><li><b>Hôm nay</b><span>12</span></li><li><b>Ngày mai</b><span>8</span></li><li><b>Thứ Sáu</b><span>15</span></li><li><b>Tuần sau</b><span>31</span></li></ul>' +
      A.ui.btn('Bắt đầu ôn (12)', { kind: 'pri', icon: 'repeat', wide: 1, act: 's3v:go', data: { p: '/ielts/vocab/review?kind=review' } }) + '</div></section>' +
      '<section class="card s3v-rvsum"><div class="chead"><span class="cic">' + IC('eye', 20) + '</span><div><h2>Cách ôn mới: câu có ngữ cảnh</h2><p class="desc">Không còn thẻ "từ : nghĩa". Bạn gặp từ trong một câu, rồi chọn nghĩa hoặc điền từ.</p></div></div><div class="cbody"><div class="s3v-prev"><span class="chip">Nhận diện</span><p class="s3v-ctx">' + kw(r.sent) + '</p><p class="hint">' + r.q + '</p>' +
      '<div class="s3v-chips">' + r.o.slice(0, 3).map(function (o) { return '<span class="s3v-cc">' + E(o) + '</span>'; }).join('') + '</div></div><p class="hint">Sau mỗi câu có mục từ thu gọn: nghĩa, 1 ví dụ, collocation.</p></div></section></div>';
  }
  function mineTab(q, A) {
    var added = store().get('added', []), rows = MINE.map(function (m, i) { return { w: m[0], m: m[1], s: m[2], d: m[3], i: i }; }).concat(added.map(function (a, i) { return { w: a[0], m: a[1], s: 'Tự thêm', d: 'Mai', i: 100 + i }; }));
    var gone = store().get('gone', []); rows = rows.filter(function (r) { return gone.indexOf(r.w) < 0; });
    if (q.state === 'empty') rows = [];
    var srcs = [['all', 'Tất cả'], ['Nhóm từ', 'Nhóm từ'], ['Đọc', 'Đọc'], ['Nghe', 'Nghe'], ['Tự thêm', 'Tự thêm']];
    var f = rows.filter(function (r) { return ui.src === 'all' || r.s.indexOf(ui.src) === 0; });
    var head = '<div class="s3v-mh2"><h2 class="s3v-h2">Từ của tôi · ' + rows.length + '</h2>' + A.ui.btn('Thêm từ', { kind: 'pri', sm: 1, icon: 'plus', act: 's3v:add' }) + '</div>';
    if (!rows.length) return head + A.ui.empty({ icon: 'bookmark', title: 'Chưa có từ nào', desc: 'Lưu từ khi đọc, nghe hoặc học nhóm để ôn ở đây.', action: A.ui.btn('Học nhóm mới', { kind: 'pri', act: 's3v:go', data: { p: url('/ielts/vocab/group/' + nextGroup(), { step: 'hook' }, {}) } }) });
    return head + '<div class="s3v-filt">' + A.ui.seg(srcs, ui.src, 's3v:src') + '</div><ul class="s3v-ml">' + f.map(function (r) {
      return '<li class="card s3v-mr"><div class="s3v-mt1"><b>' + E(r.w) + '</b>' + (r.m ? '<span>' + E(r.m) + '</span>' : '<span class="chip warn">Thiếu nghĩa</span>') + '</div><div class="s3v-mt2"><span class="chip mut">' + E(r.s) + '</span><small>Ôn: ' + E(r.d) + '</small></div>' +
        '<div class="s3v-mt3">' + A.ui.iconBtn('pen', 'Sửa nghĩa ' + r.w, { act: 's3v:edit', data: { w: r.w, m: r.m } }) + A.ui.iconBtn('trash', 'Xoá ' + r.w, { act: 's3v:del', data: { w: r.w } }) + '</div></li>';
    }).join('') + '</ul>';
  }
  function libTab(q, A) {
    var ids = Object.keys(W).sort(), qs = (q.q != null ? q.q : ui.q).trim().toLowerCase();
    var f = ids.filter(function (w) { return (ui.libLv === 'all' || W[w].cefr === ui.libLv) && (!qs || w.indexOf(qs) >= 0 || W[w].vi.toLowerCase().indexOf(qs) >= 0); });
    var shown = (q.more === '1' || ui.lim > 24) ? f : f.slice(0, 24);
    var bar = '<div class="s3v-fbar">' + A.ui.field({ label: '', name: 'q', value: qs, placeholder: 'Tìm từ hoặc nghĩa' }) + '<div class="s3v-filt">' + A.ui.seg([['all', 'Mọi cấp'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1']], ui.libLv, 's3v:libLv') + '</div></div>';
    if (!f.length) return bar + A.ui.empty({ icon: 'search', title: 'Không tìm thấy từ nào', desc: 'Thử từ khác hoặc bỏ bộ lọc cấp.' });
    return bar + '<p class="hint">' + f.length + ' mục từ · bấm để xem mục từ đầy đủ</p><ul class="s3v-lg">' + shown.map(function (w) {
      var e = W[w];
      return '<li><a class="card s3v-lw" href="#/ielts/vocab/word/' + encodeURIComponent(w) + '"><div class="s3v-lw1"><b>' + (e.parts ? colored(w) : E(w)) + '</b><span class="chip">' + e.cefr + '</span></div><small>' + POS[e.pos] + ' · ' + E(e.ipa) + '</small><span class="s3v-lw2">' + E(e.vi) + '</span></a></li>';
    }).join('') + '</ul>' + (shown.length < f.length ? '<div class="s3v-btns">' + A.ui.btn('Xem thêm ' + Math.min(24, f.length - shown.length), { kind: 'out', act: 's3v:more' }) + '</div>' : '');
  }
  function home(q, A) {
    var tab = ['groups', 'roots', 'review', 'mine', 'lib'].indexOf(q.tab) >= 0 ? q.tab : 'groups';
    var right = '<span class="s3v-hb">' + A.ui.iconBtn('gear', 'Cài đặt ôn tập', { act: 's3v:settings' }) + A.ui.iconBtn('info', 'Cách học từ vựng', { act: 's3v:help' }) + '</span>';
    var tabs = A.ui.seg([['groups', 'Nhóm từ'], ['roots', 'Gốc từ'], ['review', 'Ôn tập'], ['mine', 'Từ của tôi'], ['lib', 'Thư viện']], tab, 's3v:tab');
    var body = q.state === 'loading' ? A.ui.loading() : q.state === 'error' ? A.ui.error({ act: 's3v:retry' })
      : tab === 'groups' || tab === 'roots' ? groupsTab(q, A) : tab === 'review' ? reviewTab(A) : tab === 'mine' ? mineTab(q, A) : libTab(q, A);
    return '<div class="page s3v-page s3v-home">' + A.ui.pageTitle('Từ vựng', right) + '<div class="s3v-wrap"><div class="s3v-main">' + today(A) + '<div class="s3v-tabs">' + tabs + '</div>' + body + '</div>' + rail(A) + '</div></div>';
  }
  // ═══ Tổng quan gốc ═══
  function rootPage(A) {
    var d = done(), cells = PEND_TABLE.map(function (w) {
      return '<a class="s3v-cell" href="#/ielts/vocab/word/' + encodeURIComponent(w) + '?from=root"><b>' + colored(w) + '</b><small>' + E(W[w].vi.split(';')[0].split(',')[0]) + '</small></a>';
    }).join('');
    var groups = ['pend-hang', 'pend-weigh'].map(function (id) { return groupCard(id, A); }).join('');
    return '<div class="page s3v-page s3v-rootp"><a class="s3v-back" href="#/ielts/vocab?tab=roots">' + IC('chevl', 18) + '<span>Từ vựng</span></a>' +
      '<section class="card s3v-rh"><div class="s3v-rl"><span class="s3v-bigroot"><span class="s3v-r">-pend-</span></span><small class="s3v-alt">-pens-</small><p class="s3v-mean">treo · cân · trả</p>' +
      '<p class="desc">Latin pendere (treo, cân) và pensare (cân nhắc). Gốc đổi pend → pens khi thêm -ion, -ive, -ate.</p><div class="s3v-leg"><span><i class="s3v-sw r"></i>gốc</span><span><i class="s3v-sw a"></i>tiền tố, hậu tố</span></div></div>' +
      '<div class="s3v-rr"><h2 class="s3v-h2">14 từ cùng gốc</h2><div class="s3v-cells">' + cells + '</div></div></section>' +
      '<section class="s3v-lvs"><h2 class="s3v-h2">Học theo 2 nhóm</h2><div class="s3v-glist">' + groups + '</div></section>' +
      A.ui.card('<div class="s3v-aff">' + AFFIX.map(function (a) { return '<span class="s3v-ac"><b class="s3v-a">' + E(a[0]) + '</b><small>' + E(a[1]) + '</small></span>'; }).join('') + '</div>', { title: 'Tiền tố và hậu tố trong gốc này', icon: 'layers' }) +
      A.ui.note(ROOT_NOTE, 'info') + '</div>';
  }
  function wordPage(w, q, A) {
    if (!W[w]) return { active: 'vocab', html: '<div class="page">' + A.ui.empty({ icon: 'search', title: 'Không có mục từ này', action: A.ui.btn('Về Thư viện', { kind: 'out', href: '#/ielts/vocab?tab=lib' }) }) + '</div>' };
    var gid = groupOf(w), fr = q.from === 'root', e = W[w];
    var back = fr ? '<a class="s3v-back" href="#/ielts/vocab/root/pend">' + IC('chevl', 18) + '<span>Gốc -pend-</span></a>' : '<a class="s3v-back" href="#/ielts/vocab?tab=lib">' + IC('chevl', 18) + '<span>Thư viện</span></a>';
    var grp = gid ? '<div class="s3v-in">' + typeIcon(G[gid].type) + '<div><small>Thuộc nhóm</small><b>' + E(G[gid].title) + '</b></div>' + A.ui.btn('Học nhóm', { kind: 'out', sm: 1, act: 's3v:go', data: { p: url('/ielts/vocab/group/' + gid, { step: 'hook' }, {}) } }) + '</div>' : '';
    return { active: 'vocab', sub: false, html: '<div class="page s3v-page s3v-wordp">' + back + grp + wordCard(w) + '</div>' };
  }

  // ═══ Ôn bằng câu ngữ cảnh ═══
  function legacyReview(q, A) {
    var fromRoad = q.from === 'road', i = Math.max(0, Math.min(REVIEW.length - 1, +q.i || 0)), res = q.step === 'result';
    var back = fromRoad ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Từ vựng', href: '#/ielts/vocab' };
    if (res) {
      if (!fromRoad) store().set('reviewed', true);
      var btn = fromRoad ? EP.ui.btn('Về Lộ trình', { kind: 'pri', act: 'r:finish', icon: 'check', wide: 1 }) : EP.ui.btn('Về Từ vựng', { kind: 'pri', act: 's3v:go', data: { p: '/ielts/vocab' }, wide: 1 });
      return { full: true, active: 'vocab', html: A.ui.examFrame({ back: back, title: 'Ôn từ', body: '<section class="card s3v-done"><span class="s3v-dic">' + IC('party', 40) + '</span><h1>Xong 6 thẻ ôn</h1><p class="s3v-xp">+25 XP</p><div class="s3v-stats"><div><b>6</b><small>Đã ôn</small></div><div><b>5</b><small>Đúng lần đầu</small></div><div><b>83%</b><small>Chính xác</small></div></div><div class="s3v-btns col">' + btn + '</div></section>' }) };
    }
    var r = REVIEW[i], key = 'rv:' + i, ch = chosen(key, r, q), ans = ch != null;
    var opts = r.o.map(function (t, j) {
      var cls = 'opt s3v-o' + (ans ? (j === r.a ? ' s3v-ok' : j === ch ? ' s3v-no' : '') : '');
      return '<button type="button" class="' + cls + '" data-act="s3v:rpick" data-j="' + j + '"' + (ans ? ' aria-disabled="true"' : '') + '><b>' + E(t) + '</b></button>';
    }).join('');
    var sent = r.k === 'recog' ? kw(r.sent) : E(r.sent).replace('___', ans ? '<span class="s3v-blank on">' + E(r.o[r.a]) + '</span>' : '<span class="s3v-blank" aria-label="chỗ trống"></span>');
    var next = i + 1 < REVIEW.length ? { i: i + 1 } : { step: 'result' };
    var body = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">' + (r.k === 'recog' ? 'Nhận diện' : 'Vận dụng') + '</span><button type="button" class="btn ghost sm" data-act="s3v:say" data-w="' + E(r.w) + '">' + IC('volume', 16) + '<span>Nghe câu</span></button></div>' +
      '<p class="s3v-ctx">' + sent + '</p>' + (r.k === 'recog' ? '<p class="s3v-qt">' + E(r.q) + '</p>' : '<p class="hint">Gợi ý (nghĩa EN): ' + E(r.hint) + '</p>') +
      '<div class="opts s3v-opts" role="group">' + opts + '</div>' +
      (ans ? fbBox(ch === r.a, 'Lần ôn tới: sau ' + (ch === r.a ? 3 : 1) + ' ngày.') + miniEntry(r.w) : '') + '</section>' +
      '<div class="s3v-foot"><span></span>' + EP.ui.btn(i + 1 < REVIEW.length ? 'Tiếp' : 'Xem kết quả', { kind: 'pri', act: 's3v:go', data: { p: url('/ielts/vocab/review', Object.assign({ kind: 'review' }, next), q) }, disabled: !ans }) + '</div>';
    return { full: true, active: 'vocab', html: A.ui.examFrame({ back: back, title: 'Ôn từ', q: { label: 'Thẻ ' + (i + 1) + '/' + REVIEW.length, bar: Math.round(i / REVIEW.length * 100) }, body: body }) };
  }

  // ═══ Từ vựng thật: nhóm + mục từ trong data/vocab.js, tiến độ + ôn lặp lại trong A.engine ═══
  // Route: /ielts/vocab (trang chính) · /g/<slug>?step=hook|passage|card&i=|contrast|fill|coll|form|recall|listen|done · /review?kind=review · /w/<lemma:pos>
  var R = { data: null, err: false, busy: false, order: [], by: {} };
  var RSTEP = ['hook', 'passage', 'card', 'contrast', 'fill', 'coll', 'form', 'recall', 'listen', 'done'];
  var CEFR_RANK = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
  function realReady(A) {
    if (R.data) return true;
    if (!R.busy) {
      R.busy = true; R.err = false;
      A.loadData('vocab').then(function (m) {
        return Promise.all(m.parts.map(function (n) { return A.loadData(n); })).then(function (parts) {
          var d = { groups: [], entries: {}, roots: m.roots, collocations: m.collocations };
          parts.forEach(function (p) { d.groups = d.groups.concat(p.groups); Object.assign(d.entries, p.entries); });
          return d;
        });
      }).then(function (d) {
        R.data = d; R.busy = false; R.by = {};
        R.order = d.groups.map(function (g, i) { return { g: g, i: i }; }).sort(function (a, b) { return (CEFR_RANK[a.g.cefr] - CEFR_RANK[b.g.cefr]) || (a.i - b.i); }).map(function (x) { return x.g; });
        R.order.forEach(function (g) { R.by[g.slug] = g; });
        A.render();
      }).catch(function () { R.busy = false; R.err = true; A.render(); });
    }
    return false;
  }
  function eng(A) { return A.engine; }
  function gDone(A, slug) { return eng(A).progress.isDone('vocab_group', slug); }
  function nextReal(A) { for (var i = 0; i < R.order.length; i++) if (!gDone(A, R.order[i].slug)) return R.order[i]; return R.order[0] || null; }
  function lemmaOf(id) { return id.split(':')[0]; }
  function entryOf(id) { return R.data.entries[id] || null; }
  function wordIds(g) { return g.words; }
  function hashS(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function stemRe(lemma) { var st = lemma.length > 5 ? lemma.slice(0, lemma.length - 2) : lemma.length > 3 ? lemma.slice(0, lemma.length - 1) : lemma; return new RegExp('\\b(' + st.replace(/[^a-z]/gi, '') + '[a-z]*)', 'i'); }
  function hiWord(text, lemma) { var re = stemRe(lemma), m = re.exec(text); if (!m) return E(text); return E(text.slice(0, m.index)) + '<b class="s3v-kw">' + E(m[1]) + '</b>' + E(text.slice(m.index + m[1].length)); }
  function blankOut(text, lemma) { var re = stemRe(lemma), m = re.exec(text); if (!m) return null; return { before: text.slice(0, m.index), word: m[1], after: text.slice(m.index + m[1].length) }; }
  function rstore(A) { return A.store(ID); }
  function gst(A, slug) { return rstore(A).get('g:' + slug, { a: {}, t: {}, res: null }); }
  function gsave(A, slug, st) { rstore(A).set('g:' + slug, st); }
  function rUrl(slug, step, i, q) { return url('/ielts/vocab/g/' + slug, { step: step, i: i }, q); }
  function rSteps(g) {
    var s = ['hook', 'passage'];
    g.words.forEach(function (w, i) { s.push({ k: 'card', i: i }); });
    if (g.contrast) s.push('contrast');
    ['fill', 'coll', 'form', 'recall', 'listen'].forEach(function (k) { if (g.exercises && g.exercises[k]) s.push(k); });
    s.push('done');
    return s.map(function (x) { return typeof x === 'string' ? { k: x } : x; });
  }
  function posVi(p) { return { noun: 'noun', verb: 'verb', adjective: 'adj', adverb: 'adv' }[p] || p; }

  function realCard(id) {
    var e = entryOf(id); if (!e) return '<p class="hint">Chưa có mục từ ' + E(id) + '</p>';
    var h = '<header class="s3v-wh"><div class="s3v-wt"><h2 class="s3v-word">' + E(e.lemma) + '</h2><div class="s3v-wm"><span class="chip mut">' + E(posVi(e.pos)) + '</span><span class="chip">' + E(e.cefr) + '</span></div></div>' +
      '<div class="s3v-au"><button type="button" class="s3v-sp" data-act="s3v:rsay" data-t="' + E(e.lemma) + '" aria-label="Nghe giọng Anh">' + IC('volume', 16) + '<span>UK</span><code>' + E(e.ipa_uk || '') + '</code></button>' +
      (e.ipa_us ? '<button type="button" class="s3v-sp" data-act="s3v:rsay" data-t="' + E(e.lemma) + '" data-v="US" aria-label="Nghe giọng Mỹ">' + IC('volume', 16) + '<span>US</span><code>' + E(e.ipa_us) + '</code></button>' : '') + '</div></header>';
    (e.senses || []).forEach(function (s, si) {
      h += sec('Nghĩa' + (e.senses.length > 1 ? ' ' + (si + 1) : ''), '<p class="s3v-def">' + E(s.definition_en) + '</p><p class="s3v-vi"><b>' + E(s.meaning_vi) + '</b></p>' +
        (s.pattern ? '<p class="s3v-pat">' + IC('pen', 14) + '<span>Mẫu câu: <code>' + E(s.pattern) + '</code></span></p>' : '') +
        '<ul class="s3v-ex">' + (s.examples || []).map(function (x) { return '<li><p class="s3v-en">' + hiWord(x.en, e.lemma) + '</p><p class="s3v-vi2">' + E(x.vi) + '</p></li>'; }).join('') + '</ul>');
    });
    if ((e.family || []).length) h += sec('Họ từ', '<div class="s3v-chips">' + e.family.map(function (f) { return '<span class="s3v-cc">' + E(f.word) + ' <small>' + E(posVi(f.pos)) + '</small></span>'; }).join('') + '</div>');
    if ((e.collocations || []).length) h += sec('Collocation', '<div class="s3v-chips">' + e.collocations.map(function (c) { return '<span class="s3v-cc">' + E(c) + '</span>'; }).join('') + '</div>');
    if ((e.synonyms || []).length) h += sec('Đồng nghĩa', '<ul class="s3v-ex">' + e.synonyms.map(function (s) { return '<li><p class="s3v-en"><b>' + E(s.word) + '</b></p><p class="s3v-vi2">' + E(s.note_vi || '') + '</p></li>'; }).join('') + '</ul>');
    (e.mistakes_vi || []).slice(0, 1).forEach(function (m) { h += sec('Lỗi hay gặp', '<div class="s3v-mis"><p class="bad">' + IC('x', 14) + '<span>' + E(m.wrong) + '</span></p><p class="good">' + IC('check', 14) + '<span>' + E(m.right) + '</span></p><small>' + E(m.note_vi || '') + '</small></div>'); });
    if (e.ielts_tip) h += '<p class="s3v-tip"><span class="chip sk-w">IELTS</span><span>' + E(e.ielts_tip) + '</span></p>';
    return '<article class="card s3v-wc"><div class="s3v-wcb">' + h + '</div></article>';
  }
  function realMini(id) {
    var e = id && entryOf(id); if (!e) return '';
    var s = (e.senses || [])[0] || {}, x = (s.examples || [])[0];
    return '<div class="s3v-mini"><div class="s3v-mh"><b class="s3v-mw0">' + E(e.lemma) + '</b><span class="chip mut">' + E(posVi(e.pos)) + '</span><span class="chip">' + E(e.cefr) + '</span><code>' + E(e.ipa_uk || '') + '</code></div>' +
      '<p class="s3v-def">' + E(s.definition_en || '') + '</p><p class="s3v-vi"><b>' + E(s.meaning_vi || '') + '</b></p>' + (x ? '<p class="s3v-en">' + hiWord(x.en, e.lemma) + '</p><p class="s3v-vi2">' + E(x.vi) + '</p>' : '') +
      '<div class="s3v-chips">' + (e.collocations || []).slice(0, 3).map(function (c) { return '<span class="s3v-cc">' + E(c) + '</span>'; }).join('') + '</div></div>';
  }
  function realPassage(t) { return E(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (m, s) { return '<b class="s3v-kw">' + s + '</b>'; }); }
  function winnerId(g, lemma) { var l = String(lemma).toLowerCase(), r = null; g.words.forEach(function (w) { if (!r && lemmaOf(w).toLowerCase() === l) r = w; }); return r; }
  function realDiagram(g) {
    var d = g.diagram; if (!d || !d.buckets) return '';
    return '<div class="s3v-chips s3v-rdg">' + d.buckets.map(function (b) { return '<span class="s3v-cc"><b>' + E(b.label_vi) + '</b>: ' + E((b.words || []).join(', ')) + '</span>'; }).join('') + '</div>';
  }
  function rFoot(g, steps, idx, q, gate, label) {
    var prev = steps[idx - 1], next = steps[idx + 1];
    var nextBtn = !next ? '' : next.k === 'done'
      ? EP.ui.btn(label || 'Xong nhóm', { kind: 'pri', act: 's3v:gfinish', data: { slug: g.slug }, disabled: gate })
      : EP.ui.btn(label || 'Tiếp', { kind: 'pri', act: 's3v:go', data: { p: rUrl(g.slug, next.k, next.i, q) }, disabled: gate });
    return '<div class="s3v-foot">' + (prev ? EP.ui.btn('Quay lại', { kind: 'ghost', icon: 'chevl', act: 's3v:go', data: { p: rUrl(g.slug, prev.k, prev.i, q) } }) : '<span></span>') + nextBtn + '</div>';
  }
  function rStepLabel(g, st) {
    var n = g.words.length, m = { hook: 'Mở đầu', passage: 'Đọc đoạn văn', contrast: 'Phân biệt', fill: 'Luyện 1: điền từ', coll: 'Luyện 2: chọn câu đúng', form: 'Luyện 3: dạng từ', recall: 'Luyện 4: nhớ lại', listen: 'Luyện 5: nghe và gõ', done: 'Xong nhóm' };
    return st.k === 'card' ? 'Thẻ từ ' + (st.i + 1) + '/' + n : m[st.k];
  }
  function rQuiz(A, g, k, st) {
    var ex = g.exercises[k], ch = st.a[k], ans = ch != null, lab = k === 'form' ? (ex.kind_vi || 'Chọn dạng đúng') : { fill: 'Điền từ', coll: 'Chọn câu đúng', recall: 'Nhớ lại' }[k];
    var opts = ex.options.map(function (t, j) {
      var cls = 'opt s3v-o' + (ans ? (j === ex.answer ? ' s3v-ok' : j === ch ? ' s3v-no' : '') : '');
      return '<button type="button" class="' + cls + '" data-act="s3v:gpick" data-k="' + k + '" data-j="' + j + '" data-slug="' + g.slug + '"' + (ans ? ' aria-disabled="true"' : '') + '><b>' + E(t) + '</b></button>';
    }).join('');
    var win = winnerId(g, ex.options[ex.answer]), q = ex.q.indexOf('___') >= 0 ? blankQ(ex.q, ans && k === 'fill' ? ex.options[ex.answer] : '') : E(ex.q);
    return { ok: ans, html: '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">' + E(lab) + '</span></div><p class="s3v-qt">' + q + '</p><div class="opts s3v-opts" role="group">' + opts + '</div>' +
      (ans ? fbBox(ch === ex.answer, E(ex.why_vi)) + (k === 'fill' || k === 'recall' ? realMini(win) : '') : '') + '</section>' };
  }
  // Nghe và gõ: nút Nghe + tốc độ (nhớ lựa chọn) + gợi ý Ctrl; sai thì ô vẫn sửa được, "Thử lại"; đáp án chỉ lộ sau 2 lần sai
  var SPEEDS = ['0.5', '0.75', '1', '1.25'];
  function rate() { try { return localStorage.getItem('ep-audio-rate') || '1'; } catch (e) { return '1'; } }
  function speedChips() {
    var cur = rate();
    return '<div class="s3v-speed" role="group" aria-label="Tốc độ nói">' + SPEEDS.map(function (v) {
      return '<button type="button" class="s3v-sp-chip" data-act="s3v:rate" data-v="' + v + '" aria-pressed="' + (v === cur) + '">' + v + '×</button>';
    }).join('') + '</div>';
  }
  function rListen(A, g, st) {
    var ex = g.exercises.listen, t = st.t.listen, tries = t ? t.n || 0 : 0, right = !!(t && t.ok), open = right || tries >= 2, ans = right || open;
    var fb = right ? fbBox(true, 'Câu nghe: <i>' + E(ex.say) + '</i><br>Đáp án: <b>' + E(ex.answer) + '</b>') + realMini(winnerId(g, ex.answer))
      : open ? fbBox(false, 'Câu nghe: <i>' + E(ex.say) + '</i><br>Đáp án: <b>' + E(ex.answer) + '</b>') + realMini(winnerId(g, ex.answer))
      : tries ? fbBox(false, 'Chưa đúng. Nghe lại và sửa ô bên trên (gợi ý: ' + E(ex.answer.charAt(0)) + '… ' + ex.answer.length + ' chữ).') : '';
    var btn = ans ? '' : EP.ui.btn(tries ? 'Thử lại' : 'Kiểm tra', { kind: 'pri', act: 's3v:gcheck', data: { slug: g.slug } });
    return { ok: ans, html: '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">Nghe và gõ từ</span></div><p class="hint">' + E(ex.hint_vi) + '</p>' +
      '<div class="s3v-audio"><button type="button" class="btn out" data-act="s3v:rsay" data-t="' + E(ex.say) + '">' + IC('volume', 16) + '<span>Nghe</span></button>' + speedChips() + '<span class="hint">Ctrl: nghe lại</span></div>' +
      '<label class="fld" for="f-ans">Từ bạn nghe được<input class="inp" id="f-ans" name="ans" type="text" autocomplete="off" value="' + E(t ? t.v : '') + '"' + (ans ? ' disabled' : '') + '></label>' + fb + btn + '</section>' };
  }
  function rSession(q, A, slug) {
    var g = R.by[slug]; if (!g) return null;
    var steps = rSteps(g), k = RSTEP.indexOf(q.step) >= 0 ? q.step : 'hook', i = +q.i || 0, idx = 0;
    steps.forEach(function (s, j) { if (s.k === k && (k !== 'card' || s.i === i)) idx = j; });
    var st = steps[idx], gs = gst(A, slug), body = '', gate = false, nl = 'Tiếp';
    if (k === 'hook') {
      body = '<section class="s3v-hook"><p class="s3v-eyebrow">' + IC('hash', 14) + ' ' + E(g.cefr) + ' · ' + g.words.length + ' từ · ' + g.minutes + ' phút</p><h1>' + E(g.title_vi) + '</h1><p class="hint">' + E(g.title_en) + '</p><blockquote class="s3v-hq">' + E(g.hook_vi) + '</blockquote></section>' +
        EP.ui.card(realDiagram(g) + '<p class="s3v-link">' + E(g.link_vi) + '</p>', { cls: 's3v-dcard' }) + '<p class="hint s3v-meta">Học xong: +' + g.words.length + ' từ vào ôn tập</p>';
      nl = 'Bắt đầu học';
    } else if (k === 'passage') {
      var showVi = !!gs.vi;
      body = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">Đọc đoạn văn</span><button type="button" class="btn ghost sm" data-act="s3v:rsay" data-t="' + E(g.passage_en.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1')) + '">' + IC('volume', 16) + '<span>Nghe cả đoạn</span></button></div>' +
        '<p class="hint">Từ tô đậm là từ sẽ học trong nhóm.</p><p class="s3v-pass">' + realPassage(g.passage_en) + '</p><button type="button" class="s3v-tr" data-act="s3v:gtrans" data-slug="' + slug + '" aria-expanded="' + showVi + '">' + IC(showVi ? 'chevu' : 'chevd', 16) + '<span>' + (showVi ? 'Ẩn bản dịch' : 'Xem bản dịch') + '</span></button>' +
        (showVi ? '<p class="s3v-pass vi">' + realPassage(g.passage_vi) + '</p>' : '') + '</section>';
      nl = 'Học từ đầu tiên';
    } else if (k === 'card') {
      body = realCard(g.words[i]); nl = steps[idx + 1] && steps[idx + 1].k === 'card' ? 'Từ tiếp: ' + lemmaOf(g.words[i + 1]) : 'Tiếp';
    } else if (k === 'contrast') {
      var c = g.contrast;
      body = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">Phân biệt</span></div><h2 class="s3v-ct">' + E(c.title_vi) + '</h2><ul class="s3v-tbl">' + c.rows.map(function (r) { return '<li><b>' + E(r.label) + '</b><span>' + E(r.note_vi) + '</span><p class="s3v-en">' + E(r.example_en) + '</p></li>'; }).join('') + '</ul></section>';
    } else if (k === 'done') {
      body = rDone(A, g, q, gs);
    } else {
      var b = k === 'listen' ? rListen(A, g, gs) : rQuiz(A, g, k, gs); body = b.html; gate = !b.ok;
      if (idx + 1 < steps.length && steps[idx + 1].k === 'done') nl = 'Xong nhóm';
    }
    var fromRoad = q.from === 'road';
    var o = { back: fromRoad ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Từ vựng', href: '#/ielts/vocab' }, title: g.title_vi,
      q: { label: rStepLabel(g, st), bar: Math.round(idx / (steps.length - 1) * 100) }, body: body + (k === 'done' ? '' : rFoot(g, steps, idx, q, gate, nl)) };
    return { full: true, active: 'vocab', html: A.ui.examFrame(o) };
  }
  // Chấm cả nhóm → cộng XP (1 lần), xếp lịch ôn cho từng từ: đúng → hộp 2 (mai ôn), sai → hộp 1 (ôn ngay)
  function gFinish(A, slug) {
    var g = R.by[slug], gs = gst(A, slug), right = 0, total = 0, wrong = {};
    ['fill', 'coll', 'form', 'recall'].forEach(function (k) {
      var ex = g.exercises && g.exercises[k]; if (!ex || gs.a[k] == null) return;
      total++; if (gs.a[k] === ex.answer) right++;
      else if (k === 'fill' || k === 'recall') { var w = winnerId(g, ex.options[ex.answer]); if (w) wrong[w] = 1; }
    });
    if (g.exercises && g.exercises.listen && gs.t.listen) { total++; if (gs.t.listen.ok) right++; else { var lw = winnerId(g, g.exercises.listen.answer); if (lw) wrong[lw] = 1; } }
    var pct = total ? Math.round(right / total * 100) : 100, E2 = eng(A), first = !E2.progress.isDone('vocab_group', slug);
    if (first) g.words.forEach(function (w) { E2.srs.schedule(w, !wrong[w]); });
    var r = E2.progress.done('vocab_group', slug, { score: pct, xp: 25 });
    gs.res = { pct: pct, right: right, total: total, xp: first ? r.xp : (gs.res ? gs.res.xp : 0), wrong: Object.keys(wrong) }; gsave(A, slug, gs);
  }
  function rDone(A, g, q, gs) {
    var res = gs.res || { pct: 100, right: 0, total: 0, xp: 0, wrong: [] }, fromRoad = q.from === 'road', nx = nextReal(A);
    var btns = fromRoad ? EP.ui.btn('Về Lộ trình', { kind: 'pri', act: 'r:finish', icon: 'check', wide: true })
      : EP.ui.btn('Về Từ vựng', { kind: 'pri', act: 's3v:go', data: { p: '/ielts/vocab' }, wide: true }) + (nx && nx.slug !== g.slug ? EP.ui.btn('Học nhóm tiếp theo', { kind: 'out', act: 's3v:go', data: { p: rUrl(nx.slug, 'hook', null, {}) }, wide: true }) : '');
    return '<section class="card s3v-done"><span class="s3v-dic">' + IC('party', 40) + '</span><h1>Xong nhóm "' + E(g.title_vi) + '"</h1><p class="s3v-xp">' + (res.xp ? '+' + res.xp + ' XP' : 'Đã học trước đó · không cộng XP lại') + '</p>' +
      '<div class="s3v-stats"><div><b>' + g.words.length + '</b><small>Từ mới</small></div><div><b>' + res.pct + '%</b><small>Chính xác (' + res.right + '/' + res.total + ')</small></div><div><b>' + res.wrong.length + '</b><small>Từ cần ôn ngay</small></div></div>' +
      '<p class="hint">Từ đúng ôn lại sau 1 ngày; từ sai vào ôn tập ngay hôm nay.</p><div class="s3v-chips">' + g.words.map(function (w) { return '<span class="s3v-cc' + (res.wrong.indexOf(w) >= 0 ? ' more' : '') + '">' + E(lemmaOf(w)) + '</span>'; }).join('') + '</div><div class="s3v-btns col">' + btns + '</div></section>';
  }

  // ── Ôn bằng câu ngữ cảnh: danh sách từ chốt lúc bắt đầu phiên (srs.due), mỗi trả lời xếp lại lịch ──
  function mkRevItem(A, id, i) {
    var e = entryOf(id); if (!e) return null;
    var s = (e.senses || [])[0], xs = s && s.examples || []; if (!xs.length) return null;
    var x = xs[i % xs.length], keys = Object.keys(R.data.entries), h = hashS(id + ':' + i), want = e.pos, pool = [], tries = 0;
    while (pool.length < 2 && tries < 400) { var k = keys[(h + tries * 7919) % keys.length]; tries++; var o = R.data.entries[k]; if (k !== id && o.pos === want && o.lemma !== e.lemma && pool.indexOf(k) < 0) pool.push(k); }
    var apply = i % 2 === 1 && blankOut(x.en, e.lemma) && blankOut(x.en, e.lemma).word.toLowerCase() === e.lemma.toLowerCase(), opts, correct = h % 3;
    if (apply) opts = pool.map(function (k) { return R.data.entries[k].lemma; });
    else opts = pool.map(function (k) { var ss = R.data.entries[k].senses; return ss && ss[0] ? ss[0].meaning_vi : ''; });
    opts.splice(correct, 0, apply ? e.lemma : s.meaning_vi);
    return { id: id, type: apply ? 'apply' : 'recog', en: x.en, vi: x.vi, lemma: e.lemma, hint: s.definition_en, opts: opts, a: correct };
  }
  function revSession(A) {
    var st = rstore(A).get('rv', null), day = eng(A).today();
    if (st && st.day === day && !st.fin) return st;
    if (st && st.day === day && st.fin && st.keep) return st;
    var ids = eng(A).srs.due(12).map(function (d) { return d.id; });
    var items = ids.map(function (id, i) { return mkRevItem(A, id, i); }).filter(Boolean);
    st = { day: day, items: items, ans: {}, fin: false };
    rstore(A).set('rv', st); return st;
  }
  function revSave(A, st) { rstore(A).set('rv', st); }
  function review(q, A) {
    var fromRoad = q.from === 'road', back = fromRoad ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Từ vựng', href: '#/ielts/vocab' };
    var st = rstore(A).get('rv', null), res = q.step === 'result';
    if (!res || !st) { if (q.step !== 'result' && st && st.fin) { rstore(A).set('rv', null); } st = revSession(A); }
    if (!st.items.length) {
      var btn = fromRoad ? EP.ui.btn('Về Lộ trình', { kind: 'pri', act: 'r:finish', icon: 'check', wide: 1 }) : EP.ui.btn('Về Từ vựng', { kind: 'pri', act: 's3v:go', data: { p: '/ielts/vocab' }, wide: 1 });
      return { full: true, active: 'vocab', html: A.ui.examFrame({ back: back, title: 'Ôn từ', body: A.ui.empty({ icon: 'check', title: 'Hôm nay chưa có từ nào tới hạn', desc: 'Học một nhóm từ mới, các từ sẽ vào lịch ôn. Bấm "Sang ngày mai" ở thanh công cụ để thử ôn lại.', action: btn }) }) };
    }
    var n = st.items.length;
    if (res) {
      var right = 0; st.items.forEach(function (it, i) { if (st.ans[i] === it.a) right++; });
      var b2 = fromRoad ? EP.ui.btn('Về Lộ trình', { kind: 'pri', act: 'r:finish', icon: 'check', wide: 1 }) : EP.ui.btn('Về Từ vựng', { kind: 'pri', act: 's3v:go', data: { p: '/ielts/vocab' }, wide: 1 });
      return { full: true, active: 'vocab', html: A.ui.examFrame({ back: back, title: 'Ôn từ', body: '<section class="card s3v-done"><span class="s3v-dic">' + IC('party', 40) + '</span><h1>Xong ' + n + ' thẻ ôn</h1><p class="s3v-xp">' + (st.xp ? '+' + st.xp + ' XP' : '') + '</p><div class="s3v-stats"><div><b>' + n + '</b><small>Đã ôn</small></div><div><b>' + right + '</b><small>Đúng</small></div><div><b>' + Math.round(right / n * 100) + '%</b><small>Chính xác</small></div></div>' +
        '<p class="hint">Từ sai quay về hộp 1 (ôn lại ngay); từ đúng lên hộp cao hơn, khoảng ôn dài dần: 1 · 3 · 7 · 16 ngày.</p><div class="s3v-btns col">' + b2 + '</div></section>' }) };
    }
    var i = Math.max(0, Math.min(n - 1, +q.i || 0)), it = st.items[i], ch = st.ans[i], ans = ch != null;
    var opts = it.opts.map(function (t, j) {
      var cls = 'opt s3v-o' + (ans ? (j === it.a ? ' s3v-ok' : j === ch ? ' s3v-no' : '') : '');
      return '<button type="button" class="' + cls + '" data-act="s3v:rrpick" data-j="' + j + '"' + (ans ? ' aria-disabled="true"' : '') + '><b>' + E(t) + '</b></button>';
    }).join('');
    var sent = it.type === 'recog' ? hiWord(it.en, it.lemma) : (function () { var b = blankOut(it.en, it.lemma); return E(b.before) + (ans ? '<span class="s3v-blank on">' + E(it.lemma) + '</span>' : '<span class="s3v-blank" aria-label="chỗ trống"></span>') + E(b.after); })();
    var last = i + 1 >= n, box = A.engine.srs.get(it.id);
    var body = '<section class="card s3v-qc"><div class="s3v-qh"><span class="chip">' + (it.type === 'recog' ? 'Nhận diện' : 'Vận dụng') + '</span><button type="button" class="btn ghost sm" data-act="s3v:rsay" data-t="' + E(it.en) + '">' + IC('volume', 16) + '<span>Nghe câu</span></button></div>' +
      '<p class="s3v-ctx">' + sent + '</p>' + (it.type === 'recog' ? '<p class="s3v-qt">Từ in đậm có nghĩa là gì?</p>' : '<p class="hint">Gợi ý (nghĩa EN): ' + E(it.hint) + '</p>') + '<div class="opts s3v-opts" role="group">' + opts + '</div>' +
      (ans ? fbBox(ch === it.a, ch === it.a ? 'Đúng · lần ôn tới: ' + (box ? box.due : '') + ' (hộp ' + (box ? box.box : '') + ').' : 'Sai · từ này quay về hộp 1, sẽ ôn lại ngay.') + realMini(it.id) : '') + '</section>' +
      '<div class="s3v-foot"><span></span>' + EP.ui.btn(last ? 'Xem kết quả' : 'Tiếp', { kind: 'pri', act: last ? 's3v:rfin' : 's3v:go', data: { p: url('/ielts/vocab/review', { kind: 'review', i: i + 1 }, q) }, disabled: !ans }) + '</div>';
    return { full: true, active: 'vocab', html: A.ui.examFrame({ back: back, title: 'Ôn từ', q: { label: 'Thẻ ' + (i + 1) + '/' + n, bar: Math.round(i / n * 100) }, body: body }) };
  }
  function revFinish(A, q) {
    var st = revSession(A), right = 0; st.items.forEach(function (it, i) { if (st.ans[i] === it.a) right++; });
    var seq = eng(A).progress.list('vocab_review').length + 1;
    var r = eng(A).progress.done('vocab_review', st.day + '#' + seq, { score: Math.round(right / Math.max(1, st.items.length) * 100), xp: Math.min(25, 5 + st.items.length * 2) });
    st.fin = true; st.keep = true; st.xp = r.xp; revSave(A, st);
    A.go(url('/ielts/vocab/review', { kind: 'review', step: 'result' }, q));
  }

  // ── Trang chính ──
  function allSrs() { try { return JSON.parse(localStorage.getItem('ep-demo:engine:srs')) || {}; } catch (e) { return {}; } }
  function srsStats(A) {
    var all = allSrs(), t = eng(A).today(), boxes = [0, 0, 0, 0, 0], due = 0, upcoming = {};
    Object.keys(all).forEach(function (id) { var c = all[id]; boxes[(c.box || 1) - 1]++; if (c.due <= t) due++; else upcoming[c.due] = (upcoming[c.due] || 0) + 1; });
    return { total: Object.keys(all).length, boxes: boxes, due: due, upcoming: upcoming };
  }
  function gDoneCount(A) { return eng(A).progress.list('vocab_group').length; }
  function realToday(A) {
    var st = srsStats(A), ng = nextReal(A), E2 = eng(A), tday = E2.today();
    var rvDone = E2.progress.list('vocab_review').some(function (r) { return r.date === tday; }), grDone = E2.progress.list('vocab_group').some(function (r) { return r.date === tday; });
    var tasks = [
      { done: rvDone, icon: 'repeat', t: st.due ? 'Ôn ' + st.due + ' từ đến hạn' : 'Ôn từ đến hạn', m: st.due ? 'Câu có ngữ cảnh · khoảng ' + Math.max(2, Math.round(st.due * 0.8)) + ' phút' : 'Chưa có từ nào tới hạn', b: 'Bắt đầu ôn', p: '/ielts/vocab/review?kind=review' },
      { done: grDone, icon: 'layers', t: ng ? 'Học nhóm mới: ' + ng.title_vi : 'Đã học hết nhóm', m: ng ? ng.cefr + ' · ' + ng.words.length + ' từ · ' + ng.minutes + ' phút' : '', b: 'Học', p: ng ? rUrl(ng.slug, 'hook', null, {}) : '/ielts/vocab',
        prev: ng ? ng.words.slice(0, 4).map(function (w) { return '<span class="s3v-cc">' + E(lemmaOf(w)) + '</span>'; }).join('') : '' }
    ];
    var cur = tasks[0].done || !st.due ? 1 : 0, n = tasks.filter(function (x) { return x.done; }).length;
    return '<section class="s3v-hero" aria-label="Hôm nay"><div class="s3v-hh"><div><small>Hôm nay</small><b>' + n + '/2 việc</b></div><span class="s3v-hseg" aria-hidden="true">' + tasks.map(function (x, i) { return '<i class="' + (x.done ? 'on' : i === cur ? 'cur' : '') + '"></i>'; }).join('') + '</span></div>' +
      '<ol class="s3v-tasks">' + tasks.map(function (x, i) {
        return '<li class="' + (x.done ? 'done' : i === cur ? 'cur' : '') + '"><span class="s3v-tic" aria-hidden="true">' + IC(x.done ? 'check' : x.icon, 20) + '</span><div class="s3v-tx"><b>' + E(x.t) + '</b><small>' + E(x.m) + '</small>' + (x.prev ? '<div class="s3v-wp">' + x.prev + '</div>' : '') + '</div>' +
          A.ui.btn(x.done ? 'Làm lại' : x.b, { kind: x.done ? 'ghost' : i === cur ? 'pri' : 'out', act: 's3v:go', data: { p: x.p } }) + '</li>';
      }).join('') + '</ol></section>';
  }
  function realRail(A) {
    var st = srsStats(A), nd = gDoneCount(A), tot = R.order.length;
    var up = Object.keys(st.upcoming).sort().slice(0, 3), mx = Math.max(st.due, 1);
    up.forEach(function (k) { mx = Math.max(mx, st.upcoming[k]); });
    var rows = [['Hôm nay', st.due]].concat(up.map(function (k) { return [k.slice(5), st.upcoming[k]]; }));
    return '<aside class="s3v-rail" aria-label="Tóm tắt từ vựng"><section class="s3v-rc2"><h2>' + IC('calendar', 18) + ' Lịch ôn</h2><ul class="s3v-due2">' + rows.map(function (x, i) {
      return '<li' + (i ? '' : ' class="on"') + '><span>' + x[0] + '</span><i><b style="width:' + Math.round(x[1] / mx * 100) + '%"></b></i><em>' + x[1] + '</em></li>'; }).join('') + '</ul></section>' +
      '<section class="s3v-rc2"><h2>' + IC('trophy', 18) + ' Tiến độ</h2><div class="s3v-big"><b>' + st.total + '</b><span>từ đã học</span></div><div class="s3v-kv"><span>Nhóm đã học</span><b>' + nd + '/' + tot + '</b></div>' + A.ui.bar(Math.round(nd / Math.max(1, tot) * 100)) +
      '<div class="s3v-kv"><span>Đã nhớ chắc (hộp 4–5)</span><b>' + (st.boxes[3] + st.boxes[4]) + ' từ</b></div></section></aside>';
  }
  function realGroupCard(g, A) {
    var isDone = gDone(A, g.slug), nx = nextReal(A), isNext = !isDone && nx && nx.slug === g.slug;
    var prev = g.words.slice(0, 3).map(function (w) { return '<span class="s3v-cc">' + E(lemmaOf(w)) + '</span>'; }).join('') + (g.words.length > 3 ? '<span class="s3v-cc more">+' + (g.words.length - 3) + '</span>' : '');
    var typ = { topic: 'Chủ đề', root: 'Gốc từ', family: 'Họ từ', collocation: 'Collocation', synonym: 'Đồng nghĩa' }[g.type] || g.type;
    return '<article class="card s3v-gc' + (isDone ? ' done' : '') + (isNext ? ' next' : '') + '">' + typeIcon(g.type) + '<div class="s3v-gb"><a class="s3v-gt" href="#' + rUrl(g.slug, 'hook', null, {}) + '" data-act="s3v:go" data-p="' + E(rUrl(g.slug, 'hook', null, {})) + '">' + E(g.title_vi) + '</a>' +
      '<div class="s3v-gm"><span>' + typ + '</span><span>' + E(g.cefr) + '</span><span>' + g.words.length + ' từ</span><span>' + g.minutes + ' phút</span></div><div class="s3v-wp">' + prev + '</div></div>' +
      '<div class="s3v-gs">' + (isDone ? '<span class="chip ok">' + IC('check', 12) + ' Đã học</span>' : isNext ? '<span class="chip">Tiếp theo</span>' : '') + A.ui.btn(isDone ? 'Học lại' : 'Học', { kind: isDone ? 'ghost' : isNext ? 'pri' : 'out', sm: 1, act: 's3v:go', data: { p: rUrl(g.slug, 'hook', null, {}) } }) + '</div></article>';
  }
  function realGroups(q, A) {
    var lv = ui.libLv, typ = ui.typ, lvs = [['all', 'Mọi cấp'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']];
    var types = [['all', 'Tất cả'], ['topic', 'Chủ đề'], ['family', 'Họ từ'], ['collocation', 'Collocation'], ['synonym', 'Đồng nghĩa']];
    var gq = (ui.gq || '').trim().toLowerCase(), nf = (lv !== 'all' ? 1 : 0) + (typ !== 'all' && typ !== 'root' ? 1 : 0);
    var list = R.order.filter(function (g) { return (lv === 'all' || g.cefr === lv) && (typ === 'all' || g.type === typ) && (!gq || g.title_vi.toLowerCase().indexOf(gq) >= 0 || g.words.some(function (w) { return lemmaOf(w).indexOf(gq) >= 0; })); });
    var shown = ui.lim > 24 ? list : list.slice(0, 24);
    var counts = {}; R.order.forEach(function (g) { counts[g.cefr] = (counts[g.cefr] || 0) + 1; });
    var find = '<div class="s3v-gfind"><label class="s3v-gsearch">' + IC('search', 18) + '<input class="inp" id="f-gq" type="search" value="' + E(ui.gq) + '" placeholder="Tìm nhóm hoặc từ trong nhóm" aria-label="Tìm nhóm hoặc từ trong nhóm"></label>' +
      '<button type="button" class="btn out s3v-lbtn" data-act="s3v:vfilt" aria-expanded="' + !!ui.vfilt + '">' + IC('sliders', 16) + 'Lọc' + (nf ? ' · ' + nf : '') + '</button></div>';
    var fl = ui.vfilt || nf ? '<div class="s3v-filt pills">' + A.ui.seg(lvs, lv, 's3v:libLv') + '</div>' + (typ === 'root' ? '' : '<div class="s3v-filt pills">' + A.ui.seg(types, typ, 's3v:type') + '</div>') : '';
    return find + fl +
      '<p class="hint">' + list.length.toLocaleString('vi-VN') + ' kết quả</p>' +
      (list.length ? '<div class="s3v-glist">' + shown.map(function (g) { return realGroupCard(g, A); }).join('') + '</div>' : A.ui.empty({ title: 'Chưa có nhóm loại này', icon: 'layers' })) +
      (shown.length < list.length ? '<div class="s3v-btns">' + A.ui.btn('Xem thêm ' + Math.min(24, list.length - shown.length), { kind: 'out', act: 's3v:more' }) + '</div>' : '');
  }
  function realReviewTab(A) {
    var st = srsStats(A), names = ['Hộp 1 · ôn ngay', 'Hộp 2 · 1 ngày', 'Hộp 3 · 3 ngày', 'Hộp 4 · 7 ngày', 'Hộp 5 · 16 ngày'], mx = Math.max.apply(null, st.boxes.concat([1]));
    return '<div class="s3v-rvgrid"><section class="card s3v-rvsum"><div class="chead"><span class="cic">' + IC('repeat', 20) + '</span><div><h2>' + st.due + ' từ đến hạn hôm nay</h2><p class="desc">' + st.total + ' từ đang trong lịch ôn</p></div></div><div class="cbody">' +
      '<ul class="s3v-due2">' + st.boxes.map(function (n, i) { return '<li><span>' + names[i] + '</span><i><b style="width:' + Math.round(n / mx * 100) + '%"></b></i><em>' + n + '</em></li>'; }).join('') + '</ul>' +
      A.ui.btn(st.due ? 'Bắt đầu ôn (' + Math.min(12, st.due) + ')' : 'Chưa có từ tới hạn', { kind: 'pri', icon: 'repeat', wide: 1, act: 's3v:go', data: { p: '/ielts/vocab/review?kind=review' }, disabled: !st.due }) + '</div></section>' +
      '<section class="card s3v-rvsum"><div class="chead"><span class="cic">' + IC('eye', 20) + '</span><div><h2>Cách ôn: câu có ngữ cảnh</h2><p class="desc">Bạn gặp từ trong câu thật rồi chọn nghĩa hoặc điền từ. Đúng → hộp cao hơn, sai → về hộp 1.</p></div></div></section></div>';
  }
  function realLib(q, A) {
    var qs = (q.q != null ? q.q : ui.q).trim().toLowerCase(), ids = Object.keys(R.data.entries);
    var f = ids.filter(function (id) {
      var e = R.data.entries[id]; if (ui.libLv !== 'all' && e.cefr !== ui.libLv) return false;
      if (!qs) return true; var s0 = (e.senses || [])[0] || {};
      return e.lemma.toLowerCase().indexOf(qs) >= 0 || String(s0.meaning_vi || '').toLowerCase().indexOf(qs) >= 0;
    }).sort(function (a, b) { return a < b ? -1 : 1; });
    var shown = ui.lim > 24 ? f : f.slice(0, 24);
    var bar = '<div class="s3v-fbar">' + A.ui.field({ label: '', name: 'q', value: qs, placeholder: 'Tìm từ hoặc nghĩa (' + ids.length + ' mục từ)' }) + '<div class="s3v-filt">' + A.ui.seg([['all', 'Mọi cấp'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2']], ui.libLv, 's3v:libLv') + '</div></div>';
    if (!f.length) return bar + A.ui.empty({ icon: 'search', title: 'Không tìm thấy từ nào', desc: 'Thử từ khác hoặc bỏ bộ lọc cấp.' });
    return bar + '<p class="hint">' + f.length + ' mục từ · bấm để xem mục từ đầy đủ</p><ul class="s3v-lg">' + shown.map(function (id) {
      var e = R.data.entries[id], s0 = (e.senses || [])[0] || {}, c = eng(A).srs.get(id);
      return '<li><a class="card s3v-lw" href="#/ielts/vocab/w/' + encodeURIComponent(id) + '"><div class="s3v-lw1"><b>' + E(e.lemma) + '</b><span class="chip">' + E(e.cefr) + '</span>' + (c ? '<span class="chip ok">Hộp ' + c.box + '</span>' : '') + '</div><small>' + E(posVi(e.pos)) + ' · ' + E(e.ipa_uk || '') + '</small><span class="s3v-lw2">' + E(s0.meaning_vi || '') + '</span></a></li>';
    }).join('') + '</ul>' + (shown.length < f.length ? '<div class="s3v-btns">' + A.ui.btn('Xem thêm ' + Math.min(24, f.length - shown.length), { kind: 'out', act: 's3v:more' }) + '</div>' : '');
  }
  function realHome(q, A) {
    var tab = ['groups', 'roots', 'review', 'mine', 'lib'].indexOf(q.tab) >= 0 ? q.tab : 'groups';
    var right = '<span class="s3v-hb">' + A.ui.iconBtn('info', 'Cách học từ vựng', { act: 's3v:help' }) + '</span>';
    var tabs = A.ui.seg([['groups', 'Nhóm từ'], ['roots', 'Gốc từ'], ['review', 'Ôn tập'], ['mine', 'Từ của tôi'], ['lib', 'Thư viện']], tab, 's3v:tab');
    var ready = realReady(A), body;
    if (q.state === 'loading' || (!ready && !R.err)) body = A.ui.loading();
    else if (q.state === 'error' || R.err) body = A.ui.error({ act: 's3v:retry' });
    else body = tab === 'groups' || tab === 'roots' ? (ui.typ = tab === 'roots' ? 'root' : (ui.typ === 'root' ? 'all' : ui.typ), realGroups(q, A)) : tab === 'review' ? realReviewTab(A) : tab === 'mine' ? mineTab(q, A) : realLib(q, A);
    var data = ready && !q.state;
    return '<div class="page s3v-page s3v-home">' + A.ui.pageTitle('Từ vựng', right) + '<div class="s3v-wrap"><div class="s3v-main">' + (data ? realToday(A) : '') + '<div class="s3v-tabs">' + tabs + '</div>' + body + '</div>' + (data ? realRail(A) : '') + '</div></div>';
  }
  function realWord(id, q, A) {
    var ready = realReady(A), body;
    if (!ready) body = R.err ? A.ui.error({ act: 's3v:retry' }) : A.ui.loading();
    else if (!entryOf(id)) body = A.ui.empty({ icon: 'search', title: 'Không có mục từ này', action: A.ui.btn('Về Thư viện', { kind: 'out', href: '#/ielts/vocab?tab=lib' }) });
    else {
      var c = eng(A).srs.get(id);
      body = '<a class="s3v-back" href="#/ielts/vocab?tab=lib">' + IC('chevl', 16) + '<span>Thư viện</span></a>' + realCard(id) + (c ? '<p class="hint">Trong lịch ôn: hộp ' + c.box + ' · ôn lại ' + E(c.due) + '</p>' : '<p class="hint">Từ này chưa vào lịch ôn. Học nhóm chứa từ này để thêm vào.</p>');
    }
    return { active: 'vocab', html: '<div class="page s3v-page">' + body + '</div>' };
  }
  // Móc cho Đường học: mục vocab_new / vocab_review dẫn vào bài thật (redirect trong route chọn nhóm kế tiếp)

  // ═══ Bộ định tuyến ═══
  function route(p, q, A) {
    if (p[0] !== 'ielts' || p[1] !== 'vocab') return null;
    if (location.hash !== ui.hash) { ui.hash = location.hash; if (!p[2]) { ui.typ = q.type || 'all'; ui.q = q.q || ''; } }
    var sub = p[2];
    if (!sub) return { active: 'vocab', html: realHome(q, A) };
    if (sub === 'g') { if (!realReady(A)) return { full: true, active: 'vocab', html: A.ui.examFrame({ back: { label: 'Từ vựng', href: '#/ielts/vocab' }, title: 'Từ vựng', body: R.err ? A.ui.error({ act: 's3v:retry' }) : A.ui.loading() }) }; return rSession(q, A, p[3]) || { active: 'vocab', html: '<div class="page">' + A.ui.empty({ icon: 'layers', title: 'Không có nhóm này', action: A.ui.btn('Về Từ vựng', { kind: 'out', href: '#/ielts/vocab' }) }) + '</div>' }; }
    if (sub === 'w') return realWord(decodeURIComponent(p[3] || ''), q, A);
    if (sub === 'root') return { active: 'vocab', html: rootPage(A) };
    if (sub === 'word') return wordPage(decodeURIComponent(p[3] || ''), q, A);
    if (sub === 'group') return session(p[3], q, A) || { active: 'vocab', html: '<div class="page">' + A.ui.empty({ icon: 'layers', title: 'Không có nhóm này', action: A.ui.btn('Về Từ vựng', { kind: 'out', href: '#/ielts/vocab' }) }) + '</div>' };
    if (sub === 'review') {
      if (!realReady(A)) return { full: true, active: 'vocab', html: A.ui.examFrame({ back: { label: 'Từ vựng', href: '#/ielts/vocab' }, title: 'Từ vựng', body: R.err ? A.ui.error({ act: 's3v:retry' }) : A.ui.loading() }) };
      if (q.kind === 'new') return { redirect: rUrl(nextReal(A).slug, 'hook', null, q) };
      return review(q, A);
    }
    return null;
  }
  function act(a, el, A) {
    var d = el.dataset, q = A.parse().q, p = A.parse().parts, id = p[1] === 'vocab' && p[2] === 'group' ? p[3] : null;
    function again() { ui.fb = true; A.render(); }
    if (a === 'go') return A.go(d.p);
    if (a === 'gpick') { var gs = gst(A, d.slug); if (gs.a[d.k] == null) { gs.a[d.k] = +d.j; gsave(A, d.slug, gs); } return again(); }
    if (a === 'gtrans') { var gt = gst(A, d.slug); gt.vi = !gt.vi; gsave(A, d.slug, gt); return A.render(); }
    if (a === 'gcheck') { var inp0 = A.$('#f-ans', A.frame), v0 = inp0 ? inp0.value.trim() : ''; if (!v0) return A.toast('Hãy gõ từ bạn nghe được', null, 'err'); var g0 = R.by[d.slug], gs0 = gst(A, d.slug), n0 = ((gs0.t.listen || {}).n || 0) + 1; gs0.t.listen = { v: v0, n: n0, ok: v0.toLowerCase() === g0.exercises.listen.answer.toLowerCase() }; gsave(A, d.slug, gs0); return again(); }
    if (a === 'gfinish') { gFinish(A, d.slug); return A.go(rUrl(d.slug, 'done', null, q)); }
    if (a === 'rrpick') { var st1 = revSession(A), i1 = +q.i || 0, it1 = st1.items[i1]; if (st1.ans[i1] == null) { st1.ans[i1] = +d.j; revSave(A, st1); A.engine.srs.schedule(it1.id, +d.j === it1.a); } return again(); }
    if (a === 'rfin') return revFinish(A, q);
    if (a === 'rate') { try { localStorage.setItem('ep-audio-rate', d.v); } catch (e1) { /* bỏ qua */ } return again(); }
    if (a === 'rsay') { try { var sy = window.speechSynthesis; if (sy) { sy.cancel(); var ut = new SpeechSynthesisUtterance(d.t); ut.lang = d.v === 'US' ? 'en-US' : 'en-GB'; ut.rate = +rate(); sy.speak(ut); return; } } catch (e0) { /* bỏ qua */ } return A.toast('Đang phát', d.t); }
    if (a === 'tab') return A.go(url('/ielts/vocab', { tab: d.v === 'groups' ? '' : d.v }, {}));
    if (a === 'vfilt') { ui.vfilt = !ui.vfilt; return A.render(); }
    if (a === 'type') { ui.typ = d.v; return A.render(); }
    if (a === 'src') { ui.src = d.v; return A.render(); }
    if (a === 'libLv') { ui.libLv = d.v; ui.lim = 24; return A.render(); }
    if (a === 'more') { ui.lim = 999; return A.render(); }
    if (a === 'retry') { R.err = false; R.busy = false; return A.render(); }
    if (a === 'say') { var w = d.w; return A.toast('Đang phát: ' + w, (d.v || 'UK') + (W[w] ? ' ' + (d.v === 'US' ? W[w].us || W[w].ipa : W[w].ipa) : '')); }
    if (a === 'peek') { var lw = d.w; if (!W[lw]) return A.toast(lw, 'Mục từ sắp có'); return A.openDialog({ title: lw, body: miniEntry(lw) + '<div class="s3v-btns">' + A.ui.btn('Xem mục từ đầy đủ', { kind: 'out', sm: 1, href: '#/ielts/vocab/word/' + encodeURIComponent(lw) }) + '</div>', closeLabel: 'Đóng' }); }
    if (a === 'trans') { ui.trans[id] = !ui.trans[id]; return A.render(); }
    if (a === 'pick') { ui.ans[id + ':' + d.k] = +d.j; return again(); }
    if (a === 'rpick') { ui.ans['rv:' + (+q.i || 0)] = +d.j; return again(); }
    if (a === 'mw') { var st = ui.mt[id] || (ui.mt[id] = { sel: null, done: {}, wrong: null }); if (st.done[d.w]) return; st.sel = st.sel === d.w ? null : d.w; st.wrong = null; return A.render(); }
    if (a === 'md') {
      var s2 = ui.mt[id] || (ui.mt[id] = { sel: null, done: {}, wrong: null });
      if (s2.done[d.w]) return;
      if (!s2.sel) return A.toast('Chọn một từ ở cột trái trước');
      if (s2.sel === d.w) { s2.done[d.w] = 1; s2.sel = null; s2.wrong = null; } else s2.wrong = d.w;
      return again();
    }
    if (a === 'check') { var inp = A.$('#f-ans', A.frame), v = inp ? inp.value.trim() : ''; if (!v) return A.toast('Hãy gõ từ bạn nghe được', null, 'err'); ui.typed[id + ':listen'] = { v: v, ok: v.toLowerCase() === G[id].ex.listen.w }; return again(); }
    if (a === 'grade') { var ta = A.$('#f-sent', A.frame), t = ta ? ta.value.trim() : ''; if (!t) return A.toast('Hãy viết một câu trước', null, 'err'); ui.wr[id] = { text: t, res: grade(id, t) }; return again(); }
    if (a === 'settings') return A.openDialog({ title: 'Cài đặt ôn tập', closeLabel: 'Đóng', doneLabel: 'Lưu', body: '<p class="s3v-dl">Chế độ</p>' + A.ui.choice([['mix', 'Kết hợp', 'Nhận diện + Vận dụng'], ['recog', 'Nhận diện', 'Chọn nghĩa trong câu'], ['apply', 'Vận dụng', 'Điền từ vào câu']], 'mix', 's3v:noop') + '<p class="s3v-dl">Số mục mỗi lượt</p>' + A.ui.seg([['20', '20'], ['40', '40'], ['50', '50'], ['all', 'Tất cả']], '40', 's3v:noop'), onDone: function (A2) { A2.toast('Đã lưu cài đặt'); } });
    if (a === 'help') return A.openDialog({ title: 'Cách học từ vựng', closeLabel: 'Đóng', body: '<ul class="s3v-help"><li><b>Học theo nhóm.</b> 6–8 từ cùng gốc, chủ đề hoặc cách dùng, để nhớ cả cụm thay vì từng từ.</li><li><b>Hiểu vì sao.</b> Mỗi từ giải thích cấu tạo và hình ảnh, rồi mới tới nghĩa.</li><li><b>Ôn bằng câu.</b> Bạn gặp từ trong ngữ cảnh, không phải thẻ "từ : nghĩa".</li></ul>' });
    if (a === 'add') { ui.add = { w: '', m: '' }; return A.openDialog({ title: 'Thêm từ', closeLabel: 'Huỷ', doneLabel: 'Lưu', body: A.ui.field({ label: 'Từ hoặc cụm từ', name: 'addw', placeholder: 'vd. mitigate' }) + A.ui.field({ label: 'Nghĩa tiếng Việt', name: 'addm', placeholder: 'vd. giảm nhẹ' }) + A.ui.note('Chưa có nghĩa vẫn lưu được; từ gắn nhãn "Thiếu nghĩa" và chưa vào phiên ôn.', 'info'), onDone: function (A2) { if (!ui.add.w) return A2.toast('Chưa nhập từ', null, 'err'); var ad = store().get('added', []); ad.push([ui.add.w, ui.add.m]); store().set('added', ad); A2.render(); A2.toast('Đã lưu ' + ui.add.w); } }); }
    if (a === 'edit') { ui.edit = d.m; var ew = d.w; return A.openDialog({ title: 'Sửa nghĩa', closeLabel: 'Huỷ', doneLabel: 'Lưu', body: '<p class="s3v-dl">' + E(ew) + '</p>' + A.ui.field({ label: 'Nghĩa của bạn', name: 'editm', value: d.m }), onDone: function (A2) { A2.toast('Đã lưu nghĩa của ' + ew, 'Nghĩa riêng của bạn, không đổi thư viện'); } }); }
    if (a === 'del') { var dw = d.w; return A.openDialog({ title: 'Xoá từ', closeLabel: 'Huỷ', doneLabel: 'Xoá', body: '<p>Xoá <b>' + E(dw) + '</b> khỏi Từ của tôi? Tiến độ ôn của từ này sẽ mất.</p>', onDone: function (A2) { var g = store().get('gone', []); g.push(dw); store().set('gone', g); A2.render(); A2.toast('Đã xoá ' + dw); } }); }
    // 'noop': nút trong hộp cài đặt chỉ để bấm thử
  }
  function after(A) {
    var fr = A.frame;
    if (!ui.bound) {
      ui.bound = true;
      fr.addEventListener('input', function (ev) {
        var t = ev.target, v = t.value;
        if (t.id === 'f-q') { ui.q = v; ui.refocus = true; A.render(); }
        else if (t.id === 'f-gq') { ui.gq = v; ui.lim = 24; ui.refocus = 'g'; A.render(); }
        else if (t.id === 'f-addw') ui.add.w = v.trim(); else if (t.id === 'f-addm') ui.add.m = v.trim();
      });
    }
    if (ui.fb) { ui.fb = false; var f = A.$('.s3v-fb', fr); if (f) f.scrollIntoView({ block: 'nearest' }); }
    if (ui.refocus) { var qi = A.$(ui.refocus === 'g' ? '#f-gq' : '#f-q', fr); if (qi) { qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); } ui.refocus = false; }
  }
  function reset() { ui.ans = {}; ui.mt = {}; ui.typed = {}; ui.wr = {}; ui.trans = {}; ui.q = ''; ui.gq = ''; ui.vfilt = false; ui.typ = 'all'; ui.src = 'all'; ui.libLv = 'all'; ui.lim = 24; store().clear(); }

  var SCREENS = [
    ['#/ielts/vocab', '1 · Nhóm từ (165 nhóm thật)'],
    ['#/ielts/vocab?tab=roots', '2 · Tab Gốc từ'],
    ['#/ielts/vocab/g/a2-family-wedding-and-marriage?step=hook', '3 · Mở đầu nhóm'],
    ['#/ielts/vocab/g/a2-family-wedding-and-marriage?step=passage', '4 · Đọc đoạn văn'],
    ['#/ielts/vocab/g/a2-family-wedding-and-marriage?step=card&i=0', '5 · Thẻ từ đầu tiên'],
    ['#/ielts/vocab/g/a2-family-wedding-and-marriage?step=contrast', '6 · Phân biệt'],
    ['#/ielts/vocab/g/a2-family-wedding-and-marriage?step=fill', '7 · Luyện: điền từ'],
    ['#/ielts/vocab/g/a2-family-wedding-and-marriage?step=listen', '8 · Luyện: nghe và gõ'],
    ['#/ielts/vocab/g/a2-family-wedding-and-marriage?step=done', '9 · Xong nhóm'],
    ['#/ielts/vocab?tab=review', '10 · Ôn tập (lịch hộp)'],
    ['#/ielts/vocab/review?kind=review', '11 · Ôn từ (phiên)'],
    ['#/ielts/vocab?tab=mine', '12 · Từ của tôi'],
    ['#/ielts/vocab?tab=lib', '13 · Thư viện (1277 mục từ)'],
    ['#/ielts/vocab/w/' + 'wedding%3Anoun', '14 · Mục từ đầy đủ'],
    ['#/ielts/vocab?state=loading', '15 · Đang tải'],
    ['#/ielts/vocab?state=error', '16 · Lỗi tải'],
    ['#/ielts/vocab?tab=mine&state=empty', '17 · Từ của tôi rỗng'],
    ['#/ielts/vocab/group/pend-hang?step=hook', '18 · Nhóm gốc -pend- (mẫu cũ)'],
    ['#/ielts/vocab/root/pend', '19 · Tổng quan gốc -pend-']
  ];
  EP.register({ id: ID, prefix: PRE, sprint: 'S3', title: 'Từ vựng', screens: SCREENS, route: route, act: act, after: after, reset: reset });
})();
