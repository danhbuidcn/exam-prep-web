/**
 * Draft Terms of Use and Privacy Policy (Vietnamese). A lawyer must review them before launch.
 * A line starting with "• " is a bullet; the contact email is still a placeholder.
 */
export type LegalKind = "terms" | "privacy";
export type LegalDocument = { title: string; sections: { title: string; lines: string[] }[] };

export const LEGAL_UPDATED = "05/11/2026";

export const LEGAL: Record<LegalKind, LegalDocument> = {
  "privacy": {
    "title": "Chính sách bảo mật",
    "sections": [
      {
        "title": "Giới thiệu",
        "lines": [
          "Chính sách này nói rõ Exam Prep thu, dùng, lưu và chia sẻ dữ liệu cá nhân của bạn như thế nào. Chúng tôi làm theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.",
          "Khi tick đồng ý lúc đăng ký, bạn đồng ý với chính sách này. Dịch vụ dành cho người từ 16 tuổi trở lên."
        ]
      },
      {
        "title": "Dữ liệu chúng tôi thu",
        "lines": [
          "• Bạn cung cấp: email, mật khẩu (lưu dạng mã hoá, chúng tôi không đọc được), tên hiển thị, mục tiêu học, câu trả lời khảo sát, bài viết bạn nộp để chấm.",
          "• Phát sinh khi bạn học: đáp án đã chọn, điểm, tiến độ, điểm XP, chuỗi ngày học, số lượt dùng AI.",
          "• Giọng nói: chỉ khi bạn bật tính năng gửi giọng nói để chấm phát âm.",
          "• Kỹ thuật: địa chỉ IP, loại thiết bị và trình duyệt, nhật ký lỗi.",
          "Chúng tôi không thu dữ liệu cá nhân nhạy cảm (sức khoẻ, tôn giáo, chính trị…) và không thu dữ liệu thanh toán."
        ]
      },
      {
        "title": "Mục đích sử dụng",
        "lines": [
          "• Tạo và quản lý tài khoản, đăng nhập.",
          "• Lưu tiến độ, lập lộ trình, tính điểm.",
          "• Chấm bài Viết, Nói, phát âm bằng AI.",
          "• Gửi nhắc học vào giờ bạn chọn.",
          "• Sửa lỗi, giữ hệ thống an toàn, ngăn lạm dụng.",
          "Chúng tôi không dùng dữ liệu của bạn để quảng cáo và không bán cho ai."
        ]
      },
      {
        "title": "Cơ sở xử lý dữ liệu",
        "lines": [
          "• Sự đồng ý của bạn: khi đăng ký, và đồng ý riêng cho giọng nói.",
          "• Thực hiện dịch vụ bạn yêu cầu: lưu bài, chấm bài, nhắc học.",
          "• Nghĩa vụ pháp lý: khi cơ quan nhà nước có thẩm quyền yêu cầu theo luật."
        ]
      },
      {
        "title": "Giọng nói và AI",
        "lines": [
          "• Giọng nói chỉ được gửi đi khi bạn bật. Mặc định là tắt.",
          "• Bản ghi gửi tới Google để chấm phát âm. Google có thể dùng bản ghi để cải thiện dịch vụ của họ.",
          "• Bài viết bạn nộp cũng gửi tới AI của Google để chấm.",
          "• Bạn tắt được bất cứ lúc nào ở Cài đặt → AI. Tắt xong, các tính năng khác vẫn dùng bình thường.",
          "Nhận xét của AI có thể sai. Hãy coi đó là gợi ý."
        ]
      },
      {
        "title": "Bên nhận dữ liệu",
        "lines": [
          "• Supabase: lưu tài khoản và dữ liệu học.",
          "• Vercel: chạy ứng dụng.",
          "• Google: AI chấm bài và phát âm.",
          "Chúng tôi chỉ chia sẻ phần dữ liệu cần thiết cho từng việc. Chúng tôi chỉ tiết lộ cho cơ quan nhà nước khi có yêu cầu hợp pháp. Chúng tôi không công khai bài làm hay điểm của bạn."
        ]
      },
      {
        "title": "Lưu trữ và chuyển dữ liệu ra nước ngoài",
        "lines": [
          "Máy chủ của các bên nhận ở trên đặt ngoài Việt Nam (ví dụ Singapore). Dữ liệu của bạn vì vậy có thể được xử lý ở nước ngoài. Chúng tôi chỉ dùng nhà cung cấp có biện pháp bảo mật phù hợp và thực hiện các thủ tục chuyển dữ liệu ra nước ngoài theo luật Việt Nam."
        ]
      },
      {
        "title": "Thời gian lưu",
        "lines": [
          "Chúng tôi giữ dữ liệu đến khi bạn xoá tài khoản. Sau khi xoá, dữ liệu bị xoá khỏi hệ thống. Bản sao dự phòng của nhà cung cấp (nếu có) sẽ tự hết hạn sau một thời gian ngắn."
        ]
      },
      {
        "title": "Bảo mật",
        "lines": [
          "• Mật khẩu được mã hoá.",
          "• Kết nối qua HTTPS.",
          "• Mỗi người dùng chỉ đọc được dữ liệu của chính mình.",
          "Không hệ thống nào an toàn tuyệt đối. Nếu xảy ra sự cố lộ dữ liệu ảnh hưởng tới bạn, chúng tôi sẽ báo cho bạn và cơ quan có thẩm quyền theo quy định."
        ]
      },
      {
        "title": "Cookie và lưu trữ trên trình duyệt",
        "lines": [
          "Chúng tôi chỉ dùng cookie và bộ nhớ trình duyệt cần thiết để giữ đăng nhập, nhớ chế độ màu và ngôn ngữ. Chúng tôi không dùng cookie quảng cáo hay theo dõi bên thứ ba."
        ]
      },
      {
        "title": "Quyền của bạn",
        "lines": [
          "Theo luật, bạn có quyền: được biết về việc xử lý dữ liệu; đồng ý hoặc không đồng ý; xem; chỉnh sửa; yêu cầu cung cấp bản sao; yêu cầu hạn chế hoặc phản đối xử lý; yêu cầu xoá; rút lại đồng ý; khiếu nại, tố cáo, khởi kiện; yêu cầu bồi thường thiệt hại.",
          "• Sửa thông tin: trong Cài đặt.",
          "• Rút lại đồng ý giọng nói: Cài đặt → AI.",
          "• Xoá tài khoản và toàn bộ dữ liệu: Tài khoản → Quyền của bạn.",
          "• Các quyền còn lại: gửi email cho chúng tôi. Chúng tôi có thể cần xác minh bạn là chủ tài khoản.",
          "Rút lại đồng ý không ảnh hưởng đến việc xử lý đã làm trước đó. Nếu bạn rút lại đồng ý với chính sách này, chúng tôi không thể tiếp tục cung cấp dịch vụ và sẽ xoá tài khoản."
        ]
      },
      {
        "title": "Thay đổi chính sách",
        "lines": [
          "Khi chính sách đổi, chúng tôi cập nhật ngày ở đầu trang và báo cho bạn. Thay đổi lớn về mục đích hoặc bên nhận dữ liệu sẽ hỏi lại đồng ý của bạn."
        ]
      },
      {
        "title": "Liên hệ",
        "lines": [
          "Mọi câu hỏi, yêu cầu về dữ liệu cá nhân: danhbuidcn@gmail.com."
        ]
      }
    ]
  },
  "terms": {
    "title": "Điều khoản sử dụng",
    "sections": [
      {
        "title": "Chấp nhận điều khoản",
        "lines": [
          "Bằng việc tạo tài khoản hoặc dùng Exam Prep, bạn đồng ý với Điều khoản này và với Chính sách bảo mật. Nếu không đồng ý, vui lòng không dùng dịch vụ."
        ]
      },
      {
        "title": "Dịch vụ",
        "lines": [
          "Exam Prep là ứng dụng luyện thi IELTS và TOEIC cho cá nhân, hiện miễn phí. Chúng tôi không phải đơn vị tổ chức thi hay cấp chứng chỉ, và không cam kết điểm thi của bạn."
        ]
      },
      {
        "title": "Tài khoản của bạn",
        "lines": [
          "• Bạn từ 16 tuổi trở lên và cung cấp email thật của mình.",
          "• Bạn giữ kín mật khẩu và chịu trách nhiệm mọi hoạt động từ tài khoản.",
          "• Không mạo danh người khác. Không cho người khác dùng chung tài khoản.",
          "• Phát hiện ai dùng trái phép tài khoản, hãy đổi mật khẩu và báo cho chúng tôi."
        ]
      },
      {
        "title": "Nội dung bạn gửi",
        "lines": [
          "Bài viết, giọng nói và nội dung khác bạn gửi vẫn thuộc về bạn. Bạn cho chúng tôi quyền dùng nội dung đó chỉ để lưu, hiển thị cho bạn và gửi cho AI chấm điểm theo Chính sách bảo mật.",
          "Bạn cam kết có quyền với nội dung mình gửi và nội dung không vi phạm pháp luật Việt Nam, không xâm phạm quyền của người khác."
        ]
      },
      {
        "title": "Kết quả của AI",
        "lines": [
          "Điểm, nhận xét và gợi ý do AI đưa ra chỉ để tham khảo. AI có thể sai hoặc khác điểm thi thật. Bạn tự quyết định cách dùng kết quả."
        ]
      },
      {
        "title": "Quyền sở hữu của chúng tôi",
        "lines": [
          "Ứng dụng, giao diện, đề luyện tập, bài học và nội dung chúng tôi soạn thuộc về chúng tôi hoặc bên cấp phép. Một số nội dung đến từ nguồn mở hoặc bên thứ ba và theo giấy phép của họ. Bạn được dùng cho việc học cá nhân, không thương mại."
        ]
      },
      {
        "title": "Hành vi bị cấm",
        "lines": [
          "• Phá hoại, dò quét lỗ hổng hoặc làm quá tải hệ thống.",
          "• Dùng công cụ tự động để truy cập hoặc lấy dữ liệu hàng loạt.",
          "• Dịch ngược, sao chép, bán lại hoặc chia sẻ nội dung của ứng dụng.",
          "• Lạm dụng lượt chấm AI, cố vượt giới hạn lượt dùng.",
          "• Gửi nội dung vi phạm pháp luật, xúc phạm hoặc có mã độc."
        ]
      },
      {
        "title": "Nội dung và trang của bên thứ ba",
        "lines": [
          "Ứng dụng có thể dẫn tới bài đọc, âm thanh hoặc trang web của bên khác. Chúng tôi không kiểm soát và không chịu trách nhiệm về nội dung hay chính sách của họ."
        ]
      },
      {
        "title": "Khước từ bảo đảm",
        "lines": [
          "Dịch vụ được cung cấp \"nguyên trạng\" và \"sẵn có\". Chúng tôi cố gắng giữ dịch vụ ổn định và chính xác, nhưng không bảo đảm không lỗi, không gián đoạn hay luôn đúng."
        ]
      },
      {
        "title": "Giới hạn trách nhiệm",
        "lines": [
          "Trong phạm vi luật cho phép, chúng tôi không chịu trách nhiệm cho thiệt hại gián tiếp hoặc hệ quả, ví dụ mất dữ liệu do sự cố ngoài tầm kiểm soát hoặc kết quả thi không như mong đợi. Điều khoản này không loại trừ trách nhiệm mà pháp luật bắt buộc, kể cả quyền của người tiêu dùng và quyền về dữ liệu cá nhân của bạn."
        ]
      },
      {
        "title": "Tạm ngưng và chấm dứt",
        "lines": [
          "Bạn có thể xoá tài khoản bất cứ lúc nào ở Tài khoản → Quyền của bạn. Chúng tôi có thể tạm ngưng hoặc đóng tài khoản vi phạm Điều khoản này, và sẽ báo lý do khi có thể. Chúng tôi cũng có thể thay đổi hoặc ngừng một tính năng."
        ]
      },
      {
        "title": "Thay đổi điều khoản",
        "lines": [
          "Khi Điều khoản đổi, chúng tôi cập nhật ngày ở đầu trang và báo cho bạn. Thay đổi lớn sẽ hỏi lại sự đồng ý của bạn. Nếu bạn tiếp tục dùng sau khi đã được báo, thay đổi nhỏ được coi là bạn chấp nhận."
        ]
      },
      {
        "title": "Luật áp dụng và giải quyết tranh chấp",
        "lines": [
          "Điều khoản này theo pháp luật Việt Nam. Hai bên ưu tiên thương lượng. Không thương lượng được thì đưa ra Toà án có thẩm quyền tại Việt Nam."
        ]
      },
      {
        "title": "Liên hệ",
        "lines": [
          "Câu hỏi về Điều khoản: danhbuidcn@gmail.com."
        ]
      }
    ]
  }
};
