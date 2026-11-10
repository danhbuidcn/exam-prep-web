/* Dữ liệu mẫu Sprint 4 cho demo. Danh sách màn lấy từ ../screens.md. */
(function () {
  'use strict';
  var D = window.DATA, T = D.S4 = {};
  D.SCREENS = (D.SCREENS || []).concat([
  [
    "#/ielts/mock-tests?tab=writing",
    "1. Writing · danh sách"
  ],
  [
    "#/ielts/mock-tests?tab=writing&pick=w1",
    "2. Writing · hộp phạm vi"
  ],
  [
    "#/ielts/mock-tests?tab=writing&by=type",
    "3. Writing · theo dạng"
  ],
  [
    "#/ielts/mock-tests?tab=speaking",
    "4. Speaking · danh sách"
  ],
  [
    "#/ielts/mock-tests?tab=speaking&pick=s1",
    "5. Speaking · hộp phạm vi"
  ],
  [
    "#/ielts/mock-tests?tab=writing&empty=1",
    "6. Danh sách · rỗng"
  ],
  [
    "#/ielts/mock-tests?tab=writing&quota=0",
    "7. Danh sách · hết lượt AI"
  ],
  [
    "#/ielts/writing/w1?task=1",
    "8. Task 1 · biểu đồ"
  ],
  [
    "#/ielts/writing/w2?task=1",
    "9. Task 1 · Map / Process"
  ],
  [
    "#/ielts/writing/w3?task=1",
    "10. Task 1 · Thư (General)"
  ],
  [
    "#/ielts/writing/w1?task=2",
    "11. Task 2"
  ],
  [
    "#/ielts/writing/w1",
    "12. Cả đề · 2 tab"
  ],
  [
    "#/ielts/writing/w1?time=low",
    "13. Còn 5 phút"
  ],
  [
    "#/ielts/writing/w1?task=1&time=over",
    "14. Luyện · hết giờ"
  ],
  [
    "#/ielts/writing/w1?task=2&short=1",
    "15. Dưới số từ tối thiểu"
  ],
  [
    "#/ielts/writing/w1?submit=1",
    "16. Nộp · task còn trống"
  ],
  [
    "#/ielts/writing/w1?exit=1",
    "17. Thoát · lưu nháp"
  ],
  [
    "#/ielts/writing/w1?offline=1",
    "18. Mất mạng"
  ],
  [
    "#/ielts/feedback/writing/f1",
    "19. Kết quả · xong"
  ],
  [
    "#/ielts/feedback/writing/f1?tab=grammar",
    "20. Phản hồi chi tiết"
  ],
  [
    "#/ielts/feedback/writing/f1?view=model",
    "21. Bài mẫu band 9"
  ],
  [
    "#/ielts/feedback/writing/f2",
    "22. Đang chấm"
  ],
  [
    "#/ielts/feedback/writing/f3",
    "23. Hết lượt / chưa có khoá"
  ],
  [
    "#/ielts/feedback/writing/f5",
    "24. Chấm lỗi"
  ],
  [
    "#/ielts/feedback/writing/f6",
    "25. Quá ngắn"
  ],
  [
    "#/ielts/feedback/writing/f7",
    "26. Cả đề · band chung"
  ],
  [
    "#/ielts/speaking/s1?mic=ask",
    "27. Xin quyền micro"
  ],
  [
    "#/ielts/speaking/s1?mic=denied",
    "28. Micro bị chặn"
  ],
  [
    "#/ielts/speaking/s1?parts=1",
    "29. Part 1"
  ],
  [
    "#/ielts/speaking/s1?parts=2",
    "30. Part 2 · chuẩn bị"
  ],
  [
    "#/ielts/speaking/s1?parts=2&rec=1",
    "31. Part 2 · đang nói"
  ],
  [
    "#/ielts/speaking/s1?parts=2&rec=done",
    "32. Part 2 · đã ghi"
  ],
  [
    "#/ielts/speaking/s1?parts=3",
    "33. Part 3"
  ],
  [
    "#/ielts/speaking/s1?parts=1&silent=1",
    "34. Không nghe thấy giọng"
  ],
  [
    "#/ielts/speaking/s1?parts=1&upload=err",
    "35. Tải lên lỗi"
  ],
  [
    "#/ielts/speaking/s1?parts=1&tts=err",
    "36. Giọng giám khảo lỗi"
  ],
  [
    "#/ielts/speaking/s1?exit=1",
    "37. Thoát · Tiếp tục"
  ],
  [
    "#/ielts/feedback/speaking/g1",
    "38. Kết quả · xong"
  ],
  [
    "#/ielts/feedback/speaking/g1?tab=fluency",
    "39. Fluency"
  ],
  [
    "#/ielts/feedback/speaking/g1?tab=pron",
    "40. Pronunciation"
  ],
  [
    "#/ielts/feedback/speaking/g1?tab=grammar",
    "41. Grammar"
  ],
  [
    "#/ielts/feedback/speaking/g1?tab=grammar&clean=1",
    "42. Grammar · không lỗi"
  ],
  [
    "#/ielts/feedback/speaking/g2",
    "43. Câu không chấm"
  ],
  [
    "#/ielts/feedback/speaking/g3",
    "44. Chờ nhận giọng"
  ],
  [
    "#/ielts/feedback/speaking/g4",
    "45. Không câu nào đủ chấm"
  ],
  [
    "#/ielts/feedback/speaking/g5",
    "46. Đang chấm · hết lượt · lỗi"
  ],
  [
    "#/ielts/feedback/writing/f1?card=1",
    "47. Thẻ lỗi câu"
  ],
  [
    "#/ielts/feedback/writing/f1?card=1&checked=1",
    "48. Kết quả kiểm tra"
  ],
  [
    "#/ielts/feedback/writing/f1?card=1&answer=1",
    "49. Xem đáp án"
  ],
  [
    "#/ielts/feedback/speaking/g1?card=1&say=1",
    "50. Nói lại cả câu"
  ],
  [
    "#/ielts/feedback/writing/f1?card=v1",
    "51. Thẻ từ vựng"
  ],
  [
    "#/ielts/feedback/writing/f1?card=1&quota=0",
    "52. Hết lượt AI"
  ],
  [
    "#/ielts/impromptu",
    "53. Sẵn sàng"
  ],
  [
    "#/ielts/impromptu?spin=done",
    "54. Đã quay"
  ],
  [
    "#/ielts/impromptu/run?part=1",
    "55. Part 1"
  ],
  [
    "#/ielts/impromptu/run?part=2",
    "56. Part 2"
  ],
  [
    "#/ielts/impromptu/run?part=3",
    "57. Part 3"
  ],
  [
    "#/ielts/impromptu?set=1",
    "58. Cài đặt"
  ],
  [
    "#/ielts/impromptu/history",
    "59. Lịch sử"
  ],
  [
    "#/ielts/impromptu/history?empty=1",
    "60. Lịch sử · rỗng"
  ],
  [
    "#/ielts/feedback",
    "61. Danh sách"
  ],
  [
    "#/ielts/feedback?empty=1",
    "62. Rỗng · bài mẫu"
  ],
  [
    "#/ielts/error-log?tab=ws",
    "63. Nhật ký lỗi · Viết & Nói"
  ],
  [
    "#/ielts/error-log?tab=ws&empty=1",
    "64. Lỗi lặp · rỗng"
  ]
].map(function (x) { return [x[0], 'S4 · ' + x[1]]; }));
})();
