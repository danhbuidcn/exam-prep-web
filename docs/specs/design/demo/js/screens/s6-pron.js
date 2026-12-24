/* Lộ trình phát âm (S6 · F8, docs/specs/sprint-6/F8-pronunciation-path.md). Bảng 44 âm (/ielts/pronunciation/sounds) nằm ở s6-practice.js (F3).
   Route: /ielts/pronunciation (lộ trình 8 chặng, giao diện như Đường học F11) · /ielts/pronunciation/step/<id> (bài: thẻ luật → bài tập → kết quả).
   Tham số lộ trình: s=new|mid|stagedone (kịch bản) · sheet=cur|<id bước> (mở chi tiết bước) · picker=1 (danh sách chặng) · unit=<chặng 0..7>
     · just=<id bước vừa đạt> (hiệu ứng + toast) · tap=locked (bấm bước khoá) · focus=top · rm=1 (giảm chuyển động).
   Tham số bài: card=<n> (thẻ luật n) · ex=<n> (câu n; > số câu = vòng câu sai) · ans=ok|bad (đã trả lời đúng/sai) · res=pass|fail (kết quả)
     · from=road&node=<mục> (mở từ Đường học, xong quay về /ielts/plan). id "next" = bước hiện tại của kịch bản.
   Bước đã đạt lưu ở localStorage 'ep-demo:s6-pron:passed:<kịch bản>'; "Đặt lại dữ liệu mẫu" xoá. Class CSS "pn-", data-act "pn:<tên>". */
