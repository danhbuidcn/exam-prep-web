import type { GuideContent } from "../../guide-types";
import { guideFaqVi } from "./faq";
import { guideMoreSectionsVi } from "./more-sections";
import { guideSectionsVi } from "./sections";

export const guideContentVi: GuideContent = {
  sections: [...guideSectionsVi, ...guideMoreSectionsVi],
  faq: guideFaqVi,
  imageAlts: {
    today: "Màn Hôm nay: các mục học trong ngày",
    road: "Đường học chia thành các chặng và bước",
    vocab: "Màn Từ vựng: các nhóm từ",
    grammar: "Màn Ngữ pháp: các chủ đề",
    dictation: "Màn Chính tả: danh sách đoạn nghe",
    pron: "Màn Phát âm: 8 chặng",
    mock: "Màn Đề thi thử",
    tools: "Màn Công cụ: Viết, Nói và máy tính band",
    errorlog: "Nhật ký lỗi với các tab Câu sai, Bản đồ paraphrase, Viết & Nói",
    progress: "Màn Thống kê với lịch học theo ô màu",
    account: "Màn Cài đặt, tab Học tập",
  },
};
