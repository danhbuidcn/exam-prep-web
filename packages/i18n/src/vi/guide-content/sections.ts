import type { GuideSection } from "../../guide-types";

export const guideSectionsVi: GuideSection[] = [
  {
    id: "start",
    title: "Bắt đầu",
    lead: "Lần đầu vào, bạn trả lời khảo sát ngắn để app xếp bài đúng sức bạn.",
    steps: [
      "Khảo sát hỏi tên, mục đích học, loại IELTS (Academic hoặc General), band hiện tại và band mục tiêu.",
      'Bạn chọn số phút học mỗi ngày (từ 15 đến 240 phút). Con số này quyết định mục tiêu của vòng tròn "hôm nay".',
      "Khai band hiện tại càng thật, app càng xếp đúng điểm bắt đầu. Không nhớ band cũng được: app bắt đầu từ chặng đầu tiên.",
      'Làm xong khảo sát, màn "Lộ trình sẵn sàng" cho bạn thấy band mục tiêu và bấm vào học ngay.',
    ],
    tip: "Sau này muốn đổi band, số phút hay ngày thi: vào Cài đặt, không cần làm lại khảo sát.",
    links: [
      {
        label: "Mở Cài đặt",
        href: "/settings",
      },
    ],
  },
  {
    id: "today",
    title: "Hôm nay và Lộ trình 0 → 7.0",
    lead: 'Mỗi ngày bạn chỉ cần mở "Hôm nay": app đã chọn sẵn việc cần làm.',
    steps: [
      "Lộ trình đi từ con số 0 tới band 7.0, chia thành 364 ngày. Mỗi ngày có vài mục ngắn gồm từ vựng, phát âm và 4 kỹ năng.",
      "Làm xong 1 mục là tính ngày hôm đó đạt, chuỗi ngày học tăng thêm 1.",
      "Vòng tròn trên thanh trên cùng cho biết bạn đã được bao nhiêu điểm XP so với mục tiêu hôm nay.",
      "Học xong sớm, bạn vẫn làm tiếp được các mục khác trong ngày. Lỡ một ngày, bạn học tiếp từ chỗ đang dừng, không bị phạt.",
    ],
    tip: "Mỗi ngày học ít nhưng đều có ích hơn học dồn cuối tuần.",
    links: [
      {
        label: "Mở Hôm nay",
        href: "/ielts/plan",
      },
    ],
  },
  {
    id: "road",
    title: "Đường học theo tầng",
    lead: "Đường học cho bạn thấy mình đang ở đâu và bước kế tiếp là gì.",
    steps: [
      "Đường chia thành nhiều chặng. Mỗi chặng có một chủ đề và 10 bước: 8 bước học, 1 bước Ôn tập, 1 bước Kiểm tra chặng.",
      "Bấm nút sáng để vào đúng bài. Làm xong, app tự đưa bạn về đường.",
      "Phải xong hết các mục của một bước thì bước sau mới mở.",
      "Các chặng đầu (Tiền IELTS, Nền tảng) chưa có dạng đề IELTS: bạn học từ, ngữ pháp, phát âm, chính tả và viết câu trước. Các chặng sau mới luyện từng dạng đề.",
      "Kiểm tra chặng dùng để mở chặng tiếp theo. Điểm kiểm tra tính cả từng kỹ năng và số từ bạn đã thuộc.",
    ],
    tip: "Chưa qua kiểm tra chặng thì cứ ôn lại rồi làm lại, không giới hạn số lần.",
    links: [
      {
        label: "Mở Đường học",
        href: "/ielts/plan",
      },
    ],
  },
  {
    id: "vocab",
    title: "Từ vựng theo nhóm và gốc từ",
    lead: "Bạn học từ theo nhóm 6 đến 8 từ có liên quan, không học từng từ rời.",
    steps: [
      "Mỗi nhóm có một đoạn văn ngắn dùng đủ các từ trong nhóm, để bạn thấy từ dùng trong câu thế nào.",
      'Nhiều nhóm xếp theo gốc từ (ví dụ cùng gốc "pend"). Biết gốc và phần đầu, phần đuôi của từ, bạn tự đoán được nghĩa của từ mới.',
      "Mỗi từ có đủ nghĩa tiếng Việt, cách đọc, ví dụ, từ hay đi kèm và từ đồng nghĩa.",
      "Phần ôn dùng câu có ngữ cảnh. Từ bạn hay quên sẽ quay lại sớm hơn, từ bạn nhớ chắc sẽ cách xa dần.",
      "Gặp từ hay, bạn lưu lại để ôn riêng.",
    ],
    tip: "Nói to từ khi học. Đọc thành tiếng giúp nhớ lâu hơn chỉ nhìn.",
    links: [
      {
        label: "Mở Từ vựng",
        href: "/ielts/vocab",
      },
    ],
  },
  {
    id: "pron",
    title: "Phát âm: bảng âm và 8 chặng",
    lead: "Phát âm đi từ âm cơ bản tới nói cả câu, qua 8 chặng.",
    steps: [
      "Chặng đầu cho bạn nhận ra chữ và âm là hai việc khác nhau, rồi học bảng 44 âm (phiên âm IPA) của tiếng Anh Anh.",
      "Các chặng sau luyện cặp âm dễ nhầm, đuôi -s và -ed, một chữ đọc nhiều cách (read / read), nhiều chữ đọc cùng một cách, trọng âm và âm trong câu.",
      "Nghe mẫu, đọc theo rồi so lại. Phần chấm bằng giọng nói chỉ chạy khi bạn đã đồng ý trong Cài đặt, mục AI.",
    ],
    tip: "Học 10 phút mỗi ngày hiệu quả hơn học dài một buổi.",
    links: [
      {
        label: "Mở Phát âm",
        href: "/ielts/pronunciation",
      },
    ],
  },
  {
    id: "skills",
    title: "Đọc, Nghe, Viết, Nói và chấm bằng AI",
    lead: "Bốn kỹ năng đều có bài luyện và nhận xét sau khi làm.",
    steps: [
      "Đọc và Nghe: làm bài, nộp, xem đáp án và chỗ sai. Lỗi sai được ghi vào Nhật ký lỗi để bạn ôn lại.",
      "Viết và Nói: bạn nộp bài, AI chấm theo tiêu chí IELTS và nhận xét từng phần. Bài Nói cần bạn bật quyền dùng giọng nói.",
      "Mỗi người có số lượt chấm AI mỗi ngày (mặc định 80). Hết lượt thì chờ sang ngày mai.",
      "Nhận xét của AI là gợi ý để sửa bài, không phải điểm thi thật.",
      "Chính tả và Shadowing (nghe rồi nói đuổi theo) nằm trong mục Nghe & Nói.",
    ],
    tip: "Viết xong hãy đọc lại nhận xét và viết lại một lần, bạn tiến bộ nhanh hơn rất nhiều.",
    links: [
      {
        label: "Nhận xét",
        href: "/ielts/feedback",
      },
      {
        label: "Nhật ký lỗi",
        href: "/ielts/error-log",
      },
    ],
  },
  {
    id: "mock",
    title: "Đề thi thử",
    lead: "Đề thi thử giúp bạn biết mình đang ở band nào.",
    steps: [
      "Chọn đề đủ 4 kỹ năng hoặc từng kỹ năng riêng. Đồng hồ chạy như phòng thi thật.",
      "Nộp bài xong, app quy đổi điểm ra band và chỉ ra kỹ năng nào còn yếu.",
      "Nên làm đề thi thử sau khi đã qua kiểm tra chặng, để kết quả phản ánh đúng sức học.",
    ],
    tip: "Thi thử ở nơi yên tĩnh, không dừng giữa chừng, như thi thật.",
    links: [
      {
        label: "Mở Đề thi thử",
        href: "/ielts/mock-tests",
      },
    ],
  },
  {
    id: "account",
    title: "Cài đặt và Tài khoản",
    lead: "Hai nơi này giữ mọi thứ về cá nhân của bạn.",
    steps: [
      "Cài đặt, tab Học tập: band mục tiêu, ngày thi, phút học mỗi ngày, giờ nhắc, màu sáng hoặc tối, ngôn ngữ và làm lại bài kiểm tra đầu vào.",
      "Cài đặt, tab AI: xem số lượt chấm đã dùng và bật hoặc tắt quyền gửi giọng nói để chấm.",
      "Tài khoản: đổi mật khẩu, đọc Điều khoản và Chính sách bảo mật, xoá tài khoản.",
      "Xoá tài khoản là xoá vĩnh viễn toàn bộ dữ liệu học, không khôi phục được.",
    ],
    tip: "Đổi phút học mỗi ngày rồi bấm Lưu, vòng mục tiêu hôm nay đổi theo ngay.",
    links: [
      {
        label: "Mở Cài đặt",
        href: "/settings",
      },
      {
        label: "Mở Tài khoản",
        href: "/account",
      },
    ],
  },
  {
    id: "tips",
    title: "Mẹo học hiệu quả",
    lead: "Vài thói quen nhỏ giúp bạn tiến bộ đều.",
    steps: [
      "Học đều mỗi ngày, dù chỉ 15 phút. Giữ chuỗi ngày quan trọng hơn học dài một buổi.",
      "Ôn từ cũ trước khi học từ mới. Từ nào hay quên, app tự cho quay lại sớm.",
      "Mỗi lần sai, mở Nhật ký lỗi và xem lại nguyên nhân thay vì chỉ xem đáp án.",
      "Luyện Nói to thành tiếng. Đừng chỉ đọc thầm.",
      "Cuối mỗi chặng, làm Kiểm tra chặng rồi mới sang chặng sau.",
    ],
    tip: "",
    links: [],
  },
];