(function () {
  'use strict';
  var ID = 's6-pron', A = null;
  var ui = { hash: null, unit: null, picker: false, sheet: null, scrolled: null, toasted: null, tapped: null, pk: null, ls: null, lsHash: null };
  function esc(s) { return A.esc(s); }
  function ic(n, sz) { return A.ic(n, sz); }
  function btn(l, o) { return A.ui.btn(l, o); }
  function st() { return A.store(ID); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ── Dạng bài (mã trong spec → tên người học thấy) ──
  var TYPE = { count: 'Đếm âm', group: 'Gom chữ thành âm', silent: 'Chạm chữ câm', 'hear-ipa': 'Nghe chọn âm', 'ipa-word': 'Đọc phiên âm', 'word-ipa': 'Chọn phiên âm',
    pair: 'Nghe chọn từ', sort: 'Xếp vào rổ âm', context: 'Đọc theo câu', spell: 'Nghe chọn chữ', stress: 'Chạm âm tiết nhấn', weak: 'Âm yếu trong câu', say: 'Đọc to' };

  // ── Nội dung 8 chặng. Thẻ luật: { h, p, split:[[chữ, âm]], ex:[[từ, phiên âm, ghi chú]] }. Câu: theo dạng (xem render bên dưới). IPA Anh (Cambridge, Oxford). ──
  var STAGES = [
    { name: 'Âm khác chữ', titles: ['Chữ và âm', '1 chữ, nhiều âm', '1 âm, nhiều cách viết', 'Nhóm chữ thành 1 âm', 'Chữ câm', 'Đếm âm', 'Kiểm tra chặng'],
      cards: [
        { h: 'Chữ khác âm', p: 'Chữ là cách viết, âm là thứ tai nghe. Tiếng Anh có 26 chữ cái nhưng 44 âm, nên một chữ có thể đọc nhiều cách.', ex: [['cat', '/kæt/', 'c đọc /k/'], ['city', '/ˈsɪti/', 'c đọc /s/']] },
        { h: '1 âm, nhiều cách viết', p: 'Âm /iː/ (i dài) có ít nhất 5 cách viết.', ex: [['see', '/siː/', 'ee'], ['sea', '/siː/', 'ea'], ['me', '/miː/', 'e'], ['key', '/kiː/', 'ey'], ['piece', '/piːs/', 'ie']] },
        { h: 'Nhiều chữ, 1 âm', p: 'through có 7 chữ nhưng chỉ 3 âm. Cùng nhóm chữ ough, mỗi từ lại đọc một kiểu.', split: [['th', '/θ/'], ['r', '/r/'], ['ough', '/uː/']],
          ex: [['though', '/ðəʊ/', 'ough /əʊ/'], ['through', '/θruː/', 'ough /uː/'], ['tough', '/tʌf/', 'ough /ʌf/'], ['cough', '/kɒf/', 'ough /ɒf/']] },
        { h: 'Chữ câm', p: 'Có chữ viết ra nhưng không đọc.', ex: [['know', '/nəʊ/', 'k câm'], ['lamb', '/læm/', 'b câm'], ['hour', '/ˈaʊə/', 'h câm']] }
      ],
      items: [
        { t: 'count', w: 'through', ipa: '/θruː/', opts: ['3', '4', '5', '7'], a: '3', bad: '7', why: 'th /θ/ · r /r/ · ough /uː/: 7 chữ nhưng chỉ 3 âm.' },
        { t: 'group', w: 'through', parts: [['th', '/θ/'], ['r', '/r/'], ['ough', '/uː/']], g: 2, bad: [3, 4], why: '4 chữ o·u·g·h ghép lại chỉ đọc 1 âm /uː/.' },
        { t: 'silent', w: 'know', ipa: '/nəʊ/', silent: [0], bad: 3, why: 'Đầu từ kn-: k câm. w đi với o thành âm /əʊ/, không câm riêng.' },
        { t: 'silent', w: 'lamb', ipa: '/læm/', silent: [3], bad: 2, why: 'Cuối từ -mb: b câm, như climb, comb.' },
        { t: 'count', w: 'fish', ipa: '/fɪʃ/', opts: ['2', '3', '4'], a: '3', bad: '4', why: 'f /f/ · i /ɪ/ · sh /ʃ/: sh là 2 chữ nhưng 1 âm.' },
        { t: 'group', w: 'phone', parts: [['ph', '/f/'], ['o', '/əʊ/'], ['n', '/n/'], ['e', 'câm']], g: 0, bad: [0], why: 'ph đọc /f/ như photo. e cuối câm, làm o đọc /əʊ/.' },
        { t: 'silent', w: 'hour', ipa: '/ˈaʊə/', silent: [0], bad: 3, why: 'h câm nên từ bắt đầu bằng nguyên âm: nói "an hour".' },
        { t: 'count', w: 'laugh', ipa: '/lɑːf/', opts: ['3', '4', '5'], a: '3', bad: '5', why: 'l /l/ · au /ɑː/ · gh /f/: gh ở cuối từ này đọc /f/.' }
      ] },
    { name: 'Đọc IPA', titles: ['Ôn tập', 'Ký hiệu IPA', 'Dấu dài ː', 'Trọng âm ˈ ˌ', 'Schwa /ə/', '12 nguyên âm đơn', '8 nguyên âm đôi', '24 phụ âm', 'Kiểm tra chặng'],
      cards: [
        { h: 'Phiên âm nằm giữa / /', p: 'Mỗi ký hiệu là đúng 1 âm. Đọc theo ký hiệu, không đọc theo chữ.', ex: [['sheep', '/ʃiːp/', 'ʃ = sh'], ['think', '/θɪŋk/', 'θ = th, ŋ = ng']] },
        { h: 'Dấu ː là âm dài', p: 'Cùng nguyên âm, có ː thì kéo dài hơn và khẩu hình khác.', ex: [['ship', '/ʃɪp/', 'ngắn'], ['sheep', '/ʃiːp/', 'dài']] },
        { h: 'Dấu ˈ và âm /ə/', p: 'ˈ đứng trước âm tiết nhấn chính, ˌ trước âm tiết nhấn phụ. /ə/ là âm nhẹ nhất và hay gặp nhất.', ex: [['about', '/əˈbaʊt/', 'nhấn "bout"'], ['photographic', '/ˌfəʊtəˈɡræfɪk/', 'nhấn "graph"']] }
      ],
      items: [
        { t: 'ipa-word', ipa: '/ʃiːp/', opts: ['sheep', 'ship', 'shape', 'cheap'], a: 'sheep', bad: 'ship', why: 'ʃ = sh, iː là i dài → sheep. ship là /ʃɪp/.' },
        { t: 'hear-ipa', say: 'sheep', reveal: 'sheep /ʃiːp/', prompt: 'Nguyên âm trong từ vừa nghe là?', opts: ['/iː/', '/ɪ/', '/e/', '/eɪ/'], a: '/iː/', bad: '/ɪ/', why: 'Âm dài, môi kéo như cười: /iː/. Dấu ː là đọc dài.' },
        { t: 'word-ipa', w: 'through', opts: ['/θruː/', '/θrʌf/', '/θɔːt/', '/ðəʊ/'], a: '/θruː/', bad: '/θɔːt/', why: 'ough trong through là /uː/. /θɔːt/ là thought, /ðəʊ/ là though.' },
        { t: 'ipa-word', typed: true, ipa: '/θɪŋk/', a: 'think', bad: 'thing', why: 'θ = th, ɪ = i ngắn, ŋk = nk → think. thing là /θɪŋ/.' },
        { t: 'word-ipa', w: 'about', opts: ['/əˈbaʊt/', '/ˈæbaʊt/', '/əˈbəʊt/', '/ʌˈbaʊt/'], a: '/əˈbaʊt/', bad: '/ˈæbaʊt/', why: 'a không nhấn đọc nhẹ thành /ə/; ˈ đứng trước âm tiết nhấn "bout".' },
        { t: 'hear-ipa', say: 'bird', reveal: 'bird /bɜːd/', prompt: 'Nguyên âm trong từ vừa nghe là?', opts: ['/ɜː/', '/ɑː/', '/ɔː/', '/ə/'], a: '/ɜː/', bad: '/ɑː/', why: 'ir, er, ur thường đọc /ɜː/: bird, her, turn. Giọng Anh không đọc r.' },
        { t: 'ipa-word', ipa: '/ˈwɔːtə/', opts: ['water', 'waiter', 'winter', 'wonder'], a: 'water', bad: 'waiter', why: 'ɔː là o dài, /ə/ cuối nhẹ, r không đọc. waiter là /ˈweɪtə/.' },
        { t: 'hear-ipa', say: 'boy', reveal: 'boy /bɔɪ/', prompt: 'Nguyên âm đôi trong từ vừa nghe là?', opts: ['/ɔɪ/', '/aɪ/', '/əʊ/', '/eɪ/'], a: '/ɔɪ/', bad: '/aɪ/', why: 'Trượt từ /ɔ/ sang /ɪ/: boy, toy, coin.' }
      ] },
    { name: 'Cặp âm dễ nhầm', titles: ['Ôn tập', '/iː/ – /ɪ/', '/e/ – /æ/', '/θ/ – /s/ /t/', '/ð/ – /d/ /z/', '/ʃ/ – /s/', '/l/ – /n/', '/v/ – /w/', 'Âm cuối, cụm phụ âm', 'Kiểm tra chặng'],
      cards: [
        { h: '/iː/ dài – /ɪ/ ngắn', p: '/iː/ kéo môi như cười và giữ lâu; /ɪ/ ngắn, môi thả lỏng. Đọc giống nhau là đổi nghĩa.', ex: [['sheep', '/ʃiːp/', 'cừu'], ['ship', '/ʃɪp/', 'tàu'], ['leave', '/liːv/', 'rời đi'], ['live', '/lɪv/', 'sống']] },
        { h: '/θ/ – /s/ – /t/', p: 'Đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi: /θ/. Lưỡi sau răng là /s/ hoặc /t/.', ex: [['think', '/θɪŋk/', ''], ['sink', '/sɪŋk/', ''], ['three', '/θriː/', ''], ['tree', '/triː/', '']] },
        { h: 'Giữ âm cuối', p: 'rice và rise chỉ khác âm cuối. Nuốt âm cuối là đổi nghĩa.', ex: [['rice', '/raɪs/', 'gạo'], ['rise', '/raɪz/', 'tăng'], ['texts', '/teksts/', '4 phụ âm cuối']] }
      ],
      items: [
        { t: 'pair', say: 'ship', opts: [['ship', '/ʃɪp/'], ['sheep', '/ʃiːp/']], a: 'ship', bad: 'sheep', why: 'Âm ngắn, môi thả lỏng → ship /ʃɪp/. sheep kéo dài /iː/.' },
        { t: 'pair', say: 'bad', opts: [['bed', '/bed/'], ['bad', '/bæd/']], a: 'bad', bad: 'bed', why: '/æ/ mở miệng rộng, hạ hàm nhiều hơn /e/.' },
        { t: 'pair', say: 'think', opts: [['think', '/θɪŋk/'], ['sink', '/sɪŋk/']], a: 'think', bad: 'sink', why: '/θ/: đầu lưỡi giữa hai răng, thổi hơi. /s/: lưỡi sau răng.' },
        { t: 'hear-ipa', say: 'rise', reveal: 'rise /raɪz/', prompt: 'Âm cuối của từ vừa nghe là?', opts: ['/s/', '/z/'], a: '/z/', bad: '/s/', why: 'rise kết thúc /z/ (rung cổ); rice /raɪs/ kết thúc /s/.' },
        { t: 'pair', say: 'three', opts: [['three', '/θriː/'], ['tree', '/triː/']], a: 'three', bad: 'tree', why: 'three thổi hơi qua kẽ răng /θ/; tree bật lưỡi sau răng /t/.' },
        { t: 'say', w: 'think', ipa: '/θɪŋk/', heard: 'sink', why: 'Đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi cho /θ/; lưỡi sau răng sẽ thành /s/.' },
        { t: 'pair', say: 'they', opts: [['they', '/ðeɪ/'], ['day', '/deɪ/']], a: 'they', bad: 'day', why: '/ð/ rung cổ, lưỡi giữa răng; /d/ bật lưỡi sau răng.' },
        { t: 'pair', say: 'night', opts: [['light', '/laɪt/'], ['night', '/naɪt/']], a: 'night', bad: 'light', why: '/n/ hơi đi ra mũi; /l/ lưỡi chạm sau răng, hơi đi hai bên lưỡi.' }
      ] },
    { name: 'Đuôi ngữ pháp', titles: ['Ôn tập', '-s: /s/ /z/ /ɪz/', 'Chữ cuối ≠ âm cuối', '-ed: /t/ /d/ /ɪd/', "'s sở hữu", 'Kiểm tra chặng'],
      cards: [
        { h: '-s theo âm cuối, không theo chữ', p: 'Âm cuối vô thanh (không rung cổ) → /s/. Hữu thanh → /z/. Âm cuối /s z ʃ tʃ dʒ/ → /ɪz/.', ex: [['cats', '/kæts/', '/s/'], ['dogs', '/dɒɡz/', '/z/'], ['buses', '/ˈbʌsɪz/', '/ɪz/'], ['laughs', '/lɑːfs/', 'chữ h, âm /f/ → /s/']] },
        { h: '-ed: /t/ /d/ /ɪd/', p: 'Gốc tận cùng /t/ /d/ → thêm âm tiết /ɪd/. Còn lại: vô thanh /t/, hữu thanh /d/.', ex: [['walked', '/wɔːkt/', '/t/'], ['played', '/pleɪd/', '/d/'], ['wanted', '/ˈwɒntɪd/', '/ɪd/']] },
        { h: "'s sở hữu đọc như -s", ex: [["Kate's", '/keɪts/', '/s/'], ["Tom's", '/tɒmz/', '/z/'], ["James's", '/ˈdʒeɪmzɪz/', '/ɪz/']] }
      ],
      items: [
        { t: 'sort', prompt: 'Xếp từ vào rổ theo cách đọc đuôi -s', bins: ['s', 'z', 'ɪz'], words: [['cats', 's'], ['dogs', 'z'], ['buses', 'ɪz'], ['laughs', 's'], ['bags', 'z'], ['watches', 'ɪz']], bad: { 3: 'z' },
          why: 'Theo âm cuối từ gốc: vô thanh → /s/, hữu thanh → /z/, /s z ʃ tʃ dʒ/ → /ɪz/. laughs: chữ h nhưng âm /f/ → /s/.' },
        { t: 'hear-ipa', say: 'dogs', reveal: 'dogs /dɒɡz/', prompt: 'Đuôi -s trong từ vừa nghe đọc là?', opts: ['/s/', '/z/', '/ɪz/'], a: '/z/', bad: '/s/', why: 'dog kết thúc /ɡ/ rung cổ → đuôi /z/.' },
        { t: 'sort', prompt: 'Xếp từ vào rổ theo cách đọc đuôi -ed', bins: ['t', 'd', 'ɪd'], words: [['walked', 't'], ['played', 'd'], ['wanted', 'ɪd'], ['watched', 't'], ['lived', 'd'], ['needed', 'ɪd']], bad: { 5: 'd' },
          why: 'Gốc tận cùng /t/ /d/ → /ɪd/ (needed); vô thanh → /t/; hữu thanh → /d/.' },
        { t: 'word-ipa', w: 'buses', opts: ['/ˈbʌsɪz/', '/bʌsz/', '/ˈbʌsəs/', '/ˈbjuːsɪz/'], a: '/ˈbʌsɪz/', bad: '/bʌsz/', why: 'bus kết thúc /s/ → thêm âm tiết /ɪz/.' },
        { t: 'hear-ipa', say: 'laughs', reveal: 'laughs /lɑːfs/', prompt: 'Đuôi -s trong từ vừa nghe đọc là?', opts: ['/s/', '/z/', '/ɪz/'], a: '/s/', bad: '/z/', why: 'Chữ cuối là h nhưng âm cuối là /f/ (vô thanh) → /s/.' },
        { t: 'hear-ipa', say: 'wanted', reveal: 'wanted /ˈwɒntɪd/', prompt: 'Đuôi -ed trong từ vừa nghe đọc là?', opts: ['/t/', '/d/', '/ɪd/'], a: '/ɪd/', bad: '/t/', why: 'want kết thúc /t/ → đuôi thành âm tiết riêng /ɪd/.' },
        { t: 'hear-ipa', say: "Tom's", reveal: "Tom's /tɒmz/", prompt: "'s trong từ vừa nghe đọc là?", opts: ['/s/', '/z/', '/ɪz/'], a: '/z/', bad: '/s/', why: "'s sở hữu theo luật -s: /m/ hữu thanh → /z/." },
        { t: 'say', w: 'watches', ipa: '/ˈwɒtʃɪz/', heard: 'watch', why: 'Âm cuối /tʃ/ → thêm âm tiết /ɪz/; đừng nuốt đuôi.' }
      ] },
    { name: '1 chữ – nhiều cách đọc', titles: ['Ôn tập', 'Theo thì: read', 'Danh từ – động từ', 'Đổi âm theo từ loại', 'Theo nghĩa', 'minute, wind', 'Kiểm tra chặng'],
      cards: [
        { h: 'Theo thì: read', p: 'Cùng chữ read: hiện tại đọc /riːd/, quá khứ đọc /red/ (giống red).', ex: [['read (hiện tại)', '/riːd/', ''], ['read (quá khứ)', '/red/', '']] },
        { h: 'Theo từ loại', p: 'Danh từ 2 âm tiết thường nhấn đầu, động từ nhấn sau; có từ đổi cả âm.', ex: [['record (danh từ)', '/ˈrekɔːd/', ''], ['record (động từ)', '/rɪˈkɔːd/', ''], ['use (danh từ)', '/juːs/', ''], ['use (động từ)', '/juːz/', ''], ['live (động từ)', '/lɪv/', ''], ['live (tính từ)', '/laɪv/', '']] },
        { h: 'Theo nghĩa', ex: [['tear (nước mắt)', '/tɪə/', ''], ['tear (xé)', '/teə/', ''], ['wind (gió)', '/wɪnd/', ''], ['wind (cuộn)', '/waɪnd/', ''], ['minute (phút)', '/ˈmɪnɪt/', ''], ['minute (rất nhỏ)', '/maɪˈnjuːt/', '']] }
      ],
      items: [
        { t: 'context', s: ['I ', 'read', ' it yesterday.'], opts: ['/riːd/', '/red/'], a: '/red/', bad: '/riːd/', why: 'yesterday → quá khứ → read đọc /red/, giống red.' },
        { t: 'context', s: ['I ', 'read', ' every day.'], opts: ['/riːd/', '/red/'], a: '/riːd/', bad: '/red/', why: 'every day → thói quen ở hiện tại → /riːd/.' },
        { t: 'word-ipa', w: 'record (động từ)', opts: ['/rɪˈkɔːd/', '/ˈrekɔːd/', '/ˈriːkɔːd/', '/rɪˈkɒd/'], a: '/rɪˈkɔːd/', bad: '/ˈrekɔːd/', why: 'Động từ nhấn sau: reˈcord. /ˈrekɔːd/ là danh từ.' },
        { t: 'context', s: ['They will ', 'record', ' a new song.'], opts: ['/ˈrekɔːd/', '/rɪˈkɔːd/'], a: '/rɪˈkɔːd/', bad: '/ˈrekɔːd/', why: 'Sau will là động từ → nhấn sau /rɪˈkɔːd/.' },
        { t: 'context', s: ["What's the ", 'use', ' of it?'], opts: ['/juːs/', '/juːz/'], a: '/juːs/', bad: '/juːz/', why: 'Sau the là danh từ → /juːs/. Động từ use đọc /juːz/.' },
        { t: 'context', s: ['A ', 'tear', ' ran down her face.'], opts: ['/tɪə/', '/teə/'], a: '/tɪə/', bad: '/teə/', why: 'Nước mắt chảy xuống mặt → /tɪə/. Xé là /teə/.' },
        { t: 'context', s: ['The concert is ', 'live', ' tonight.'], opts: ['/lɪv/', '/laɪv/'], a: '/laɪv/', bad: '/lɪv/', why: 'live là tính từ (trực tiếp) → /laɪv/; động từ sống → /lɪv/.' },
        { t: 'say', w: 'record (danh từ)', ipa: '/ˈrekɔːd/', heard: 'reˈcord (động từ)', why: 'Danh từ nhấn âm tiết đầu: ˈREcord.' }
      ] },
    { name: '1 cách đọc – nhiều chữ', titles: ['Ôn tập', 'see / sea', "there / their / they're", 'to / too / two', 'write / right', 'Homophone, homograph', 'Kiểm tra chặng'],
      cards: [
        { h: 'Cùng âm, khác chữ', p: 'Nghe giống hệt nhau, chỉ phân biệt bằng nghĩa trong câu.', ex: [['there', '/ðeə/', 'ở đó'], ['their', '/ðeə/', 'của họ'], ["they're", '/ðeə/', '= they are']] },
        { h: 'Hay gặp trong IELTS', ex: [['see / sea', '/siː/', ''], ['to / too / two', '/tuː/', ''], ['write / right', '/raɪt/', ''], ['hour / our', '/ˈaʊə/', ''], ['weather / whether', '/ˈweðə/', '']] },
        { h: '3 tên dễ lẫn', p: 'Homophone: cùng âm, khác chữ (see / sea). Homograph: cùng chữ, khác âm (read / read, chặng 4). Homonym: cùng chữ, cùng âm, khác nghĩa.', ex: [['bank', '/bæŋk/', 'ngân hàng · bờ sông']] }
      ],
      items: [
        { t: 'spell', say: "They're late again.", s: ['', '___', ' late again.'], opts: ['there', 'their', "they're"], a: "they're", bad: 'there', why: "they're = they are. Cả 3 đều đọc /ðeə/, chọn theo nghĩa." },
        { t: 'spell', say: 'Put it over there.', s: ['Put it over ', '___', '.'], opts: ['there', 'their', "they're"], a: 'there', bad: 'their', why: 'there = ở đó, chỉ nơi chốn.' },
        { t: 'spell', say: 'I like their house.', s: ['I like ', '___', ' house.'], opts: ['there', 'their', "they're"], a: 'their', bad: "they're", why: 'their = của họ, đứng trước danh từ.' },
        { t: 'spell', say: 'We swam in the sea.', s: ['We swam in the ', '___', '.'], opts: ['see', 'sea'], a: 'sea', bad: 'see', why: 'sea = biển; see = nhìn. Cùng đọc /siː/.' },
        { t: 'spell', say: "It's too hot.", s: ["It's ", '___', ' hot.'], opts: ['to', 'too', 'two'], a: 'too', bad: 'to', why: 'too = quá, cũng. Khi nhấn, cả 3 đều đọc /tuː/.' },
        { t: 'spell', say: 'Please write your name.', s: ['Please ', '___', ' your name.'], opts: ['write', 'right'], a: 'write', bad: 'right', why: 'write = viết (w câm); right = đúng, bên phải. Cùng /raɪt/.' },
        { t: 'spell', say: "We'll meet in an hour.", s: ["We'll meet in an ", '___', '.'], opts: ['hour', 'our'], a: 'hour', bad: 'our', why: 'hour = giờ (h câm nên dùng "an"); our = của chúng tôi.' },
        { t: 'spell', say: "I don't know whether to go.", s: ["I don't know ", '___', ' to go.'], opts: ['weather', 'whether'], a: 'whether', bad: 'weather', why: 'whether = liệu; weather = thời tiết. Cùng /ˈweðə/.' }
      ] },
    { name: 'Trọng âm từ', titles: ['Ôn tập', '2 âm tiết: danh – động', '-tion, -ic, -ity', 'Họ từ photograph', 'Từ ghép', 'present, record', 'Kiểm tra chặng'],
      cards: [
        { h: 'Danh từ nhấn đầu, động từ nhấn sau', p: 'Quy tắc cho từ 2 âm tiết có cả 2 loại.', ex: [['present (món quà)', '/ˈpreznt/', 'ˈPREsent'], ['present (trình bày)', '/prɪˈzent/', 'preˈSENT'], ['record (danh từ)', '/ˈrekɔːd/', 'ˈREcord'], ['record (động từ)', '/rɪˈkɔːd/', 'reˈCORD']] },
        { h: 'Hậu tố kéo trọng âm', p: '-tion, -ic, -ity, -graphy: nhấn âm tiết ngay trước hậu tố.', ex: [['photograph', '/ˈfəʊtəɡrɑːf/', 'ˈPHOtograph'], ['photography', '/fəˈtɒɡrəfi/', 'phoˈTOgraphy'], ['photographic', '/ˌfəʊtəˈɡræfɪk/', 'photoˈGRAPHic'], ['information', '/ˌɪnfəˈmeɪʃn/', 'inforˈMAtion']] },
        { h: 'Từ ghép nhấn phần đầu', ex: [['bookshop', '/ˈbʊkʃɒp/', 'ˈBOOKshop'], ['classroom', '/ˈklɑːsruːm/', 'ˈCLASSroom']] }
      ],
      items: [
        { t: 'stress', w: 'photograph', syl: ['pho', 'to', 'graph'], a: 0, ipa: '/ˈfəʊtəɡrɑːf/', bad: 1, why: 'Từ gốc nhấn âm tiết đầu: ˈPHOtograph.' },
        { t: 'stress', w: 'photography', syl: ['pho', 'tog', 'ra', 'phy'], a: 1, ipa: '/fəˈtɒɡrəfi/', bad: 0, why: '-graphy kéo trọng âm về âm tiết ngay trước: phoˈTOgraphy.' },
        { t: 'stress', w: 'photographic', syl: ['pho', 'to', 'graph', 'ic'], a: 2, ipa: '/ˌfəʊtəˈɡræfɪk/', bad: 0, why: '-ic nhấn âm tiết ngay trước: photoˈGRAPHic.' },
        { t: 'stress', w: 'record (động từ)', syl: ['re', 'cord'], a: 1, ipa: '/rɪˈkɔːd/', bad: 0, why: 'Động từ 2 âm tiết thường nhấn sau: reˈCORD.' },
        { t: 'stress', w: 'record (danh từ)', syl: ['re', 'cord'], a: 0, ipa: '/ˈrekɔːd/', bad: 1, why: 'Danh từ 2 âm tiết thường nhấn đầu: ˈREcord.' },
        { t: 'stress', w: 'information', syl: ['in', 'for', 'ma', 'tion'], a: 2, ipa: '/ˌɪnfəˈmeɪʃn/', bad: 1, why: '-tion nhấn âm tiết ngay trước: inforˈMAtion.' },
        { t: 'stress', w: 'present (động từ)', syl: ['pre', 'sent'], a: 1, ipa: '/prɪˈzent/', bad: 0, why: 'Động từ trình bày nhấn sau: preˈSENT. Món quà: ˈPREsent.' },
        { t: 'stress', w: 'electricity', syl: ['e', 'lec', 'tri', 'ci', 'ty'], a: 2, ipa: '/ɪˌlekˈtrɪsəti/', bad: 1, why: '-ity nhấn âm tiết ngay trước: elecˈTRIcity.' }
      ] },
    { name: 'Âm trong câu', titles: ['Ôn tập', 'to, of, can', 'Schwa trong câu', 'Nối âm', 'Nuốt âm', 'Ngữ điệu câu hỏi', 'Kiểm tra chặng'],
      cards: [
        { h: 'Từ chức năng đọc yếu', p: 'to, of, can, a, the… không được nhấn thì nguyên âm thành /ə/.', ex: [['to', '/tə/', 'mạnh /tuː/'], ['of', '/əv/', 'mạnh /ɒv/'], ['can', '/kən/', 'mạnh /kæn/']] },
        { h: 'Nối âm', p: 'Phụ âm cuối nối sang nguyên âm đầu của từ sau.', ex: [['an apple', '/ən ˈæpl/', 'an‿apple'], ['pick it up', '/ˌpɪk ɪt ˈʌp/', 'pick‿it‿up']] },
        { h: 'Nuốt âm', p: '3 phụ âm liền nhau thì âm giữa hay bị bỏ.', ex: [['next day', '/ˌneks ˈdeɪ/', 'nex(t) day'], ['last night', '/ˌlɑːs ˈnaɪt/', 'las(t) night']] },
        { h: 'Ngữ điệu câu hỏi', p: 'Câu hỏi Có/Không lên giọng ở cuối; câu hỏi có từ để hỏi (what, where…) xuống giọng.', ex: [['Are you ready?', '↗', 'lên giọng'], ['Where are you from?', '↘', 'xuống giọng']] }
      ],
      items: [
        { t: 'weak', say: 'I can swim.', s: ['I ', '___', ' swim.'], opts: ['can', "can't"], a: 'can', bad: "can't", why: "can không nhấn đọc yếu /kən/; can't luôn giữ /kɑːnt/ và được nhấn." },
        { t: 'weak', count: true, say: 'a cup of tea', opts: ['1', '2', '3'], a: '2', bad: '3', why: 'a /ə/ và of /əv/ đọc yếu; cup, tea được nhấn.' },
        { t: 'weak', say: "I'd like a cup of coffee.", s: ["I'd like a cup ", '___', ' coffee.'], opts: ['of', 'off'], a: 'of', bad: 'off', why: 'of đọc yếu /əv/, nói nhanh còn /ə/; off /ɒf/ không đọc yếu.' },
        { t: 'weak', count: true, say: 'I want to go to the shop.', opts: ['1', '2', '3', '4'], a: '3', bad: '2', why: 'to /tə/ hai lần và the /ðə/ đọc yếu.' },
        { t: 'say', w: 'an apple', ipa: '/ən ˈæpl/', heard: 'a … apple', why: 'Nối n sang nguyên âm sau: an‿apple, không ngắt giữa hai từ.' },
        { t: 'weak', say: 'Where are you from?', s: ['Where ', '___', ' you from?'], opts: ['are', 'were'], a: 'are', bad: 'were', why: 'are không nhấn đọc yếu /ə/; were yếu là /wə/.' },
        { t: 'say', w: 'next day', ipa: '/ˌneks ˈdeɪ/', heard: 'next … day', why: 'Bỏ /t/ ở giữa 3 phụ âm: nex(t) day, đọc liền một hơi.' },
        { t: 'weak', say: 'I was tired.', s: ['I ', '___', ' tired.'], opts: ['was', 'is'], a: 'was', bad: 'is', why: 'was không nhấn đọc yếu /wəz/.' }
      ] }
  ];

  // ── Bước: id "s<chặng>-<số>". Chặng 1+ mở đầu bằng Ôn tập (câu sai chặng trước); cuối chặng = Kiểm tra chặng (trộn mọi dạng, không có thẻ luật). ──
  var STEPS = [], BYID = {};
  STAGES.forEach(function (g, k) {
    g.k = k;
    g.steps = g.titles.map(function (t, j) {
      var kind = j === g.titles.length - 1 ? 'check' : k > 0 && j === 0 ? 'review' : 'learn';
      var s = { id: 's' + k + '-' + (j + 1), k: k, j: j, no: j + 1, title: t, kind: kind, min: kind === 'check' ? 15 : kind === 'review' ? 10 : 12 };
      STEPS.push(s); BYID[s.id] = s; return s;
    });
  });
  var MIX = [0, 3, 6, 1, 4, 7, 2, 5];
  function lesson(s) {
    var g = STAGES[s.k];
    if (s.kind === 'check') return { cards: [], items: MIX.map(function (i) { return g.items[i]; }) };
    if (s.kind === 'review') return { cards: STAGES[s.k - 1].cards.slice(0, 2), items: STAGES[s.k - 1].items };
    return { cards: g.cards, items: g.items };
  }
  function stepName(s) { return s.kind === 'check' ? 'Kiểm tra chặng' : s.kind === 'review' ? 'Ôn tập' : 'Bước ' + s.no; }
  function stepFull(s) { return s.kind === 'learn' ? 'Bước ' + s.no + ' · ' + s.title : stepName(s); }
  function typesOf(s) { var seen = {}, out = []; lesson(s).items.forEach(function (it) { if (!seen[it.t]) { seen[it.t] = 1; out.push(TYPE[it.t]); } }); return out; }

  // ── Kịch bản: upto = bước hiện tại lúc đầu (mọi bước trước nó đã đạt) ──
  var SC = { new: { upto: 's0-1' }, mid: { upto: 's2-4' }, stagedone: { upto: 's0-7' } };
  function scnOf(q) { return SC[q.s] ? q.s : 'mid'; }
  function model(scn, q) {
    var cut = STEPS.indexOf(BYID[SC[scn].upto]), passed = st().get('passed:' + scn, {}), tried = st().get('tried:' + scn, {}), by = {}, cur = null;
    var list = STEPS.map(function (s, i) {
      var pct = i < cut ? 80 + (i * 7) % 21 : passed[s.id] != null ? passed[s.id] : q.just === s.id ? 88 : null;
      var x = { s: s, i: i, pct: pct, passed: pct != null, tried: tried[s.id] };
      by[s.id] = x; return x;
    });
    list.forEach(function (x) { if (!cur && !x.passed) { cur = x; x.vis = 'lit'; } else x.vis = cur ? 'locked' : 'done'; });
    var nPassed = list.filter(function (x) { return x.passed; }).length;
    var stagesDone = STAGES.filter(function (g) { return g.steps.every(function (s) { return by[s.id].passed; }); }).length;
    return { scn: scn, list: list, by: by, cur: cur, nPassed: nPassed, stagesDone: stagesDone };
  }
  function stageState(m, k) { var c = m.cur ? m.cur.s.k : STAGES.length; return k < c ? 'past' : k === c ? 'cur' : 'future'; }
  function stageDone(m, k) { return STAGES[k].steps.filter(function (s) { return m.by[s.id].passed; }).length; }
  // Bước tiếp theo cho Đường học F11 (mục "Phát âm: bước tiếp theo")
  EP.pronNext = function (scn) {
    if (!A) A = EP.api();
    var m = model(SC[scn] ? scn : 'mid', {}), s = m.cur ? m.cur.s : STEPS[STEPS.length - 1];
    return { id: s.id, label: 'Chặng ' + s.k + ' · ' + stepFull(s) };
  };

  // ══ Luyện thêm phát âm (Q35b): danh sách, không còn bản đồ riêng; bản đồ chính của Lộ trình đã có các bước Phát âm ══
  function listPage(q) {
    var m = model(scnOf(q), q), nextId = m.cur ? m.cur.s.id : null;
    var stagesDone = STAGES.filter(function (g, k) { return stageDone(m, k) === g.steps.length; }).length;
    var head = EP.listenTabs('pronunciation') + '<header class="pnl-head"><h1>Phát âm</h1><p class="pnl-sub">' + stagesDone + '/' + STAGES.length + ' chặng · ' + m.nPassed + '/' + STEPS.length + ' bước</p>' +
      (nextId ? '<a class="btn pri" href="#/ielts/pronunciation/step/' + nextId + '">' + ic('play', 16) + 'Làm bước tiếp</a>' : '') + '</header>';
    var rows = STAGES.map(function (g, k) {
      var ss = stageState(m, k), open = ss === 'cur';
      var steps = g.steps.map(function (st0) {
        var x = m.by[st0.id], lock = x.vis === 'locked', mark = x.passed ? ic('check', 16) : lock ? ic('lock', 14) : ic('play', 14);
        var inner = '<span class="pnl-m" aria-hidden="true">' + mark + '</span><span class="pnl-n">' + esc(stepFull(st0)) + '</span>' + (x.pct != null ? '<span class="pnl-p">' + x.pct + '%</span>' : '');
        return lock ? '<li><div class="pnl-s lock" aria-disabled="true">' + inner + '</div></li>' : '<li><a class="pnl-s" href="#/ielts/pronunciation/step/' + st0.id + '">' + inner + '</a></li>';
      }).join('');
      return '<details class="pnl-u card"' + (open ? ' open' : '') + '><summary><span class="pnl-ut"><small>Chặng ' + k + '</small><b>' + esc(g.name) + '</b></span><span class="pnl-c">' + stageDone(m, k) + '/' + g.steps.length + '</span>' + ic('chevd', 16) + '</summary><ul class="pnl-l">' + steps + '</ul></details>';
    }).join('');
    return '<div class="page pnl">' + head + '<div class="pnl-units">' + rows + '</div></div>';
  }

  // ══ Màn Lộ trình ══
  var ZIG = [0, 44, 72, 44, 0, -44, -72, -44];
  function wide() { return A.frame.clientWidth >= 1024; }
  function aria(x) {
    var s = x.s, v = { done: 'đã đạt ' + x.pct + '%', lit: 'bước hiện tại, bấm để xem', locked: 'đang khoá' }[x.vis];
    return 'Chặng ' + s.k + ' · ' + stepFull(s) + ': ' + v;
  }
  function selStage(q, m) { if (ui.unit == null) ui.unit = q.unit != null && q.unit !== '' ? clamp(+q.unit, 0, 7) : q.just && BYID[q.just] ? BYID[q.just].k : m.cur ? m.cur.s.k : 7; return ui.unit; }
  function picker(m, k) {
    var h = STAGES.map(function (g, i) {
      var ss = stageState(m, i), nd = stageDone(m, i);
      return '<li><button type="button" class="upk-i st-' + (ss === 'past' ? 'past' : ss) + (i === k ? ' on' : '') + '" data-act="pn:unitgo" data-u="' + i + '">' +
        '<span class="upk-d u-pn">' + ic(ss === 'past' ? 'check' : ss === 'cur' ? 'star' : 'lock', 14) + '</span>' +
        '<span class="upk-t"><b>Chặng ' + i + ' · ' + esc(g.name) + '</b><small>' + (ss === 'cur' ? 'Đang học' : ss === 'past' ? 'Đã xong' : 'Chưa mở') + '</small></span>' +
        '<span class="upk-n">' + nd + '/' + g.steps.length + '</span></button></li>';
    }).join('');
    return '<div class="upk" role="region" aria-label="Các chặng"><ul><li class="upk-g"><span>Lộ trình phát âm</span><small>8 chặng · ' + STEPS.length + ' bước</small></li>' + h + '</ul></div>';
  }
  function stepBody(m, x, panel) {
    var s = x.s, g = STAGES[s.k], L = lesson(s), nx = m.list[x.i + 1];
    var head = '<div class="rsh-h"><span class="rsh-ic ' + (s.kind === 'learn' ? 'uic u-pn' : 'k-a') + '">' + ic(x.vis === 'done' ? 'check' : s.kind === 'check' ? 'trophy' : s.kind === 'review' ? 'repeat' : 'star', 24) + '</span>' +
      '<div class="rsh-tt"><small>Chặng ' + s.k + ' · ' + esc(g.name) + '</small><h2 id="' + (panel ? 'pnp-t' : 'pnh-t') + '">' + esc(stepFull(s)) + '</h2></div>' +
      (panel ? '' : '<button type="button" class="ibtn" data-act="pn:close" data-id="' + s.id + '" aria-label="Đóng">' + ic('x', 20) + '</button>') + '</div>';
    var parts = '<ul class="pn-parts">' +
      (L.cards.length ? '<li>' + ic('bookopen', 16) + '<span><b>Thẻ luật</b> · ' + L.cards.length + ' thẻ' + (s.kind === 'review' ? ' nhắc lại' : '') + '</span></li>' : '') +
      '<li>' + ic('pen', 16) + '<span><b>Bài tập</b> · ' + L.items.length + ' câu' + (s.kind === 'review' ? ' sai của Chặng ' + (s.k - 1) : s.kind === 'check' ? ' trộn mọi dạng' : '') + '</span></li>' +
      '<li>' + ic('clock', 16) + '<span>Khoảng ' + s.min + ' phút</span></li></ul>' +
      '<p class="pn-types">' + typesOf(s).map(function (t) { return '<span class="chip mut">' + t + '</span>'; }).join('') + '</p>';
    var nxName = nx ? (nx.s.k !== s.k ? 'Chặng ' + nx.s.k : stepName(nx.s)) : null;
    var stat = x.vis === 'done' ? '<p class="pn-stat ok">' + ic('check', 16) + 'Đã đạt · tốt nhất ' + x.pct + '%</p>'
      : x.tried != null ? '<p class="pn-stat warn">' + ic('alert', 16) + 'Lần trước ' + x.tried + '% · cần từ 80%</p>'
      : '<p class="pn-stat">' + ic('target', 16) + 'Đạt từ 80% để mở ' + (nxName || 'hết lộ trình') + '</p>';
    var go = x.vis === 'done' ? btn('Làm lại', { kind: 'out', wide: true, icon: 'redo', act: 'pn:start', data: { id: s.id } }) : btn(x.tried != null ? 'Làm lại' : 'Bắt đầu', { kind: 'pri', wide: true, act: 'pn:start', data: { id: s.id } });
    var back = panel && m.cur && x !== m.cur ? btn('Về ' + stepName(m.cur.s), { kind: 'ghost', sm: true, icon: 'chevl', act: 'pn:cur' }) : '';
    return head + parts + stat + go + back;
  }
  function selX(m) { var x = ui.sheet ? (ui.sheet === 'cur' ? m.cur : m.by[ui.sheet]) : null; return x && x.vis !== 'locked' ? x : null; }
  function side(m) {
    var x = selX(m) || m.cur;
    var mist = m.scn === 'new' && !m.nPassed ? [] : ['through', 'think', 'sheep', 'laughs', 'hour', 'record'];
    return '<aside class="rside pn-side" aria-label="Bước, bảng âm và sổ lỗi">' +
      (x ? '<section class="rcard rstep" aria-labelledby="pnp-t">' + stepBody(m, x, true) + '</section>' : '') +
      '<section class="rcard"><div class="rch"><span class="pn-sic">' + ic('list', 20) + '</span><div><b>Bảng 44 âm</b><small>12 nguyên âm đơn · 8 nguyên âm đôi · 24 phụ âm</small></div></div>' +
        btn('Mở bảng', { kind: 'out', sm: true, href: '#/ielts/pronunciation/sounds' }) + '</section>' +
      '<section class="rcard"><div class="rch"><span class="pn-sic warn">' + ic('note', 20) + '</span><div><b>Sổ lỗi phát âm</b><small>' + (mist.length ? mist.length + ' từ · ôn ở bước Ôn tập đầu chặng sau' : 'Chưa có câu sai') + '</small></div></div>' +
        (mist.length ? '<p class="pn-types">' + mist.map(function (w) { return '<span class="chip mut">' + w + '</span>'; }).join('') + '</p>' : '') + '</section>' +
      '</aside>';
  }
  function topBar(m) {
    var c = m.cur ? m.cur.s : null, pct = Math.round(m.nPassed / STEPS.length * 100), g = c ? STAGES[c.k] : null;
    return '<div class="rtop"><div class="rtop-in">' +
      '<span class="pn-pos">' + (c ? '<b>Chặng ' + c.k + '</b> · ' + 'Bước ' + c.no + '/' + g.steps.length : '<b>Xong lộ trình</b>') + '</span>' +
      '<span class="rms"><span class="rms-t">' + m.stagesDone + '/8 chặng · ' + m.nPassed + '/' + STEPS.length + ' bước</span><span class="rbar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ lộ trình phát âm"><i style="width:' + Math.max(pct, 3) + '%"></i></span></span>' +
      '<a class="btn out sm pn-chart" href="#/ielts/pronunciation/sounds">' + ic('list', 16) + '<span>Bảng 44 âm</span></a>' +
      '</div></div>';
  }
  function pathPage(q) {
    var scn = scnOf(q), m = model(scn, q), k = selStage(q, m), g = STAGES[k], ss = stageState(m, k), xs = g.steps.map(function (s) { return m.by[s.id]; });
    var nd = stageDone(m, k), html = [], y = 56, pop = '', popY = 0;
    var selId = ui.sheet === 'cur' ? (m.cur && m.cur.s.id) : ui.sheet;
    var just = q.just && m.by[q.just] ? m.by[q.just] : null;
    var bn = '<div class="ubw"><div class="ubn u-pn' + (ss === 'future' ? ' fut' : '') + '">' +
      '<button type="button" class="ubn-a" data-act="pn:unitgo" data-u="' + (k - 1) + '" aria-label="Chặng trước"' + (k <= 0 ? ' disabled' : '') + '>' + ic('chevl', 20) + '</button>' +
      '<button type="button" class="ubn-m" data-act="pn:units" aria-expanded="' + !!ui.picker + '"><small>Chặng ' + k + ' · Phát âm</small><b>' + esc(g.name) + '</b>' +
      '<span>' + (ss === 'future' ? 'Chưa mở · ' + g.steps.length + ' bước' : nd + '/' + g.steps.length + ' bước' + (ss === 'past' ? ' · đã xong' : '')) + ic(ui.picker ? 'chevu' : 'chevd', 16) + '</span></button>' +
      '<button type="button" class="ubn-a" data-act="pn:unitgo" data-u="' + (k + 1) + '" aria-label="Chặng sau"' + (k >= 7 ? ' disabled' : '') + '>' + ic('chev', 20) + '</button></div>' +
      (ui.picker ? picker(m, k) : '') + '</div>';
    xs.forEach(function (x, i) {
      var s = x.s, lit = x.vis === 'lit', last = s.kind === 'check', rev = s.kind === 'review', xo = ZIG[i % ZIG.length];
      var icon = last ? 'trophy' : rev ? 'repeat' : x.vis === 'done' ? 'check' : x.vis === 'locked' ? 'lock' : 'star';
      var arrive = just && lit && x.i === just.i + 1;
      var cls = 'road-un st-' + x.vis + (lit ? ' lit' : '') + (last ? ' trophy' : '') + (rev ? ' review' : '') + (selId === s.id ? ' sel' : '') + (just === x ? ' just' : '') + (arrive ? ' arrive' : '');
      if (lit) y += 76;
      html.push('<button type="button" class="' + cls + '" style="top:' + y + 'px;left:calc(50% + ' + xo + 'px)" data-act="pn:node" data-id="' + s.id + '" aria-label="' + esc(aria(x)) + '">' +
        (lit ? '<span class="road-un-bub">' + (x.tried != null ? 'Làm lại' : 'Bắt đầu') + '<small>' + (x.tried != null ? 'Lần trước ' + x.tried + '%' : esc(s.kind === 'learn' ? s.title : s.min + ' phút')) + '</small></span>' : '') +
        '<span class="road-un-c">' + ic(icon, last ? 34 : 30) + '</span>' +
        (last ? '<span class="road-un-cap">Kiểm tra chặng</span>' : rev ? '<span class="road-un-cap">Ôn tập</span>' : '') + '</button>');
      if (selId === s.id && !wide() && x.vis !== 'locked') {
        popY = y + (lit ? 112 : 96) + (last || rev ? 30 : 0);
        pop = '<div class="upop" style="top:' + popY + 'px" role="dialog" aria-labelledby="pnh-t" tabindex="-1"><span class="upop-ar" style="left:calc(50% + ' + xo + 'px)"></span>' + stepBody(m, x, false) + '</div>';
      }
      y += last ? 150 : lit ? 120 : rev ? 124 : 92;
    });
    var done = ss === 'past' && just && just.s.k === k ? '<section class="rcard pn-sdone' + (q.rm ? '' : ' pop') + '"><span class="rres-ic ok">' + ic('trophy', 36) + '</span><h2>Xong Chặng ' + k + ' · ' + esc(g.name) + '</h2>' +
      '<p class="rmut">' + g.steps.length + '/' + g.steps.length + ' bước · trung bình ' + Math.round(xs.reduce(function (a, x) { return a + x.pct; }, 0) / xs.length) + '%</p>' +
      (k < 7 ? btn('Sang Chặng ' + (k + 1) + ' · ' + esc(STAGES[k + 1].name), { kind: 'pri', icon: 'chev', act: 'pn:unitgo', data: { u: k + 1 } }) : '') + '</section>' : '';
    var nx = k < 7 ? k + 1 : null;
    var foot = (nx != null ? '<div class="udiv"><span>Chặng ' + nx + ' · ' + esc(STAGES[nx].name) + '</span></div>' : '') + '<div class="rend">' +
      (nx != null ? '<button type="button" class="btn out" data-act="pn:unitgo" data-u="' + nx + '">' + (stageState(m, nx) === 'future' ? ic('lock', 16) + 'Xem trước chặng ' + nx : 'Xem chặng ' + nx) + '</button>' : '') +
      '<a class="btn ghost" href="#/ielts/pronunciation/sounds">' + ic('list', 16) + 'Bảng 44 âm</a></div>';
    return '<div class="pn-road' + (q.rm ? ' rm' : '') + '"><h1 class="sr">Lộ trình phát âm</h1>' + topBar(m) +
      '<div class="rwrap"><div class="rcol">' + bn + '<div class="umap u-pn' + (pop ? ' has-pop' : '') + '" style="height:' + Math.max(y + 10, popY + 470) + 'px">' + html.join('') +
      (pop ? '<div class="scrim upop-s" data-act="pn:close" data-id="' + ui.sheet + '"></div>' + pop : '') + '</div>' + done + foot + '</div>' + side(m) + '</div></div>';
  }

  // ══ Màn Bài: thẻ luật → bài tập → kết quả ══
  function letters(w) { return w.split(''); }
  function groupAns(it) { var off = 0, out = []; it.parts.forEach(function (p, i) { for (var j = 0; j < p[0].length; j++) { if (i === it.g) out.push(off + j); } off += p[0].length; }); return out; }
  function sameSet(a, b) { return a.length === b.length && a.every(function (v) { return b.indexOf(v) >= 0; }); }
  function blank() { return { sel: null, multi: {}, place: {}, pick: null, typed: '', rec: '' }; }
  function lsInit(s, q) {
    var L = lesson(s), n = L.items.length, i;
    var ls = { id: s.id, s: s, cards: L.cards, items: L.items, n: n, phase: L.cards.length ? 'cards' : 'ex', card: 0, queue: [], pos: 0, first: {}, a: blank(), checked: false, ok: null, saved: false };
    for (i = 0; i < n; i++) ls.queue.push(i);
    if (q.card) { ls.phase = 'cards'; ls.card = clamp(+q.card - 1, 0, Math.max(0, L.cards.length - 1)); }
    if (q.ex) {
      ls.phase = 'ex';
      var want = +q.ex - 1;
      for (i = 0; i < Math.min(want, n); i++) { ls.first[i] = i !== 1; }
      if (want > 1) ls.queue.push(1); // câu 2 sai → hiện lại cuối bài
      ls.pos = clamp(want, 0, ls.queue.length - 1);
      if (q.ans) answer(ls, q.ans === 'ok');
    }
    if (q.res) { ls.phase = 'res'; ls.saved = q.save !== '1';   // save=1: xem trước kết quả nhưng vẫn ghi tiến độ (dùng cho tools/demo-flow-practice.mjs)
      for (i = 0; i < n; i++) ls.first[i] = q.res === 'pass' ? i !== 1 : [1, 3, 4].indexOf(i) < 0; }
    return ls;
  }
  function curItem(ls) { return ls.items[ls.queue[ls.pos]]; }
  function ready(ls) {
    var it = curItem(ls), a = ls.a;
    if (it.t === 'group') return Object.keys(a.multi).some(function (k) { return a.multi[k]; });
    if (it.t === 'sort') return it.words.every(function (w, i) { return a.place[i] != null; });
    if (it.t === 'say') return false;
    if (it.typed) return !!a.typed.trim();
    return a.sel != null;
  }
  function isRight(it, a) {
    if (it.t === 'group') return sameSet(Object.keys(a.multi).filter(function (k) { return a.multi[k]; }).map(Number), groupAns(it));
    if (it.t === 'silent') return it.silent.indexOf(a.sel) >= 0;
    if (it.t === 'sort') return it.words.every(function (w, i) { return a.place[i] === w[1]; });
    if (it.t === 'say') return a.rec === 'ok';
    if (it.typed) return a.typed.trim().toLowerCase() === it.a;
    return a.sel === it.a;
  }
  function check(ls) {
    var it = curItem(ls), ok = isRight(it, ls.a);
    ls.checked = true; ls.ok = ok;
    if (ls.pos < ls.n) { ls.first[ls.queue[ls.pos]] = ok; if (!ok) ls.queue.push(ls.queue[ls.pos]); }
  }
  // Trả lời sẵn (xem trước trạng thái đúng / sai)
  function answer(ls, ok) {
    var it = curItem(ls), a = ls.a;
    if (it.t === 'group') { (ok ? groupAns(it) : it.bad).forEach(function (i) { a.multi[i] = true; }); }
    else if (it.t === 'sort') { it.words.forEach(function (w, i) { a.place[i] = !ok && it.bad[i] ? it.bad[i] : w[1]; }); }
    else if (it.t === 'say') a.rec = ok ? 'ok' : 'bad';
    else if (it.typed) a.typed = ok ? it.a : it.bad;
    else if (it.t === 'silent') a.sel = ok ? it.silent[0] : it.bad;
    else a.sel = ok ? it.a : it.bad;
    check(ls);
  }
  function score(ls) { var c = 0; for (var i = 0; i < ls.n; i++) if (ls.first[i]) c++; return { c: c, pct: Math.round(c / ls.n * 100) }; }

  function play(label, big) {
    return '<span class="pn-plays"><button type="button" class="pn-play' + (big ? '' : ' sm') + '" data-act="pn:play" aria-label="Nghe ' + esc(label) + '">' + ic('volume', big ? 32 : 22) + '</button>' +
      (big ? '<button type="button" class="pn-slow" data-act="pn:play" aria-label="Nghe chậm ' + esc(label) + '">0.75×</button>' : '') + '</span>';
  }
  function optBtn(v, label, sub, ls, it) {
    var on = ls.a.sel === v, cls = 'pn-o';
    if (ls.checked) cls += v === it.a ? ' ok' : on ? ' bad' : ' dim';
    return '<button type="button" class="' + cls + '" data-act="pn:pick" data-v="' + esc(v) + '" aria-pressed="' + on + '"' + (ls.checked ? ' disabled' : '') + '><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>';
  }
  function opts(it, ls, many) { return '<div class="pn-opts' + (it.opts.length === 2 ? ' two' : it.opts.length === 3 ? ' three' : '') + (many ? ' ipa' : '') + '">' + it.opts.map(function (o) { return Array.isArray(o) ? optBtn(o[0], o[0], o[1], ls, it) : optBtn(o, o, null, ls, it); }).join('') + '</div>'; }
  function sentence(it, ls, fill) {
    return '<p class="pn-sent">' + esc(it.s[0]) + (fill ? '<span class="pn-blank' + (ls.checked ? ' on' : '') + '">' + (ls.checked ? esc(it.a) : ls.a.sel ? esc(ls.a.sel) : '&nbsp;') + '</span>' : '<b>' + esc(it.s[1]) + '</b>') + esc(it.s[2]) + '</p>';
  }
  function prompt(it) {
    return { count: 'Từ này có mấy âm?', group: 'Chạm các chữ cùng đọc thành âm ' + (it.parts ? it.parts[it.g][1] : ''), silent: 'Chạm chữ câm (viết nhưng không đọc)',
      'hear-ipa': it.prompt, 'ipa-word': it.typed ? 'Gõ từ có phiên âm này' : 'Phiên âm này là từ nào?', 'word-ipa': 'Chọn phiên âm đúng', pair: 'Bạn nghe được từ nào?', sort: it.prompt,
      context: 'Từ gạch chân đọc thế nào?', spell: 'Nghe câu, chọn chữ đúng', stress: 'Chạm âm tiết được nhấn', weak: it.count ? 'Nghe cụm này: có mấy từ đọc yếu?' : 'Nghe câu, điền từ bị đọc yếu', say: 'Đọc to rồi để máy chấm' }[it.t];
  }
  function itemHtml(ls) {
    var it = curItem(ls), a = ls.a, ck = ls.checked, body = '';
    if (it.t === 'count') body = '<b class="pn-word">' + esc(it.w) + '</b>' + (ck ? '<span class="pn-ipa">' + it.ipa + '</span>' : '') + opts(it, ls);
    else if (it.t === 'group' || it.t === 'silent') {
      var ga = it.t === 'group' ? groupAns(it) : null;
      body = '<div class="pn-tiles" role="group" aria-label="Các chữ của ' + esc(it.w) + '">' + letters(it.w).map(function (ch, i) {
        var on = it.t === 'group' ? !!a.multi[i] : a.sel === i, cls = 'pn-l';
        if (ck) cls += it.t === 'group' ? (ga.indexOf(i) >= 0 ? ' ok' : on ? ' bad' : ' dim') : (it.silent.indexOf(i) >= 0 ? ' ok mute' : on ? ' bad' : ' dim');
        return '<button type="button" class="' + cls + '" data-act="pn:' + (it.t === 'group' ? 'tog' : 'pick') + '" data-v="' + i + '" aria-pressed="' + on + '"' + (ck ? ' disabled' : '') + '>' + ch + '</button>';
      }).join('') + '</div>';
      if (ck && it.t === 'group') body += '<div class="pn-split">' + it.parts.map(function (p, i) { return '<span class="pn-sp' + (i === it.g ? ' on' : '') + '"><b>' + p[0] + '</b><small>' + p[1] + '</small></span>'; }).join('') + '</div>';
      if (ck && it.t === 'silent') body += '<span class="pn-ipa">' + it.ipa + '</span>';
    }
    else if (it.t === 'hear-ipa') body = play('từ', true) + (ck ? '<span class="pn-reveal">' + esc(it.reveal) + '</span>' : '') + opts(it, ls, true);
    else if (it.t === 'ipa-word') {
      body = '<b class="pn-ipa big">' + it.ipa + '</b>' + (ck ? play(it.a) : '');
      if (it.typed) {
        var cls = 'inp pn-inp' + (ck ? (ls.ok ? ' ok' : ' bad') : '');
        body += '<label class="pn-typ"><span class="sr">Từ có phiên âm ' + it.ipa + '</span><input id="pn-typed" class="' + cls + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ từ tiếng Anh" value="' + esc(a.typed) + '"' + (ck ? ' disabled' : '') + '></label>';
      } else body += opts(it, ls);
    }
    else if (it.t === 'word-ipa') body = '<b class="pn-word">' + esc(it.w) + '</b>' + play(it.w) + opts(it, ls, true);
    else if (it.t === 'pair') body = play('từ', true) + opts(it, ls);
    else if (it.t === 'context') body = sentence(it, ls, false) + play('câu') + opts(it, ls, true);
    else if (it.t === 'spell') body = play('câu', true) + sentence(it, ls, true) + opts(it, ls);
    else if (it.t === 'weak') body = play(it.count ? 'cụm từ' : 'câu', true) + (it.count ? '<p class="pn-sent">' + esc(it.say) + '</p>' : sentence(it, ls, true)) + opts(it, ls);
    else if (it.t === 'stress') {
      body = '<b class="pn-hint">' + esc(it.w) + '</b><div class="pn-tiles syl" role="group" aria-label="Các âm tiết">' + it.syl.map(function (sy, i) {
        var on = a.sel === i, c = 'pn-l pn-syl';
        if (ck) c += i === it.a ? ' ok' : on ? ' bad' : ' dim';
        return '<button type="button" class="' + c + '" data-act="pn:pick" data-v="' + i + '" aria-pressed="' + on + '"' + (ck ? ' disabled' : '') + '>' + (ck && i === it.a ? sy.toUpperCase() : sy) + '</button>';
      }).join('<span class="pn-dot" aria-hidden="true">·</span>') + '</div>' + (ck ? '<span class="pn-ipa">' + it.ipa + '</span>' : '') + play(it.w.split(' (')[0]);
    }
    else if (it.t === 'sort') {
      var bank = it.words.map(function (w, i) { return a.place[i] == null ? '<button type="button" class="pn-chip" data-act="pn:spick" data-v="' + i + '" aria-pressed="' + (a.pick === i) + '">' + w[0] + '</button>' : ''; }).join('');
      body = '<div class="pn-bank" aria-label="Từ chưa xếp">' + (bank || (ck ? '' : '<span class="hint">Đã xếp hết · chạm từ trong rổ để lấy ra</span>')) + '</div><div class="pn-bins">' + it.bins.map(function (b) {
        var inside = it.words.map(function (w, i) {
          if (a.place[i] !== b) return '';
          var c = 'pn-chip in' + (ck ? (w[1] === b ? ' ok' : ' bad') : '');
          return '<button type="button" class="' + c + '" data-act="pn:sback" data-v="' + i + '"' + (ck ? ' disabled' : '') + '>' + w[0] + (ck && w[1] !== b ? '<small>→ /' + w[1] + '/</small>' : '') + '</button>';
        }).join('');
        return '<div class="pn-bin' + (a.pick != null && !ck ? ' can' : '') + '" role="button" tabindex="0" data-act="pn:bin" data-v="' + b + '" aria-label="Rổ /' + b + '/"><span class="pn-bin-h">/' + b + '/</span>' + inside + '</div>';
      }).join('') + '</div>';
    }
    else if (it.t === 'say') {
      var res = ck ? '' : a.rec === 'rec' ? 'Đang ghi · tự dừng khi bạn ngừng nói' : 'Bấm để ghi · tối đa 10 giây';
      body = '<b class="pn-word">' + esc(it.w) + '</b><span class="pn-ipa">' + it.ipa + '</span>' + btn('Nghe mẫu', { kind: 'out', sm: true, icon: 'volume', act: 'pn:play' }) +
        (ck ? '' : '<div class="pn-micw"><button type="button" class="pn-mic' + (a.rec === 'rec' ? ' on' : '') + '" data-act="pn:rec" aria-label="' + (a.rec === 'rec' ? 'Dừng ghi' : 'Ghi âm') + '">' + (a.rec === 'rec' ? '<span class="pn-stop"></span>' : ic('mic', 30)) + '</button><span class="hint">' + res + '</span></div>');
    }
    var replay = ls.pos >= ls.n;
    return '<section class="card pn-q"><div class="pn-qh"><span class="chip">' + TYPE[it.t] + '</span>' + (replay ? '<span class="chip warn">' + ic('repeat', 12) + 'Làm lại câu sai</span>' : '') + '</div>' +
      '<h2 class="pn-p">' + esc(prompt(it)) + '</h2><div class="pn-stage">' + body + '</div></section>';
  }
  function answerText(it, ls) {
    var a = ls.a;
    if (it.t === 'count') return it.a + ' âm ' + it.ipa;
    if (it.t === 'group') return it.parts[it.g][0].split('').join('·') + ' = ' + it.parts[it.g][1];
    if (it.t === 'silent') return 'chữ ' + it.silent.map(function (i) { return it.w[i]; }).join(', ') + ' · ' + it.ipa;
    if (it.t === 'sort') return it.words.filter(function (w, i) { return a.place[i] !== w[1]; }).map(function (w) { return w[0] + ' → /' + w[1] + '/'; }).join(' · ');
    if (it.t === 'stress') return it.syl.map(function (s, i) { return i === it.a ? s.toUpperCase() : s; }).join('·') + ' ' + it.ipa;
    if (it.t === 'say') return 'Máy nghe thành: ' + it.heard;
    if (it.t === 'pair') { var o = it.opts.filter(function (x) { return x[0] === it.a; })[0]; return it.a + ' ' + o[1]; }
    if (it.t === 'context') return it.s[1] + ' ' + it.a;
    if (it.t === 'ipa-word' && !it.typed) return it.a + ' ' + it.ipa;
    return it.a;
  }
  function footer(ls) {
    var it = ls.phase === 'ex' ? curItem(ls) : null;
    if (ls.phase === 'cards') {
      var last = ls.card >= ls.cards.length - 1, dots = '';
      for (var i = 0; i < ls.cards.length; i++) dots += '<i class="' + (i === ls.card ? 'on' : '') + '"></i>';
      return '<div class="pn-foot"><div class="pn-foot-in row"><div class="pn-cnav">' + A.ui.iconBtn('chevl', 'Thẻ trước', { act: ls.card ? 'pn:card' : 'app:noop', data: { d: -1 } }).replace('<button', '<button' + (ls.card ? '' : ' disabled')) +
        '<span class="pn-dots" aria-label="Thẻ ' + (ls.card + 1) + '/' + ls.cards.length + '">' + dots + '</span>' + A.ui.iconBtn('chev', 'Thẻ sau', { act: last ? 'pn:toex' : 'pn:card', data: { d: 1 } }) + '</div>' +
        btn(last ? 'Làm bài tập' : 'Tiếp', { kind: 'pri', icon: last ? 'pen' : null, act: last ? 'pn:toex' : 'pn:card', data: { d: 1 } }) + '</div></div>';
    }
    if (ls.phase !== 'ex') return '';
    if (!ls.checked) {
      if (it.t === 'say') return '<div class="pn-foot"><div class="pn-foot-in row"><span class="hint pn-fh">Không nói được lúc này?</span>' + btn('Bỏ qua câu này', { kind: 'ghost', act: 'pn:skip' }) + '</div></div>';
      return '<div class="pn-foot"><div class="pn-foot-in row"><span class="pn-fh"></span>' + btn('Kiểm tra', { kind: 'pri', act: 'pn:check', disabled: !ready(ls) }) + '</div></div>';
    }
    var ok = ls.ok, skipped = it.t === 'say' && ls.a.rec === 'skip';
    if (skipped) return '<div class="pn-foot bad"><div class="pn-foot-in row"><div class="pn-fb" role="status"><span class="pn-fi">' + ic('skip', 22) + '</span><div><b>Đã bỏ qua</b><p class="pn-ans">Tính là sai · câu này hiện lại cuối bài</p></div></div>' +
      btn(ls.pos + 1 >= ls.queue.length ? 'Xem kết quả' : 'Tiếp tục', { kind: 'pri', act: 'pn:next' }) + '</div></div>';
    return '<div class="pn-foot ' + (ok ? 'ok' : 'bad') + '"><div class="pn-foot-in row"><div class="pn-fb" role="status"><span class="pn-fi">' + ic(ok ? 'check' : 'x', 22) + '</span><div>' +
      '<b>' + (ok ? (it.t === 'say' ? 'Đạt · 86%' : 'Đúng rồi') : 'Chưa đúng') + '</b>' +
      (!ok || it.t === 'say' ? '<p class="pn-ans">' + (ok ? 'Máy nghe thành: ' + esc(it.w.split(' (')[0]) : (it.t === 'say' ? '' : 'Đáp án: ') + esc(answerText(it, ls))) + '</p>' : '') +
      '<p class="pn-why"><b>Vì sao:</b> ' + esc(it.why) + '</p></div></div>' +
      btn(ls.pos + 1 >= ls.queue.length ? 'Xem kết quả' : 'Tiếp tục', { kind: 'pri', act: 'pn:next' }) + '</div></div>';
  }
  function cardHtml(ls) {
    var c = ls.cards[ls.card];
    var split = c.split ? '<div class="pn-split">' + c.split.map(function (p) { return '<span class="pn-sp"><b>' + p[0] + '</b><small>' + p[1] + '</small></span>'; }).join('') + '</div>' : '';
    var ex = '<ul class="pn-exl">' + c.ex.map(function (e) {
      return '<li><button type="button" class="ibtn pn-pb" data-act="pn:play" aria-label="Nghe ' + esc(e[0]) + '">' + ic('volume', 20) + '</button><span class="pn-ew"><b>' + esc(e[0]) + '</b><span class="pn-i">' + e[1] + '</span></span>' + (e[2] ? '<small>' + esc(e[2]) + '</small>' : '') + '</li>';
    }).join('') + '</ul>';
    return '<section class="card pn-card" aria-roledescription="thẻ" aria-label="Thẻ luật ' + (ls.card + 1) + '/' + ls.cards.length + '"><small class="pn-cn">' + ic('bookopen', 14) + 'Thẻ luật ' + (ls.card + 1) + '/' + ls.cards.length + '</small><h2>' + esc(c.h) + '</h2>' +
      (c.p ? '<p class="pn-cp">' + esc(c.p) + '</p>' : '') + split + ex + '</section>' + (ls.cards.length > 1 ? '<p class="hint pn-swipe">Vuốt ngang để đổi thẻ</p>' : '');
  }
  function resultHtml(ls, q) {
    var s = ls.s, sc = score(ls), pass = sc.pct >= 80, m = model(scnOf(q), {}), x = m.by[s.id], nx = m.list[x.i + 1], fromRoad = q.from === 'road';
    var nxName = nx ? (nx.s.k !== s.k ? 'Chặng ' + nx.s.k : stepName(nx.s)) : 'hết lộ trình';
    var wrong = []; for (var i = 0; i < ls.n; i++) if (!ls.first[i]) wrong.push(ls.items[i]);
    var wl = wrong.map(function (it) {
      var key = it.w || it.say || it.ipa || '';
      return '<li class="pn-wr">' + A.ui.iconBtn('volume', 'Nghe lại ' + key, { act: 'pn:play' }) + '<div><b>' + esc(key) + '</b> <span class="chip mut">' + TYPE[it.t] + '</span>' +
        '<p>Đáp án: ' + esc(answerText(it, { a: blank() })) + '</p><small class="hint">' + esc(it.why) + '</small></div></li>';
    }).join('');
    var head = '<section class="card pn-res"><div class="cbody">' + A.ui.ring(sc.pct, 96) + '<h1>' + (pass ? 'Đạt' : 'Chưa đạt') + ' · ' + sc.c + '/' + ls.n + ' câu đúng</h1>' +
      '<p class="desc">Chặng ' + s.k + ' · ' + esc(stepFull(s)) + '</p>' +
      (pass ? '<p class="rres-goal ok">' + ic('award', 16) + 'Xong ' + stepName(s) + ' · Đã mở ' + nxName + '</p>' : '<p class="rres-goal">' + ic('target', 16) + 'Cần từ 80% để mở ' + nxName + '</p>') +
      (fromRoad && pass ? '<p class="rres-goal day">' + ic('Lộ trình', 16) + 'Xong mục Phát âm của Đường học</p>' : '') + '</div></section>';
    var list = wrong.length ? '<section class="card"><div class="chead"><div><h2>Câu sai · ' + wrong.length + '</h2><p class="desc">Đã ghi vào sổ lỗi, ôn lại ở bước Ôn tập đầu chặng sau.</p></div></div><div class="cbody"><ul class="pn-wl">' + wl + '</ul></div></section>' : '';
    var b = pass
      ? btn(fromRoad ? 'Về Lộ trình' : 'Tiếp tục', { kind: 'pri', icon: 'chev', act: 'pn:finish' }) + btn('Làm lại', { kind: 'out', icon: 'redo', act: 'pn:again' })
      : btn('Làm lại', { kind: 'pri', icon: 'redo', act: 'pn:again' }) + (ls.cards.length ? btn('Xem lại thẻ luật', { kind: 'out', icon: 'bookopen', act: 'pn:cards' }) : '') + btn(fromRoad ? 'Về Lộ trình' : 'Về lộ trình phát âm', { kind: 'ghost', act: 'pn:exit' });
    return head + list + '<div class="pn-rb">' + b + '</div>';
  }
  function stepPage(id, q) {
    var s = BYID[id];
    if (!s) return null;
    if (ui.lsHash !== location.hash || !ui.ls || ui.ls.id !== s.id) { ui.ls = lsInit(s, q); ui.lsHash = location.hash; }
    var ls = ui.ls, fromRoad = q.from === 'road', body, bar;
    if (ls.phase === 'cards') { body = cardHtml(ls); bar = { label: 'Thẻ ' + (ls.card + 1) + '/' + ls.cards.length, bar: 0 }; }
    else if (ls.phase === 'ex') {
      var rp = ls.pos >= ls.n;
      body = itemHtml(ls);
      bar = { label: rp ? 'Làm lại câu sai ' + (ls.pos - ls.n + 1) + '/' + (ls.queue.length - ls.n) : 'Câu ' + (ls.pos + 1) + '/' + ls.n, bar: Math.min(100, (Math.min(ls.pos, ls.n) + (ls.checked && !rp ? 1 : 0)) / ls.n * 100) };
    } else {
      if (!ls.saved) { ls.saved = true; save(ls, q); }
      body = resultHtml(ls, q); bar = { label: 'Kết quả', bar: 100 };
    }
    var html = A.ui.examFrame({ back: { label: fromRoad ? 'Lộ trình' : 'Phát âm', href: '#/ielts/pronunciation', act: 'pn:exit' }, title: 'Chặng ' + s.k + ' · ' + stepFull(s), q: bar, body: body });
    return html.slice(0, -6) + footer(ls) + '</div>';
  }
  function save(ls, q) {
    var scn = scnOf(q), sc = score(ls);
    if (sc.pct >= 80) { A.engine.progress.done('pron', ls.id, { score: sc.pct, xp: 15 }); var p = st().get('passed:' + scn, {}); p[ls.id] = Math.max(p[ls.id] || 0, sc.pct); st().set('passed:' + scn, p); var t = st().get('tried:' + scn, {}); delete t[ls.id]; st().set('tried:' + scn, t); }
    else { var t2 = st().get('tried:' + scn, {}); t2[ls.id] = sc.pct; st().set('tried:' + scn, t2); }
  }

  // ── Bộ định tuyến ──
  function route(p, q) {
    if (p[0] !== 'ielts' || p[1] !== 'pronunciation') return null;
    if (!p[2]) {
      if (location.hash !== ui.hash) { ui.hash = location.hash; ui.sheet = q.sheet || null; ui.unit = null; ui.picker = !!q.picker; }
      return { active: 'pronunciation', html: listPage(q) };
    }
    if (p[2] === 'step' && p[3]) {
      if (p[3] === 'next') { var nx = EP.pronNext(scnOf(q)).id, h = location.hash.replace(/^#/, ''); return { redirect: h.replace('/step/next', '/step/' + nx) }; }
      var html = stepPage(p[3], q);
      return html ? { full: true, active: 'pronunciation', html: html } : null;
    }
    return null;
  }
  function after(api) {
    A = api;
    var q = A.parse().q, h = location.hash, sc = A.$('.scroll', A.frame);
    var card = A.$('.pn-card', A.frame);
    if (card && !card.dataset.sw) { card.dataset.sw = '1'; swipe(card); }
    var typ = A.$('#pn-typed', A.frame);
    if (typ && !typ.dataset.on) {
      typ.dataset.on = '1';
      if (!ui.ls.checked && document.activeElement !== typ && ui.ls.a.typed === '') typ.focus({ preventScroll: true });
      typ.addEventListener('input', function () { ui.ls.a.typed = typ.value; var b = A.$('.pn-foot .btn.pri', A.frame); if (b) b.disabled = !typ.value.trim(); });
      typ.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && typ.value.trim()) { check(ui.ls); A.render(); } });
    }
    var rd = A.$('.pn-road', A.frame);
    if (!rd) return;
    var pk = A.$('.upk', A.frame), on = pk && A.$('.upk-i.on', pk);
    if (on && ui.pk !== ui.unit + ':' + h) { ui.pk = ui.unit + ':' + h; pk.scrollTop = Math.max(0, on.offsetTop - pk.clientHeight / 2 + on.offsetHeight / 2); }
    var tb0 = A.$('.rtop', A.frame);
    if (tb0) rd.style.setProperty('--rtop-h', tb0.offsetHeight + 'px');
    if (sc) rd.style.setProperty('--vh', sc.clientHeight + 'px');
    if (ui.sheet && !wide()) { var pb = A.$('.upop', A.frame); if (pb && !pb.contains(document.activeElement)) pb.focus({ preventScroll: true }); }
    if (sc && ui.scrolled !== h + ':' + ui.unit) {
      ui.scrolled = h + ':' + ui.unit;
      var tb = A.$('.rtop', A.frame), target = q.focus === 'top' ? null : A.$('.road-un.sel', A.frame) || A.$('.pn-sdone', A.frame) || A.$('.road-un.lit', A.frame) || A.$('.road-un.just', A.frame);
      // Nút hiện tại: chừa chỗ cho bong bóng "Bắt đầu" dưới thanh trên + dải chặng (dính)
      var ub = A.$('.ubw', A.frame), stuck = (tb ? tb.offsetHeight : 0) + (ub ? ub.offsetHeight : 0);
      var want = !target ? 0 : target.classList.contains('pn-sdone') ? sc.clientHeight * 0.3 : target.classList.contains('lit') ? Math.max(sc.clientHeight * 0.4, stuck + 120) : sc.clientHeight * 0.36;
      if (target) { var r = target.getBoundingClientRect(), s2 = sc.getBoundingClientRect(); sc.scrollTop += r.top - s2.top - want; } else sc.scrollTop = 0;
    }
    if (q.tap === 'locked' && ui.tapped !== h) { ui.tapped = h; var lk = A.$('.road-un.st-locked', A.frame); if (lk) setTimeout(function () { shake(lk); }, 250); }
    if (q.just && ui.toasted !== h) {
      ui.toasted = h;
      var m = model(scnOf(q), q), x = m.by[q.just];
      if (x) { var nx = m.list[x.i + 1]; A.toast('Xong ' + (x.s.kind === 'check' ? 'Chặng ' + x.s.k : stepName(x.s)), nx ? 'Đã mở ' + (nx.s.k !== x.s.k ? 'Chặng ' + nx.s.k : stepName(nx.s)) : 'Xong lộ trình phát âm', 'award'); }
    }
  }
  function swipe(el) {
    var x0 = null;
    el.addEventListener('pointerdown', function (ev) { x0 = ev.clientX; });
    el.addEventListener('pointerup', function (ev) {
      if (x0 == null) return; var dx = ev.clientX - x0; x0 = null;
      if (Math.abs(dx) < 50) return;
      var ls = ui.ls; ls.card = clamp(ls.card + (dx < 0 ? 1 : -1), 0, ls.cards.length - 1); A.render();
    });
  }
  function shake(el) {
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    var q = A.parse().q, m = model(scnOf(q), q);
    A.toast('Đạt ' + (m.cur ? stepName(m.cur.s) : 'bước trước') + ' để mở', 'Cần từ 80% đúng', 'lock');
  }
  function keepQ(q, extra) {
    var o = { s: q.s, rm: q.rm, from: q.from, node: q.node }, a = [];
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    Object.keys(o).forEach(function (k) { if (o[k] != null && o[k] !== '') a.push(k + '=' + encodeURIComponent(o[k])); });
    return a.length ? '?' + a.join('&') : '';
  }
  function act(a, el, api) {
    A = api;
    var q = A.parse().q, id = el && el.dataset ? el.dataset.id : null, ls = ui.ls;
    // Lộ trình
    if (a === 'node') { var m = model(scnOf(q), q), x = m.by[id]; if (!x) return; if (x.vis === 'locked') return shake(el); ui.sheet = id; return A.render(); }
    if (a === 'units') { ui.picker = !ui.picker; ui.pk = null; return A.render(); }
    if (a === 'unitgo') { ui.unit = clamp(+el.dataset.u, 0, 7); ui.picker = false; ui.sheet = null; return A.render(); }
    if (a === 'cur') { ui.sheet = null; return A.render(); }
    if (a === 'close') { ui.sheet = null; A.render(); var bk = A.$('.road-un[data-id="' + id + '"]', A.frame); if (bk) bk.focus(); return; }
    if (a === 'start') { ui.sheet = null; return A.go('/ielts/pronunciation/step/' + id + keepQ({ s: q.s, rm: q.rm })); }
    // Bài
    if (a === 'play') { el.classList.remove('playing'); void el.offsetWidth; el.classList.add('playing'); return; }
    if (a === 'exit') {
      if (q.from === 'road') return A.go('/ielts/plan' + keepQ({ s: q.s, rm: q.rm }));
      return A.go('/ielts/pronunciation' + keepQ({ s: q.s, rm: q.rm }));
    }
    if (!ls) return;
    if (a === 'card') { ls.card = clamp(ls.card + (+el.dataset.d || 1), 0, ls.cards.length - 1); return A.render(); }
    if (a === 'toex') { ls.phase = 'ex'; return A.render(); }
    if (a === 'cards') { ui.ls = lsInit(ls.s, {}); return A.render(); }
    var it = ls.phase === 'ex' ? curItem(ls) : null;
    if (a === 'pick' && !ls.checked) { var v = el.dataset.v; ls.a.sel = it.t === 'silent' || it.t === 'stress' ? +v : v; return A.render(); }
    if (a === 'tog' && !ls.checked) { ls.a.multi[el.dataset.v] = !ls.a.multi[el.dataset.v]; return A.render(); }
    if (a === 'spick' && !ls.checked) { var i = +el.dataset.v; ls.a.pick = ls.a.pick === i ? null : i; return A.render(); }
    if (a === 'bin' && !ls.checked) { if (ls.a.pick == null) return A.toast('Chạm 1 từ trước', 'rồi chạm rổ để xếp'); ls.a.place[ls.a.pick] = el.dataset.v; ls.a.pick = null; return A.render(); }
    if (a === 'sback' && !ls.checked) { delete ls.a.place[el.dataset.v]; return A.render(); }
    if (a === 'check') { if (ready(ls)) { check(ls); A.render(); } return; }
    if (a === 'rec') { if (ls.a.rec !== 'rec') { ls.a.rec = 'rec'; return A.render(); } ls.a.rec = 'ok'; check(ls); return A.render(); }
    if (a === 'skip') { ls.a.rec = 'skip'; check(ls); return A.render(); }
    if (a === 'next') {
      ls.pos++; ls.a = blank(); ls.checked = false; ls.ok = null;
      if (ls.pos >= ls.queue.length) ls.phase = 'res';
      A.render(); var sc = A.$('.ex-body', A.frame); if (sc) sc.scrollTop = 0; return;
    }
    if (a === 'again') { ui.ls = lsInit(ls.s, {}); ui.ls.phase = 'ex'; return A.render(); }
    if (a === 'finish') {
      if (q.from === 'road' && q.node) { var road = EP.modules.filter(function (mm) { return mm.id === 'road'; })[0]; if (road) return road.act('finish', { dataset: {} }, A); }
      return A.go('/ielts/pronunciation' + keepQ({ s: q.s, rm: q.rm }, { just: ls.id }));
    }
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && ui.sheet && document.querySelector('.pn-road .upop')) { var b = document.querySelector('.upop [data-act="pn:close"]'); if (b) b.click(); }
    if (ev.target && ev.target.classList && ev.target.classList.contains('pn-bin') && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ev.target.click(); }
  });

  // ── Danh sách màn (menu "Màn" của demo, ảnh chụp) ──
  var SCREENS = [
    ['#/ielts/pronunciation?s=new', 'Lộ trình · người mới (Chặng 0 · Bước 1)'],
    ['#/ielts/pronunciation?s=new&sheet=cur', 'Lộ trình · người mới · chi tiết bước'],
    ['#/ielts/pronunciation?s=mid', 'Lộ trình · giữa chặng (Chặng 2 · Bước 4)'],
    ['#/ielts/pronunciation?s=mid&sheet=cur', 'Lộ trình · chi tiết bước hiện tại'],
    ['#/ielts/pronunciation?s=mid&sheet=s2-2', 'Lộ trình · chi tiết bước đã đạt'],
    ['#/ielts/pronunciation?s=mid&picker=1&focus=top', 'Lộ trình · danh sách chặng'],
    ['#/ielts/pronunciation?s=mid&unit=4&focus=top', 'Lộ trình · xem trước chặng sau'],
    ['#/ielts/pronunciation?s=mid&tap=locked', 'Lộ trình · bấm bước khoá'],
    ['#/ielts/pronunciation?s=stagedone&just=s0-7', 'Lộ trình · vừa xong chặng'],
    ['#/ielts/pronunciation?s=new&just=s0-1', 'Lộ trình · vừa đạt bước → mở bước sau'],
    ['#/ielts/pronunciation/step/s0-1?s=new&card=1', 'Bài · thẻ luật 1 (chữ khác âm)'],
    ['#/ielts/pronunciation/step/s0-1?s=new&card=3', 'Bài · thẻ luật 3 (through: 7 chữ, 3 âm)'],
    ['#/ielts/pronunciation/step/s0-1?s=new&ex=1', 'Đếm âm · chưa trả lời'],
    ['#/ielts/pronunciation/step/s0-1?s=new&ex=1&ans=ok', 'Đếm âm · đúng'],
    ['#/ielts/pronunciation/step/s0-1?s=new&ex=1&ans=bad', 'Đếm âm · sai'],
    ['#/ielts/pronunciation/step/s0-1?s=new&ex=2&ans=ok', 'Gom chữ thành âm · đúng'],
    ['#/ielts/pronunciation/step/s0-1?s=new&ex=2&ans=bad', 'Gom chữ thành âm · sai'],
    ['#/ielts/pronunciation/step/s0-1?s=new&ex=3&ans=ok', 'Chạm chữ câm (know) · đúng'],
    ['#/ielts/pronunciation/step/s0-1?s=new&ex=4&ans=bad', 'Chạm chữ câm (lamb) · sai'],
    ['#/ielts/pronunciation/step/s1-2?ex=2&ans=ok', 'Nghe chọn âm · đúng'],
    ['#/ielts/pronunciation/step/s1-2?ex=2&ans=bad', 'Nghe chọn âm · sai'],
    ['#/ielts/pronunciation/step/s1-2?ex=1&ans=ok', 'Đọc phiên âm · đúng'],
    ['#/ielts/pronunciation/step/s1-2?ex=4&ans=bad', 'Đọc phiên âm (gõ từ) · sai'],
    ['#/ielts/pronunciation/step/s1-2?ex=3&ans=ok', 'Chọn phiên âm · đúng'],
    ['#/ielts/pronunciation/step/s1-2?ex=3&ans=bad', 'Chọn phiên âm · sai'],
    ['#/ielts/pronunciation/step/s2-4?ex=1&ans=ok', 'Nghe chọn từ · đúng'],
    ['#/ielts/pronunciation/step/s2-4?ex=3&ans=bad', 'Nghe chọn từ · sai'],
    ['#/ielts/pronunciation/step/s3-2?ex=1', 'Xếp vào rổ âm · đang xếp'],
    ['#/ielts/pronunciation/step/s3-2?ex=1&ans=ok', 'Xếp vào rổ âm · đúng'],
    ['#/ielts/pronunciation/step/s3-2?ex=1&ans=bad', 'Xếp vào rổ âm · sai (laughs)'],
    ['#/ielts/pronunciation/step/s4-2?ex=1&ans=ok', 'Đọc theo câu (read /red/) · đúng'],
    ['#/ielts/pronunciation/step/s4-2?ex=2&ans=bad', 'Đọc theo câu (read /riːd/) · sai'],
    ['#/ielts/pronunciation/step/s5-3?ex=1&ans=ok', "Nghe chọn chữ (they're) · đúng"],
    ['#/ielts/pronunciation/step/s5-3?ex=1&ans=bad', "Nghe chọn chữ (they're) · sai"],
    ['#/ielts/pronunciation/step/s6-4?ex=2&ans=ok', 'Chạm âm tiết nhấn (photography) · đúng'],
    ['#/ielts/pronunciation/step/s6-4?ex=4&ans=bad', 'Chạm âm tiết nhấn (record động từ) · sai'],
    ['#/ielts/pronunciation/step/s7-2?ex=1&ans=ok', 'Âm yếu (can) · đúng'],
    ['#/ielts/pronunciation/step/s7-2?ex=2&ans=bad', 'Âm yếu (đếm từ đọc yếu) · sai'],
    ['#/ielts/pronunciation/step/s2-4?ex=6', 'Đọc to · sẵn sàng'],
    ['#/ielts/pronunciation/step/s2-4?ex=6&ans=ok', 'Đọc to · đạt'],
    ['#/ielts/pronunciation/step/s2-4?ex=6&ans=bad', 'Đọc to · chưa đạt'],
    ['#/ielts/pronunciation/step/s0-1?s=new&ex=9', 'Làm lại câu sai cuối bài'],
    ['#/ielts/pronunciation/step/s0-1?s=new&res=pass', 'Kết quả · đạt (88%)'],
    ['#/ielts/pronunciation/step/s2-4?res=fail', 'Kết quả · chưa đạt (63%)'],
    ['#/ielts/pronunciation/step/s1-9?ex=1', 'Kiểm tra chặng · câu đầu (không có thẻ luật)'],
    ['#/ielts/pronunciation/sounds', 'Bảng 44 âm (F3, cột cách viết)'],
    ['#/ielts/pronunciation/sounds?family=diph', 'Bảng 44 âm · tab Nguyên âm đôi'],
    ['#/ielts/plan?s=mid&sheet=cur&full=1', 'Đường học · mục "Phát âm: bước tiếp theo" (cả trang)']
  ];
  EP.register({ id: ID, prefix: 'pn', sprint: 'S6', title: 'Lộ trình phát âm', screens: SCREENS,
    route: function (p, q, api) { A = api; return route(p, q); },
    act: act, after: after,
    reset: function () { var api = EP.api && EP.api(); if (api) api.store(ID).clear(); ui.ls = null; ui.lsHash = null; ui.sheet = null; ui.unit = null; } });
})();
