// Content of the user guide (/guide). Matches the released product; mockup: docs/specs/design/screens/user-guide.md.
// Articles live here (vi, en) and in guide-more.ts; questions in guide-faq.ts.
import { faqGroups } from "./guide-faq";
import { moreEn, moreVi } from "./guide-more";

export type GuideLink = { label: string; href: string };
export type GuideSectionId =
  | "start" | "today" | "road" | "vocab" | "grammar" | "dictation" | "pron" | "skills" | "shadowing"
  | "mock" | "tools" | "errorlog" | "tutor" | "progress" | "account" | "tips";
export type GuideSection = {
  id: GuideSectionId; title: string; lead: string; steps: string[]; tip: string;
  /** Extra callouts shown after the tip. */
  note?: string; important?: string; links: GuideLink[];
};
export type GuideLocale = "vi" | "en";

/** Date of the last edit of the guide, shown as "last updated". */
export const GUIDE_UPDATED = "2026-12-03";

/** Reading order of the articles (also the order of Previous / Next and the contents list). */
const ORDER: GuideSectionId[] = [
  "start", "today", "road", "vocab", "grammar", "dictation", "pron", "skills", "shadowing",
  "mock", "tools", "errorlog", "tutor", "progress", "account", "tips",
];

/** Articles that have a screenshot: `public/guide/<id>-light.webp` + `-dark.webp`, made by tools/guide-shots.mjs. */
export const GUIDE_IMAGES: Partial<Record<GuideSectionId, { alt: Record<GuideLocale, string> }>> = {
  today: { alt: { vi: "Màn Hôm nay: các mục học trong ngày", en: "The Today screen with the tasks of the day" } },
  road: { alt: { vi: "Đường học chia thành các chặng và bước", en: "The study road split into stages and steps" } },
  vocab: { alt: { vi: "Màn Từ vựng: các nhóm từ", en: "The Vocabulary screen with word groups" } },
  grammar: { alt: { vi: "Màn Ngữ pháp: các chủ đề", en: "The Grammar screen with topics" } },
  dictation: { alt: { vi: "Màn Chính tả: danh sách đoạn nghe", en: "The Dictation screen with the list of passages" } },
  pron: { alt: { vi: "Màn Phát âm: 8 chặng", en: "The Pronunciation screen with 8 stages" } },
  mock: { alt: { vi: "Màn Đề thi thử", en: "The Mock tests screen" } },
  tools: { alt: { vi: "Màn Công cụ: Viết, Nói và máy tính band", en: "The Tools screen with Writing, Speaking and the band calculator" } },
  errorlog: { alt: { vi: "Nhật ký lỗi với các tab Câu sai, Bản đồ paraphrase, Viết & Nói", en: "The Error log with its three tabs" } },
  progress: { alt: { vi: "Màn Thống kê với lịch học theo ô màu", en: "The Statistics screen with the colour grid" } },
  account: { alt: { vi: "Màn Cài đặt, tab Học tập", en: "The Settings screen, Learning tab" } },
};

