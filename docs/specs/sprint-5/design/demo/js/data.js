/* Dữ liệu mẫu + menu + bản dịch EN (copy từ demo S4). S5: Lộ trình (slug plan) là mục đầu tiên, màn đường ở road.js. */
window.DATA = {
  // Ngày "hôm nay" cố định để số liệu demo luôn giống nhau.
  TODAY: '2026-11-18',

  DEVICES: {
    desktop: { w: 1440, h: 900, label: 'Máy tính · full cửa sổ' },
    tablet: { w: 768, h: 1024, label: 'Tablet · 768' },
    mobile: { w: 390, h: 844, label: 'Điện thoại · 390' }
  },

  NAV: {
    ielts: [
      ['Học tập', [
        ['plan', 'Lộ trình', 'Lộ trình', null, ['reading', 'listening', 'diagnostic', 'take']],
        ['dashboard', 'Tổng quan', 'Tổng quan', [['dashboard', 'Tổng quan'], ['stats', 'Thống kê']]],
        ['vocab', 'Từ vựng'],
        ['grammar', 'Ngữ pháp', 'Ngữ pháp', [['grammar', 'Ngữ pháp'], ['lessons', 'Bài học']]]
      ]],
      ['Luyện tập', [
        ['mock-tests', 'Đề thi thử', 'Đề thi thử', null, ['impromptu', 'writing', 'speaking']],
        ['dictation', 'Nghe & Nói', 'Chính tả', [['dictation', 'Chính tả'], ['shadowing', 'Shadowing'], ['pronunciation', 'Phát âm']]],
        ['feedback', 'Nhận xét & lỗi', 'Nhận xét', [['feedback', 'Nhận xét'], ['error-log', 'Nhật ký lỗi']], ['mistakes']]
      ]],
      ['Tiện ích', [
        ['samples', 'Thư viện', 'Bài mẫu', [['samples', 'Bài mẫu'], ['tools', 'Công cụ']]]
      ]]
    ],
    toeic: [
      ['Học tập', [
        ['dashboard', 'Tổng quan', 'Tổng quan', [['dashboard', 'Tổng quan'], ['stats', 'Thống kê']]],
        ['roadmap', 'Lộ trình', 'Lộ trình', [['roadmap', 'Lộ trình'], ['courses', 'Khoá học']]],
        ['vocab', 'Từ vựng'],
        ['grammar', 'Ngữ pháp']
      ]],
      ['Luyện tập', [
        ['mock-tests', 'Đề thi thử', 'Đề thi thử', [['mock-tests', 'Đề thi'], ['parts', 'Luyện Part']]],
        ['writing', 'Viết & Nói', 'Viết', [['writing', 'Viết'], ['speaking', 'Nói']]],
        ['dictation', 'Nghe & Nói', 'Chính tả', [['dictation', 'Chính tả'], ['shadowing', 'Shadowing'], ['pronunciation', 'Phát âm']]]
      ]]
    ]
  },

  // Danh sách màn cho ô "Màn" trên thanh công cụ.
  SCREENS: [
    ['#/ielts/plan?s=new', '1 · Người mới: Bước 1'],
    ['#/ielts/plan?s=mid', '2 · Giữa chặng: Bước 17 đang làm'],
    ['#/ielts/plan?s=done', '3 · Đạt hôm nay (1 mục)'],
    ['#/ielts/plan?s=stepdone&just=b24m3', '4 · Vừa xong bước → mở bước sau'],
    ['#/ielts/plan?s=mid&sheet=cur', '5 · Chi tiết bước (dưới nút / cột phải)'],
    ['#/ielts/plan?s=done&sheet=cur', '5b · Thẻ bước: đã đạt hôm nay'],
    ['#/ielts/plan?s=new&sheet=cur', '5c · Thẻ bước: người mới'],
    ['#/ielts/plan?s=mid&sheet=b23', '5d · Thẻ bước đã xong'],
    ['#/ielts/plan?s=mid&tap=locked', '6 · Bấm bước khoá'],
    ['#/ielts/plan?s=mid&just=b24m2', '7 · Vừa xong 1 mục (hiệu ứng)'],
    ['#/ielts/plan?s=mid&just=b24m2&rm=1', '7b · Vừa xong · giảm chuyển động'],
    ['#/ielts/plan?s=mid&picker=1&focus=top', '8 · Danh sách chặng (chọn chặng)'],
    ['#/ielts/plan?s=mid&unit=2', '8b · Chặng đã qua (Chặng 2)'],
    ['#/ielts/plan?s=mid&unit=4&focus=top', '9 · Xem trước chặng sau (Chặng 4)'],
    ['#/ielts/plan/week?s=mid', '10 · Dạng danh sách'],
    ['#/ielts/listening/cam15-t3?parts=3&from=road&node=b24m2&s=mid', '11 · Màn làm bài từ đường'],
    ['#/ielts/listening/cam15-t3?parts=3&from=road&node=b24m2&s=mid&step=result', '11b · Kết quả → Về Lộ trình']
  ],

  // Tài khoản mẫu (chỉ hiện trên thanh công cụ, không hiện trong app).
  DEMO_USER: { email: 'an@example.com', password: 'matkhau123', name: 'An' },

  SEED: {
    users: [{ email: 'an@example.com', password: 'matkhau123' }],
    session: 'an@example.com', // email đang đăng nhập (sẵn đăng nhập để link chia sẻ mở được ngay)
    onboarded: true,
    program: 'ielts',
    locale: 'vi',
    theme: 'system',         // system | light | dark
    name: 'An',
    xp: 860, streak: 6, badges: [],
    settings: {
      band: '7.0', skL: '7.5', skR: '7.5', skW: '6.5', skS: '6.5', module: 'academic', examDate: '2027-01-31', minutes: 120, days: 7,
      toeicScore: 750, toeicExam: '',
      tz: '+07', reminder: '20:00', pausedUntil: null, audio: false
    },
    ai: { used: 12, limit: 80 },
    survey: {}
  },

  TIMEZONES: [['+07', '(GMT+7) Hà Nội'], ['+09', '(GMT+9) Tokyo'], ['+08', '(GMT+8) Singapore'], ['+00', '(GMT+0) London'], ['-05', '(GMT−5) New York']],

  // Bản dịch EN. Chuỗi gốc tiếng Việt là khoá; thiếu thì giữ tiếng Việt.
  EN: {
    'Học tập': 'Learn', 'Luyện tập': 'Practice', 'Tiện ích': 'Tools',
    'Tổng quan': 'Overview', 'Gia sư AI': 'AI tutor', 'Lộ trình': 'Roadmap', 'Thống kê': 'Stats', 'Bài học': 'Lessons',
    'Ngữ pháp': 'Grammar', 'Từ vựng': 'Vocabulary', 'Đề thi thử': 'Mock tests', 'Nhận xét': 'Feedback', 'Nhật ký lỗi': 'Mistake log',
    'Chính tả': 'Dictation', 'Phát âm': 'Pronunciation', 'Công cụ': 'Tools', 'Bài mẫu': 'Samples', 'Khoá học': 'Courses',
    'Luyện Part': 'Part practice', 'Viết': 'Writing', 'Nói': 'Speaking',
    'Sắp có': 'Coming soon', 'Về Tổng quan': 'Back to Overview', 'Tính năng này đang được xây dựng.': 'This feature is being built.',
    'Cài đặt': 'Settings', 'Tài khoản': 'Account', 'Đăng xuất': 'Sign out', 'Cấp': 'Level', 'Mở menu': 'Open menu', 'Đóng menu': 'Close menu',
    'Mục tiêu': 'Goals', 'Điểm muốn đạt và thời gian học': 'Target score and study time',
    'Band tổng': 'Overall band', 'Nghe/Đọc +0.5, Viết/Nói −0.5': 'Listening/Reading +0.5, Writing/Speaking −0.5',
    'Loại IELTS': 'IELTS type', 'Ngày thi': 'Exam date', 'Chưa có lịch thì để trống': 'Leave empty if not booked',
    'Phút mỗi ngày': 'Minutes per day', 'Ngày mỗi tuần': 'Days per week', 'Điểm TOEIC mục tiêu': 'TOEIC target score',
    'Năm trước': 'Previous year', 'Năm sau': 'Next year', 'Tháng trước': 'Previous month', 'Tháng sau': 'Next month', 'Chọn tháng, năm': 'Choose month and year', 'Chọn ngày': 'Choose a date', 'Hôm nay': 'Today', 'Xoá': 'Clear',
    'Học tập & nhắc nhở': 'Study & reminders', 'Thời gian học, giờ nhắc và tạm nghỉ': 'Study time, reminders and breaks',
    'Múi giờ': 'Time zone', 'Giờ nhắc': 'Reminder time', 'Tạm dừng': 'Pause', 'Giữ chuỗi ngày học khi nghỉ': 'Keep your streak while on a break',
    '1 ngày': '1 day', '7 ngày': '7 days', '30 ngày': '30 days', 'Tiếp tục học': 'Resume',
    'Giao diện': 'Appearance', 'Màu nền và ngôn ngữ': 'Colors and language', 'Chế độ màu': 'Color mode',
    'Hệ thống': 'System', 'Sáng': 'Light', 'Tối': 'Dark', 'Ngôn ngữ': 'Language',
    'AI': 'AI', 'Chấm bài Viết, Nói và phát âm': 'Grades writing, speaking and pronunciation',
    'Lượt chấm AI hôm nay': 'AI grades today', 'Lượt mới vào 0 giờ mỗi ngày': 'Resets at midnight',
    'Gửi giọng nói để AI chấm phát âm': 'Send voice for pronunciation grading',
    'Bản ghi có thể được Google dùng để cải thiện dịch vụ': 'Google may use recordings to improve its service',
    'Tôi đồng ý với': 'I agree to the', 'và': 'and', 'Điều khoản sử dụng': 'Terms of Use', 'Chính sách bảo mật': 'Privacy Policy', 'không bắt buộc': 'optional',
    'Bạn cần đồng ý để tạo tài khoản': 'You need to agree to create an account', 'Quyền của bạn': 'Your rights', 'Dữ liệu cá nhân của bạn': 'Your personal data',
    'Xem': 'View', 'Tải dữ liệu về': 'Download my data', 'Tải về': 'Download', 'Xoá tài khoản': 'Delete account', 'Xoá tài khoản và toàn bộ dữ liệu?': 'Delete your account and all data?',
    'Không khôi phục được.': 'This cannot be undone.', 'Huỷ': 'Cancel', 'Xoá vĩnh viễn': 'Delete forever', 'Đã xoá tài khoản': 'Account deleted',
    'Đang chuẩn bị file dữ liệu của bạn': 'Preparing your data file', 'Về Tài khoản': 'Back to Account', 'Quay lại đăng ký': 'Back to sign up',
    'Bản nháp, cần người am hiểu pháp lý duyệt trước khi ra mắt': 'Draft. Needs legal review before launch',
    'Làm lại kiểm tra đầu vào': 'Retake placement test', 'Đo lại trình độ để cập nhật lộ trình': 'Re-measure your level to update the roadmap',
    'Kiểm tra đầu vào': 'Placement test', 'Khoảng 2 giờ, làm 4 kỹ năng': 'About 2 hours, all 4 skills', 'Làm lại': 'Retake',
    'Lưu': 'Save', 'Đã lưu': 'Saved', 'Có lỗi, xem dòng đỏ bên dưới ô': 'Please fix the fields in red',
    'Email đăng nhập và mật khẩu': 'Sign-in email and password', 'Email': 'Email', 'Dùng để đăng nhập': 'Used to sign in',
    'Đổi mật khẩu': 'Change password', 'Ít nhất 8 ký tự': 'At least 8 characters', 'Mật khẩu mới': 'New password',
    'Nhập lại mật khẩu mới': 'Repeat new password', 'Lưu mật khẩu': 'Save password', 'Đã đổi mật khẩu': 'Password changed',
    'Thoát khỏi thiết bị này': 'Sign out of this device',
    'Mật khẩu phải có ít nhất 8 ký tự': 'Password must have at least 8 characters', 'Mật khẩu nhập lại không khớp': 'Passwords do not match',
    'Đăng nhập': 'Sign in', 'Mật khẩu': 'Password', 'Quên mật khẩu?': 'Forgot password?', 'Tạo tài khoản': 'Create account',
    'Chưa có tài khoản?': 'No account yet?', 'Đã có tài khoản?': 'Have an account?', 'Nhập lại mật khẩu': 'Repeat password',
    'Email hoặc mật khẩu không đúng': 'Wrong email or password', 'Email đã được đăng ký': 'Email is already registered', 'Nhập email': 'Enter your email',
    'Quên mật khẩu': 'Forgot password', 'Gửi link đặt lại': 'Send reset link', 'Quay lại đăng nhập': 'Back to sign in',
    'Nhập email, mình gửi link để đặt mật khẩu mới.': 'Enter your email and we will send a reset link.',
    'Kiểm tra email': 'Check your email', 'Đặt mật khẩu mới': 'Set a new password',
    'Bước': 'Step', 'Tiếp tục': 'Continue', 'Quay lại': 'Back', 'Hoàn tất': 'Finish',
    'Hiện mật khẩu': 'Show password',
    'Mục tiêu IELTS': 'IELTS goals', 'Band muốn đạt, loại bài và ngày thi IELTS': 'Target band, test type and IELTS exam date',
    'Mục tiêu TOEIC': 'TOEIC goals', 'Điểm muốn đạt và ngày thi TOEIC': 'Target score and TOEIC exam date',
    'Đổi band tổng sẽ gợi ý lại từng kỹ năng': 'Changing it re-suggests each skill', 'Band từng kỹ năng': 'Band per skill',
    'Nghe': 'Listening', 'Đọc': 'Reading', 'Ngày thi IELTS': 'IELTS exam date', 'Ngày thi TOEIC': 'TOEIC exam date', 'Điểm mục tiêu': 'Target score'
  }
};
