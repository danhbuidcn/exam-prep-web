import type { FaqGroup } from "../../guide-types";

export const guideFaqVi: FaqGroup[] = [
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
      {
        q: "App báo cần thêm API key để dùng AI.",
        a: "Vào Cài đặt → Quản lý API key, thêm key của bạn (Gemini, OpenAI, Claude hoặc dịch vụ khác). Bài đã nộp vẫn được lưu và sẽ được chấm sau khi bạn thêm key.",
      },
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