const vi: GuideSection[] = [
  {
    "id": "start",
    "title": "Bắt đầu",
    "lead": "Lần đầu vào, bạn trả lời khảo sát ngắn để app xếp bài đúng sức bạn.",
    "steps": [
      "Khảo sát hỏi tên, mục đích học, loại IELTS (Academic hoặc General), band hiện tại và band mục tiêu.",
      "Bạn chọn số phút học mỗi ngày (từ 15 đến 240 phút). Con số này quyết định mục tiêu của vòng tròn \"hôm nay\".",
      "Khai band hiện tại càng thật, app càng xếp đúng điểm bắt đầu. Không nhớ band cũng được: app bắt đầu từ chặng đầu tiên.",
      "Làm xong khảo sát, màn \"Lộ trình sẵn sàng\" cho bạn thấy band mục tiêu và bấm vào học ngay."
    ],
    "tip": "Sau này muốn đổi band, số phút hay ngày thi: vào Cài đặt, không cần làm lại khảo sát.",
    "links": [
      {
        "label": "Mở Cài đặt",
        "href": "/settings"
      }
    ]
  },
  {
    "id": "today",
    "title": "Hôm nay và Lộ trình 0 → 7.0",
    "lead": "Mỗi ngày bạn chỉ cần mở \"Hôm nay\": app đã chọn sẵn việc cần làm.",
    "steps": [
      "Lộ trình đi từ con số 0 tới band 7.0, chia thành 364 ngày. Mỗi ngày có vài mục ngắn gồm từ vựng, phát âm và 4 kỹ năng.",
      "Làm xong 1 mục là tính ngày hôm đó đạt, chuỗi ngày học tăng thêm 1.",
      "Vòng tròn trên thanh trên cùng cho biết bạn đã được bao nhiêu điểm XP so với mục tiêu hôm nay.",
      "Học xong sớm, bạn vẫn làm tiếp được các mục khác trong ngày. Lỡ một ngày, bạn học tiếp từ chỗ đang dừng, không bị phạt."
    ],
    "tip": "Mỗi ngày học ít nhưng đều có ích hơn học dồn cuối tuần.",
    "links": [
      {
        "label": "Mở Hôm nay",
        "href": "/ielts/plan"
      }
    ]
  },
  {
    "id": "road",
    "title": "Đường học theo tầng",
    "lead": "Đường học cho bạn thấy mình đang ở đâu và bước kế tiếp là gì.",
    "steps": [
      "Đường chia thành nhiều chặng. Mỗi chặng có một chủ đề và 10 bước: 8 bước học, 1 bước Ôn tập, 1 bước Kiểm tra chặng.",
      "Bấm nút sáng để vào đúng bài. Làm xong, app tự đưa bạn về đường.",
      "Phải xong hết các mục của một bước thì bước sau mới mở.",
      "Các chặng đầu (Tiền IELTS, Nền tảng) chưa có dạng đề IELTS: bạn học từ, ngữ pháp, phát âm, chính tả và viết câu trước. Các chặng sau mới luyện từng dạng đề.",
      "Kiểm tra chặng dùng để mở chặng tiếp theo. Điểm kiểm tra tính cả từng kỹ năng và số từ bạn đã thuộc."
    ],
    "tip": "Chưa qua kiểm tra chặng thì cứ ôn lại rồi làm lại, không giới hạn số lần.",
    "links": [
      {
        "label": "Mở Đường học",
        "href": "/ielts/plan/map"
      }
    ]
  },
  {
    "id": "vocab",
    "title": "Từ vựng theo nhóm và gốc từ",
    "lead": "Bạn học từ theo nhóm 6 đến 8 từ có liên quan, không học từng từ rời.",
    "steps": [
      "Mỗi nhóm có một đoạn văn ngắn dùng đủ các từ trong nhóm, để bạn thấy từ dùng trong câu thế nào.",
      "Nhiều nhóm xếp theo gốc từ (ví dụ cùng gốc \"pend\"). Biết gốc và phần đầu, phần đuôi của từ, bạn tự đoán được nghĩa của từ mới.",
      "Mỗi từ có đủ nghĩa tiếng Việt, cách đọc, ví dụ, từ hay đi kèm và từ đồng nghĩa.",
      "Phần ôn dùng câu có ngữ cảnh. Từ bạn hay quên sẽ quay lại sớm hơn, từ bạn nhớ chắc sẽ cách xa dần.",
      "Gặp từ hay, bạn lưu lại để ôn riêng."
    ],
    "tip": "Nói to từ khi học. Đọc thành tiếng giúp nhớ lâu hơn chỉ nhìn.",
    "links": [
      {
        "label": "Mở Từ vựng",
        "href": "/ielts/vocab"
      }
    ]
  },
  {
    "id": "pron",
    "title": "Phát âm: bảng âm và 8 chặng",
    "lead": "Phát âm đi từ âm cơ bản tới nói cả câu, qua 8 chặng.",
    "steps": [
      "Chặng đầu cho bạn nhận ra chữ và âm là hai việc khác nhau, rồi học bảng 44 âm (phiên âm IPA) của tiếng Anh Anh.",
      "Các chặng sau luyện cặp âm dễ nhầm, đuôi -s và -ed, một chữ đọc nhiều cách (read / read), nhiều chữ đọc cùng một cách, trọng âm và âm trong câu.",
      "Nghe mẫu, đọc theo rồi so lại. Phần chấm bằng giọng nói chỉ chạy khi bạn đã đồng ý trong Cài đặt, mục AI."
    ],
    "tip": "Học 10 phút mỗi ngày hiệu quả hơn học dài một buổi.",
    "links": [
      {
        "label": "Mở Phát âm",
        "href": "/ielts/pronunciation"
      }
    ]
  },
  {
    "id": "skills",
    "title": "Đọc, Nghe, Viết, Nói và chấm bằng AI",
    "lead": "Bốn kỹ năng đều có bài luyện và nhận xét sau khi làm.",
    "steps": [
      "Đọc và Nghe: làm bài, nộp, xem đáp án và chỗ sai. Lỗi sai được ghi vào Nhật ký lỗi để bạn ôn lại.",
      "Viết và Nói: bạn nộp bài, AI chấm theo tiêu chí IELTS và nhận xét từng phần. Bài Nói cần bạn bật quyền dùng giọng nói.",
      "Mỗi người có số lượt chấm AI mỗi ngày (mặc định 80). Hết lượt thì chờ sang ngày mai.",
      "Nhận xét của AI là gợi ý để sửa bài, không phải điểm thi thật.",
      "Chính tả và Shadowing (nghe rồi nói đuổi theo) nằm trong mục Nghe & Nói."
    ],
    "tip": "Viết xong hãy đọc lại nhận xét và viết lại một lần, bạn tiến bộ nhanh hơn rất nhiều.",
    "links": [
      {
        "label": "Nhận xét",
        "href": "/ielts/feedback"
      },
      {
        "label": "Nhật ký lỗi",
        "href": "/ielts/error-log"
      }
    ]
  },
  {
    "id": "mock",
    "title": "Đề thi thử",
    "lead": "Đề thi thử giúp bạn biết mình đang ở band nào.",
    "steps": [
      "Chọn đề đủ 4 kỹ năng hoặc từng kỹ năng riêng. Đồng hồ chạy như phòng thi thật.",
      "Nộp bài xong, app quy đổi điểm ra band và chỉ ra kỹ năng nào còn yếu.",
      "Nên làm đề thi thử sau khi đã qua kiểm tra chặng, để kết quả phản ánh đúng sức học."
    ],
    "tip": "Thi thử ở nơi yên tĩnh, không dừng giữa chừng, như thi thật.",
    "links": [
      {
        "label": "Mở Đề thi thử",
        "href": "/ielts/mock-tests"
      }
    ]
  },
  {
    "id": "account",
    "title": "Cài đặt và Tài khoản",
    "lead": "Hai nơi này giữ mọi thứ về cá nhân của bạn.",
    "steps": [
      "Cài đặt, tab Học tập: band mục tiêu, ngày thi, phút học mỗi ngày, giờ nhắc, màu sáng hoặc tối, ngôn ngữ và làm lại bài kiểm tra đầu vào.",
      "Cài đặt, tab AI: xem số lượt chấm đã dùng và bật hoặc tắt quyền gửi giọng nói để chấm.",
      "Tài khoản: đổi mật khẩu, đọc Điều khoản và Chính sách bảo mật, xoá tài khoản.",
      "Xoá tài khoản là xoá vĩnh viễn toàn bộ dữ liệu học, không khôi phục được."
    ],
    "tip": "Đổi phút học mỗi ngày rồi bấm Lưu, vòng mục tiêu hôm nay đổi theo ngay.",
    "links": [
      {
        "label": "Mở Cài đặt",
        "href": "/settings"
      },
      {
        "label": "Mở Tài khoản",
        "href": "/account"
      }
    ]
  },
  {
    "id": "tips",
    "title": "Mẹo học hiệu quả",
    "lead": "Vài thói quen nhỏ giúp bạn tiến bộ đều.",
    "steps": [
      "Học đều mỗi ngày, dù chỉ 15 phút. Giữ chuỗi ngày quan trọng hơn học dài một buổi.",
      "Ôn từ cũ trước khi học từ mới. Từ nào hay quên, app tự cho quay lại sớm.",
      "Mỗi lần sai, mở Nhật ký lỗi và xem lại nguyên nhân thay vì chỉ xem đáp án.",
      "Luyện Nói to thành tiếng. Đừng chỉ đọc thầm.",
      "Cuối mỗi chặng, làm Kiểm tra chặng rồi mới sang chặng sau."
    ],
    "tip": "",
    "links": []
  }
];

