# Gia sư AI — pop up ghi âm khi bấm nút mic

Nhánh: wip/tutor-voice-popup

## Input
Owner (2026-12-25): "khi click thì hiển thị pop up âm thanh để ghi âm"; chốt "nút mic cạnh ô chat, làm luôn đi".

## Context
- Hiện nay: bấm mic trong ô chat → nghe luôn và đổ chữ vào ô nhập. Đổi thành: bấm mic → mở pop up ghi âm.
- Pop up owner đã xem mô tả và chốt:
  - Hộp ở GIỮA màn hình mọi cỡ, không trượt từ dưới lên (`taste.md`).
  - Có sóng âm động, đồng hồ (vd "0:07"), chữ nhận được hiện dần.
  - **Gửi** → dừng nghe, gửi lời nói dạng chữ cho gia sư ngay, đóng hộp. **Huỷ** / đóng hộp → dừng mic, bỏ phần vừa nói, giữ nguyên chữ đã gõ sẵn trong ô.
- Đội tự chốt: chữ đã gõ sẵn không bị gửi kèm; chưa nhận được chữ nào → nút Gửi mờ; giữ giới hạn `MAX_CHARS`; mic bị từ chối/máy không hỗ trợ → báo lỗi ngay trong hộp; bấm mở là nghe luôn.
- Sóng âm: trong APK nhận giọng nói chạy qua `apps/mobile/src/features/web/useDeviceSpeech.ts`. Không mở thêm luồng mic thứ hai để đo âm lượng nếu nó tranh mic; khi đó dùng sóng động theo trạng thái nghe, ghi rõ trong Kết quả. Không đổi code native (không cần build APK mới).
- File: `apps/web/src/features/tutor/ui/tutor-composer.tsx` (nút mic ~dòng 98), `ui/tutor-chat.tsx` (`toggleMic`, `submit`), `model/use-dictation.ts`; hộp có sẵn `apps/web/src/shared/ui/dialog.tsx`; chữ ở `packages/i18n/src/{vi,en}/tutor.ts`. Không thêm thư viện.
- Tránh đụng plan đang chạy [mobile-code-qa-2](2026-12-24-mobile-code-qa-2.md): không sửa Cài đặt, Từ vựng, Thống kê, Thông báo.
- Nút chạm ≥ 44px, vùng an toàn, tôn trọng `prefers-reduced-motion`. Cập nhật mockup màn Gia sư AI cho khớp.
- Không deploy. Cỡ: S–M.

Lịch: dev → qa

## Mục: Làm
Vai: dev
- [x] Pop up ghi âm + nối nút mic theo Context; chữ vi/en
- [x] Test: mở hộp bắt đầu nghe; Gửi gửi đúng chữ; Huỷ dừng mic và giữ chữ đã gõ; lỗi mic hiện trong hộp
- [x] Cập nhật mockup + hướng dẫn trong app nếu có nhắc nút mic
- [x] `npm run check` + tsc + test liên quan xanh; ghi kết quả

### Kết quả
- Hộp ghi âm: [voice-dialog.tsx](../apps/web/src/features/tutor/ui/voice-dialog.tsx) (dùng `Dialog` có sẵn, ở giữa màn hình; sóng âm, đồng hồ, chữ hiện dần). Nút mic chỉ mở hộp + bắt đầu nghe ([tutor-chat.tsx](../apps/web/src/features/tutor/ui/tutor-chat.tsx)). Gửi = `chat.send(chữ vừa nói)`; Huỷ/đóng = dừng mic, bỏ chữ, ô gõ giữ nguyên.
- `useDictation` đổi thành `start/stop/transcript/error`; `stop` gỡ handler nên kết quả muộn không rơi vào ô. Xoá khoá chữ `micStop` (không còn dùng). Thêm 8 khoá `voice*` vi/en.
- Test: [voice-dialog.test.tsx](../apps/web/src/features/tutor/ui/voice-dialog.test.tsx) 4 ca (mở là nghe, Gửi, Huỷ giữ chữ gõ, mic bị từ chối). `vitest src/features/tutor` 9/9 xanh, `tsc` sạch, eslint/format/steiger xanh.
- `npm run check` dừng ở `code-checks comments` vì `apps/web/src/_pages/account/stats/ui/stats-range-select.tsx` (1 comment thừa, không phải file của plan này, thuộc vùng Thống kê đang bị cấm đụng). Các bước còn lại của check chạy riêng đều xanh.
- Mockup: repo không có mockup màn Gia sư; đã sửa mô tả nút mic trong [F4-tutor.md](../docs/specs/sprint-6/F4-tutor.md). Không có hướng dẫn trong app nhắc nút mic.
- Quyết định tự chọn: sóng âm động theo trạng thái nghe (không mở luồng mic thứ hai); nghe 1 câu (`continuous=false`, giữ nguyên) — hết câu thì chữ giữ lại, Gửi vẫn bấm được; `no-speech`/`aborted` không báo lỗi; chưa chạy trên trình duyệt thật (việc của mục Kiểm). Nhánh: không push (quy tắc "không push" của plan này thắng).
- Kinh nghiệm: không có gì mới.

