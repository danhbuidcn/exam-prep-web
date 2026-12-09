import type { GuideLocale } from "./guide-articles";

export type FaqItem = { q: string; a: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };

const vi: FaqGroup[] = [
  {
    id: "account",
    title: "Tài khoản và đăng nhập",
    items: [
      {
        q: "Tôi đăng ký tài khoản thế nào?",
        a: "Vào trang Đăng ký, nhập email và mật khẩu, tick đồng ý Điều khoản và Chính sách bảo mật rồi bấm Đăng ký. Sau đó bạn trả lời khảo sát ngắn để bắt đầu.",
      },
      {
        q: "Tôi quên mật khẩu thì làm sao?",
        a: 'Ở trang Đăng nhập, bấm "Quên mật khẩu", nhập email. App gửi thư cho bạn một đường dẫn để đặt mật khẩu mới.',
      },
      {
        q: "Đổi mật khẩu ở đâu?",
        a: "Vào menu người dùng (góc dưới thanh bên, hoặc nút Thêm trên điện thoại), chọn Tài khoản, rồi đổi mật khẩu ở phần Email và mật khẩu.",
      },
      {
        q: "Tôi muốn xoá tài khoản.",
        a: "Vào Tài khoản và bấm Xoá tài khoản. Xoá là vĩnh viễn: toàn bộ dữ liệu học của bạn mất và không khôi phục được, nên app sẽ hỏi lại để xác nhận.",
      },
      {
        q: "Làm sao đổi ngôn ngữ hoặc giao diện sáng, tối?",
        a: "Vào Cài đặt, tab Học tập. Bạn chọn tiếng Việt hoặc English, và màu sáng, tối hoặc theo máy.",
      },
      {
        q: "Tôi dùng được trên điện thoại không?",
        a: "Có. App chạy trên trình duyệt của điện thoại, máy tính bảng và máy tính, giao diện tự đổi theo kích thước màn hình.",
      },
    ],
  },
  {
    id: "learning",
    title: "Học và tiến độ",
    items: [
      { q: "Tôi nên học gì mỗi ngày?", a: "Mở Hôm nay. App đã chọn sẵn vài mục ngắn cho bạn. Làm xong là bạn đạt ngày đó." },
      {
        q: "Lộ trình 0 → 7.0 là gì?",
        a: "Là chuỗi 364 ngày học đi từ con số 0 đến band 7.0. Mỗi ngày có từ vựng, phát âm và các kỹ năng, xếp từ dễ đến khó.",
      },
      { q: "Tôi lỡ một ngày thì sao?", a: "Không bị phạt. Bạn học tiếp từ chỗ đang dừng. Chỉ có chuỗi ngày học liên tiếp bị ngắt." },
      {
        q: "Tại sao bước tiếp theo trên đường học bị khoá?",
        a: "Xong các mục bắt buộc của bước trước là bước sau mở ngay, không cần chờ sang ngày mới. Muốn đi nhanh hơn, chọn Tốc độ học 9 hoặc 6 tháng, hoặc bấm Thi vượt chặng.",
      },
      {
        q: "Tôi không qua Kiểm tra chặng thì sao?",
        a: "Bạn ôn lại rồi làm lại, không giới hạn số lần. Qua kiểm tra thì chặng tiếp theo mới mở.",
      },
      {
        q: "Tôi đổi band mục tiêu hoặc số phút học được không?",
        a: "Được. Vào Cài đặt, tab Học tập, sửa rồi bấm Lưu. Không cần làm lại khảo sát. Vòng mục tiêu hôm nay đổi theo ngay.",
      },
      {
        q: "XP và cấp độ để làm gì?",
        a: "XP là điểm bạn nhận khi hoàn thành bài, đủ XP thì lên cấp. Chúng chỉ giúp bạn thấy tiến bộ, không ảnh hưởng điểm band.",
      },
      {
        q: "Rời bài giữa chừng có mất bài không?",
        a: "Với bài Viết và Nói, chữ và câu đã làm được giữ lại, lần sau bạn tiếp tục. Chính tả cũng nhớ câu đang dừng.",
      },
    ],
  },
  {
    id: "ai",
    title: "Chấm AI và giới hạn lượt",
    items: [
      {
        q: "Mỗi ngày tôi có bao nhiêu lượt chấm AI?",
        a: "Mặc định 80 lượt mỗi ngày cho mỗi người. Bạn xem số lượt đã dùng ở Cài đặt, tab AI.",
      },
      { q: "Hết lượt thì sao?", a: "Bạn chờ sang ngày mai. Phần học không cần AI (từ vựng, ngữ pháp, Đọc, Nghe) vẫn dùng bình thường." },
      {
        q: "Điểm AI chấm có đúng như điểm thi thật không?",
        a: "Không. Nhận xét của AI là gợi ý để bạn sửa bài. Điểm thi thật do giám khảo quyết định.",
      },
      {
        q: "Bài Viết nộp rồi mà chưa thấy kết quả.",
        a: "Trang chấm tự cập nhật mỗi 15 giây, bạn đợi một chút. Bài đã nộp vẫn được lưu và xem lại được.",
      },
      { q: "App báo chưa cấu hình AI.", a: "Bài của bạn vẫn được lưu và sẽ được chấm sau khi quản trị viên bật AI ở Cài đặt → Quản trị." },
      { q: "Chấm lỗi có bị trừ lượt không?", a: "Nếu chấm chưa xong vì lỗi, lượt AI chưa bị trừ. Bạn thử lại." },
      {
        q: "Tôi không nói gì hoặc bỏ qua câu thì sao?",
        a: "Câu im lặng, quá ngắn hoặc bỏ qua không được chấm, nên không bị tính vào điểm.",
      },
    ],
  },
  {
    id: "audio",
    title: "Âm thanh và micro",
    items: [
      {
        q: "Bài Nói báo cần micro.",
        a: "Bấm biểu tượng ổ khoá cạnh địa chỉ trang trong Chrome, chọn Micro → Cho phép, rồi tải lại trang và bấm Thử lại.",
      },
      {
        q: "Trình duyệt không ghi âm được.",
        a: "Dùng Chrome bản mới. Một số trình duyệt cũ hoặc trình duyệt trong ứng dụng khác không cho ghi âm.",
      },
      {
        q: "Tại sao Phát âm không chấm bằng giọng nói?",
        a: "Chấm bằng giọng nói gửi âm thanh tới dịch vụ AI nên chỉ chạy khi bạn đã đồng ý. Bật trong Cài đặt, tab AI.",
      },
      {
        q: "Tôi rút lại sự đồng ý dùng giọng nói được không?",
        a: "Được, bất cứ lúc nào, cũng ở Cài đặt, tab AI. Phần học không cần giọng nói vẫn dùng bình thường.",
      },
      {
        q: "Không nghe thấy tiếng trong bài Nghe.",
        a: "Kiểm tra âm lượng máy và tai nghe, rồi tải lại trang. Nếu tab trình duyệt đang tắt tiếng thì bật lại.",
      },
      {
        q: "Tôi thêm audio riêng cho Shadowing được không?",
        a: "Được. Chọn tệp mp3, m4a, wav, ogg hoặc webm, tối đa 15 MB và dài tối đa 10 phút, rồi dán bản chép lời.",
      },
    ],
  },
  {
    id: "issues",
    title: "Lỗi thường gặp",
    items: [
      { q: "Trang chạy chậm hoặc không tải.", a: "Kiểm tra mạng, rồi tải lại trang. Nếu vẫn lỗi, đăng xuất và đăng nhập lại." },
      { q: "Tôi bị đưa về trang Đăng nhập.", a: "Phiên đăng nhập đã hết hạn. Đăng nhập lại, bạn sẽ về đúng trang đang mở." },
      {
        q: "Đề thi thử của tôi không có band và không có XP.",
        a: "Nếu bạn nộp lại cùng một đề trong 24 giờ, bài chỉ có điểm thô, không tính band và không cộng XP.",
      },
      { q: "Tôi xem đáp án rồi thì sao?", a: "Thẻ đó không còn tính XP nữa. Bạn vẫn xem được lời giải để học." },
      { q: "Không thấy TOEIC trong app.", a: "Bản này mới chỉ có IELTS. TOEIC sẽ có sau khi đủ các trang." },
      { q: "Tôi vừa sửa Cài đặt mà không thấy đổi.", a: "Nhớ bấm Lưu ở cuối phần đó. Nếu vẫn không đổi, tải lại trang." },
    ],
  },
  {
    id: "privacy",
    title: "Quyền riêng tư",
    items: [
      {
        q: "App lưu những gì của tôi?",
        a: "Email, hồ sơ học, kết quả bài làm, bài viết và bài nói bạn nộp. Xem đầy đủ trong Chính sách bảo mật.",
      },
      {
        q: "Giọng nói của tôi được dùng thế nào?",
        a: "Chỉ dùng để nhận giọng và chấm bài của bạn, và chỉ khi bạn đã đồng ý riêng trong Cài đặt, tab AI.",
      },
      { q: "Ai xem được bài làm của tôi?", a: "Chỉ bạn xem được dữ liệu học của mình. Audio bạn thêm vào Shadowing cũng chỉ bạn thấy." },
      {
        q: "Tôi muốn xoá dữ liệu.",
        a: "Xoá tài khoản ở trang Tài khoản sẽ xoá toàn bộ dữ liệu học vĩnh viễn. Tin nhắn Gia sư AI còn có thể xoá riêng khỏi máy bằng nút xoá hội thoại.",
      },
    ],
  },
];

