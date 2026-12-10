import type { Lesson } from "../../lesson-types";

export const listeningMapLessonVi: Lesson = {
  code: "ls-map",
  tab: "listening",
  title: "Dạng bản đồ trong Listening",
  description: "Theo dõi hướng đi và vị trí qua từ chỉ phương hướng.",
  level: "advanced",
  minutes: 17,
  criteria: ["listening"],
  goals: ["Nhận biết từ chỉ phương hướng", "Theo dõi vị trí khi nghe", "Xác định điểm xuất phát"],
  sections: [
    {
      id: "directions",
      title: "Từ chỉ phương hướng",
      steps: [
        {
          kind: "teach",
          id: "t1",
          text: "Dạng bản đồ nhờ bạn theo dõi người nói đi qua các địa điểm. Hãy nắm trước các từ chỉ vị trí:\n\n**opposite** (đối diện) · **next to** (bên cạnh) · **between** (ở giữa) · **behind** (phía sau) · **on your left/right** (bên trái/phải bạn) · **straight ahead** (thẳng phía trước)\n\nTrước khi nghe, nhìn bản đồ và xác định **điểm xuất phát** (entrance) và hướng bắc.",
          more: [
            'Người nói thường dùng "turn left/right", "go past", "at the end of" để dẫn đường.',
            'Chú ý "on your left" tính theo người đang đi, hãy tưởng tượng bạn đứng ở cổng vào.',
          ],
        },
        {
          kind: "choice",
          id: "c1",
          prompt: '"The café is opposite the library." Quán cà phê nằm ở đâu?',
          options: ["Cạnh thư viện", "Đối diện thư viện", "Phía sau thư viện"],
          answer: 1,
          hint: '"Opposite" là ở phía bên kia.',
          why: '"Opposite" nghĩa là đối diện.',
        },
        {
          kind: "short",
          id: "s1",
          prompt: 'Điền từ: "The gift shop is ___ the bank and the post office." (ở giữa hai nơi)',
          accepted: ["between"],
          hint: "Bắt đầu bằng chữ b.",
          why: "Đáp án: between (ở giữa hai địa điểm).",
        },
      ],
    },
    {
      id: "follow",
      title: "Theo dõi khi nghe",
      steps: [
        {
          kind: "teach",
          id: "t2",
          text: 'Khi nghe:\n\n**1.** Đặt ngón tay (hoặc bút) ở điểm xuất phát.\n**2.** Mỗi khi nghe động từ chuyển động (turn, go past), di chuyển theo.\n**3.** Đáp án thường là một địa điểm trên bản đồ có nhãn chữ cái; chờ người nói chốt vị trí rồi mới chọn.\n\nCẩn thận với bẫy tự sửa: "…on the left, sorry, on the right."',
        },
        {
          kind: "dictation",
          id: "d1",
          prompt: "Nghe câu rồi gõ lại đúng từng từ.",
          sentence: "Turn left at the end of the corridor and the gym is on your right.",
          hint: 'Chú ý "at the end of the corridor".',
          why: 'Câu đúng: "Turn left at the end of the corridor and the gym is on your right."',
        },
        {
          kind: "choice",
          id: "c2",
          prompt: 'Người nói: "The museum is on the left, sorry, on the right of the park." Đáp án cuối cùng?',
          options: ["Bên trái công viên", "Bên phải công viên", "Đối diện công viên"],
          answer: 1,
          hint: "Người nói đã tự sửa.",
          why: "Người nói tự sửa thành bên phải, nên lấy thông tin sau cùng.",
        },
      ],
    },
  ],
};
