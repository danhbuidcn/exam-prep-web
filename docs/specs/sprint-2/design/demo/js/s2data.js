/* Dữ liệu mẫu Sprint 2: đề Nghe / Đọc tự viết (không chép đề thật), lượt làm, bảng đổi band. */
(function () {
  'use strict';
  var D = window.DATA, T = D.S2 = {};

  D.SCREENS = [
    ['#/ielts/mock-tests', 'Danh sách đề · Reading'],
    ['#/ielts/mock-tests?tab=listening', 'Danh sách đề · Listening'],
    ['#/ielts/mock-tests?tab=listening&scope=m1t1', 'Hộp phạm vi'],
    ['#/ielts/mock-tests?redo=1', 'Hộp làm lại'],
    ['#/ielts/mock-tests?view=topic', 'Theo chủ đề'],
    ['#/ielts/mock-tests?view=type', 'Theo dạng đề'],
    ['#/ielts/mock-tests?view=history', 'Lịch sử'],
    ['#/ielts/listening/m1t1', 'Làm Listening (cả đề)'],
    ['#/ielts/listening/m1t1?parts=1&feedback=instant', 'Luyện 1 Part (kiểm tra ngay)'],
    ['#/ielts/listening/m1t1?big=1', 'Làm bài · thanh số câu đề 120 câu'],
    ['#/ielts/listening/m1t1?big=1&grid=1', 'Làm bài · bảng Xem tất cả (120 câu)'],
    ['#/ielts/listening/m1t1?ask=submit', 'Hộp nộp thiếu câu'],
    ['#/ielts/listening/m1t1?ask=exit', 'Hộp thoát giữa chừng'],
    ['#/ielts/reading/m1t1', 'Làm Reading'],
    ['#/ielts/listening/m1t1/result?attempt=a1', 'Kết quả cả đề (Listening)'],
    ['#/ielts/reading/m1t1/result?attempt=a2', 'Kết quả luyện phần (Reading)'],
    ['#/ielts/listening/m1t1/result?attempt=a3', 'Kết quả · đã xem đáp án trước'],
    ['#/ielts/exam', 'Chế độ thi · chọn'],
    ['#/ielts/exam/run/e1', 'Chế độ thi · làm bài'],
    ['#/ielts/exam/run/e1?wait=1', 'Chế độ thi · màn chờ'],
    ['#/ielts/exam/run/e1/review', 'Chế độ thi · kết quả'],
    ['#/ielts/error-log', 'Nhật ký lỗi · Câu sai'],
    ['#/ielts/error-log?tab=map', 'Nhật ký lỗi · Bản đồ paraphrase'],
    ['#/ielts/error-log?tab=ws', 'Nhật ký lỗi · Viết & Nói'],
    ['#/ielts/error-log?empty=1', 'Nhật ký lỗi · rỗng'],
    ['#/ielts/tools', 'Máy tính band']
  ];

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
  D.SEED.s2 = T.SEED;
})();