const en: FaqGroup[] = [
  {
    id: "account",
    title: "Account and sign-in",
    items: [
      {
        q: "How do I sign up?",
        a: "Go to the Sign up page, enter your email and a password, tick the agreement to the Terms and Privacy Policy, and press Sign up. Then answer a short survey to begin.",
      },
      {
        q: "I forgot my password.",
        a: 'On the Sign in page press "Forgot password" and enter your email. The app emails you a link to set a new password.',
      },
      {
        q: "Where do I change my password?",
        a: "Open the user menu (bottom of the sidebar, or the More button on a phone), choose Account, and change it under Email and password.",
      },
      {
        q: "I want to delete my account.",
        a: "Open Account and press Delete account. Deleting is permanent: all your learning data is lost and cannot be restored, so the app asks you to confirm.",
      },
      {
        q: "How do I change the language or light/dark mode?",
        a: "Open Settings, Learning tab. Choose Tiếng Việt or English, and light, dark or follow-device colours.",
      },
      {
        q: "Can I use it on my phone?",
        a: "Yes. The app runs in the browser on phones, tablets and computers, and the layout adapts to the screen size.",
      },
    ],
  },
  {
    id: "learning",
    title: "Learning and progress",
    items: [
      {
        q: "What should I study every day?",
        a: "Open Today. The app has already picked a few short tasks. When you finish them you have reached that day.",
      },
      {
        q: "What is the 0 → 7.0 road?",
        a: "It is a 364-day plan that takes you from zero to band 7.0. Each day has vocabulary, pronunciation and the skills, ordered from easy to hard.",
      },
      {
        q: "What if I miss a day?",
        a: "There is no penalty. You continue from where you stopped. Only your streak of consecutive days is broken.",
      },
      {
        q: "Why is the next step on the road locked?",
        a: "Finish the required tasks of the previous step and the next one opens at once, no need to wait for a new day. To go faster, pick the 9- or 6-month pace, or take the unit exam.",
      },
      {
        q: "What if I do not pass the Stage check?",
        a: "Review and take it again, as many times as you like. The next stage opens once you pass.",
      },
      {
        q: "Can I change my target band or daily minutes?",
        a: "Yes. Open Settings, Learning tab, edit and press Save. You do not need to redo the survey. Today's goal ring updates right away.",
      },
      {
        q: "What are XP and levels for?",
        a: "XP are points you earn for finishing tasks; enough XP raises your level. They only show your progress and do not affect your band.",
      },
      {
        q: "Do I lose my work if I leave halfway?",
        a: "For Writing and Speaking, the text and answers you already made are kept and you continue next time. Dictation also remembers the sentence you stopped at.",
      },
    ],
  },
  {
    id: "ai",
    title: "AI grading and limits",
    items: [
      {
        q: "How many AI turns do I get each day?",
        a: "80 per person per day by default. You can see how many you used in Settings, AI tab.",
      },
      {
        q: "What happens when I run out?",
        a: "Wait until tomorrow. Parts that do not need AI (vocabulary, grammar, Reading, Listening) keep working.",
      },
      {
        q: "Is the AI score the same as a real exam score?",
        a: "No. The AI feedback is a hint to improve your work. Real exam scores are decided by examiners.",
      },
      {
        q: "I submitted Writing but see no result yet.",
        a: "The grading page refreshes every 15 seconds, so wait a moment. Your submission is saved and you can view it again.",
      },
      {
        q: "The app says AI is not set up.",
        a: "Your work is still saved and will be graded once an admin turns AI on in Settings → Admin.",
      },
      {
        q: "Does a failed grading use up a turn?",
        a: "If grading did not finish because of an error, the AI turn is not deducted. Try again.",
      },
      {
        q: "What if I say nothing or skip a question?",
        a: "Silent, too short or skipped answers are not graded, so they do not count toward your score.",
      },
    ],
  },
  {
    id: "audio",
    title: "Audio and microphone",
    items: [
      {
        q: "Speaking says it needs the microphone.",
        a: "Click the lock icon next to the page address in Chrome, choose Microphone → Allow, then reload the page and press Try again.",
      },
      {
        q: "My browser cannot record.",
        a: "Use an up-to-date Chrome. Some older browsers, or browsers inside other apps, do not allow recording.",
      },
      {
        q: "Why is pronunciation not graded by voice?",
        a: "Voice grading sends audio to an AI service, so it only runs after you agree. Turn it on in Settings, AI tab.",
      },
      {
        q: "Can I withdraw my voice consent?",
        a: "Yes, at any time, in Settings, AI tab. Parts that do not need your voice keep working.",
      },
      {
        q: "I hear no sound in a Listening task.",
        a: "Check the volume and your headphones, then reload the page. If the browser tab is muted, unmute it.",
      },
      {
        q: "Can I add my own audio to Shadowing?",
        a: "Yes. Choose an mp3, m4a, wav, ogg or webm file of up to 15 MB and 10 minutes, then paste its transcript.",
      },
    ],
  },
  {
    id: "issues",
    title: "Common problems",
    items: [
      { q: "A page is slow or does not load.", a: "Check your connection and reload. If it still fails, sign out and sign in again." },
      { q: "I was sent back to the Sign in page.", a: "Your session expired. Sign in again and you return to the page you had open." },
      {
        q: "My mock test has no band and no XP.",
        a: "If you submit the same test again within 24 hours, you only get a raw score, with no band and no XP.",
      },
      { q: "What if I looked at the answer?", a: "That card no longer earns XP. You can still read the explanation to learn from it." },
      { q: "I cannot find TOEIC in the app.", a: "This version has IELTS only. TOEIC will come once its pages are complete." },
      {
        q: "I changed Settings but nothing changed.",
        a: "Remember to press Save at the end of that section. If it still does not change, reload the page.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy",
    items: [
      {
        q: "What does the app store about me?",
        a: "Your email, learning profile, task results, and the writing and speaking you submit. Read the Privacy Policy for the full list.",
      },
      {
        q: "How is my voice used?",
        a: "Only to recognise and grade your speech, and only after you gave separate consent in Settings, AI tab.",
      },
      { q: "Who can see my work?", a: "Only you can see your learning data. Audio you add to Shadowing is private to you as well." },
      {
        q: "I want my data deleted.",
        a: "Deleting your account on the Account page permanently removes all your learning data. AI Tutor messages can also be cleared from your device with the clear button.",
      },
    ],
  },
];

export function faqGroups(locale: GuideLocale): FaqGroup[] {
  return locale === "en" ? en : vi;
}
