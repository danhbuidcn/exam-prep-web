/* Phân hệ S2 · Đề thi thử: Đọc, Nghe, Chế độ thi, Kết quả, Nhật ký lỗi, Máy tính band (docs/specs/sprint-2, F1–F8).
   Route: /ielts/mock-tests[?tab=reading|listening&view=topic|type|history] · /ielts/listening|reading/<đề>[/result] · /ielts/exam[/run/e1[/review]]
          · /ielts/error-log[?tab=map] · /ielts/tools/band-total|band-listening|band-reading|band-writing|band-speaking.
   Không giữ /ielts/tools (S6), tab Viết/Nói của Đề thi thử (S4: trả null để S4 chuyển sang /ielts/writing, /ielts/speaking).
   Hộp thoại mở bằng tham số link (scope, redo, ask, grid, time=out) để chụp ảnh và bấm được. Mọi class riêng bắt đầu "s2-". Đề là đề mẫu tự viết. */
(function () {
  'use strict';
  var ID = 's2-tests', T = {};

  T.TOPICS = ['Xã hội & Văn hoá', 'Kinh doanh & Công việc', 'Giáo dục', 'Nghệ thuật', 'Khoa học & Công nghệ', 'Môi trường', 'Sức khoẻ', 'Lịch sử',
    'Du lịch & Giao thông', 'Động vật & Thiên nhiên', 'Thành phố & Kiến trúc', 'Tâm lý & Hành vi', 'Đời sống hằng ngày'];
  T.TYPES = {
    L: [['Note/Form completion', 22], ['Multiple choice', 18], ['Matching features', 8], ['Table completion', 10], ['Sentence completion', 8], ['Diagram/Map labelling', 10], ['Flow-chart completion', 6], ['Summary completion', 8], ['Matching information', 4], ['Short answer', 6]],
    R: [['Multiple choice', 14], ['True/False/Not Given', 16], ['Yes/No/Not Given', 8], ['Summary completion', 10], ['Note completion', 6], ['Table completion', 5], ['Sentence completion', 8], ['Flow-chart completion', 4], ['Diagram labelling', 3], ['Short answer', 6], ['Matching information', 8], ['Matching features', 5], ['Matching headings', 5], ['Matching sentence endings', 2]]
  };

  // Danh sách đề theo kỹ năng. Chỉ "Bộ mẫu 1 · Test 1" có nội dung đầy đủ; đề khác mở ra cùng nội dung (chỉ để xem bố cục).
  T.SETS = { L: [['Bộ mẫu 1', 4], ['Bộ mẫu 2', 3], ['Bộ mẫu 3', 1]], R: [['Bộ mẫu 1', 3], ['Bộ mẫu 2', 2]], G: [['Bộ General 1', 2]] };
  T.TESTS = function (kind) {
    var out = [];
    (T.SETS[kind] || []).forEach(function (s, si) { for (var i = 1; i <= s[1]; i++) out.push({ id: (kind === 'G' ? 'g' : 'm') + (si + 1) + 't' + i, set: s[0], n: i, topic: T.TOPICS[(si * 3 + i * 2) % 13] }); });
    return out;
  };

  // ── Bảng đổi band (F4) ──
  T.BAND = {
    L: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [0, 3.5]],
    A: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [0, 3]],
    G: [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [0, 3]]
  };
  T.CEFR = function (b) { return b >= 8.5 ? 'C2' : b >= 7 ? 'C1' : b >= 5.5 ? 'B2' : b >= 4 ? 'B1' : b >= 3 ? 'A2' : 'A1'; };
  T.DESC = { 9: 'Thành thạo', 8: 'Rất tốt', 7: 'Tốt', 6: 'Khá', 5: 'Trung bình', 4: 'Hạn chế', 3: 'Rất hạn chế', 2: 'Gián đoạn' };

  // ── Listening · Bộ mẫu 1 · Test 1 (40 câu) ──
  function q(n, type, kind, text, ans, loc, x) { var o = { n: n, type: type, kind: kind, text: text, ans: ans, loc: loc, r: 'trap' }; if (x) for (var k in x) o[k] = x[k]; return o; }
  var AB = ['A', 'B', 'C'];
  T.L = {
    title: 'Bộ mẫu 1 · Test 1', parts: [
      { n: 1, title: 'Part 1 · Hỏi thuê nhà', range: [1, 10],
        script: [['Nhân viên', 'Good morning, Hartley Lettings. How can I help?'], ['Khách', 'Hello, my name is Hartley, and I\'m looking for a flat to rent.'], ['Nhân viên', 'And what do you do?'], ['Khách', 'I\'m a nurse at the city hospital, so somewhere near the station would be ideal.'], ['Nhân viên', 'How many bedrooms?'], ['Khách', 'Two, please, and I can pay up to one hundred and eighty pounds a week.'], ['Nhân viên', 'Is parking important?'], ['Khách', 'Very. Quiet street is nice but I need a space for my car.'], ['Khách', 'I\'d like to move in by May. The landlord pays the water bill, I assume?']] ,
        items: [
          { head: 'Thông tin người thuê', qs: [
            q(1, 'Note/Form completion', 'input', 'Họ: Mr ___', 'Hartley', 'my name is Hartley'),
            q(2, 'Note/Form completion', 'input', 'Nghề nghiệp: ___', 'nurse', 'I\'m a nurse', { r: 'vocab', para: ['công việc', 'a nurse at the city hospital'] }),
            q(3, 'Note/Form completion', 'input', 'Khu vực: gần ___', 'station', 'near the station', { r: 'vocab' }),
            q(4, 'Note/Form completion', 'input', 'Số phòng ngủ: ___', '2', 'Two, please', { alt: ['two'] }),
            q(5, 'Note/Form completion', 'input', 'Giá tối đa mỗi tuần: £___', '180', 'one hundred and eighty pounds')] },
          { head: 'Chọn đáp án đúng', qs: [
            q(6, 'Multiple choice', 'choice', 'Điều quan trọng nhất với khách?', 'B', 'Very. … I need a space for my car', { opts: ['Có vườn', 'Có chỗ đỗ xe', 'Đường yên tĩnh'], para: ['chỗ đỗ xe', 'a space for my car'] }),
            q(7, 'Multiple choice', 'choice', 'Khách muốn chuyển vào khi nào?', 'C', 'move in by May', { opts: ['Tháng 3', 'Tháng 4', 'Tháng 5'], r: 'para', para: ['thời điểm chuyển vào', 'move in by May'] }),
            q(8, 'Multiple choice', 'choice', 'Ai trả hoá đơn nước?', 'B', 'The landlord pays the water bill', { opts: ['Người thuê', 'Chủ nhà', 'Chia đôi'] })] },
          { head: 'Chọn HAI đáp án', qs: [
            q('9–10', 'Multiple choice', 'choice2', 'Hai tiện ích gần nhà khách quan tâm?', 'B,D', 'a gym just round the corner … the Saturday market', { opts: ['Công viên', 'Phòng tập', 'Thư viện', 'Chợ', 'Rạp phim'], pair: [9, 10] })] }
        ] },
      { n: 2, title: 'Part 2 · Bảo tàng thành phố', range: [11, 20],
        script: [['Hướng dẫn viên', 'Welcome to the City Museum. The textile gallery is on the second floor, the children\'s workshop is in the basement…'], ['Hướng dẫn viên', 'The café is on the ground floor beside the information desk, and the lecture hall is on the first floor.']],
        items: [
          { head: 'Ghép nội dung với tầng (A Tầng trệt · B Tầng 1 · C Tầng 2 · D Tầng hầm)', qs: [
            q(11, 'Matching features', 'match', 'Phòng dệt may', 'C', 'textile gallery is on the second floor', { opts: ['A', 'B', 'C', 'D'] }),
            q(12, 'Matching features', 'match', 'Xưởng thiếu nhi', 'D', 'children\'s workshop is in the basement', { opts: ['A', 'B', 'C', 'D'], r: 'vocab' }),
            q(13, 'Matching features', 'match', 'Quán cà phê', 'A', 'café is on the ground floor', { opts: ['A', 'B', 'C', 'D'] }),
            q(14, 'Matching features', 'match', 'Phòng giảng', 'B', 'lecture hall is on the first floor', { opts: ['A', 'B', 'C', 'D'] }),
            q(15, 'Matching features', 'match', 'Cửa hàng quà tặng', 'A', 'gift shop by the main entrance', { opts: ['A', 'B', 'C', 'D'] })] },
          { head: 'Ghi nhãn sơ đồ tầng trệt (chữ cái A–H)', map: true, qs: [
            q(16, 'Diagram/Map labelling', 'input', 'Quầy thông tin', 'C', 'information desk is opposite the lift', { alt: ['c'] }),
            q(17, 'Diagram/Map labelling', 'input', 'Thang máy', 'E', 'the lift is next to the cloakroom'),
            q(18, 'Diagram/Map labelling', 'input', 'Nhà vệ sinh', 'G', 'toilets at the far end, past the garden door', { r: 'vocab' }),
            q(19, 'Diagram/Map labelling', 'input', 'Phòng gửi đồ', 'F', 'cloakroom on your right'),
            q(20, 'Diagram/Map labelling', 'input', 'Cổng ra vườn', 'H', 'garden entrance at the back')] }
        ] },
      { n: 3, title: 'Part 3 · Thảo luận dự án', range: [21, 30],
        script: [['Lan', 'So for the project, we surveyed the library in 1998 and again in 2015.'], ['Tom', 'The biggest change was the number of study rooms…']],
        items: [
          { head: 'Hoàn thành bảng', qs: [
            q(21, 'Table completion', 'input', 'Năm khảo sát đầu: ___', '1998', 'surveyed the library in 1998'),
            q(22, 'Table completion', 'input', 'Số phòng học nhóm tăng thành: ___', '12', 'from four to twelve', { alt: ['twelve'] }),
            q(23, 'Table completion', 'input', 'Giờ mở cửa thêm: ___', 'evening', 'open later in the evening', { r: 'para', para: ['giờ mở cửa thêm', 'open later'] }),
            q(24, 'Table completion', 'input', 'Nguồn tiền: ___', 'donations', 'paid for mostly by donations', { r: 'vocab' }),
            q(25, 'Table completion', 'input', 'Vấn đề chính: ___', 'noise', 'the main complaint is noise')] },
          { head: 'Chọn đáp án đúng', qs: [
            q(26, 'Multiple choice', 'choice', 'Vì sao nhóm chọn thư viện?', 'C', 'because it was easy to compare', { opts: ['Gần ký túc xá', 'Giáo viên đề nghị', 'Dễ so sánh số liệu'] }),
            q(27, 'Multiple choice', 'choice', 'Tom lo lắng điều gì nhất?', 'B', 'my worry is the sample size', { opts: ['Thiếu thời gian', 'Mẫu khảo sát nhỏ', 'Thiếu thiết bị'], para: ['cỡ mẫu', 'how many people answered'] }),
            q(28, 'Multiple choice', 'choice', 'Họ sẽ trình bày bằng gì?', 'A', 'a short poster is enough', { opts: ['Áp phích', 'Video', 'Bài báo'] }),
            q(29, 'Multiple choice', 'choice', 'Ai chỉnh biểu đồ?', 'C', 'Lan will redo the charts', { opts: ['Tom', 'Cả hai', 'Lan'] }),
            q(30, 'Multiple choice', 'choice', 'Hạn nộp?', 'B', 'due on the fourteenth', { opts: ['Thứ Hai', 'Thứ Sáu', 'Chủ nhật'] })] }
        ] },
      { n: 4, title: 'Part 4 · Bài giảng về loài ong', range: [31, 40],
        script: [['Giảng viên', 'Today\'s lecture is about how bees navigate. Bees use the position of the sun, and on cloudy days they rely on polarised light…']],
        items: [
          { head: 'Hoàn thành đoạn tóm tắt (tối đa MỘT TỪ cho mỗi câu)', qs: [
            q(31, 'Summary completion', 'input', 'Ong xác định hướng bằng vị trí của ___', 'sun', 'the position of the sun'),
            q(32, 'Summary completion', 'input', 'Ngày nhiều mây, chúng dựa vào ánh sáng ___', 'polarised', 'rely on polarised light', { alt: ['polarized'] }),
            q(33, 'Summary completion', 'input', 'Chúng truyền tin bằng một điệu ___', 'dance', 'a waggle dance', { r: 'vocab' }),
            q(34, 'Summary completion', 'input', 'Độ dài điệu nhảy cho biết ___', 'distance', 'the length shows distance'),
            q(35, 'Summary completion', 'input', 'Góc nhảy cho biết ___', 'direction', 'the angle shows direction'),
            q(36, 'Summary completion', 'input', 'Các nhà nghiên cứu gắn ___ nhỏ lên ong', 'tags', 'tiny tags on each bee', { r: 'vocab' }),
            q(37, 'Summary completion', 'input', 'Ong bay xa tới ___ km', '5', 'up to five kilometres', { alt: ['five'] }),
            q(38, 'Summary completion', 'input', 'Thuốc trừ sâu làm chúng mất ___', 'memory', 'lose their memory'),
            q(39, 'Summary completion', 'input', 'Vì vậy cần trồng thêm ___ ven đường', 'flowers', 'plant more flowers along roads'),
            q(40, 'Summary completion', 'input', 'Kết quả: tổ ong ___ hơn', 'healthier', 'colonies become healthier')] }
        ] }
    ]
  };

  // ── Reading · Bộ mẫu 1 · Test 1 (40 câu) ──
  T.R = {
    title: 'Bộ mẫu 1 · Test 1', parts: [
      { n: 1, title: 'Passage 1', range: [1, 13], name: 'The return of the beaver',
        paras: [['A', 'Beavers were hunted to extinction in many parts of Europe by the sixteenth century, prized for their fur and for a gland used in medicine. For three hundred years the animal was absent from most rivers.'],
          ['B', 'Reintroduction began in the 1920s. Small groups were released in carefully chosen valleys, and monitoring teams counted dams each spring. By 2000 the population had grown tenfold.'],
          ['C', 'Beaver dams slow the flow of water, creating ponds that store rain and reduce flooding downstream. Farmers, however, complain that fields next to the ponds can become waterlogged.'],
          ['D', 'Scientists now argue that the benefits outweigh the costs. Ponds attract fish, birds and insects, and in dry summers they keep streams from disappearing completely.']],
        items: [
          { head: 'Questions 1–6 · True / False / Not Given', qs: [
            q(1, 'True/False/Not Given', 'tfng', 'Beavers were hunted mainly for their meat.', 'FALSE', 'prized for their fur and for a gland', { ev: 'A' }),
            q(2, 'True/False/Not Given', 'tfng', 'No beavers lived in Europe between the sixteenth century and the 1920s.', 'FALSE', 'absent from most rivers (không phải tất cả)', { ev: 'A', r: 'para', para: ['không còn ở châu Âu', 'absent from most rivers'] }),
            q(3, 'True/False/Not Given', 'tfng', 'Reintroduced beavers were released in carefully chosen places.', 'TRUE', 'carefully chosen valleys', { ev: 'B' }),
            q(4, 'True/False/Not Given', 'tfng', 'The population grew faster in Scotland than elsewhere.', 'NOT GIVEN', 'bài không nói về Scotland', { ev: 'B' }),
            q(5, 'True/False/Not Given', 'tfng', 'Ponds can help reduce flooding.', 'TRUE', 'reduce flooding downstream', { ev: 'C', r: 'para', para: ['giảm ngập', 'reduce flooding'] }),
            q(6, 'True/False/Not Given', 'tfng', 'All farmers welcome beavers.', 'FALSE', 'Farmers, however, complain', { ev: 'C' })] },
          { head: 'Questions 7–9 · Sentence completion (tối đa HAI TỪ)', qs: [
            q(7, 'Sentence completion', 'input', 'Monitoring teams counted ___ each spring.', 'dams', 'counted dams each spring', { ev: 'B' }),
            q(8, 'Sentence completion', 'input', 'Dams create ponds that store ___.', 'rain', 'store rain', { ev: 'C' }),
            q(9, 'Sentence completion', 'input', 'Fields beside ponds may become ___.', 'waterlogged', 'can become waterlogged', { ev: 'C', r: 'vocab' })] },
          { head: 'Questions 10–13 · Summary completion (MỘT TỪ)', qs: [
            q(10, 'Summary completion', 'input', 'Ponds attract fish, birds and ___.', 'insects', 'fish, birds and insects', { ev: 'D' }),
            q(11, 'Summary completion', 'input', 'In dry ___ they keep streams from disappearing.', 'summers', 'In dry summers', { ev: 'D' }),
            q(12, 'Summary completion', 'input', 'Scientists say the ___ outweigh the costs.', 'benefits', 'the benefits outweigh the costs', { ev: 'D' }),
            q(13, 'Summary completion', 'input', 'The beaver was absent from rivers for ___ years.', 'three hundred', 'For three hundred years', { ev: 'A', alt: ['300'] })] }
        ] },
      { n: 2, title: 'Passage 2', range: [14, 26], name: 'The psychology of colour',
        paras: [['A', 'Red is often linked with urgency; shops use it on sale signs, and studies show it can raise heart rate slightly.'],
          ['B', 'Blue is associated with calm and trust. Banks and technology firms choose it so that customers feel secure.'],
          ['C', 'Colour meanings are not universal. White is worn at weddings in some countries and at funerals in others.'],
          ['D', 'Hospitals once painted walls white, but designers now prefer soft greens, which patients report as restful.'],
          ['E', 'Some researchers doubt the strength of the effects, noting that most experiments use small groups of students.'],
          ['F', 'Even so, brands spend large sums on colour testing, convinced that a single shade can change sales.']],
        items: [
          { head: 'Questions 14–18 · Matching headings (i Cultural differences · ii Calm in care · iii Doubts about evidence · iv Warning colours · v Business belief · vi Trust)', qs: [
            q(14, 'Matching headings', 'match', 'Paragraph A', 'iv', 'urgency … sale signs', { opts: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], ev: 'A' }),
            q(15, 'Matching headings', 'match', 'Paragraph B', 'vi', 'calm and trust', { opts: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], ev: 'B' }),
            q(16, 'Matching headings', 'match', 'Paragraph C', 'i', 'not universal', { opts: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], ev: 'C', r: 'para', para: ['khác biệt văn hoá', 'not universal'] }),
            q(17, 'Matching headings', 'match', 'Paragraph D', 'ii', 'soft greens … restful', { opts: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], ev: 'D' }),
            q(18, 'Matching headings', 'match', 'Paragraph E', 'iii', 'doubt the strength of the effects', { opts: ['i', 'ii', 'iii', 'iv', 'v', 'vi'], ev: 'E' })] },
          { head: 'Questions 19–22 · Matching information (đoạn nào có ý sau?)', qs: [
            q(19, 'Matching information', 'match', 'Một ví dụ về mục đích chọn màu của ngân hàng', 'B', 'Banks and technology firms', { opts: ['A', 'B', 'C', 'D', 'E', 'F'], ev: 'B' }),
            q(20, 'Matching information', 'match', 'Một lý do không nên tin hoàn toàn các thí nghiệm', 'E', 'small groups of students', { opts: ['A', 'B', 'C', 'D', 'E', 'F'], ev: 'E', r: 'para', para: ['nhóm thử nghiệm nhỏ', 'small groups of students'] }),
            q(21, 'Matching information', 'match', 'Việc đổi màu tường để bệnh nhân dễ chịu', 'D', 'prefer soft greens', { opts: ['A', 'B', 'C', 'D', 'E', 'F'], ev: 'D' }),
            q(22, 'Matching information', 'match', 'Việc doanh nghiệp tin màu quyết định doanh số', 'F', 'a single shade can change sales', { opts: ['A', 'B', 'C', 'D', 'E', 'F'], ev: 'F' })] },
          { head: 'Questions 23–26 · Yes / No / Not Given', qs: [
            q(23, 'Yes/No/Not Given', 'tfng', 'Red always makes people spend more.', 'NO', 'can raise heart rate slightly (không nói chi tiêu)', { yn: true, ev: 'A', r: 'para' }),
            q(24, 'Yes/No/Not Given', 'tfng', 'The writer believes white is unsuitable for weddings.', 'NO', 'bài chỉ nói khác biệt văn hoá', { yn: true, ev: 'C' }),
            q(25, 'Yes/No/Not Given', 'tfng', 'Patients prefer green walls to white ones.', 'YES', 'which patients report as restful', { yn: true, ev: 'D' }),
            q(26, 'Yes/No/Not Given', 'tfng', 'Companies should stop colour testing.', 'NOT GIVEN', 'bài không đưa ý kiến này', { yn: true, ev: 'F' })] }
        ] },
      { n: 3, title: 'Passage 3', range: [27, 40], name: 'Farming in the city',
        paras: [['A', 'In the past decade, rooftop farms have appeared in cities from Paris to Singapore. Supporters say they shorten the distance between growers and shoppers.'],
          ['B', 'Dr Mai Tran argues that rooftops are best for leafy vegetables, which need little soil and grow quickly.'],
          ['C', 'Professor Ian Cole is more cautious: heavy equipment and water supply make large crops impractical in most buildings.'],
          ['D', 'Councillor Rosa Diaz points out that farms create jobs and educate children about food.'],
          ['E', 'Whatever the scale, all three agree that urban farms will complement, not replace, rural agriculture.']],
        items: [
          { head: 'Questions 27–31 · Multiple choice', qs: [
            q(27, 'Multiple choice', 'choice', 'Điều gì được các ủng hộ viên nêu ở đoạn A?', 'B', 'shorten the distance', { opts: ['Giá rẻ hơn', 'Rút ngắn khoảng cách từ nơi trồng đến người mua', 'Ít cần nước hơn', 'Không cần đất'], ev: 'A' }),
            q(28, 'Multiple choice', 'choice', 'Theo Dr Tran, rau lá phù hợp vì', 'C', 'need little soil and grow quickly', { opts: ['Giá cao', 'Ít sâu bệnh', 'Cần ít đất và lớn nhanh', 'Dễ bán'], ev: 'B' }),
            q(29, 'Multiple choice', 'choice', 'Prof Cole cho rằng khó khăn chính là', 'A', 'heavy equipment and water supply', { opts: ['Thiết bị nặng và nguồn nước', 'Thiếu người làm', 'Giá đất', 'Luật xây dựng'], ev: 'C' }),
            q(30, 'Multiple choice', 'choice', 'Ý kiến chung của ba người là', 'D', 'complement, not replace', { opts: ['Nên cấm nông nghiệp nông thôn', 'Chỉ nên trồng ở nhà kính', 'Cần thêm vốn nhà nước', 'Bổ sung chứ không thay thế nông thôn'], ev: 'E' }),
            q(31, 'Multiple choice', 'choice', 'Mục đích của đoạn D là', 'B', 'create jobs and educate', { opts: ['Phê bình', 'Nêu lợi ích xã hội', 'So sánh chi phí', 'Kể một câu chuyện'], ev: 'D' })] },
          { head: 'Questions 32–36 · Matching features (A Dr Tran · B Prof Cole · C Cllr Diaz)', qs: [
            q(32, 'Matching features', 'match', 'Nhấn mạnh việc làm', 'C', 'create jobs', { opts: ['A', 'B', 'C'], ev: 'D' }),
            q(33, 'Matching features', 'match', 'Lo ngại về nước và thiết bị', 'B', 'heavy equipment and water supply', { opts: ['A', 'B', 'C'], ev: 'C', r: 'para', para: ['lo ngại về nguồn lực', 'heavy equipment and water supply'] }),
            q(34, 'Matching features', 'match', 'Khuyên trồng rau lá', 'A', 'best for leafy vegetables', { opts: ['A', 'B', 'C'], ev: 'B' }),
            q(35, 'Matching features', 'match', 'Nói về giáo dục trẻ em', 'C', 'educate children', { opts: ['A', 'B', 'C'], ev: 'D' }),
            q(36, 'Matching features', 'match', 'Cho rằng cây lớn khó thực hiện', 'B', 'large crops impractical', { opts: ['A', 'B', 'C'], ev: 'C' })] },
          { head: 'Questions 37–40 · Short answer (tối đa HAI TỪ)', qs: [
            q(37, 'Short answer', 'input', 'Nông trại mái nhà xuất hiện ở những thành phố nào, ví dụ?', 'Paris', 'from Paris to Singapore', { ev: 'A', alt: ['Singapore'] }),
            q(38, 'Short answer', 'input', 'Loại rau nào phù hợp nhất?', 'leafy vegetables', 'best for leafy vegetables', { ev: 'B' }),
            q(39, 'Short answer', 'input', 'Trẻ em được học về điều gì?', 'food', 'about food', { ev: 'D' }),
            q(40, 'Short answer', 'input', 'Nông trại đô thị sẽ không thay thế điều gì?', 'rural agriculture', 'not replace rural agriculture', { ev: 'E' })] }
        ] }
    ]
  };

  // ── Lượt làm mẫu. wrong: {số câu: đáp án người học ('' = bỏ trống)} ──
  T.ATTEMPTS = [
    { id: 'a1', skill: 'L', test: 'm1t1', mode: 'full', date: '2026-11-04', score: 30, band: 7.0, time: '31:12', xp: 40, wrong: { 3: 'bus stop', 7: 'B', 12: 'C', 18: 'F', 24: '1998', 27: 'A', 33: 'dancing', 38: '', 39: '', 40: '' } },
    { id: 'a2', skill: 'R', test: 'm1t1', mode: 'part', parts: [1], date: '2026-11-05', score: 11, total: 13, time: '17:40', xp: 15, wrong: { 2: 'TRUE', 9: 'dam' } },
    { id: 'a3', skill: 'L', test: 'm1t1', mode: 'full', date: '2026-11-02', score: 24, band: null, peeked: true, time: '32:00', xp: 0, wrong: { 2: 'doctor', 3: 'bus stop', 5: '150', 6: 'A', 7: 'B', 11: 'D', 12: 'C', 14: 'A', 18: 'F', 20: 'E', 22: '10', 25: 'noises', 27: 'A', 33: 'dancing', 39: '', 40: '' } },
    { id: 'a4', skill: 'R', test: 'm1t1', mode: 'full', module: 'academic', date: '2026-11-03', score: 27, band: 6.5, time: '60:00', xp: 55, wrong: { 2: 'TRUE', 6: 'NOT GIVEN', 9: 'dam', 16: 'ii', 20: 'D', 23: 'YES', 26: 'NO', 29: 'C', 33: 'A', 35: 'A', 38: 'vegetables', 39: '', 40: '' } },
    { id: 'e1l', skill: 'L', test: 'm1t1', mode: 'exam', date: '2026-11-06', score: 31, band: 7.0, time: '30:00', xp: 40, exam: 'e1', wrong: { 3: 'bus stop', 7: 'B', 12: 'C', 18: 'F', 24: '1998', 33: 'dancing', 38: '', 39: '', 40: '' } }
  ];
  T.ATTEMPTS.forEach(function (a) { a.total = a.total || 40; });

  T.SEED = {
    // Lượt đang làm dở (F1): Reading, đã làm 14/40 câu
    progress: { skill: 'R', test: 'm1t3', done: 14, total: 40 },
    practiced: { 'L:m1t1': [1, 3], 'R:m1t1': [1] },
    peekedAnswers: [],
    reasons: {},       // 'attempt:số câu' → lý do do người học chọn
    saved: {},         // cặp paraphrase đã lưu vào ôn từ vựng
    exam: { combo: 'lr', set: 'Bộ mẫu 1' }
  };

  // Bài đầu vào (do S5 làm): chỉ để Lịch sử có mục "Đầu vào"
  T.ATTEMPTS.push({ id: 'd1', skill: 'L', test: 'm1t1', mode: 'entry', date: '2026-11-01', score: 24, band: 6.0, time: '20:00', xp: 20, wrong: {} });

  var A, UI = EP.ui, u = fresh();
  var SK = { L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' };
  var REASONS = ['Hết giờ', 'Không biết từ', 'Dính bẫy', 'Không nhận ra paraphrase'];
  var DLG_KEYS = ['scope', 'redo', 'ask', 'grid', 'time', 'tab0'];
  var FRAME_Q = ['d', 't', 'shot', 'check', 'full'];
  function fresh() { return { scope: null, hf: 'all', src: 'all', page: 1, pgSize: 6, errTab: 'all', rf: 'all', tools: {}, chg: null, open: {}, resultFilter: 'all', resultPart: 1, take: null }; }

  // ═══ Đề thật (data/tests.js → mô hình T.L / T.R) ═══
  // 5 đề trong content/seed/ielts-tests: L1, L2 (Listening), R1, R2 (Reading Academic), R3 (Reading General).
  // Id cũ (m1t1, cam15-t2…) → đề thật theo kỹ năng; riêng m1t1 giữ đề mẫu cũ để các màn chụp ảnh không đổi.
  var RM = { L: null, R: null };          // mô hình đề thật đang mở theo kỹ năng
  var RT = null;                          // { id: {id, skill, mod, model, src} }
  var RIDS = { L: ['L1', 'L2'], R: ['R1', 'R2', 'R3'] };
  var TF = { T: 'TRUE', F: 'FALSE', NG: 'NOT GIVEN', Y: 'YES', N: 'NO' };
  var TYPE_NAME = { note_completion: 'Note/Form completion', sentence_completion: 'Sentence completion', summary_completion: 'Summary completion', short_answer: 'Short answer', multiple_choice: 'Multiple choice', matching: 'Matching features',
    matching_headings: 'Matching headings', matching_information: 'Matching information', true_false_not_given: 'True/False/Not Given', yes_no_not_given: 'Yes/No/Not Given' };
  function realReady() { return !!RT; }
  function realLoad() {
    if (RT) return Promise.resolve();
    return A.loadData('tests').then(function (list) {
      RT = {}; var nl = 0, nr = 0;
      list.forEach(function (t) {
        var sk = t.kind === 'listening' ? 'L' : 'R', id = sk === 'L' ? 'L' + (++nl) : 'R' + (++nr);
        RT[id] = { id: id, skill: sk, mod: t.module || null, src: t, model: buildModel(t, sk) };
      });
    });
  }
  function buildModel(t, sk) {
    var lab = sk === 'L' ? 'Part ' : 'Passage ';
    return { title: t.title, parts: t.sections.map(function (s) {
      var p = { n: s.part, title: lab + s.part + ' · ' + s.title, name: s.title, range: [s.from, s.to], topic: s.topic, script: (s.transcript || []).map(function (l) { return [l.speaker, l.text]; }),
        paras: (s.passage || []).map(function (x, i) { return [x.label || String.fromCharCode(65 + i), x.text]; }), items: [] };
      s.groups.forEach(function (g) {
        var it = { head: g.instructions, qs: [] };
        if (g.options && g.type !== 'multiple_choice' && g.type !== 'true_false_not_given' && g.type !== 'yes_no_not_given') it.box = g.options.map(function (o) { return [o.key, o.text]; });
        g.questions.forEach(function (rq) { it.qs.push(buildQ(g, rq, p)); });
        p.items.push(it);
      });
      return p;
    }) };
  }
  function buildQ(g, rq, part) {
    var o = { n: rq.n, type: TYPE_NAME[rq.type] || rq.type, text: rq.prompt, loc: rq.evidence || '', expl: rq.explainVi || '', r: 'trap', id: rq.id };
    var ty = rq.type;
    if (ty === 'multiple_choice') {
      var opts = rq.options || g.options || [];
      o.opts = opts.map(function (x) { return x.text; });
      if (rq.answer.length > 1) { o.kind = 'choice2'; o.ans = rq.answer.slice().sort().join(','); o.pair = [rq.n, rq.n + 1]; o.n = rq.n + '–' + (rq.n + 1); }
      else { o.kind = 'choice'; o.ans = rq.answer[0]; }
    } else if (ty === 'true_false_not_given' || ty === 'yes_no_not_given') { o.kind = 'tfng'; o.yn = ty === 'yes_no_not_given'; o.ans = TF[rq.answer[0]] || rq.answer[0]; }
    else if (ty === 'matching' || ty === 'matching_headings' || ty === 'matching_information') { o.kind = 'match'; o.opts = (g.options || []).map(function (x) { return x.key; }); o.ans = rq.answer[0]; }
    else { o.kind = 'input'; o.ans = rq.answer[0]; if (rq.answer.length > 1) o.alt = rq.answer.slice(1); }
    if (part.paras.length && rq.evidence) {
      var ev = rq.evidence.toLowerCase();
      part.paras.some(function (x) { if (x[1].toLowerCase().indexOf(ev) >= 0) { o.ev = x[0]; return true; } return false; });
    }
    return o;
  }
  // id URL → đề thật (hoặc null = đề mẫu cũ)
  function realId(skill, id) {
    if (!id || id === 'm1t1') return null;
    if (RT && RT[id]) return id;
    if (/^[LR]\d$/.test(id) && RIDS[skill].indexOf(id) >= 0) return id;
    var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    var ids = RIDS[skill]; return ids[h % ids.length];
  }
  function realList(kind, mod) {   // kind 'L' | 'R' (mod academic/general)
    return RIDS[kind].filter(function (id) { var t = RT[id]; return kind === 'L' || !mod || t.mod === mod; }).map(function (id, i) { return RT[id]; });
  }
  function attemptsReal() { return get('real', []); }
  function allAttempts() { return T.ATTEMPTS.concat(attemptsReal()); }
  function isReal(a) { return !!a.real; }
  function entryOf(id) { return RT && RT[id] ? RT[id] : null; }
  function testName(id) { var e = entryOf(id); return e ? e.src.title : 'Bộ mẫu 1 · Test 1'; }
  function sayParts(skill, n) { return skill === 'L' ? 'Part ' + n : 'Passage ' + n; }

  // ── Tiện ích ──
  function esc(s) { return UI.esc(s); }
  function ic(n, s) { return UI.ic(n, s); }
  function store() { return A.store(ID); }
  function save(k, v) { store().set(k, v); }
  function get(k, def) { return store().get(k, def); }
  function content(skill) { return RM[skill] || (skill === 'L' ? T.L : T.R); }
  function qid(q) { return q.pair ? q.pair[0] : q.n; }
  function flat(skill, model) {
    var out = [];
    (model || content(skill)).parts.forEach(function (p) { p.items.forEach(function (it) { it.qs.forEach(function (q) { out.push({ q: q, part: p.n, head: it.head }); }); }); });
    return out;
  }
  function nums(q) { return q.pair ? q.pair : [q.n]; }
  function attempt(id) { return allAttempts().filter(function (a) { return a.id === id; })[0]; }
  function bandOf(kind, raw) { var tb = T.BAND[kind]; for (var i = 0; i < tb.length; i++) if (raw >= tb[i][0]) return tb[i][1]; return tb[tb.length - 1][1]; }
  function isFloor(kind, band) { var tb = T.BAND[kind]; return band === tb[tb.length - 1][1]; }
  function roundBand(x) { return Math.floor(x * 2 + 0.5) / 2; }
  function fb(b) { return b == null ? '—' : b.toFixed(1); }
  function mmss(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function dmy(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function bandDesc(b) { return T.DESC[Math.max(2, Math.floor(b))] || T.DESC[2]; }
  function skPath(skill) { return skill === 'L' ? 'listening' : 'reading'; }
  function userAns(a, q) { var k = qid(q); return a.wrong && a.wrong[k] !== undefined ? a.wrong[k] : q.ans; }
  function isRight(a, q) { return !(a.wrong && a.wrong[qid(q)] !== undefined); }
  function reasonOf(a, q) {
    var o = get('reasons', {})[a.id + ':' + qid(q)];
    if (o) return { name: o, auto: false };
    if (a.wrong[qid(q)] === '') return { name: 'Hết giờ', auto: true };
    return { name: q.r === 'vocab' ? 'Không biết từ' : q.r === 'para' ? 'Không nhận ra paraphrase' : 'Dính bẫy', auto: true };
  }
  function ansText(q, v) {
    if (v === '' || v == null) return '(bỏ trống)';
    if (q.kind === 'choice' && q.opts) { var i = 'ABCDEF'.indexOf(v); return v + (i >= 0 && q.opts[i] ? '. ' + q.opts[i] : ''); }
    if (q.kind === 'choice2') return String(v).split(',').map(function (x) { return x + '. ' + q.opts['ABCDE'.indexOf(x)]; }).join(' · ');
    return String(v);
  }
  function qs(o) {
    var a = Object.keys(o).filter(function (k) { return o[k] != null && o[k] !== ''; }).map(function (k) { return k + '=' + encodeURIComponent(o[k]); });
    return a.length ? '?' + a.join('&') : '';
  }
  // Link tới màn hiện tại, thêm / bớt tham số (giữ tham số khung d, t, shot…)
  function here(extra, drop) {
    var r = A.parse(), o = {};
    Object.keys(r.q).forEach(function (k) { if (FRAME_Q.indexOf(k) < 0 && (drop || []).indexOf(k) < 0) o[k] = r.q[k]; });
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return r.path + qs(o);
  }
  function page(title, right, body, cls) { return '<div class="page s2-page' + (cls ? ' ' + cls : '') + '">' + UI.pageTitle(title, right) + body + '</div>'; }
  function sec(title, body, right, cls) {
    return '<section class="card s2-c' + (cls ? ' ' + cls : '') + '">' + (title ? '<div class="s2-ch"><h2>' + title + '</h2>' + (right || '') + '</div>' : '') + '<div class="s2-cb">' + body + '</div></section>';
  }
  function lseg(items, on, href, label) {
    return '<span class="seg" role="radiogroup"' + (label ? ' aria-label="' + label + '"' : '') + '>' + items.map(function (i) {
      return '<a role="radio" aria-checked="' + (i[0] === on) + '" class="segb' + (i[0] === on ? ' on' : '') + '" href="' + href(i) + '">' + i[1] + '</a>';
    }).join('') + '</span>';
  }
  function aseg(items, on, act, k) { return UI.seg(items, on, 's2:' + act).replace(/data-act="s2:[a-z]+"/g, function (m) { return m + ' data-k="' + (k || '') + '"'; }); }
  function dlg(title, body, closeAct) {
    return '<div class="scrim" data-act="s2:' + (closeAct || 'close') + '"></div><div class="bsheet s2-dlg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
      '<div class="bshead"><button type="button" class="lnkbtn" data-act="s2:' + (closeAct || 'close') + '">Đóng</button><b>' + esc(title) + '</b><span class="lnkbtn ghost"></span></div><div class="bsbody">' + body + '</div></div>';
  }
  // Trạng thái đang tải / lỗi chung cho màn danh sách (tham số ?state=loading|error)
  function stateOf(q, title, right, tabsHtml) {
    if (q.state === 'loading') return page(title, right, (tabsHtml || '') + UI.card(UI.loading(), { cls: 's2-c' }));
    if (q.state === 'error') return page(title, right, (tabsHtml || '') + UI.card(UI.error({ title: 'Không tải được dữ liệu', act: 's2:retry' }), { cls: 's2-c' }));
    return null;
  }
  // Phân trang (thành phần chung ở sprint-2/design/components.md)
  function paged(list, key) {
    var sz = u.pgSize;
    if (u.pgKey !== key) { u.pgKey = key; u.page = 1; }
    var pages = Math.max(1, Math.ceil(list.length / sz)); u.page = Math.min(u.page, pages);
    var nums = '';
    for (var i = 1; i <= pages; i++) nums += '<button type="button" class="s2-pn' + (i === u.page ? ' on' : '') + '" data-act="s2:pg" data-v="' + (i - u.page) + '"' + (i === u.page ? ' aria-current="page"' : '') + ' aria-label="Trang ' + i + '">' + i + '</button>';
    var opts = [6, 12, 24].map(function (n) { return '<option value="' + n + '"' + (n === sz ? ' selected' : '') + '>' + n + ' / trang</option>'; }).join('');
    var bar = list.length <= 6 && pages === 1 ? '' : '<nav class="s2-pager" aria-label="Phân trang"><span class="hint s2-pt">' + list.length + ' mục</span><span class="s2-pnums"><button type="button" class="s2-pn" data-act="s2:pg" data-v="-1" aria-label="Trang trước"' + (u.page <= 1 ? ' disabled' : '') + '>‹</button>' + nums +
      '<button type="button" class="s2-pn" data-act="s2:pg" data-v="1" aria-label="Trang sau"' + (u.page >= pages ? ' disabled' : '') + '>›</button></span><select class="s2-psz" data-s2sel="pgsize" aria-label="Số mục mỗi trang">' + opts + '</select></nav>';
    return { items: list.slice((u.page - 1) * sz, u.page * sz), bar: bar };
  }

  // ── Điều hướng chính ──
  function route(p, q, api) {
    A = api;
    if (p[0] !== 'ielts') return null;
    var s = p[1];
    var isTake = s === 'listening' || s === 'reading' || (s === 'exam' && p[2] === 'run' && !p[4] && !q.wait);
    if (!isTake || p[3] === 'result') { A.engine.timer.stopAll(); if (u.take) { u.take.timerH = null; speakStop(u.take); } }
    if (!RT && !u.loadErr && (s === 'mock-tests' || s === 'listening' || s === 'reading' || s === 'exam' || s === 'error-log')) {
      var needs = s === 'mock-tests' || s === 'error-log' || s === 'exam' || (s !== 'listening' && s !== 'reading') || p[2] !== 'm1t1' || /^u/.test(q.attempt || '');
      if (needs && !(q.state === 'loading' || q.state === 'error' || q.empty)) {
        realLoad().then(function () { A.render(); }, function () { u.loadErr = true; A.render(); });
        return { full: isTake, active: 'mock-tests', html: isTake ? UI.examFrame({ back: { label: 'Thoát', href: '#/ielts/mock-tests' }, title: 'Đang tải đề', body: UI.loading() }) : page('Đề thi thử', '', UI.loading()) };
      }
    }
    if (u.loadErr && !RT) q = Object.assign({}, q, { state: 'error' });
    if (s === 'mock-tests') {
      if (q.tab === 'writing' || q.tab === 'speaking') return null;   // S4 chuyển sang /ielts/writing | /ielts/speaking
      return { active: 'mock-tests', html: hub(q) };
    }
    if (s === 'listening' || s === 'reading') {
      var skill = s === 'listening' ? 'L' : 'R', rid = RT ? realId(skill, p[2]) : null;
      if (p[3] === 'result') {
        var ra = attempt(q.attempt); if (ra && ra.real && RT && RT[ra.test]) rid = ra.test; else if (ra && !ra.real) rid = null;
        RM[skill] = rid ? RT[rid].model : null; u.rid = rid;
        return { active: 'mock-tests', html: result(skill, rid || p[2], q) };
      }
      RM[skill] = rid ? RT[rid].model : null; u.rid = rid;
      return { full: true, active: 'mock-tests', html: take(skill, rid || p[2] || 'm1t1', q, false) };
    }
    if (s === 'exam') {
      if (p[2] === 'run' && p[4] === 'review') return { active: 'mock-tests', html: examReview(q) };
      if (p[2] === 'run') {
        var esk = q.part === 'L' ? 'L' : 'R';
        var erid = RT ? (esk === 'L' ? get('exam', T.SEED.exam).set === 'Bộ mẫu 2' ? 'L2' : 'L1' : get('exam', T.SEED.exam).set === 'Bộ mẫu 2' ? 'R2' : 'R1') : null;
        RM[esk] = erid ? RT[erid].model : null; u.rid = erid;
        return { full: true, active: 'mock-tests', html: q.wait ? examWait() : take(esk, erid || 'm1t1', q, true) };
      }
      return { active: 'mock-tests', html: examSelect(q) };
    }
    if (s === 'error-log') {
      if (q.tab === 'ws') { var keep = FRAME_Q.filter(function (k) { return q[k]; }).map(function (k) { return k + '=' + q[k]; }); return { redirect: '/ielts/mistakes' + (keep.length ? '?' + keep.join('&') : '') }; }
      return { active: 'error-log', html: errorLog(q) };
    }
    if (s === 'tools' && /^band-/.test(p[2] || '')) return { active: 'tools', sub: false, html: bandPage(p[2], q) };
    return null;
  }

  // ═══ F1 · Danh sách đề ═══
  function hubNav(on) {
    var items = [['mock', 'Tất cả', '#/ielts/mock-tests'], ['topic', 'Theo chủ đề', '#/ielts/mock-tests?view=topic'], ['type', 'Theo dạng đề', '#/ielts/mock-tests?view=type'], ['history', 'Lịch sử', '#/ielts/mock-tests?view=history']];
    return '<nav class="seg s2-hubnav" aria-label="Xem theo">' + items.map(function (i) { return '<a class="segb' + (i[0] === on ? ' on' : '') + '"' + (i[0] === on ? ' aria-current="page"' : '') + ' href="' + i[2] + '">' + i[1] + '</a>'; }).join('') + '</nav>';
  }
  var EXAM_BTN = UI.btn('Chế độ thi', { kind: 'pri', sm: true, href: '#/ielts/exam' });
  function hub(q) {
    var kind = q.tab === 'listening' ? 'L' : 'R', tab = q.tab === 'listening' ? 'listening' : 'reading';
    var tabs = UI.skillTabs(tab);
    var st;
    if (q.view === 'history') return stateOf(q, 'Lịch sử làm bài', EXAM_BTN, '<div class="s2-bar"><span></span>' + hubNav('history') + '</div>') || page('Lịch sử làm bài', EXAM_BTN, '<div class="s2-bar"><span></span>' + hubNav('history') + '</div>' + historyView(q));
    if (q.view === 'topic') return stateOf(q, 'Luyện theo chủ đề', EXAM_BTN, '<div class="s2-bar"><span></span>' + hubNav('topic') + '</div>') || page('Luyện theo chủ đề', EXAM_BTN, '<div class="s2-bar"><span></span>' + hubNav('topic') + '</div>' + topicView());
    if (q.view === 'type') return stateOf(q, 'Luyện theo dạng đề', EXAM_BTN, '<div class="s2-bar"><span></span>' + hubNav('type') + '</div>') || page('Luyện theo dạng đề', EXAM_BTN, '<div class="s2-bar"><span></span>' + hubNav('type') + '</div>' + typeView(kind));
    var head = '<div class="s2-bar">' + tabs + hubNav('mock') + '</div>';
    if ((st = stateOf(q, 'Đề thi thử', EXAM_BTN, head))) return st;
    var mod = get('module', 'academic'), tkind = kind === 'L' ? 'L' : (mod === 'general' ? 'G' : 'R');
    var tests = RT ? realList(kind, mod).map(function (e) { return { id: e.id, set: e.src.series, n: e.src.no, topic: (e.src.topics || []).slice(0, 2).join(' · '), title: e.src.title }; }) : T.TESTS(tkind), p = get('progress', null), srcs = [];
    tests.forEach(function (t) { var f = srcs.filter(function (x) { return x[0] === t.set; })[0]; if (f) f[1]++; else srcs.push([t.set, 1]); });
    if (q.empty === '1') return page('Đề thi thử', EXAM_BTN, head + UI.card(UI.empty({ icon: 'inbox', title: 'Chưa có đề nào', desc: 'Loại đề này đang được bổ sung. Thử loại khác nhé.', action: UI.btn('Đổi sang ' + (mod === 'general' ? 'Academic' : 'General'), { kind: 'out', act: 's2:module', data: { v: mod === 'general' ? 'academic' : 'general' } }) }), { cls: 's2-c' }));
    var prog = p && p.skill === kind && entryOf(p.test) ? sec('Đang làm dở',
      '<div class="s2-prog"><div><b>' + esc(testName(p.test)) + '</b><span class="hint">Đã làm ' + p.done + '/' + p.total + ' câu</span></div>' +
      '<div class="s2-pa">' + UI.btn('Tiếp tục', { kind: 'pri', sm: true, href: '#/ielts/' + skPath(kind) + '/' + p.test + (p.parts ? '?parts=' + p.parts.join(',') + '&feedback=end' : '') }) + UI.btn('Làm lại', { kind: 'out', sm: true, href: '#' + here({ redo: 1 }) }) + '</div></div>') : '';
    var rand = UI.btn('Đề ngẫu nhiên', { kind: 'out', sm: true, icon: 'refresh', href: '#' + here({ scope: tests[tests.length > 1 ? 1 : 0].id }) });
    var modLine = kind === 'R' ? '<p class="hint s2-modline"><b>' + (mod === 'general' ? 'General' : 'Academic') + '</b> · <button type="button" class="lnk" data-act="s2:module" data-v="' + (mod === 'general' ? 'academic' : 'general') + '">Đổi sang ' + (mod === 'general' ? 'Academic' : 'General') + '</button></p>' : '<span></span>';
    var src = srcs.some(function (x) { return x[0] === u.src; }) ? u.src : 'all';
    var filt = '<div class="s2-chips" role="group" aria-label="Nguồn đề"><button type="button" class="s2-fchip' + (src === 'all' ? ' on' : '') + '" data-act="s2:src" data-v="all">Tất cả (' + tests.length + ')</button>' +
      srcs.map(function (x) { return '<button type="button" class="s2-fchip' + (src === x[0] ? ' on' : '') + '" data-act="s2:src" data-v="' + x[0] + '">' + x[0] + ' (' + x[1] + ')</button>'; }).join('') + '</div>';
    var mine = attemptsReal();
    var pg = paged(tests.filter(function (t) { return src === 'all' || t.set === src; }), 'tests:' + tab + mod + src);
    var cards = pg.items.map(function (t) {
      var tm = mine.filter(function (a) { return a.test === t.id; }), best = tm.reduce(function (m, a) { return a.band != null && (m == null || a.band > m) ? a.band : m; }, null);
      var lab = p && p.skill === kind && t.id === p.test ? UI.chip('Đang làm dở', 'warn') : tm.length ? UI.chip('Đã làm ' + tm.length + ' lần' + (best != null ? ' · band cao nhất ' + fb(best) : ''), 'ok') : UI.chip('Mới', '');
      return '<a class="card s2-test" href="#' + here({ scope: t.id }) + '"><span class="s2-tk s2-sk' + kind + '">' + ic(kind === 'L' ? 'headphones' : 'bookopen', 18) + '</span>' +
        '<div class="s2-tb"><b>' + esc(t.title || (t.set + ' · Test ' + t.n)) + '</b><span class="hint">' + (kind === 'L' ? '40 câu · 32 phút' : '40 câu · 60 phút') + '</span><span class="hint">' + esc(t.topic) + '</span>' + lab + '</div></a>';
    }).join('');
    return page('Đề thi thử', EXAM_BTN, head + '<div class="s2-bar">' + modLine + rand + '</div>' + prog + filt + '<div class="s2-grid3">' + cards + '</div>' + pg.bar);
  }
  function topicView() {
    var pg = paged(T.TOPICS.map(function (n, i) { return [n, i]; }), 'topic');
    return '<div class="s2-grid3">' + pg.items.map(function (x) {
      var n = x[0], i = x[1];
      return '<div class="card s2-test"><div class="s2-tb"><b>' + n + '</b><span class="hint">' + (3 + (i * 5) % 7) + ' Part Nghe · ' + (2 + (i * 3) % 5) + ' Passage Đọc</span>' +
        '<div class="s2-pa">' + UI.btn('Nghe', { kind: 'out', sm: true, href: '#/ielts/listening/m1t1?parts=' + (1 + i % 4) + '&feedback=end' }) + UI.btn('Đọc', { kind: 'out', sm: true, href: '#/ielts/reading/m1t1?parts=' + (1 + i % 3) + '&feedback=end' }) + '</div></div></div>';
    }).join('') + '</div>' + pg.bar;
  }
  function typeView(k) {
    var pg = paged(T.TYPES[k], 'type' + k);
    var rows = pg.items.map(function (x) {
      return '<div class="s2-trow"><b>' + x[0] + '</b><span class="s2-pct"><i style="width:' + Math.min(100, x[1] * 3) + '%"></i></span><span class="num">' + x[1] + '%</span>' +
        UI.btn('Luyện', { kind: 'out', sm: true, href: '#/ielts/' + skPath(k) + '/m1t1?parts=1&feedback=instant' }) + '</div>';
    }).join('');
    return '<div class="s2-bar">' + lseg([['R', 'Reading (14 dạng)'], ['L', 'Listening (10 dạng)']], k, function (i) { return '#/ielts/mock-tests?view=type' + (i[0] === 'L' ? '&tab=listening' : ''); }) + '</div>' + sec('', rows) + pg.bar;
  }
  function histAttempts() { return RT ? allAttempts().filter(function (a) { return a.real || a.mode === 'entry'; }) : T.ATTEMPTS; }
  function historyView(q) {
    var f = u.hf, list = histAttempts().filter(function (a) {
      if (q.empty === '1') return false;
      return f === 'all' || (f === 'exam' && a.mode === 'exam') || (f === 'full' && a.mode === 'full') || (f === 'part' && a.mode === 'part') || (f === 'entry' && a.mode === 'entry');
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var filter = aseg([['all', 'Tất cả'], ['exam', 'Chế độ thi'], ['full', 'Đề đầy đủ'], ['part', 'Luyện phần'], ['entry', 'Đầu vào']], f, 'hf');
    var pg = paged(list, 'hist' + f + (q.empty || ''));
    var cards = pg.items.map(function (a) {
      var mode = { exam: 'Chế độ thi', full: 'Đề đầy đủ', part: 'Luyện phần', entry: 'Kiểm tra đầu vào' }[a.mode];
      var res = a.band != null ? 'Band ' + fb(a.band) : (a.peeked ? 'Điểm thô (đã xem đáp án)' : a.score + '/' + a.total);
      var href = a.mode === 'entry' ? '#/ielts/dashboard' : '#/ielts/' + skPath(a.skill) + '/' + (a.real ? a.test : 'm1t1') + '/result?attempt=' + (a.id === 'e1l' ? 'a1' : a.id);
      return '<div class="card s2-hist"><div class="s2-tb"><span class="hint">' + dmy(a.date) + ' · ' + SK[a.skill] + ' · ' + mode + '</span><b>' + (a.mode === 'entry' ? 'Đề đầu vào' : a.real ? esc(testName(a.test)) : 'Bộ mẫu 1 · Test 1') + '</b>' +
        '<span class="hint">' + (a.mode === 'entry' ? res : 'Điểm ' + a.score + '/' + a.total + ' · ' + res) + ' · ' + a.time + '</span></div>' + UI.btn('Xem lại', { kind: 'out', sm: true, href: href }) + '</div>';
    }).join('');
    return '<div class="s2-bar">' + filter + '</div>' + (cards ? '<div class="s2-list">' + cards + '</div>' + pg.bar :
      UI.card(UI.empty({ icon: 'inbox', title: 'Chưa có bài nào', desc: 'Làm một đề để bắt đầu.', action: UI.btn('Đề thi thử', { kind: 'pri', href: '#/ielts/mock-tests' }) }), { cls: 's2-c' }));
  }

  // ═══ Hộp thoại (overlay) theo tham số link ═══
  function overlay(api) {
    A = api; var r = A.parse(), q = r.q, p = r.parts;
    if (p[0] !== 'ielts') return '';
    if (p[1] === 'mock-tests' && q.scope && !q.view) return scopeDlg(q);
    if (p[1] === 'mock-tests' && q.redo) return dlg('Làm lại đề này từ đầu?', '<p class="desc">Bài làm dở sẽ bị xoá, không hoàn tác.</p><div class="s2-dact">' + UI.btn('Giữ bài làm', { kind: 'out', act: 's2:close' }) + UI.btn('Xoá & làm lại', { kind: 'dng', act: 's2:redoyes' }) + '</div>');
    var take = p[1] === 'listening' || p[1] === 'reading' || (p[1] === 'exam' && p[2] === 'run' && !p[4] && !q.wait);
    if (!take || p[3] === 'result') return '';
    var skill = p[1] === 'listening' ? 'L' : p[1] === 'reading' ? 'R' : (q.part === 'L' ? 'L' : 'R'), exam = p[1] === 'exam';
    if (q.time === 'out') return dlg('Hết giờ', '<p class="desc">' + (exam ? 'Phần ' + (skill === 'L' ? 'Listening' : 'Reading') + ' đã được nộp tự động.' : 'Bài đã được nộp tự động. Câu chưa làm tính sai.') + '</p><div class="s2-dact">' + UI.btn(exam ? 'Tiếp tục' : 'Xem kết quả', { kind: 'pri', act: 's2:submityes' }) + '</div>', 'submityes');
    if (q.grid === '1') return gridSheet(takeState(skill, u.rid || p[2], q, exam), !!q.big);
    if (q.ask === 'submit') {
      var st = takeState(skill, u.rid || p[2], q, exam), c = counts(st), left = c[1] - c[0], fl = flaggedList(st);
      return dlg(exam ? 'Nộp phần thi?' : 'Nộp bài?', '<p class="desc">Nộp khi còn <b>' + left + '</b> câu chưa trả lời? Câu trống tính sai, không sửa được sau khi nộp.</p>' + (fl.length ? '<p class="s2-fln">Bạn còn ' + fl.length + ' câu đánh dấu xem lại: ' + fl.join(', ') + '</p>' : '') +
        '<div class="s2-dact">' + UI.btn('Tiếp tục làm', { kind: 'out', act: 's2:close' }) + UI.btn('Vẫn nộp', { kind: 'pri', act: 's2:submityes' }) + '</div>');
    }
    if (q.ask === 'exit') return dlg('Rời khỏi bài thi này?', '<p class="desc">Bài dở sẽ không được chấm, bạn có thể làm tiếp sau.</p><div class="s2-dact">' + UI.btn('Ở lại', { kind: 'out', act: 's2:close' }) + UI.btn('Thoát', { kind: 'dng', act: 's2:exityes' }) + '</div>');
    return '';
  }
  function scopeDlg(q) {
    var kind = q.tab === 'listening' ? 'L' : 'R', id = q.scope, ent = entryOf(id), n = ent ? ent.model.parts.length : kind === 'L' ? 4 : 3, sc = u.scope;
    if (!sc || sc.id !== id) sc = u.scope = { id: id, mode: q.mode === 'parts' ? 'parts' : 'full', parts: q.mode === 'parts' ? [1, 3] : [], fb: 'instant' };
    var done = ent ? attemptsReal().filter(function (a) { return a.test === id && a.mode === 'part'; }).reduce(function (m, a) { return m.concat(a.parts); }, []) : (get('practiced', T.SEED.practiced)[kind + ':' + id] || []), parts = '';
    for (var i = 1; i <= n; i++) {
      var rg = ent ? 'Q' + ent.model.parts[i - 1].range[0] + '–' + ent.model.parts[i - 1].range[1] : kind === 'L' ? 'Q' + (i * 10 - 9) + '–' + i * 10 : (i === 1 ? 'Q1–13' : i === 2 ? 'Q14–26' : 'Q27–40'), on = sc.parts.indexOf(i) >= 0;
      parts += '<button type="button" role="checkbox" aria-checked="' + on + '" class="s2-part' + (on ? ' on' : '') + '" data-act="s2:scopepart" data-v="' + i + '"><span class="s2-ck">' + (on ? ic('check', 14) : '') + '</span><span><b>' + (kind === 'L' ? 'Part ' : 'Passage ') + i + '</b><small>' + rg + '</small></span>' + (done.indexOf(i) >= 0 ? '<em>✓ Đã luyện</em>' : '') + '</button>';
    }
    var full = sc.mode === 'full';
    var body = '<div class="s2-opt2" role="radiogroup"><button type="button" role="radio" aria-checked="' + full + '" class="s2-radio' + (full ? ' on' : '') + '" data-act="s2:scopemode" data-v="full"><b>Cả đề</b><small>40 câu · ' + (kind === 'L' ? '32' : '60') + ' phút · tính vào band</small></button>' +
      '<button type="button" role="radio" aria-checked="' + !full + '" class="s2-radio' + (!full ? ' on' : '') + '" data-act="s2:scopemode" data-v="parts"><b>Luyện từng phần</b><small>Chọn 1 hoặc nhiều phần · không tính band</small></button></div>';
    if (!full) body += '<div class="s2-parts">' + parts + '</div><p class="hint">Lưu là bài luyện, không tính band.</p><p class="s2-lbl">Cách kiểm tra</p>' + aseg([['instant', 'Kiểm tra khi làm'], ['end', 'Làm hết rồi kiểm tra']], sc.fb, 'scopefb');
    var go = '/ielts/' + skPath(kind) + '/' + id + (full ? '' : '?parts=' + sc.parts.slice().sort().join(',') + '&feedback=' + sc.fb), cnt = full ? 40 : ent ? sc.parts.reduce(function (m, pn) { var rr = ent.model.parts[pn - 1].range; return m + rr[1] - rr[0] + 1; }, 0) : sc.parts.length * (kind === 'L' ? 10 : 13), off = !full && !sc.parts.length;
    body += '<div class="s2-dact">' + UI.btn('Huỷ', { kind: 'out', act: 's2:close' }) + UI.btn(full ? 'Bắt đầu đề đầy đủ' : (off ? 'Chọn ít nhất 1 phần' : 'Luyện ' + sc.parts.length + ' phần · ' + cnt + ' câu'), { kind: 'pri', href: off ? '' : '#' + go, disabled: off }) + '</div>';
    return dlg(ent ? ent.src.title : 'Bộ mẫu 1 · Test ' + id.slice(-1), body);
  }

  // ═══ F2 + F3 · Làm bài ═══
  var CLOCK = { Lfull: 1458, Rfull: 2765, practice: 252, examR: 2470, examL: 1740 };
  function takeState(skill, id, q, exam) {
    var key = [skill, id, q.parts || '', q.feedback || '', exam ? 'x' : '', q.big || ''].join('|');
    if (!u.take || u.take.key !== key) {
      var np = content(skill).parts.length, parts = q.parts ? q.parts.split(',').map(Number) : (function () { var r = []; for (var i = 1; i <= np; i++) r.push(i); return r; })();
      var pre = q.feedback === 'instant' ? 3 : 14, ans = {}, got = 0, real = !!entryOf(id), draft = real ? get(draftKey(id, q.parts ? parts : null, exam), null) : null;
      if (!real) flat(skill).forEach(function (o) { if (got >= pre || parts.indexOf(o.part) < 0) return; ans[qid(o.q)] = o.q.kind === 'choice2' ? o.q.ans.split(',') : o.q.ans; got += o.q.pair ? 2 : 1; });
      if (draft) ans = draft.ans || {};
      u.take = { real: real, started: Date.now(), plays: {}, left: draft && draft.left != null ? draft.left : null, flagsInit: !!draft, key: key, skill: skill, id: id, exam: !!exam, ans: ans, flags: real ? (draft && draft.flags || {}) : { 5: true }, part: parts[0], parts: parts, practice: !!q.parts, fb: q.feedback || '', checked: {}, script: skill === 'L' && !exam && q.script !== '0', tab: q.tab === 'questions' ? 'questions' : 'passage', sel: q.sel || null, hl: real ? {} : { B: skill === 'R' }, expl: q.expl || null, word: false, note: !!q.note, toolsOpen: false, cur: 0 };
      if (!real && skill === 'R' && q.flag === '1') u.take.flags = { 5: true, 9: true, 17: true };
      if (real && u.take.left == null) u.take.left = timeFor(u.take, q);
      if (real && exam && skill === 'L') save('examRun', {});
    }
    var st = u.take; if (!st.cur) st.cur = firstOpen(st); return st;
  }
  function firstOpen(st) {
    var all = flat(st.skill).filter(function (o) { return st.parts.indexOf(o.part) >= 0; });
    for (var i = 0; i < all.length; i++) if (!isAnswered(st, qid(all[i].q))) return nums(all[i].q)[0];
    return nums(all[0].q)[0];
  }
  function isAnswered(st, k) { var v = st.ans[k]; return v != null && v !== '' && !(Array.isArray(v) && !v.length); }
  function isCorrect(q, v) {
    if (v == null || v === '') return false;
    if (q.kind === 'choice2') return Array.isArray(v) && v.slice().sort().join(',') === q.ans;
    var norm = function (s) { return String(s).trim().toLowerCase().replace(/^[\W_]+|[\W_]+$/g, ''); };
    return [q.ans].concat(q.alt || []).some(function (a) { return norm(a) === norm(v); });
  }
  function counts(st) {
    var n = 0, tot = 0;
    flat(st.skill).forEach(function (o) { if (st.parts.indexOf(o.part) < 0) return; var c = nums(o.q).length; tot += c; if (isAnswered(st, qid(o.q))) n += c; });
    return [n, tot];
  }
  function takeNums(st) {   // số câu (có thật) của các phần đang làm, kèm trạng thái
    var out = [];
    flat(st.skill).forEach(function (o) { if (st.parts.indexOf(o.part) < 0) return; nums(o.q).forEach(function (n) { out.push({ n: n, part: o.part, k: qid(o.q), done: isAnswered(st, qid(o.q)), flag: !!st.flags[qid(o.q)] }); }); });
    return out;
  }
  function flaggedList(st) { return takeNums(st).filter(function (x) { return x.flag; }).map(function (x) { return x.n; }); }
  function bigModel() {   // mẫu đề 120 câu (chỉ để xem bố cục thanh số câu)
    var ps = [];
    for (var p = 1; p <= 12; p++) { var ns = []; for (var i = 1; i <= 10; i++) { var n = (p - 1) * 10 + i; ns.push({ n: n, k: n, part: p, done: n <= 24 || n % 9 === 0, flag: n === 8 || n === 58 || n === 97 }); } ps.push({ n: p, lo: (p - 1) * 10 + 1, hi: p * 10, nums: ns }); }
    return ps;
  }
  function fullSecs(st) { return st.practice ? st.parts.length * (st.skill === 'L' ? 480 : 1200) : st.skill === 'L' ? 1920 : 3600; }
  function timeFor(st, q) {
    if (q.time === 'low') return 270; if (q.time === 'crit') return 48; if (q.time === 'out') return 0;
    if (st.real) return st.left == null ? fullSecs(st) : st.left;
    return st.exam ? (st.skill === 'L' ? CLOCK.examL : CLOCK.examR) : st.practice ? CLOCK.practice : st.skill === 'L' ? CLOCK.Lfull : CLOCK.Rfull;
  }
  function frameOpts(st, q) {
    var exam = st.exam, c = content(st.skill), lab = st.skill === 'L' ? 'Part ' : 'Passage ', total = q.big ? 120 : 40, big = !!q.big, nm = takeNums(st), cs = counts(st);
    var full = st.parts.length === c.parts.length;
    var o = {
      exam: exam, back: q.from === 'road' ? { label: 'Lộ trình', href: '#/ielts/plan', act: 'r:exit' } : { label: 'Thoát', href: exam ? '#/ielts/mock-tests' : '#/ielts/mock-tests?tab=' + skPath(st.skill), act: 's2:exit' },
      title: exam ? 'Chế độ thi · Phần ' + (st.skill === 'L' ? '1' : '2') + '/2 · ' + SK[st.skill] : st.real ? testName(st.id) : SK[st.skill] + ' · Test 1',
      seg: { items: big ? [[3, lab + '3']] : st.parts.map(function (n) { return [n, lab + n]; }), on: big ? 3 : st.part, act: 's2:part' },
      timer: timeFor(st, q), primary: { label: exam ? 'Nộp phần thi' : st.practice ? 'Hoàn thành' : 'Nộp bài', act: 's2:submit' }
    };
    if (!exam) {
      var tg = function (act, label, on) { return '<button type="button" class="s2-tgl" data-act="s2:' + act + '" aria-pressed="' + !!on + '"><span>' + label + '</span><span class="sw' + (on ? ' on' : '') + '"><i></i></span></button>'; };
      o.tools = (st.skill === 'L' ? tg('script', 'Hiện lời thoại', st.script) : '') + tg('note', 'Ghi chú', st.note) + '<p class="hint">Tự lưu theo bài làm.</p>'; o.toolsOpen = st.toolsOpen; o.toolsAct = 's2:tools';
    }
    if (big) o.q = { total: total, cur: 58, done: bigModel().reduce(function (a, p) { return a.concat(p.nums.filter(function (x) { return x.done; }).map(function (x) { return x.n; })); }, []), flag: [8, 58, 97], nav: true, act: 's2:goto', prevAct: 's2:prevq', nextAct: 's2:nextq' };
    else if (full && c.parts.length) o.q = { total: total, cur: st.cur, done: nm.filter(function (x) { return x.done; }).map(function (x) { return x.n; }), flag: nm.filter(function (x) { return x.flag; }).map(function (x) { return x.n; }), nav: true, act: 's2:goto', prevAct: 's2:prevq', nextAct: 's2:nextq' };
    else o.q = { bar: Math.round(cs[0] / cs[1] * 100), label: 'Đã làm ' + cs[0] + '/' + cs[1] + ' câu' };
    return o;
  }
  function toolbar(st, q) {
    var fl = flaggedList(st), cs = counts(st), nm = takeNums(st), full = st.parts.length === content(st.skill).parts.length && !q.big;
    var row = full || q.big ? '' : '<div class="qgrid s2-qrow" aria-label="Số câu">' + nm.map(function (x) { return '<button type="button" class="qn' + (x.done ? ' done' : '') + (st.cur === x.n ? ' cur' : '') + (x.flag ? ' flag' : '') + '" data-act="s2:goto" data-n="' + x.n + '" aria-label="Câu ' + x.n + '">' + x.n + '</button>'; }).join('') + '</div>';
    return '<div class="s2-tkbar"><div class="s2-tkrow"><span class="s2-cntn">' + (q.big ? 'Đã làm 31/120 câu' : 'Đã làm ' + cs[0] + '/' + cs[1] + ' câu') + '</span>' +
      (st.practice && !st.exam ? '<span class="chip mut">Mục tiêu ' + (st.skill === 'R' ? '20:00 / passage' : '08:00 / Part') + '</span>' : '') +
      '<span class="s2-sp"></span><button type="button" class="btn out sm" data-act="s2:flagnext"' + ((q.big ? 3 : fl.length) ? '' : ' disabled') + ' title="Nhảy tới câu bạn đã đánh dấu">' + ic('flag', 14) + '<span>Đã đánh dấu ' + (q.big ? 3 : fl.length) + '</span></button>' +
      '<button type="button" class="btn out sm" data-act="s2:gridall" aria-haspopup="dialog">' + ic('list', 14) + '<span>Xem tất cả</span></button></div>' + row + '</div>';
  }
  function gridSheet(st, big) {
    var lab = st.skill === 'L' ? 'Part ' : 'Passage ', ps, tot = 0, dn = 0, fl = 0;
    if (big) ps = bigModel();
    else ps = st.parts.map(function (pn) { var ns = takeNums(st).filter(function (x) { return x.part === pn; }); return { n: pn, lo: ns[0].n, hi: ns[ns.length - 1].n, nums: ns }; });
    var body = ps.map(function (p) {
      p.nums.forEach(function (x) { tot++; if (x.done) dn++; if (x.flag) fl++; });
      return '<div class="s2-gs"><b>' + lab + p.n + ' · ' + p.lo + '–' + p.hi + '</b><div class="qgrid">' + p.nums.map(function (x) { return '<button type="button" class="qn' + (x.done ? ' done' : '') + (x.flag ? ' flag' : '') + '" data-act="s2:goto" data-n="' + x.n + '" aria-label="Câu ' + x.n + '">' + x.n + '</button>'; }).join('') + '</div></div>';
    }).join('');
    return dlg('Tất cả câu hỏi', '<p class="hint">Đã làm ' + dn + '/' + tot + ' · Đã đánh dấu ' + fl + '</p><div class="s2-gall">' + body + '</div>');
  }
  function qCtl(q, st, locked) {
    var k = qid(q), v = st.ans[k], dis = locked ? ' disabled' : '', L = 'ABCDEF';
    if (q.kind === 'input') return '<input class="inp s2-in" data-s2q="' + k + '" value="' + esc(v || '') + '" placeholder="Nhập đáp án" aria-label="Câu ' + q.n + '"' + dis + '>';
    if (q.kind === 'choice' || q.kind === 'choice2') {
      return '<div class="s2-opts">' + q.opts.map(function (o, i) {
        var on = q.kind === 'choice' ? v === L[i] : Array.isArray(v) && v.indexOf(L[i]) >= 0;
        return '<button type="button" class="s2-opt' + (on ? ' on' : '') + '" data-act="s2:ans" data-q="' + k + '" data-v="' + L[i] + '" data-multi="' + (q.kind === 'choice2' ? 1 : '') + '"' + dis + '><b>' + L[i] + '</b><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    }
    var opts = q.kind === 'tfng' ? (q.yn ? ['YES', 'NO', 'NOT GIVEN'] : ['TRUE', 'FALSE', 'NOT GIVEN']) : q.opts;
    return '<div class="s2-lts">' + opts.map(function (o) { return '<button type="button" class="s2-lt' + (v === o ? ' on' : '') + (q.kind === 'tfng' ? ' wide' : '') + '" data-act="s2:ans" data-q="' + k + '" data-v="' + o + '"' + dis + '>' + o + '</button>'; }).join('') + '</div>';
  }
  function qBlock(o, st) {
    var q = o.q, k = qid(q), chk = st.checked[k], ok = chk && isCorrect(q, st.ans[k]);
    var fbk = chk ? '<div class="s2-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '✓ Đúng' : '✗ Chưa đúng · Đáp án: ' + esc(ansText(q, q.ans))) + '</b><p><em>Vì sao:</em> ' + (q.expl ? esc(q.expl) + ' ' : '') + '“' + esc(q.loc) + '”</p></div>' : '';
    return '<div class="s2-q' + (chk ? (ok ? ' ok' : ' bad') : '') + (st.flags[k] ? ' flagged' : '') + '" id="q' + k + '"><span class="s2-n">' + q.n + '</span><div class="s2-qb"><p class="s2-qt">' + esc(q.text) + '</p>' + qCtl(q, st, !!chk) + fbk + '</div>' +
      '<button type="button" class="s2-flag' + (st.flags[k] ? ' on' : '') + '" data-act="s2:flag" data-q="' + k + '" aria-pressed="' + !!st.flags[k] + '" aria-label="Đánh dấu câu ' + q.n + ' để xem lại" title="Đánh dấu để xem lại">' + ic('flag', 16) + '<small>' + (st.flags[k] ? 'Đã đánh dấu' : 'Đánh dấu') + '</small></button></div>';
  }
  function mapSvg() {
    return '<div class="s2-map" role="img" aria-label="Sơ đồ tầng trệt"><svg viewBox="0 0 320 150"><rect x="6" y="6" width="308" height="138" rx="6"/><g class="lab"><text x="30" y="40">A</text><text x="120" y="40">B</text><text x="210" y="40">C</text><text x="285" y="40">D</text><text x="30" y="120">E</text><text x="120" y="120">F</text><text x="210" y="120">G</text><text x="285" y="120">H</text></g></svg></div>';
  }
  function questionsHtml(st, q) {
    var part = content(st.skill).parts[st.part - 1], h = '';
    part.items.forEach(function (it) { h += '<h3 class="s2-head">' + esc(it.head) + '</h3>' + (it.box ? '<ul class="s2-box">' + it.box.map(function (b) { return '<li><b>' + esc(b[0]) + '</b> ' + esc(b[1]) + '</li>'; }).join('') + '</ul>' : '') + (it.map ? mapSvg() : '') + it.qs.map(function (qq) { return qBlock({ q: qq }, st); }).join(''); });
    if (st.fb === 'instant') h += '<div class="s2-chk">' + UI.btn('Kiểm tra ' + (st.skill === 'L' ? 'Part ' : 'Passage ') + st.part, { kind: 'pri', act: 's2:check' }) + '</div>';
    return h;
  }
  function paraExpl(part, label) {
    var qs = [];
    part.items.forEach(function (it) { it.qs.forEach(function (x) { if (x.ev === label) qs.push(x); }); });
    return '<div class="s2-expl"><b>Giải thích đoạn ' + label + '</b>' + (qs.length ? qs.map(function (x) { return '<p>Câu ' + x.n + ': ' + esc(x.expl) + '</p>'; }).join('') : '<p>Chưa có câu hỏi nào trỏ tới đoạn này.</p>') + '</div>';
  }
  // Nghe: trình duyệt đọc lời thoại (đề mẫu chưa có file audio), mỗi người nói 1 giọng. Chế độ thi: mỗi Part phát 1 lần.
  var SPEECH = { gen: 0, voices: {} };
  function canSpeak() { return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'; }
  function audioCard(st, exam, part) {
    var n = st.plays[st.part] || 0, on = st.playing === st.part, locked = exam && n >= 1 && !on, tot = part.script.length;
    var hint = !canSpeak() ? 'Trình duyệt này không đọc được lời thoại. Bật lời thoại để làm bài.' : exam ? (n >= 1 && !on ? 'Part ' + st.part + ' đã phát 1 lần, không phát lại được.' : 'Chỉ phát một lần, không tua, không dừng.') : on ? 'Đang đọc lời thoại Part ' + st.part + ' · bấm để dừng' : n ? 'Đã nghe ' + n + ' lần · bạn có thể nghe lại' : 'Bấm phát để nghe Part ' + st.part;
    return '<div class="card s2-audio"><div class="s2-play"><button type="button" class="s2-pb" data-act="s2:play" aria-label="' + (on ? 'Dừng' : 'Phát') + '"' + (locked || !canSpeak() ? ' disabled' : '') + '>' + ic(on ? 'pause' : 'play', 20) + '</button><div class="s2-track"><i id="s2-trk" style="width:' + (on ? Math.round((st.line || 0) / tot * 100) : n ? 100 : 0) + '%"></i></div><span class="num" id="s2-trn">' + (on ? (st.line || 0) + 1 : n ? tot : 0) + ' / ' + tot + '</span></div><p class="hint">' + hint + '</p></div>';
  }
  function speakStop(st) { SPEECH.gen++; if (canSpeak()) try { window.speechSynthesis.cancel(); } catch (e) { /* bỏ qua */ } if (st) st.playing = null; }
  function speakPart(st) {
    if (!canSpeak()) return;
    var part = content(st.skill).parts[st.part - 1], gen = ++SPEECH.gen, ss = window.speechSynthesis, vs = ss.getVoices().filter(function (v) { return /^en/i.test(v.lang); }), who = [];
    try { ss.cancel(); } catch (e) { /* bỏ qua */ }
    st.playing = st.part; st.line = 0;
    function paint() { var t = document.getElementById('s2-trk'), nn = document.getElementById('s2-trn'), tot = part.script.length; if (t) t.style.width = Math.round(st.line / tot * 100) + '%'; if (nn) nn.textContent = Math.min(st.line + 1, tot) + ' / ' + tot; }
    function next() {
      if (gen !== SPEECH.gen) return;
      if (st.line >= part.script.length) { st.plays[st.part] = (st.plays[st.part] || 0) + 1; st.playing = null; if (u.take === st) A.render(); return; }
      var l = part.script[st.line], ix = who.indexOf(l[0]); if (ix < 0) { who.push(l[0]); ix = who.length - 1; }
      var ut = new SpeechSynthesisUtterance(l[1]); ut.lang = 'en-GB'; if (vs.length) ut.voice = vs[ix % vs.length]; ut.pitch = ix % 2 ? 1.25 : 0.85; ut.rate = 0.95;
      ut.onend = function () { st.line++; paint(); next(); }; ut.onerror = function () { if (gen === SPEECH.gen) { st.line++; next(); } };
      paint(); ss.speak(ut);
    }
    next();
  }
  function take(skill, id, q, exam) {
    var back = { label: 'Thoát', href: '#/ielts/mock-tests' };
    if (q.state === 'loading' || q.state === 'error') {
      return UI.examFrame({ exam: exam, back: back, title: (exam ? 'Chế độ thi · ' : '') + SK[skill], body: q.state === 'loading' ? UI.loading() : UI.error({ title: 'Không tải được đề', desc: 'Kiểm tra mạng rồi thử lại. Đáp án bạn đã chọn vẫn được giữ.', act: 's2:retry' }) });
    }
    var st = takeState(skill, id, q, exam), c = content(skill), part = c.parts[st.part - 1], o = frameOpts(st, q);
    var noteBox = st.note ? '<div class="card s2-note"><label class="s2-lbl" for="s2n">Ghi chú của bạn</label><textarea id="s2n" class="inp" rows="3" placeholder="Viết nhanh ý cần nhớ…"></textarea></div>' : '';
    var bignote = q.big ? '<p class="hint s2-bignote">Đề mẫu 120 câu: chỉ để xem thanh số câu. Câu hỏi bên dưới là của đề mẫu 40 câu.</p>' : '';
    var left, tabs = '';
    if (skill === 'L') {
      var sc = part.script.map(function (l) { return '<p><b>' + l[0] + ':</b> ' + esc(l[1]) + '</p>'; }).join('');
      left = (st.real ? audioCard(st, exam, part) : '<div class="card s2-audio"><div class="s2-play"><button type="button" class="s2-pb" data-act="s2:play" aria-label="Phát"' + (exam ? ' disabled' : '') + '>' + ic('play', 20) + '</button><div class="s2-track"><i style="width:34%"></i></div><span class="num">02:34 / 07:30</span></div>' +
        '<p class="hint">' + (exam ? 'Đang phát Part ' + st.part + ' · chỉ phát một lần, không tua' : 'Đang phát Part ' + st.part + ' · bạn có thể nghe lại') + '</p></div>') +
        (st.script && !exam ? '<div class="card s2-script"><b>Lời thoại · Part ' + st.part + '</b>' + sc + '</div>' : '');
    } else {
      tabs = '<div class="s2-mtabs">' + aseg([['passage', 'Bài đọc'], ['questions', 'Câu hỏi']], st.tab, 'tabset') + '</div>';
      left = '<article class="s2-pass"><p class="hint">READING PASSAGE ' + st.part + '</p><h2>' + esc(part.name) + '</h2>' + part.paras.map(function (pp) {
        var sel = st.sel === pp[0];
        return '<div class="s2-para' + (st.hl[pp[0]] ? ' hl' : '') + (sel ? ' sel' : '') + '" id="p' + pp[0] + '" data-act="s2:sel" data-p="' + pp[0] + '"><b class="s2-pl">' + pp[0] + '</b><p>' + esc(pp[1]) + '</p>' +
          (sel ? '<div class="s2-float" role="toolbar"><button type="button" data-act="s2:hl" data-p="' + pp[0] + '">' + ic('highlighter', 14) + 'Tô sáng</button>' + (exam ? '' : '<button type="button" data-act="s2:expl" data-p="' + pp[0] + '">' + ic('Gia sư AI', 14) + 'Giải thích</button>' + (st.real ? '' : '<button type="button" data-act="s2:word" data-p="' + pp[0] + '">' + ic('search', 14) + 'Tra từ</button>')) + '</div>' : '') +
          (st.expl === pp[0] && !exam ? (st.real ? paraExpl(part, pp[0]) : '<div class="s2-expl"><b>Giải thích</b><p>Viết lại dễ hơn: Hải ly từng bị săn bắt đến mức biến mất ở nhiều nơi.</p><p>Dịch: Đoạn này nói về nguyên nhân hải ly biến mất khỏi nhiều con sông.</p></div>') : '') +
          (st.word === pp[0] && !exam ? '<div class="s2-expl"><b>waterlogged</b> <span class="hint">/ˈwɔːtəɡlɒɡd/ · tính từ</span><p>ngập nước, sũng nước.</p>' + UI.btn('Lưu vào ôn từ vựng', { kind: 'out', sm: true, act: 's2:saveword' }) + '</div>' : '') + '</div>';
      }).join('') + '<p class="hint s2-legend">○ Đã trả lời · ▬ Tô sáng · ● Đã gắn cờ</p></article>';
    }
    o.body = tabs + '<div class="s2-split s2-is' + skill + ' tab-' + st.tab + '"><section class="s2-left">' + left + '</section><section class="s2-right">' + toolbar(st, q) + noteBox + bignote + questionsHtml(st, q) + '</section></div>';
    return UI.examFrame(o);
  }

  // ═══ F5 · Kết quả ═══
  function result(skill, id, q) {
    var st = stateOf(q, 'Kết quả ' + SK[skill], '');
    if (st) return st;
    var a = attempt(q.attempt || (skill === 'L' ? 'a1' : 'a4'));
    if (!a || a.skill !== skill) return page('Kết quả', '', UI.card(UI.empty({ icon: 'search', title: 'Không tìm thấy bài làm', desc: 'Bài làm này không còn hoặc không phải của bạn.', action: UI.btn('Về danh sách đề', { kind: 'pri', href: '#/ielts/mock-tests' }) }), { cls: 's2-c' }));
    var all = flat(skill), full = a.mode === 'full' || a.mode === 'exam', c = content(skill), lab = skill === 'L' ? 'Part ' : 'Passage ';
    var inScope = all.filter(function (o) { return full || (a.parts || []).indexOf(o.part) >= 0; });
    var partScore = c.parts.map(function (p) {
      var qs = inScope.filter(function (o) { return o.part === p.n; }); if (!qs.length) return null;
      var tot = qs.reduce(function (s, o) { return s + nums(o.q).length; }, 0), bad = qs.filter(function (o) { return !isRight(a, o.q); }).length;
      return { n: p.n, ok: tot - bad, tot: tot };
    }).filter(Boolean);
    var head;
    if (full && a.band != null) head = '<div class="s2-band s2-sk' + skill + '"><small>BAND</small><b>' + fb(a.band) + '</b></div><div class="s2-sc"><b class="num s2-big">' + a.score + '/' + a.total + '</b>' + UI.chip(T.CEFR(a.band) + ' · ' + bandDesc(a.band), '') + UI.chip('+' + a.xp + ' XP', 'ok') + '<span class="hint">Thời gian ' + a.time + '</span></div>';
    else if (full) head = '<div class="s2-band s2-sk' + skill + '"><small>BAND</small><b>—</b></div><div class="s2-sc"><b class="num s2-big">' + a.score + '/' + a.total + '</b>' + UI.chip('band đang chờ', 'warn') + '<span class="hint">Bạn đã xem đáp án đề này trong 24 giờ qua, nên chỉ có điểm thô: không tính band, không cộng XP.</span></div>';
    else {
      var goal = (skill === 'R' ? 1200 : 480) * a.parts.length, spent = 17 * 60 + 40, diff = goal - spent;
      head = '<div class="s2-band s2-sk' + skill + '"><small>ĐIỂM</small><b>' + a.score + '/' + a.total + '</b></div><div class="s2-sc">' + UI.chip('Luyện phần · không tính band', 'mut') + UI.chip('+' + a.xp + ' XP', 'ok') + '<span class="hint">Thời gian ' + a.time + (skill === 'R' ? ' · mục tiêu ' + mmss(goal) + ' · nhanh hơn ' + mmss(diff) : '') + '</span></div>';
    }
    var chips = '<div class="s2-parts2">' + partScore.map(function (p) { return '<span class="s2-ps"><small>' + lab.toUpperCase() + p.n + '</small><b>' + p.ok + '/' + p.tot + '</b></span>'; }).join('') + '</div>';
    var byT = {}, totT = {};
    inScope.forEach(function (o) { var t = o.q.type; totT[t] = (totT[t] || 0) + 1; if (!isRight(a, o.q)) byT[t] = (byT[t] || 0) + 1; });
    var weak = Object.keys(byT).sort(function (x, y) { return byT[y] - byT[x]; })[0];
    var low = partScore.slice().sort(function (x, y) { return x.ok / x.tot - y.ok / y.tot || y.n - x.n; })[0];
    // Việc nên làm tiếp (F5): phần thấp nhất, dạng yếu, nhật ký lỗi
    var todo = [];
    if (full && low) todo.push('<li class="s2-todo"><div><b>Làm lại ' + lab + low.n + ' ngay</b><span class="hint">Điểm thấp nhất (' + low.ok + '/' + low.tot + ') · ~' + (skill === 'L' ? '10' : '20') + ' phút, không tính điểm</span></div><div class="s2-pa">' + UI.btn('Làm ngay', { kind: 'pri', sm: true, href: '#/ielts/' + skPath(skill) + '/' + id + '?parts=' + low.n + '&feedback=end' }) + UI.btn('Để mai', { kind: 'out', sm: true, act: 's2:tomorrow' }) + '</div></li>');
    if (weak) todo.push('<li class="s2-todo"><div><b>Luyện dạng ' + weak + '</b><span class="hint">Sai ' + byT[weak] + '/' + totT[weak] + ' câu dạng này</span></div><div class="s2-pa">' + UI.btn('Luyện dạng này', { kind: 'out', sm: true, href: '#/ielts/' + skPath(skill) + '/' + id + '?parts=1&feedback=instant' }) + UI.btn('Hỏi Gia sư AI', { kind: 'out', sm: true, icon: 'sparkles', act: 's2:tutor' }) + '</div></li>');
    todo.push('<li class="s2-todo"><div><b>Xem các câu sai trong Nhật ký lỗi</b><span class="hint">Biết vì sao mất điểm, sửa nguyên nhân</span></div><div class="s2-pa">' + UI.btn('Mở Nhật ký lỗi', { kind: 'out', sm: true, href: '#/ielts/error-log' }) + '</div></li>');
    var next = sec('Việc nên làm tiếp', '<ul class="s2-todos">' + todo.join('') + '</ul>');
    var showParts = partScore.map(function (p) { return p.n; }), rp = showParts.indexOf(u.resultPart) >= 0 ? u.resultPart : showParts[0];
    var ptabs = aseg(showParts.map(function (n) { return [n, lab + n]; }), rp, 'rp');
    var rows = inScope.filter(function (o) { return o.part === rp && (u.resultFilter === 'all' || !isRight(a, o.q)); }).map(function (o) { return reviewRow(a, o, skill); }).join('') || '<p class="desc">Không có câu sai trong phần này.</p>';
    var rev = sec('Xem lại câu hỏi', '<div class="s2-bar">' + ptabs + '</div>' + rows, '<div class="s2-fl">' + aseg([['all', 'Tất cả'], ['bad', 'Sai']], u.resultFilter, 'rf') + '</div>');
    var fromRoad = q.from === 'road';
    return page(SK[skill] + ' · ' + c.title, fromRoad ? UI.btn('Về Lộ trình', { kind: 'pri', icon: 'check', act: 'r:finish' }) : UI.btn('Làm lại', { kind: 'out', sm: true, href: '#/ielts/mock-tests?tab=' + skPath(skill) + '&scope=' + id }),
      '<section class="card s2-c s2-score"><div class="s2-cb s2-sh">' + head + '</div>' + chips + '</section>' + next + rev);
  }
  function reviewRow(a, o, skill) {
    var q = o.q, k = qid(q), ok = isRight(a, q), ua = userAns(a, q), L = 'ABCDEF', body;
    if (q.kind === 'choice' || q.kind === 'choice2') {
      body = '<div class="s2-opts">' + q.opts.map(function (t, i) {
        var l = L[i], mine = String(ua).split(',').indexOf(l) >= 0, right = q.ans.split(',').indexOf(l) >= 0;
        return '<div class="s2-opt rv ' + (right ? 'right' : mine ? 'wrong' : '') + '"><b>' + l + '</b><span>' + esc(t) + '</span></div>';
      }).join('') + '</div>';
    } else if (q.kind === 'match') body = ok ? '<p class="s2-ar s2-ok">✓ ' + esc(ua) + '</p>' : '<p class="s2-ar s2-bad">✗ Bạn chọn: ' + esc(ansText(q, ua)) + ' · Đáp án: ' + esc(q.ans) + '</p>';
    else body = '<p class="s2-ar">' + (ok ? '<span class="s2-ok">✓ ' + esc(ua) + '</span>' : '<span class="s2-bad">' + esc(ansText(q, ua)) + '</span> <span class="s2-ok">→ ' + esc(q.ans) + '</span>') + (q.alt ? ' ' + UI.chip('+' + q.alt.length, 'mut') : '') + '</p>';
    var why = u.open['w' + k] ? '<div class="s2-why"><b>Vì sao</b><p>' + (ok ? 'Bạn trả lời đúng. ' : '') + (q.expl ? esc(q.expl) + ' ' : '') + 'Đáp án nằm ở: “<mark>' + esc(q.loc) + '</mark>”.' + (q.para ? ' Cụm “' + esc(q.para[0]) + '” trong câu hỏi = “' + esc(q.para[1]) + '” trong ' + (skill === 'L' ? 'lời thoại' : 'bài') + '.' : '') + '</p></div>' : '';
    var loc = '';
    if (u.open['l' + k]) {
      var par = skill === 'R' ? content('R').parts[o.part - 1].paras.filter(function (x) { return x[0] === q.ev; })[0] : null;
      loc = '<div class="s2-loc">' + (par ? '<b>Đoạn ' + par[0] + '</b><p>' + esc(par[1]).replace(esc(q.loc.split('(')[0].trim()), '<mark class="g">$&</mark>') + '</p>' : '<b>Lời thoại</b><p>…<mark class="g">' + esc(q.loc) + '</mark>…</p>') + '</div>';
    }
    return '<div class="s2-rv ' + (ok ? 'ok' : 'bad') + '"><span class="s2-n">' + q.n + '</span><div class="s2-qb"><p class="s2-qt">' + esc(q.text) + '</p>' + body +
      '<div class="s2-ra"><button type="button" class="lnkbtn" data-act="s2:open" data-k="w' + k + '">Vì sao</button><button type="button" class="lnkbtn" data-act="s2:open" data-k="l' + k + '">Chỉ chỗ đáp án</button></div>' + why + loc + '</div></div>';
  }

  // ═══ F6 · Chế độ thi ═══
  var COMBOS = [['full', 'Đề đầy đủ', 'L + R + W + S', true], ['written', 'Bài thi viết', 'L + R + W', true], ['speaking', 'Speaking', 'S', true], ['lr', 'Nghe + Đọc', 'L + R', false]];
  function examSelect(q) {
    var right = UI.btn('Đề thi thử', { kind: 'out', sm: true, icon: 'chevl', href: '#/ielts/mock-tests' });
    var st = stateOf(q, 'Chế độ thi', right); if (st) return st;
    var ex = get('exam', T.SEED.exam), combo = COMBOS.filter(function (c) { return c[0] === ex.combo; })[0], noResume = q.fresh === '1';
    var resume = noResume ? '' : '<div class="card s2-resume"><div><b>Tiếp tục bài thi đang làm dở</b><span class="hint">Nghe + Đọc · Phần 2/2</span></div>' + UI.btn('Tiếp tục', { kind: 'pri', sm: true, href: '#/ielts/exam/run/e1' }) + '</div>';
    var sets = [['Bộ mẫu 1', 'Đã làm 2 lần', true], ['Bộ mẫu 2', 'Chưa làm', true], ['Bộ mẫu 3', 'Chưa làm', false]].map(function (s) {
      var on = ex.set === s[0], dis = ex.combo !== 'speaking' && !s[2];
      return '<button type="button" class="s2-radio' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="s2:exset" data-v="' + s[0] + '"><b>' + s[0] + '</b><small>' + s[1] + '</small>' + (dis ? '<em>Bộ này chưa có đề Reading</em>' : '') + '</button>';
    }).join('');
    var combos = COMBOS.map(function (c) {
      var on = ex.combo === c[0];
      return '<button type="button" class="s2-radio' + (on ? ' on' : '') + (c[3] ? ' locked' : '') + '" role="radio" aria-checked="' + on + '" data-act="s2:excombo" data-v="' + c[0] + '"' + (c[3] ? ' aria-disabled="true"' : '') + '><b>' + c[1] + '</b><small>' + c[2] + '</small>' + (c[3] ? '<em>' + ic('lock', 12) + ' Sắp có</em>' : '') + '</button>';
    }).join('');
    var okc = !combo[3], setDis = ex.combo !== 'speaking' && ex.set === 'Bộ mẫu 3';
    var info = setDis ? 'Bộ này chưa có đề Reading. Chọn bộ khác.' : okc ? 'Nghe + Đọc · 80 câu · ~92 phút' : 'Tổ hợp này có Viết hoặc Nói, chưa làm được.';
    var go = okc && !setDis;
    var summary = sec('', '<p class="s2-sumt">' + ex.set + ' · Academic · ' + combo[1] + '</p><p class="desc">' + info + '</p>' + UI.btn('Bắt đầu thi', { kind: 'pri', href: go ? '#/ielts/exam/run/e1?part=L' : '', disabled: !go }), null, 's2-sum');
    return page('Chế độ thi', right, resume + sec('1. Chọn bộ đề', '<div class="s2-radios" role="radiogroup">' + sets + '</div>') + sec('2. Chọn tổ hợp', '<div class="s2-radios" role="radiogroup">' + combos + '</div>') + summary +
      '<p class="hint">Chỉ có band tổng khi làm đủ 4 phần trong 1 lượt. Listening và Reading chấm ngay, không dùng lượt AI.</p>');
  }
  function examWait() {
    return UI.examFrame({ exam: true, back: { label: 'Thoát', href: '#/ielts/mock-tests' }, title: 'Chế độ thi · Phần 1/2 xong',
      body: '<div class="card s2-wait">' + ic('check', 40) + '<h1>Xong Listening</h1><p class="desc">Tiếp theo: <b>Reading · 60 phút</b>. Đồng hồ chỉ chạy khi bạn bấm bắt đầu.</p>' + UI.btn('Bắt đầu Reading', { kind: 'pri', href: '#/ielts/exam/run/e1?part=R' }) + '</div>' });
  }
  function examReview(q) {
    var st = stateOf(q, 'Kết quả chế độ thi', ''); if (st) return st;
    var four = q.full === '1', L = attempt('e1l'), R = { score: 28, band: 6.5 }, goal = 7.0, low = 'R', er = get('examRun', {}), RA = er.R && attempt(er.R);
    if (RT && RA && !four) { L = er.L ? attempt(er.L) || null : null; R = RA; low = L && L.band != null && L.band < R.band ? 'L' : 'R'; }
    var W = four ? { score: null, band: 6.0 } : null, S = four ? { score: null, band: 6.5 } : null;
    var total = four ? roundBand((L.band + R.band + W.band + S.band) / 4) : null;
    var card = function (sk, a) {
      if (!a) return '<div class="card s2-sk off"><b>' + SK[sk] + '</b><span class="hint">Chưa làm</span></div>';
      return '<div class="card s2-sk s2-sk' + sk + (sk === low ? ' low' : '') + '">' + (sk === low ? '<em class="s2-low">TẬP TRUNG</em>' : '') + '<b>' + SK[sk] + '</b><span class="hint">' + (a.score != null ? 'Đúng ' + a.score + '/40' : 'Chấm bằng AI') + '</span><b class="s2-bn">' + fb(a.band) + '</b><span class="s2-bar9"><i style="width:' + a.band / 9 * 100 + '%"></i></span></div>';
    };
    var score = four ? '<div class="s2-band"><small>BAND TỔNG</small><b>' + fb(total) + '</b></div><div class="s2-sc">' + UI.chip(T.CEFR(total) + ' · ' + bandDesc(total), '') + UI.chip('+120 XP', 'ok') + '</div>'
      : '<div class="s2-band"><small>BAND TỔNG</small><b>—</b></div><div class="s2-sc"><span class="hint">Band tổng chỉ có khi làm đủ 4 phần trong 1 lượt.</span></div>';
    return page('Kết quả chế độ thi', '', '<p class="hint">' + (four ? 'Đề đầy đủ' : 'Nghe + Đọc ' + UI.chip('MỘT PHẦN', 'warn')) + ' · Bộ mẫu 1 · Test 1 · ' + dmy('2026-11-06') + '</p>' +
      '<section class="card s2-c s2-score"><div class="s2-cb s2-sh">' + score + '</div></section>' +
      sec('Việc nên làm tiếp', '<div class="s2-again"><p>Reading thấp nhất (' + fb(R.band) + '), thấp hơn mục tiêu là ' + goal.toFixed(1) + '.</p><div class="s2-pa">' + UI.btn('Luyện Reading', { kind: 'pri', sm: true, href: '#/ielts/mock-tests?tab=reading' }) + UI.btn('Xem lại đáp án', { kind: 'out', sm: true, href: '#/ielts/reading/m1t1/result?attempt=a4' }) + UI.btn('Thi đề khác', { kind: 'out', sm: true, href: '#/ielts/exam' }) + '</div></div>') +
      '<div class="s2-grid4">' + card('L', L) + card('R', R) + card('W', W) + card('S', S) + '</div>');
  }

  // ═══ F7 · Nhật ký lỗi ═══
  function allErrors() {
    var out = [];
    histAttempts().forEach(function (a) {
      if (a.mode === 'entry') return;
      var m = a.real ? (RT && RT[a.test] ? RT[a.test].model : null) : null; if (a.real && !m) return;
      flat(a.skill, m).forEach(function (o) {
        if (a.wrong[qid(o.q)] === undefined || (a.parts && a.parts.indexOf(o.part) < 0)) return;
        out.push({ a: a, o: o, q: o.q, r: reasonOf(a, o.q), key: a.id + ':' + qid(o.q) });
      });
    });
    return out;
  }
  function errorLog(q) {
    var tab = q.tab === 'map' ? 'map' : 'wrong';
    var tabs = '<span class="seg" role="tablist">' + [['wrong', 'Câu sai', '#/ielts/error-log'], ['map', 'Bản đồ paraphrase', '#/ielts/error-log?tab=map'], ['ws', 'Viết & Nói', '#/ielts/mistakes']].map(function (t) {
      return '<a role="tab" aria-selected="' + (t[0] === tab) + '" class="segb' + (t[0] === tab ? ' on' : '') + '" href="' + t[2] + '">' + t[1] + '</a>';
    }).join('') + '</span>';
    var skTabs = aseg([['all', 'Tất cả'], ['R', 'Reading'], ['L', 'Listening']], u.errTab, 'errtab');
    var st = stateOf(q, 'Nhật ký lỗi', '', '<div class="s2-bar">' + tabs + '</div>'); if (st) return st;
    var errs = q.empty ? [] : allErrors();
    if (!errs.length) return page('Nhật ký lỗi', '', '<div class="s2-bar">' + tabs + '</div>' + UI.card(UI.empty({ icon: 'check', title: 'Chưa có lỗi nào trong 30 ngày', desc: 'Làm một đề để bắt đầu.', action: UI.btn('Đề thi thử', { kind: 'pri', href: '#/ielts/mock-tests' }) }), { cls: 's2-c' }));
    var scoped = errs.filter(function (e) { return u.errTab === 'all' || e.a.skill === u.errTab; });
    if (tab === 'map') {
      var seen = {}, list = scoped.filter(function (e) { return e.q.para && !seen[e.q.para[0]] && (seen[e.q.para[0]] = 1); }), saved = get('saved', {});
      var pg = paged(list, 'map' + u.errTab);
      var rows = pg.items.map(function (e) {
        var sv = saved[e.q.para[0]];
        return '<div class="card s2-map2"><div class="s2-pp"><span class="hint">Trong câu hỏi</span><b>' + esc(e.q.para[0]) + '</b></div><span class="s2-arrow" aria-hidden="true">↔</span><div class="s2-pp"><span class="hint">Trong bài</span><b>' + esc(e.q.para[1]) + '</b></div>' +
          UI.btn(sv ? 'Đã lưu' : 'Lưu vào ôn từ vựng', { kind: sv ? 'out' : 'pri', sm: true, act: 's2:savepara', data: { k: e.q.para[0] } }) + '</div>';
      }).join('');
      return page('Nhật ký lỗi', '', '<div class="s2-bar">' + tabs + skTabs + '</div><div class="s2-list">' + (rows || '<p class="desc">Chưa có cặp paraphrase nào.</p>') + '</div>' + pg.bar);
    }
    var colors = ['r0', 'r1', 'r2', 'r3'];
    var bars = ['R', 'L'].map(function (sk) {
      var mine = errs.filter(function (e) { return e.a.skill === sk; }), cnt = REASONS.map(function (rn) { return mine.filter(function (e) { return e.r.name === rn; }).length; });
      var tot = mine.length, max = Math.max.apply(null, cnt), top = REASONS[cnt.indexOf(max)];
      return '<div class="s2-lost"><b class="s2-sk' + sk + '">' + SK[sk] + '</b><div class="s2-stack">' + cnt.map(function (c, i) { return c ? '<i class="' + colors[i] + '" style="flex:' + c + '" title="' + REASONS[i] + ': ' + c + '"></i>' : ''; }).join('') + '</div><span class="hint">' + max + '/' + tot + ' câu do ' + top + '</span></div>';
    }).join('');
    var legend = '<p class="s2-leg">' + REASONS.map(function (r, i) { return '<span><i class="' + colors[i] + '"></i>' + r + '</span>'; }).join('') + '</p>';
    var fl = aseg([['all', 'Mọi lý do']].concat(REASONS.map(function (r) { return [r, r]; })), u.rf, 'rfilter');
    var shown = scoped.filter(function (e) { return u.rf === 'all' || e.r.name === u.rf; }), pg2 = paged(shown, 'err' + u.errTab + u.rf);
    return page('Nhật ký lỗi', '', '<div class="s2-bar">' + tabs + '</div>' + sec('Điểm mất ở đâu (30 ngày)', bars + legend) + '<div class="s2-bar">' + skTabs + '</div><div class="s2-bar s2-scrollx">' + fl + '</div>' +
      '<div class="s2-list">' + (pg2.items.map(errCard).join('') || '<p class="desc">Không có câu nào khớp bộ lọc.</p>') + '</div>' + pg2.bar);
  }
  function errCard(e) {
    var q = e.q, k = e.key, ua = userAns(e.a, q), sk = e.a.skill, ri = REASONS.indexOf(e.r.name);
    var chg = u.chg === k ? '<div class="s2-chg" role="listbox">' + REASONS.map(function (r) { return '<button type="button" role="option" aria-selected="' + (r === e.r.name) + '" class="s2-ro' + (r === e.r.name ? ' on' : '') + '" data-act="s2:setreason" data-k="' + k + '" data-v="' + r + '">' + r + '</button>'; }).join('') + '</div>' : '';
    return '<article class="card s2-err"><div class="s2-eh">' + UI.chip(SK[sk], sk === 'L' ? 'sk-l' : 'sk-r') + '<span class="hint">' + q.type + ' · ' + esc(e.a.real ? testName(e.a.test) : 'Bộ mẫu 1 · Test 1') + ' · ' + dmy(e.a.date) + '</span></div>' +
      '<p class="s2-qt"><b>Câu ' + q.n + '.</b> ' + esc(q.text) + '</p>' +
      '<div class="s2-ab"><div><span class="hint">Bạn trả lời</span><b class="s2-bad">' + esc(ansText(q, ua)) + '</b></div><div><span class="hint">Đáp án</span><b class="s2-ok">' + esc(ansText(q, q.ans)) + '</b></div></div>' +
      '<div class="s2-rs"><span class="chip s2-r' + ri + '">' + e.r.name + (e.r.auto ? ' · tự động' : '') + '</span><button type="button" class="lnkbtn" data-act="s2:chg" data-k="' + k + '">Đổi</button></div>' + chg +
      '<div class="s2-ra"><button type="button" class="lnkbtn" data-act="s2:open" data-k="w' + k + '">Vì sao</button><button type="button" class="lnkbtn" data-act="s2:open" data-k="l' + k + '">Chỉ chỗ đáp án</button>' +
      '<a class="lnkbtn" href="#/ielts/' + skPath(sk) + '/' + (e.a.real ? e.a.test : 'm1t1') + '/result?attempt=' + (e.a.id === 'e1l' ? 'a1' : e.a.id) + '">Xem bài làm</a><a class="lnkbtn" href="#/ielts/' + skPath(sk) + '/' + (e.a.real ? e.a.test : 'm1t1') + '">Mở đề</a></div>' +
      (u.open['w' + k] ? '<div class="s2-why"><b>Vì sao</b><p>' + (q.expl ? esc(q.expl) + ' ' : '') + 'Đáp án nằm ở: “<mark>' + esc(q.loc) + '</mark>”.</p></div>' : '') +
      (u.open['l' + k] ? '<div class="s2-loc"><b>Chỗ đáp án</b><p>…<mark class="g">' + esc(q.loc) + '</mark>…</p></div>' : '') + '</article>';
  }

  // ═══ F8 · Máy tính band (5 trang riêng, mở từ Công cụ) ═══
  var TOOLS = {
    'band-total': { title: 'Band tổng', fields: ['L', 'R', 'W', 'S'], how: 'Lấy trung bình 4 kỹ năng rồi làm tròn tới 0.5. Ví dụ 6.25 → 6.5, 6.75 → 7.0.',
      faq: [['Thiếu 1 kỹ năng thì sao?', 'Chưa có band tổng. Cần đủ 4 kỹ năng.'], ['Làm tròn thế nào?', '.25 làm tròn lên .5, .75 làm tròn lên số nguyên kế tiếp.'], ['Dùng cho TOEIC được không?', 'Không, đây là thang IELTS.']] },
    'band-listening': { title: 'Listening', fields: ['raw'], how: 'Đổi số câu đúng (0–40) ra band theo bảng chuẩn. Ví dụ 30/40 là band 7.0.',
      faq: [['Dưới 10 câu đúng?', 'Hiện “≤ 3.5” (mức thấp nhất của bảng).'], ['Bảng có đổi theo đề không?', 'Không, dùng một bảng chung.'], ['Câu chọn 2 đáp án tính thế nào?', 'Mỗi đáp án đúng được 1 câu.']] },
    'band-reading': { title: 'Reading', fields: ['mod', 'raw'], how: 'Chọn Academic hoặc General rồi nhập số câu đúng. Hai loại dùng bảng khác nhau: 30/40 là 7.0 (Academic) hoặc 6.0 (General).',
      faq: [['Vì sao 30/40 ra 2 band?', 'General có bảng khắt khe hơn Academic.'], ['Dưới mức thấp nhất?', 'Hiện “≤ 3.0” (Academic) hoặc “≤ 3.0” (General).'], ['Nên chọn loại nào?', 'Loại bạn sẽ thi thật.']] },
    'band-writing': { title: 'Writing', fields: ['t1', 't2'], how: '(Task 1 + 2 × Task 2) ÷ 3, làm tròn tới 0.5. Ví dụ Task 1 = 6, Task 2 = 7 → 6.67 → band 6.5.',
      faq: [['Vì sao Task 2 nặng gấp đôi?', 'Đề thi thật tính vậy.'], ['Có lưu kết quả không?', 'Không, chỉ tính tại chỗ.'], ['Muốn chấm bài Viết thật?', 'Dùng Chấm Writing trong Công cụ.']] },
    'band-speaking': { title: 'Speaking', fields: ['fc', 'lr', 'gra', 'pr'], how: 'Trung bình 4 tiêu chí, làm tròn tới 0.5.',
      faq: [['4 tiêu chí là gì?', 'Trôi chảy · Từ vựng · Ngữ pháp · Phát âm.'], ['Cách làm tròn?', 'Giống Band tổng.'], ['Có dùng AI không?', 'Không, chỉ là phép tính.']] }
  };
  var FL = { L: 'Nghe', R: 'Đọc', W: 'Viết', S: 'Nói', raw: 'Số câu đúng (0–40)', t1: 'Task 1', t2: 'Task 2', fc: 'Trôi chảy', lr: 'Từ vựng', gra: 'Ngữ pháp', pr: 'Phát âm' };
  function bandVal(v) { var x = parseFloat(v); return isNaN(x) || x < 1 || x > 9 || (x * 2) % 1 !== 0 ? null : x; }
  function toolResult(id) {
    var tl = TOOLS[id], v = u.tools[id] || {}, inputs = tl.fields.filter(function (f) { return f !== 'mod'; });
    if (id === 'band-listening' || id === 'band-reading') {
      var raw = v.raw; if (raw == null || raw === '') return '<span class="s2-mut">Band sẽ hiện ở đây (0/1 đã nhập)</span>';
      var n = +raw; if (!/^\d+$/.test(String(raw)) || n < 0 || n > 40) return '<span class="s2-bad">Nhập số từ 0 đến 40</span>';
      var kind = id === 'band-listening' ? 'L' : (v.mod === 'general' ? 'G' : 'A'), b = bandOf(kind, n);
      return n + '/40 → Band <b>' + (isFloor(kind, b) ? '≤ ' : '') + b.toFixed(1) + '</b>';
    }
    var vals = inputs.map(function (f) { return bandVal(v[f]); }), got = vals.filter(function (x) { return x != null; }).length;
    if (inputs.some(function (f) { return v[f] && bandVal(v[f]) == null; })) return '<span class="s2-bad">Nhập band từ 1.0 đến 9.0 (bước 0.5)</span>';
    if (got < inputs.length) return '<span class="s2-mut">Band sẽ hiện ở đây (' + got + '/' + inputs.length + ' đã nhập)</span>';
    var m = id === 'band-writing' ? (vals[0] + 2 * vals[1]) / 3 : vals.reduce(function (s, x) { return s + x; }, 0) / vals.length;
    return (id === 'band-writing' ? 'Điểm ' : 'Trung bình ') + m.toFixed(2) + ' → Band <b>' + roundBand(m).toFixed(1) + '</b>';
  }
  function bandPage(id, q) {
    var tl = TOOLS[id];
    if (!tl) return page('Công cụ', '', UI.card(UI.empty({ icon: 'search', title: 'Không tìm thấy công cụ', action: UI.btn('Về Công cụ', { kind: 'pri', href: '#/ielts/tools' }) }), { cls: 's2-c' }));
    var key = id + JSON.stringify(q);
    if (u.toolKey !== key) {   // điền sẵn theo tham số link (để xem trước kết quả); đổi link thì làm lại
      u.toolKey = key; var pre = {};
      tl.fields.forEach(function (f) { var qk = f === 'raw' ? 'raw' : f.toLowerCase(); if (q[qk] != null) pre[f] = q[qk]; });
      if (q.mod) pre.mod = q.mod; u.tools[id] = pre;
    }
    var v = u.tools[id] || {};
    var f = tl.fields.map(function (k) {
      if (k === 'mod') return '<div class="s2-f"><span class="s2-lbl">Loại</span>' + aseg([['academic', 'Academic'], ['general', 'General']], v.mod || 'academic', 'toolmod', id) + '</div>';
      return '<label class="s2-f"><span class="s2-lbl">' + FL[k] + '</span><input class="inp s2-tin" inputmode="decimal" data-s2t="' + id + '" data-f="' + k + '" value="' + esc(v[k] || '') + '" placeholder="' + (k === 'raw' ? '0–40' : '1.0–9.0') + '" aria-label="' + FL[k] + '"></label>';
    }).join('');
    var nav = lseg([['band-total', 'Band tổng'], ['band-listening', 'Listening'], ['band-reading', 'Reading'], ['band-writing', 'Writing'], ['band-speaking', 'Speaking']], id, function (i) { return '#/ielts/tools/' + i[0]; }, 'Máy tính band');
    var st = stateOf(q, 'Máy tính band · ' + tl.title, '');
    if (st) return st;
    return page('Máy tính band · ' + tl.title, UI.btn('Công cụ', { kind: 'out', sm: true, icon: 'chevl', href: '#/ielts/tools' }),
      '<div class="s2-bar s2-scrollx">' + nav + '</div>' +
      sec('', '<div class="s2-fs">' + f + '</div><p class="s2-res" id="res-' + id + '" aria-live="polite">' + toolResult(id) + '</p>' + UI.btn('Đặt lại', { kind: 'out', sm: true, icon: 'redo', act: 's2:toolreset', data: { k: id } }), null, 's2-tool') +
      sec('Cách tính', '<p>' + tl.how + '</p>') +
      sec('Hỏi đáp', tl.faq.map(function (x) { return '<details class="s2-faq"><summary>' + x[0] + '</summary><p class="desc">' + x[1] + '</p></details>'; }).join('')));
  }

  // ═══ Thao tác ═══
  function closeDlg() { A.go(here({}, DLG_KEYS)); }
  function refreshNav() {
    var st = u.take; if (!st) return; var q = A.parse().q;
    var tmp = document.createElement('div'); tmp.innerHTML = UI.examFrame(frameOpts(st, q));
    var nq = tmp.querySelector('.ex-q'), cq = A.$('.ex-q', A.frame);
    if (nq && cq) { var g = cq.querySelector('.qgrid'), sl = g ? g.scrollLeft : 0; cq.replaceWith(nq); var g2 = nq.querySelector('.qgrid'); if (g2) g2.scrollLeft = sl; }
    var tb = A.$('.s2-tkbar', A.frame); if (tb) tb.outerHTML = toolbar(st, q);
  }
  function jump(st, n) {
    var o = flat(st.skill).filter(function (x) { return nums(x.q).indexOf(n) >= 0; })[0]; if (!o) return;
    st.part = o.part; st.cur = n; st.tab = 'questions'; st.sel = null; st.expl = null; st.word = false;
    if (A.parse().q.grid === '1') closeDlg(); else A.render();
    setTimeout(function () { var t = A.$('#q' + qid(o.q), A.frame); if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('pulse'); } }, 30);
  }
  function draftKey(id, parts, exam) { return 'draft:' + id + ':' + (parts ? parts.join(',') : '') + (exam ? 'x' : ''); }
  function pointsOf(q, v) {
    if (v == null || v === '') return 0;
    if (q.kind === 'choice2') { var right = q.ans.split(','); return (Array.isArray(v) ? v : []).filter(function (x) { return right.indexOf(x) >= 0; }).length; }
    return isCorrect(q, v) ? 1 : 0;
  }
  function stopTake(st) { speakStop(st); if (st && st.timerH) { st.timerH.stop(); st.timerH = null; } A.engine.timer.stopAll(); }
  function saveDraft(st) { save(draftKey(st.id, st.practice ? st.parts : null, st.exam), { ans: st.ans, flags: st.flags, left: st.left }); save('progress', { skill: st.skill, test: st.id, done: counts(st)[0], total: counts(st)[1], parts: st.practice ? st.parts : null }); }
  function finishReal(st, timedOut) {
    stopTake(st);
    var ENG = A.engine, all = content(st.skill), full = st.parts.length === all.parts.length, raw = 0, total = 0, wrong = {}, answers = {};
    flat(st.skill).forEach(function (o) {
      if (st.parts.indexOf(o.part) < 0) return;
      var q = o.q, k = qid(q), v = st.ans[k], pts = pointsOf(q, v), mx = nums(q).length; raw += pts; total += mx;
      if (pts < mx) wrong[k] = v == null ? '' : Array.isArray(v) ? v.join(',') : v;
      answers[k] = v == null ? '' : v;
    });
    var ent = entryOf(st.id), mode = st.exam ? 'exam' : full ? 'full' : 'part', band = null;
    if (mode !== 'part') band = st.skill === 'L' ? ENG.score.band('listening', raw, total) : ent && ent.mod === 'general' ? bandOf('G', raw) : ENG.score.band('reading', raw, total);
    var xp = mode === 'part' ? (st.skill === 'L' ? 10 : 15) : (st.skill === 'L' ? 40 : 55);
    var res = ENG.progress.done(st.skill === 'L' ? 'listening' : 'reading', st.id + (full ? '' : '#' + st.parts.join('')), { score: band != null ? band : raw, xp: xp });
    var el = Math.max(0, fullSecs(st) - (st.left == null ? fullSecs(st) : st.left)), at = { id: 'u' + Date.now().toString(36), real: 1, skill: st.skill, test: st.id, mode: mode, parts: full ? null : st.parts.slice(), date: ENG.today(), score: raw, total: total, band: band, time: mmss(el), xp: res.xp, wrong: wrong, answers: answers, timedOut: !!timedOut };
    var list = attemptsReal().slice(); list.push(at); save('real', list);
    save('draft:' + st.id + ':' + (st.practice ? st.parts.join(',') : '') + (st.exam ? 'x' : ''), 0); save('progress', 0);
    if (st.exam) { var er = Object.assign({}, get('examRun', {})); er[st.skill] = at.id; save('examRun', er); }
    var target = st.exam ? (st.skill === 'L' ? '/ielts/exam/run/e1?wait=1' : '/ielts/exam/run/e1/review') : '/ielts/' + skPath(st.skill) + '/' + st.id + '/result?attempt=' + at.id;
    var rd = A.parse().q;
    if (rd.from === 'road' && !st.exam) target += '&from=road&node=' + encodeURIComponent(rd.node || '') + (rd.s ? '&s=' + rd.s : '') + (rd.rm ? '&rm=' + rd.rm : '');
    u.take = null; if (timedOut) A.toast('Hết giờ: bài đã được nộp tự động');
    A.go(target);
  }
  function finish(st) {
    if (st.real) return finishReal(st);
    var target = st.exam ? (st.skill === 'L' ? '/ielts/exam/run/e1?wait=1' : '/ielts/exam/run/e1/review') : '/ielts/' + skPath(st.skill) + '/m1t1/result?attempt=' + (st.practice ? (st.skill === 'L' ? 'a1' : 'a2') : st.skill === 'L' ? 'a1' : 'a4');
    var rd = A.parse().q;
    if (rd.from === 'road' && !st.exam) { target += '&from=road&node=' + encodeURIComponent(rd.node || '') + (rd.s ? '&s=' + rd.s : '') + (rd.rm ? '&rm=' + rd.rm : ''); }   // từ Đường học: kết quả có nút "Về Lộ trình"
    save('progress', 0); u.take = null; A.go(target);
  }
  function act(a, el, api) {
    A = api; var v = el.dataset.v, k = el.dataset.k, st = u.take, r = A.parse(), q = r.q;
    switch (a) {
      case 'close': return closeDlg();
      case 'retry': return A.render();
      case 'redoyes': (function () { var pr = get('progress', null); if (pr && pr.test) save(draftKey(pr.test, pr.parts || null, false), 0); })(); save('progress', 0); closeDlg(); return A.toast('Đã xoá bài làm dở');
      case 'scopemode': u.scope.mode = v; if (v === 'parts' && !u.scope.parts.length) u.scope.parts = [1]; return A.render();
      case 'scopepart': var i = u.scope.parts.indexOf(+v); if (i >= 0) u.scope.parts.splice(i, 1); else u.scope.parts.push(+v); return A.render();
      case 'scopefb': u.scope.fb = v; return A.render();
      case 'hf': u.hf = v; u.page = 1; return A.render();
      case 'module': save('module', v); return A.render();
      case 'src': u.src = v; return A.render();
      case 'pg': u.page = Math.max(1, u.page + (+v)); return A.render();
      case 'tools': st.toolsOpen = !st.toolsOpen; return A.render();
      case 'ans': {
        var qq = flat(st.skill).filter(function (o) { return String(qid(o.q)) === el.dataset.q; })[0].q, key = qid(qq);
        if (el.dataset.multi) { var cur = (st.ans[key] || []).slice(), ix = cur.indexOf(v); if (ix >= 0) cur.splice(ix, 1); else if (cur.length < 2) cur.push(v); st.ans[key] = cur; }
        else st.ans[key] = st.ans[key] === v && qq.kind !== 'input' ? '' : v;
        st.cur = nums(qq)[0];
        A.$$('[data-act="s2:ans"]', el.closest('.s2-qb')).forEach(function (b) { var cv = st.ans[key]; b.classList.toggle('on', Array.isArray(cv) ? cv.indexOf(b.dataset.v) >= 0 : cv === b.dataset.v); });
        return refreshNav();
      }
      case 'flag': {
        var on = !st.flags[el.dataset.q]; st.flags[el.dataset.q] = on;
        var blk = el.closest('.s2-q'); if (blk) blk.classList.toggle('flagged', on);
        el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); el.querySelector('small').textContent = on ? 'Đã đánh dấu' : 'Đánh dấu';
        refreshNav();
        return A.toast(on ? 'Đã đánh dấu câu ' + (blk ? blk.querySelector('.s2-n').textContent : '') : 'Đã bỏ đánh dấu', on ? 'Bấm "Đã đánh dấu" ở đầu phần câu hỏi để quay lại.' : '');
      }
      case 'flagnext': {
        var fl = flaggedList(st); if (!fl.length) return;
        var nx = fl.filter(function (n) { return n > (st.lastFlag || 0); })[0] || fl[0]; st.lastFlag = nx; return jump(st, nx);
      }
      case 'goto': return jump(st, +el.dataset.n);
      case 'prevq': case 'nextq': {
        var all = takeNums(st).map(function (x) { return x.n; }), at = all.indexOf(st.cur) + (a === 'nextq' ? 1 : -1);
        return jump(st, all[Math.max(0, Math.min(all.length - 1, at))]);
      }
      case 'gridall': return A.go(here({ grid: 1 }));
      case 'part': speakStop(st); st.part = +v; st.sel = null; st.expl = null; st.word = false; st.cur = flat(st.skill).filter(function (o) { return o.part === st.part; })[0] ? nums(flat(st.skill).filter(function (o) { return o.part === st.part; })[0].q)[0] : st.cur; return A.render();
      case 'tabset': st.tab = v; return A.render();
      case 'script': st.script = !st.script; return A.render();
      case 'note': st.note = !st.note; return A.render();
      case 'play': {
        if (!st.real) return A.toast('Đang phát Part ' + st.part);
        if (st.playing === st.part) { if (st.exam) return; speakStop(st); return A.render(); }
        if (st.exam && (st.plays[st.part] || 0) >= 1) return;
        speakPart(st); return A.render();
      }
      case 'sel': st.sel = st.sel === el.dataset.p ? null : el.dataset.p; st.expl = null; st.word = false; return A.render();
      case 'hl': st.hl[el.dataset.p] = !st.hl[el.dataset.p]; st.sel = null; return A.render();
      case 'expl': st.expl = el.dataset.p; st.sel = null; st.word = false; return A.render();
      case 'word': st.word = el.dataset.p; st.sel = null; st.expl = null; return A.render();
      case 'saveword': return A.toast('Đã lưu “waterlogged” vào ôn từ vựng');
      case 'check': flat(st.skill).forEach(function (o) { if (o.part === st.part) st.checked[qid(o.q)] = true; }); return A.render();
      case 'submit': { var c = counts(st); if (c[1] - c[0] > 0) return A.go(here({ ask: 'submit' })); return finish(st); }
      case 'submityes': return u.take ? finish(u.take) : A.go('/ielts/mock-tests');
      case 'exit': {
        if (!st) return A.go('/ielts/mock-tests');
        if (st.exam) return A.go('/ielts/mock-tests');
        if (st.real) { saveDraft(st); stopTake(st); u.take = null; A.go('/ielts/mock-tests?tab=' + skPath(st.skill)); return A.toast('Đã lưu bài làm dở'); }
        if (st.practice) { save('progress', { skill: st.skill, test: 'm1t1', done: counts(st)[0], total: 40 }); u.take = null; A.go('/ielts/mock-tests?tab=' + skPath(st.skill)); return A.toast('Đã lưu bài làm dở'); }
        return A.go(here({ ask: 'exit' }));
      }
      case 'exityes': if (st.real) { saveDraft(st); stopTake(st); u.take = null; A.go('/ielts/mock-tests?tab=' + skPath(st.skill)); return A.toast('Đã lưu bài làm dở'); }
        save('progress', { skill: st.skill, test: 'm1t1', done: counts(st)[0], total: 40 }); u.take = null; A.go('/ielts/mock-tests?tab=' + skPath(st.skill)); return A.toast('Đã lưu bài làm dở');
      case 'rf': u.resultFilter = v; return A.render();
      case 'rp': u.resultPart = +v; return A.render();
      case 'open': u.open[k] = !u.open[k]; return A.render();
      case 'tomorrow': return A.toast('Đã thêm vào kế hoạch ngày mai');
      case 'tutor': if (EP.tutorOpen) return EP.tutorOpen('result'); return A.toast('Gia sư AI sẽ trả lời ở đây');
      case 'exset': { var ex = Object.assign({}, get('exam', T.SEED.exam)); ex.set = v; save('exam', ex); return A.render(); }
      case 'excombo': { if (el.getAttribute('aria-disabled')) return A.toast('Viết và Nói trong chế độ thi sắp có'); var ex2 = Object.assign({}, get('exam', T.SEED.exam)); ex2.combo = v; save('exam', ex2); return A.render(); }
      case 'errtab': u.errTab = v; u.page = 1; return A.render();
      case 'rfilter': u.rf = v; u.page = 1; return A.render();
      case 'chg': u.chg = u.chg === k ? null : k; return A.render();
      case 'setreason': { var rs = Object.assign({}, get('reasons', {})); rs[k] = v; save('reasons', rs); u.chg = null; A.render(); return A.toast('Đã đổi lý do'); }
      case 'savepara': { var sv = Object.assign({}, get('saved', {})); sv[k] = !sv[k]; save('saved', sv); A.render(); return A.toast(sv[k] ? 'Đã lưu vào ôn từ vựng' : 'Đã bỏ lưu'); }
      case 'toolmod': (u.tools[k] = u.tools[k] || {}).mod = v; return A.render();
      case 'toolreset': u.tools[k] = {}; u.toolKey = null; return A.render();
    }
  }

  // Gõ vào ô trả lời / ô máy tính: ghi nhận ngay, không vẽ lại (giữ con trỏ). Chọn số mục mỗi trang.
  document.getElementById('frame').addEventListener('input', function (ev) {
    var el = ev.target;
    if (el.dataset && el.dataset.s2q && u.take) { u.take.ans[el.dataset.s2q] = el.value; u.take.cur = +el.dataset.s2q || u.take.cur; refreshNav(); }
    if (el.dataset && el.dataset.s2t) {
      (u.tools[el.dataset.s2t] = u.tools[el.dataset.s2t] || {})[el.dataset.f] = el.value;
      var out = document.getElementById('res-' + el.dataset.s2t); if (out) out.innerHTML = toolResult(el.dataset.s2t);
    }
  });
  document.getElementById('frame').addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.dataset && el.dataset.s2sel === 'pgsize') { u.pgSize = +el.value || 6; u.page = 1; A.render(); }
  });

  // Cuộn thanh số câu tới câu đang làm (đề 120 câu)
  function startClock(st) {
    var ENG = A.engine;
    st.timerH = ENG.timer.start(st.left, function (left) {
      if (u.take !== st || !document.querySelector('.s2-split')) { if (st.timerH) st.timerH.stop(); st.timerH = null; return; }
      st.left = left; var el = document.querySelector('.ex-top .timer, .timer'); if (el) el.outerHTML = UI.timer(left);
    }, function () { if (u.take === st) { st.timerH = null; finishReal(st, true); } });
  }
  function after(api) {
    A = api;
    var st0 = u.take, r0 = A.parse();
    if (st0 && st0.real && !st0.timerH && st0.left > 0 && !r0.q.time && !r0.q.state && r0.parts[3] !== 'result' && document.querySelector('.s2-split') && !document.querySelector('.s2-dlg-open, [role="dialog"]')) startClock(st0);
    var g = A.$('.ex-q .qgrid', A.frame), c = g && g.querySelector('.qn.cur');
    if (g && c) g.scrollLeft = Math.max(0, c.offsetLeft - g.clientWidth / 2 + c.offsetWidth / 2);
  }

  // ═══ Danh sách màn (menu "Màn" và ảnh chụp) ═══
  var M = '#/ielts/mock-tests', RES = '/result?attempt=';
  var SCREENS = [
    [M, 'Đề thi thử · Reading'], [M + '?tab=listening', 'Đề thi thử · Listening'], [M + '?tab=listening&scope=m1t1', 'Hộp chọn phạm vi · cả đề'], [M + '?tab=listening&scope=m1t1&mode=parts', 'Hộp chọn phạm vi · luyện từng phần'],
    [M + '?redo=1', 'Hộp làm lại'], [M + '?view=topic', 'Theo chủ đề'], [M + '?view=type', 'Theo dạng đề · Reading'], [M + '?view=type&tab=listening', 'Theo dạng đề · Listening'],
    [M + '?view=history', 'Lịch sử'], [M + '?view=history&empty=1', 'Lịch sử · trống'], [M + '?state=loading', 'Danh sách · đang tải'], [M + '?state=error', 'Danh sách · lỗi tải'], [M + '?empty=1', 'Danh sách · không có đề'],
    ['#/ielts/listening/m1t1', 'Làm Listening · cả đề'], ['#/ielts/listening/m1t1?parts=1&feedback=instant', 'Luyện 1 Part · kiểm tra ngay'], ['#/ielts/listening/m1t1?parts=2&feedback=end&script=0', 'Luyện Part 2 · thanh số riêng'],
    ['#/ielts/listening/m1t1?time=low', 'Listening · còn dưới 5 phút'], ['#/ielts/listening/m1t1?time=crit', 'Listening · còn dưới 1 phút'], ['#/ielts/listening/m1t1?time=out', 'Listening · hết giờ'],
    ['#/ielts/listening/m1t1?ask=submit', 'Hộp nộp thiếu câu'], ['#/ielts/listening/m1t1?ask=exit', 'Hộp thoát giữa chừng'], ['#/ielts/listening/m1t1?grid=1', 'Bảng xem tất cả câu'],
    ['#/ielts/listening/m1t1?big=1', 'Thanh số câu · đề 120 câu'], ['#/ielts/listening/m1t1?big=1&grid=1', 'Bảng tất cả · đề 120 câu'], ['#/ielts/listening/m1t1?note=1', 'Listening · có ghi chú'],
    ['#/ielts/listening/m1t1?state=loading', 'Làm bài · đang tải'], ['#/ielts/listening/m1t1?state=error', 'Làm bài · lỗi tải đề'],
    ['#/ielts/reading/m1t1', 'Làm Reading'], ['#/ielts/reading/m1t1?tab=questions&flag=1', 'Reading · tab câu hỏi (điện thoại)'], ['#/ielts/reading/m1t1?sel=B', 'Reading · chọn đoạn (tô sáng, giải thích)'],
    ['#/ielts/reading/m1t1?sel=C&expl=C', 'Reading · giải thích đoạn'], ['#/ielts/reading/m1t1?parts=2&feedback=instant&tab=questions', 'Reading · luyện Passage 2 (ghép tiêu đề)'], ['#/ielts/reading/m1t1?parts=3&feedback=end&tab=questions', 'Reading · Passage 3'],
    ['#/ielts/reading/m1t1?time=out', 'Reading · hết giờ'],
    ['#/ielts/listening/m1t1' + RES + 'a1', 'Kết quả cả đề · Listening'], ['#/ielts/reading/m1t1' + RES + 'a2', 'Kết quả luyện phần · Reading'], ['#/ielts/listening/m1t1' + RES + 'a3', 'Kết quả · đã xem đáp án trước'],
    ['#/ielts/reading/m1t1' + RES + 'a4', 'Kết quả cả đề · Reading'], ['#/ielts/reading/m1t1' + RES + 'zz', 'Kết quả · không tìm thấy'], ['#/ielts/reading/m1t1' + RES + 'a4&state=loading', 'Kết quả · đang tải'], ['#/ielts/reading/m1t1' + RES + 'a4&state=error', 'Kết quả · lỗi tải'],
    ['#/ielts/exam', 'Chế độ thi · chọn'], ['#/ielts/exam?fresh=1', 'Chế độ thi · chọn (không có bài dở)'], ['#/ielts/exam/run/e1?part=L', 'Chế độ thi · làm Listening'], ['#/ielts/exam/run/e1', 'Chế độ thi · làm Reading'],
    ['#/ielts/exam/run/e1?ask=submit', 'Chế độ thi · hộp nộp phần thi'], ['#/ielts/exam/run/e1?wait=1', 'Chế độ thi · màn chờ'], ['#/ielts/exam/run/e1/review', 'Chế độ thi · kết quả (một phần)'], ['#/ielts/exam/run/e1/review?full=1', 'Chế độ thi · kết quả (đủ 4 phần)'],
    ['#/ielts/error-log', 'Nhật ký lỗi · câu sai'], ['#/ielts/error-log?tab=map', 'Nhật ký lỗi · bản đồ paraphrase'], ['#/ielts/error-log?empty=1', 'Nhật ký lỗi · trống'], ['#/ielts/error-log?state=loading', 'Nhật ký lỗi · đang tải'], ['#/ielts/error-log?state=error', 'Nhật ký lỗi · lỗi tải'],
    ['#/ielts/tools/band-total', 'Máy tính · Band tổng'], ['#/ielts/tools/band-total?l=7&r=6.5&w=6&s=6.5', 'Band tổng · có kết quả'], ['#/ielts/tools/band-listening?raw=30', 'Máy tính · Listening 30/40'],
    ['#/ielts/tools/band-reading?raw=30&mod=general', 'Máy tính · Reading General 30/40'], ['#/ielts/tools/band-reading?raw=45', 'Máy tính · Reading nhập sai'], ['#/ielts/tools/band-writing?t1=6&t2=7', 'Máy tính · Writing'], ['#/ielts/tools/band-speaking?fc=6&lr=6.5&gra=6', 'Máy tính · Speaking thiếu ô']
  ];

  EP.register({
    id: ID, prefix: 's2', sprint: 'S2', title: 'Đề thi thử',
    screens: SCREENS,
    route: route, overlay: overlay, act: act, after: after,
    reset: function () { u = fresh(); }
  });
})();