const en: GuideSection[] = [
  {
    "id": "start",
    "title": "Getting started",
    "lead": "On your first visit you answer a short survey so the app can set lessons at your level.",
    "steps": [
      "The survey asks your name, your goal, IELTS type (Academic or General), current band and target band.",
      "You pick how many minutes you study each day (15 to 240). This sets the goal of the \"today\" ring.",
      "The more honest your current band, the better the app picks your starting point. If you do not know it, the app starts at the first stage.",
      "After the survey, the \"Road is ready\" screen shows your target band and you can start straight away."
    ],
    "tip": "To change band, minutes or exam date later, open Settings. You do not need to redo the survey.",
    "links": [
      {
        "label": "Open Settings",
        "href": "/settings"
      }
    ]
  },
  {
    "id": "today",
    "title": "Today and the 0 → 7.0 road",
    "lead": "Each day just open \"Today\": the app has already chosen what to do.",
    "steps": [
      "The road goes from zero to band 7.0 across 364 days. Each day has a few short items: vocabulary, pronunciation and the 4 skills.",
      "Finishing 1 item counts the day as done and adds 1 to your day streak.",
      "The ring at the top shows how many XP points you have earned against today's goal.",
      "If you finish early you can keep going with other items. If you miss a day, you continue from where you stopped, with no penalty."
    ],
    "tip": "A little every day beats a long session at the weekend.",
    "links": [
      {
        "label": "Open Today",
        "href": "/ielts/plan"
      }
    ]
  },
  {
    "id": "road",
    "title": "The tiered road",
    "lead": "The road shows where you are and what comes next.",
    "steps": [
      "The road has many stages. Each stage has one topic and 10 steps: 8 learning steps, 1 Review step and 1 Stage check.",
      "Tap the lit button to go straight to the right lesson. When you finish, the app takes you back to the road.",
      "You must finish all items of a step before the next step opens.",
      "Early stages (Pre-IELTS, Foundation) have no IELTS test formats: you start with words, grammar, pronunciation, dictation and sentence writing. Later stages practise each test format.",
      "The Stage check opens the next stage. Its score counts each skill and how many words you know."
    ],
    "tip": "If you do not pass a Stage check, review and try again as many times as you like.",
    "links": [
      {
        "label": "Open the road",
        "href": "/ielts/plan/map"
      }
    ]
  },
  {
    "id": "vocab",
    "title": "Vocabulary by group and word root",
    "lead": "You learn words in groups of 6 to 8 related words, not one by one.",
    "steps": [
      "Each group has a short passage that uses all its words, so you see how they work in a sentence.",
      "Many groups are built around a word root (for example the root \"pend\"). Knowing the root, prefix and ending lets you guess new words.",
      "Each word has a Vietnamese meaning, pronunciation, examples, common collocations and synonyms.",
      "Review uses sentences with context. Words you often forget come back sooner; words you know well come back later.",
      "Save good words to review them separately."
    ],
    "tip": "Say words aloud as you learn. Reading aloud helps you remember longer than just looking.",
    "links": [
      {
        "label": "Open Vocabulary",
        "href": "/ielts/vocab"
      }
    ]
  },
  {
    "id": "pron",
    "title": "Pronunciation: sound chart and 8 stages",
    "lead": "Pronunciation goes from basic sounds to whole sentences in 8 stages.",
    "steps": [
      "The first stage shows that letters and sounds are different things, then teaches the chart of 44 British English sounds (IPA).",
      "Later stages practise easily confused pairs, -s and -ed endings, one word read several ways (read / read), several words read the same way, word stress and sounds in sentences.",
      "Listen to the model, read along, then compare. Voice scoring only runs after you agree in Settings, AI tab."
    ],
    "tip": "10 minutes every day works better than one long session.",
    "links": [
      {
        "label": "Open Pronunciation",
        "href": "/ielts/pronunciation"
      }
    ]
  },
  {
    "id": "skills",
    "title": "Reading, Listening, Writing, Speaking and AI scoring",
    "lead": "All four skills have practice and feedback after you finish.",
    "steps": [
      "Reading and Listening: do the test, submit, see the answers and where you went wrong. Mistakes go to the Error log so you can review them.",
      "Writing and Speaking: you submit, the AI scores by IELTS criteria and comments on each part. Speaking needs you to allow voice use.",
      "Each person has a daily number of AI scorings (80 by default). When it runs out, wait until tomorrow.",
      "AI feedback is a hint for improving your work, not a real exam score.",
      "Dictation and Shadowing (listen then speak right behind) are under Listening & Speaking."
    ],
    "tip": "After writing, read the feedback and rewrite once. You will improve much faster.",
    "links": [
      {
        "label": "Feedback",
        "href": "/ielts/feedback"
      },
      {
        "label": "Error log",
        "href": "/ielts/error-log"
      }
    ]
  },
  {
    "id": "mock",
    "title": "Mock tests",
    "lead": "Mock tests tell you which band you are at.",
    "steps": [
      "Choose a full 4-skill test or a single skill. The clock runs like a real exam.",
      "After you submit, the app converts your score to a band and shows which skill is weakest.",
      "Take a mock test after passing a Stage check so the result reflects your real level."
    ],
    "tip": "Sit the mock test in a quiet place without stopping, like the real exam.",
    "links": [
      {
        "label": "Open Mock tests",
        "href": "/ielts/mock-tests"
      }
    ]
  },
  {
    "id": "account",
    "title": "Settings and Account",
    "lead": "These two places hold everything personal to you.",
    "steps": [
      "Settings, Learning tab: target band, exam date, minutes per day, reminder time, light or dark colour, language and retaking the entry test.",
      "Settings, AI tab: see how many AI scorings you used and turn the permission to send your voice for scoring on or off.",
      "Account: change password, read the Terms and Privacy Policy, delete your account.",
      "Deleting your account permanently removes all your learning data and cannot be undone."
    ],
    "tip": "Change your daily minutes and press Save: today's goal ring updates right away.",
    "links": [
      {
        "label": "Open Settings",
        "href": "/settings"
      },
      {
        "label": "Open Account",
        "href": "/account"
      }
    ]
  },
  {
    "id": "tips",
    "title": "Tips for effective study",
    "lead": "A few small habits help you improve steadily.",
    "steps": [
      "Study every day, even for 15 minutes. Keeping your streak matters more than one long session.",
      "Review old words before learning new ones. Words you often forget come back early by themselves.",
      "After each mistake, open the Error log and look at the cause instead of only the answer.",
      "Practise Speaking aloud. Do not just read silently.",
      "At the end of each stage, take the Stage check before moving on."
    ],
    "tip": "",
    "links": []
  }
];

