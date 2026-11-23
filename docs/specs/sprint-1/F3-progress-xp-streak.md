# F3 — XP, cấp, chuỗi, huy hiệu

Thuộc: [Sprint 1](index.md).

## Mục tiêu

- Tạo động lực học: xong việc được XP, lên cấp, giữ chuỗi ngày, nhận huy hiệu.

## Logic

| Việc | XP | Việc | XP |
| --- | --- | --- | --- |
| `listening_drill` | 10 | `grammar_correct` | 10 |
| `reading_drill` | 15 | `shadow_sentence` | 10 |
| `listening_full` | 40 | `dictation_sentence` | 10 |
| `reading_full` | 55 | `vocab_session` | 25 |
| `writing_submit` | 20 | `speaking_submit` | 20 |
| `rewrite_fixed` | 10 | `rewrite_spoken` | 20 |
| `lesson_done` | 30 | `toeic_correct` | 10 |
| `toeic_writing` | 50 | `toeic_speaking` | 50 |

- Cấp = `floor(sqrt(XP / 7)) + 1`, tối đa 99.
- Chuỗi (theo múi giờ hồ sơ): cùng ngày → giữ · hôm qua → +1 · nghỉ ≥ 2 ngày → về 1.
- Huy hiệu: chuỗi 3/7/14/30/60/100 · cấp 5/10/25/50 · thẻ 100/500/1000 · đề đầu tiên · đạt mục tiêu.

## Luồng

```mermaid
flowchart TD
  A(["Xong việc"]) --> B["awardXp"] --> C["Cộng XP"] --> D["Cập nhật chuỗi"] --> E{"Huy hiệu mới?"}
  E -->|Có| F["Thông báo + toast"]
  E -->|Không| G(["Xong"])
```

## Mô tả

- Header: 🔥 chuỗi · ✦ XP · "Cấp n".
- Toast huy hiệu: xem [tài liệu màn s1-account](../design/screens/s1-account.md).
