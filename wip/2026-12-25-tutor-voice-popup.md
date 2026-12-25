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
- [ ] 390×844 trên web local (giả lập nhận giọng nói): mở, nói, Gửi, Huỷ, bị từ chối mic, bấm mở/đóng nhanh nhiều lần; mic tắt hẳn sau khi đóng
- [ ] Hộp ở giữa màn, không bị tab dưới/bàn phím che; ảnh vào `docs/reviews/2026-12-25-tutor-voice-popup/`
- [ ] Kết luận đạt/chưa; ghi rõ phần chỉ thử được trên máy thật; dọn môi trường

### Kết quả

### MR