## Mục: Kiểm
Vai: qa
Phụ thuộc cứng: Làm
- [x] 390×844 trên web local (giả lập nhận giọng nói): mở, nói, Gửi, Huỷ, bị từ chối mic, bấm mở/đóng nhanh nhiều lần; mic tắt hẳn sau khi đóng
- [x] Hộp ở giữa màn, không bị tab dưới/bàn phím che; ảnh vào `docs/reviews/2026-12-25-tutor-voice-popup/`
- [x] Kết luận đạt/chưa; ghi rõ phần chỉ thử được trên máy thật; dọn môi trường

### Kết quả
**Kết luận: ĐẠT** (web local + giả lập nhận giọng nói). Mọi ca dưới đây chạy thật trên Next dev (cổng 3011) + Supabase local, Chrome 390×844, user tạm; script tạm đã xoá. Bằng chứng: output `voice: all checks passed` (26 kiểm tra) + ảnh trong [docs/reviews/2026-12-25-tutor-voice-popup/](../docs/reviews/2026-12-25-tutor-voice-popup/).

| Ca | Kết quả |
| --- | --- |
| Bấm mic → hộp mở, đang nghe (1 recognizer sống), Gửi mờ khi chưa có chữ | ĐẠT |
| Nói → chữ hiện, Gửi bật; Gửi → POST `/ielts/tutor/chat` có đúng câu nói; hộp đóng; mic tắt | ĐẠT |
| Huỷ → giữ nguyên chữ đã gõ ("my draft"), không gửi gì, mic tắt | ĐẠT |
| Gửi bằng giọng không kèm chữ đã gõ; ô gõ vẫn giữ "my draft" | ĐẠT |
| Escape đóng hộp, mic tắt | ĐẠT |
| Bấm mở/đóng nhanh 15 lần: không còn hộp, 0 recognizer sống | ĐẠT |
| Kết quả nói đến muộn sau Huỷ: bị bỏ, ô gõ không đổi | ĐẠT |
| Mic bị từ chối: lỗi hiện trong hộp (ảnh 05), Gửi mờ, không gửi gì, mic tắt sau khi đóng | ĐẠT |
| Chữ rất dài + emoji: hộp vừa màn (cao 437/844), không tràn ngang | ĐẠT |
| Hộp ở giữa: 390 px (tâm 195,422) và 1440 px; không phải tấm trượt dưới (`taste.md`) | ĐẠT |
| Nút Gửi cao 44 px | ĐẠT |
| Tab dưới không che hộp (hộp nằm trên lớp mờ, ảnh 01–02) | ĐẠT |

Sổ lời khách (`customer-feedback.md`): không có dòng khớp riêng cho Gia sư/pop up; `taste.md` dòng "pop up ở giữa" đã kiểm (ca 10). Không có bản mốc ảnh cũ của màn này để so.

Chỉ thử được trên máy thật (chưa kiểm, không tick là đạt):
- Giọng nói thật và hộp xin quyền micro của Chrome/Android WebView (`useDeviceSpeech`): mới thử bằng giả lập.
- Bàn phím ảo che hộp: headless không có bàn phím ảo. Hộp không có ô gõ nên bàn phím không tự bật; nếu ô chat còn focus trước khi mở, hộp ở giữa có thể bị thu hẹp — cần nhìn trên điện thoại.
- Sóng âm là sóng theo trạng thái nghe (quyết định của DEV), không theo âm lượng thật; đồng hồ đã thấy "0:00" ở ảnh vì chụp ngay lúc mở (chạy với `reducedMotion`).

Đã dọn: tắt Next dev, xoá `/tmp/ep-voice-qa`, xoá `apps/web/.env.local` đã chép vào worktree; user tạm xoá bởi script.
Kinh nghiệm: không có gì mới.

### MR

Title: feat(tutor): voice recording popup for the mic button

#### Summary
- The mic button next to the tutor chat input now opens a centered recording dialog instead of dictating straight into the input.
- The dialog shows a waveform, a timer and the live transcript. **Send** stops listening and sends the spoken text to the tutor at once. **Cancel**, Escape or closing stops the mic, drops the spoken text and keeps what was already typed.
- Mic denied or unsupported shows the error inside the dialog; Send stays disabled until there is text.
- `useDictation` now exposes `start/stop/transcript/error`; stopping detaches handlers so late results are ignored. New `voice*` strings in vi/en; spec [F4-tutor.md](docs/specs/sprint-6/F4-tutor.md) updated.

#### Impact
- Web tutor screens only (`/ielts/tutor`, `/toeic/tutor`, `apps/web/src/features/tutor`). No API, DB or native code change; no new APK needed.
- Removed the unused `micStop` string.

#### Note
- Tests: `vitest src/features/tutor` 9/9 (4 new in `voice-dialog.test.tsx`), `tsc`, eslint, steiger green. Browser QA at 390×844 and 1440×900 with a fake SpeechRecognition: 26 checks passed (open, speak, Send, Cancel keeps draft, mic denied, 15 rapid open/close leave 0 live recognizers, long text, centered). Screenshots in `docs/reviews/2026-12-25-tutor-voice-popup/`.
- Not tested on a real device: real speech, permission prompt, on-screen keyboard.
- `npm run check` stops at `code-checks comments` on `stats-range-select.tsx` (not touched here).

