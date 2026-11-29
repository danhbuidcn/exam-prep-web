/* Dữ liệu mẫu DÙNG CHUNG cho mọi màn: ngày hôm nay cố định, thiết bị, menu, người dùng mẫu, bản dịch EN của menu.
   Dữ liệu riêng của 1 phân hệ (đề, từ, bài viết…) để trong file module `js/screens/<module>.js` của phân hệ đó, không thêm vào đây.
   Phạm vi mockup: IELTS (TOEIC để sau, decisions 2026-11-11). */
window.DATA = {
  // Ngày "hôm nay" cố định để số liệu demo luôn giống nhau.
  TODAY: '2026-11-18',

  DEVICES: {
    desktop: { w: 1440, h: 900, label: 'Máy tính · full cửa sổ' },
    wide: { w: 1920, h: 1080, label: 'Máy tính rộng · 1920' },
    tablet: { w: 768, h: 1024, label: 'Tablet · 768' },
    mobile: { w: 390, h: 844, label: 'Điện thoại · 390' }
  },

  // Menu IELTS. Mục = [slug, nhãn, icon, [[slug, nhãn]…] (dải tab nhóm), [slug phụ thuộc mục này]…]
  NAV: [
    ['Học tập', [
      ['plan', 'Lộ trình', 'Lộ trình', null, ['reading', 'listening', 'diagnostic', 'take']],
      ['dashboard', 'Tổng quan', 'Tổng quan', [['dashboard', 'Tổng quan'], ['stats', 'Thống kê']]],
      ['vocab', 'Từ vựng'],
      ['grammar', 'Ngữ pháp', 'Ngữ pháp', [['grammar', 'Ngữ pháp'], ['lessons', 'Bài học']]]
    ]],
    ['Luyện tập', [
      ['mock-tests', 'Đề thi thử', 'Đề thi thử', null, ['impromptu', 'writing', 'speaking', 'exam']],
      ['dictation', 'Nghe & Nói', 'Chính tả', [['dictation', 'Chính tả'], ['shadowing', 'Shadowing'], ['pronunciation', 'Phát âm']]],
      ['feedback', 'Nhận xét & lỗi', 'Nhận xét', [['feedback', 'Nhận xét'], ['error-log', 'Nhật ký lỗi']], ['mistakes']]
    ]],
    ['Tiện ích', [
      ['samples', 'Thư viện', 'Bài mẫu', [['samples', 'Bài mẫu'], ['tools', 'Công cụ']]]
    ]]
  ],
  // 4 tab của thanh dưới (điện thoại, tablet); mục còn lại nằm trong sheet "Thêm".
  TABS: [['plan', 'Lộ trình'], ['dashboard', 'Tổng quan'], ['mock-tests', 'Đề thi thử'], ['vocab', 'Từ vựng']],

  // Người dùng mẫu (đã đăng nhập). Màn đăng nhập/đăng ký của S1 tự quản phần của nó.
  USER: { name: 'An', email: 'an@example.com', password: 'matkhau123', xp: 860, streak: 6, goal: 'Band 7.0', band: '6.0' },

  // Bản dịch EN (khoá = chuỗi tiếng Việt). Module thêm khoá của mình bằng Object.assign(DATA.EN, {...}).
  EN: {
    'Học tập': 'Learn', 'Luyện tập': 'Practice', 'Tiện ích': 'Tools',
    'Tổng quan': 'Overview', 'Hôm nay': 'Today', 'Lộ trình': 'Roadmap', 'Thống kê': 'Stats', 'Bài học': 'Lessons',
    'Ngữ pháp': 'Grammar', 'Từ vựng': 'Vocabulary', 'Đề thi thử': 'Mock tests', 'Nhận xét': 'Feedback', 'Nhật ký lỗi': 'Mistake log',
    'Nghe & Nói': 'Listening & Speaking', 'Nhận xét & lỗi': 'Feedback & mistakes', 'Thư viện': 'Library',
    'Chính tả': 'Dictation', 'Phát âm': 'Pronunciation', 'Công cụ': 'Tools', 'Bài mẫu': 'Samples',
    'Sắp có': 'Coming soon', 'Tính năng này đang được xây dựng.': 'This feature is being built.',
    'Cài đặt': 'Settings', 'Tài khoản': 'Account', 'Đăng xuất': 'Sign out', 'Cấp': 'Level', 'Thêm': 'More', 'Tất cả mục': 'All items',
    'Quay lại': 'Back', 'Đóng': 'Close', 'Huỷ': 'Cancel', 'Xong': 'Done', 'Lưu': 'Save', 'Thử lại': 'Retry'
  }
};