export function guideSections(locale: GuideLocale): GuideSection[] {
  const all = locale === "en" ? [...en, ...moreEn] : [...vi, ...moreVi];
  return ORDER.map((id) => all.find((section) => section.id === id)!);
}

/** Lowercase, strip accents so "mat khau" finds "mật khẩu". */
export function foldText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
}

function sectionText(section: GuideSection): string {
  return [section.title, section.lead, ...section.steps, section.tip, section.note ?? "", section.important ?? ""].join(" ");
}

export function sectionMatches(section: GuideSection, query: string): boolean {
  const needle = foldText(query.trim());
  return !needle || foldText(sectionText(section)).includes(needle);
}

/** Articles and questions that contain `query` (accents ignored). */
export function searchGuide(locale: GuideLocale, query: string) {
  const needle = foldText(query.trim());
  const sections = guideSections(locale).filter((section) => sectionMatches(section, query));
  const questions = faqGroups(locale).flatMap((group) => group.items.filter((item) => !needle || foldText(`${item.q} ${item.a}`).includes(needle)));
  return { sections, questions };
}

/** Splits `text` into pieces, marking the ones that match `query` (accents ignored, same length as the original text). */
export function highlightParts(text: string, query: string): { text: string; match: boolean }[] {
  const needle = foldText(query.trim());
  if (!needle) return [{ text, match: false }];
  const folded = Array.from(text, (char) => foldText(char) || char).join("");
  const parts: { text: string; match: boolean }[] = [];
  let from = 0;
  for (let at = folded.indexOf(needle); at >= 0; at = folded.indexOf(needle, from)) {
    if (at > from) parts.push({ text: text.slice(from, at), match: false });
    parts.push({ text: text.slice(at, at + needle.length), match: true });
    from = at + needle.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), match: false });
  return parts;
}
