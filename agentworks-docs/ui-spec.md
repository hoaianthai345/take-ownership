# UI-SPEC — Take Ownership, ngôn ngữ thiết kế Sundew trên brand của BTC

> Mục tiêu: chất lượng giao diện ngang **sundew.io.vn** (project MoMo Tech Day của Thái, source ở
> `momo_tech_day/ScamHunter/frontend/src/styles/`), nhưng **mọi màu, nền, font theo `docs/BRAND.md`**.
> Khi hai bên mâu thuẫn: **BRAND.md thắng** (success criterion 8 chấm cái đó).
> Trong giờ G, copy file này vào `agentworks-docs/ui-spec.md` để agent trong repo đọc được.

## 1. Lấy gì từ Sundew, bỏ gì

| Lấy (cấu trúc, nhịp, kỷ luật) | Bỏ / thay theo BTC |
|---|---|
| **Một** mảng màu lớn duy nhất: hero flood bo `32px`, cách mép trang `12px` | Màu flood: coral của Sundew → **Sea Green `#06D6A0`, chữ Midnight** |
| Nav là viên thuốc tối nổi trong hero; CTA là pill trắng có vòng tròn mũi tên | Font display Archivo → **Instrument Sans** (700–800, tracking âm) |
| Eyebrow chữ hoa nhỏ giãn chữ có chấm tròn phía trước | Mặc định dark → **light only** (dark mode ngoài phạm vi) |
| Headline cực lớn, leading `0.95`, tracking `-0.03em` | Panel có viền hairline → **không viền** (BRAND: "rounded with no outline") |
| Thang chữ cố định, không size lẻ; số liệu tabular; đơn vị nhỏ hơn và nhạt hơn con số | Gradient/radial glow ở hero → **bỏ** (BRAND: tránh lạm dụng gradient) |
| Mỗi màu **một việc**; badge = nền + chữ đạt contrast | Đường kẻ ngang phân cách trên đầu → **bỏ** (BRAND cấm viền một cạnh / một đường trên đầu trang) |
| Motion ≤ 800ms, ease-out, chạy một lần, tắt khi `prefers-reduced-motion` | Marquee chạy chữ → để tuỳ chọn, chỉ làm nếu dư giờ |
| Tailwind v4 + `@theme` tokens; mọi màu đi qua biến semantic, không hex rải rác | |

## 2. Tokens (đã kiểm WCAG)

```css
/* frontend/src/styles/tokens.css — Tailwind v4 */
@theme {
  --font-sans: "Instrument Sans Variable", "Instrument Sans", ui-sans-serif, system-ui, sans-serif;
  --font-serif: "Instrument Serif", ui-serif, Georgia, serif;          /* chỉ tagline / quote */
  --font-mono: "JetBrains Mono Variable", ui-monospace, Menlo, monospace; /* giá, %, mã đơn, id */

  --color-sea: #06D6A0;  --color-marigold: #FFC145;  --color-coral: #F78C6B;
  --color-cerulean: #118AB2;  --color-raspberry: #EF476F;
  --color-midnight: #073B4C;  --color-seamist: #CDD8DB;
  --color-page: #F0F4F5;  --color-panel: #FFFFFF;

  /* Biến thể đậm cho CHỮ NHỎ trên nền trắng (BRAND: "darken them for small text"). ≥ 4.5:1 */
  --color-sea-ink: #038664;      /* 4.57:1 trên trắng */
  --color-marigold-ink: #936F28; /* 4.62 */
  --color-coral-ink: #AC614A;    /* 4.60 */
  --color-raspberry-ink: #D23E61;/* 4.56 — cũng là nền badge có chữ trắng */
  --color-cerulean-ink: #0F80A5; /* 4.51 — cũng là nền badge có chữ trắng */
}
```

**Contrast đã đo:** Midnight trên Sea Green 6.4 · trên Marigold 7.46 · trên Coral 5.13 · Midnight trên
page 10.9. **Chữ trắng trên Cerulean gốc 3.96 và Raspberry gốc 3.62 → trượt AA chữ nhỏ** → badge chữ
trắng dùng `cerulean-ink` / `raspberry-ink` làm nền; màu gốc chỉ cho mảng lớn hoặc icon.
Chữ màu chỉ đặt trên panel trắng (trên nền page `#F0F4F5` các ink chỉ còn ~4.1).

## 3. Mỗi màu một việc

| Màu | Việc duy nhất |
|---|---|
| Sea Green | Hero flood · CTA chính · **Grade A** · trạng thái *Completed* |
| Marigold | **Grade B** · trạng thái *Shipping* |
| Coral | **Grade C** |
| Cerulean (ink) | **Grade Parts** · trạng thái *New* · link thông tin |
| Raspberry (ink) | Cảnh báo: **Hết hàng**, lỗi form, tồn kho thấp ≤ 3 |
| Midnight | Mọi chữ, nav pill, thanh pin, nút phụ |

Thứ tự Sea Green → Marigold → Coral → Cerulean khớp luật "ba thứ cạnh nhau" của BRAND.
Thanh pin **không** tô theo mức (tránh đụng màu grade): fill Midnight trên track `#E3EAEC`,
**luôn in số % bên cạnh** (đề cấm chỉ có thanh).

## 4. Thang chữ (chỉ các bậc này)

`11` eyebrow / header bảng (uppercase, `+0.06em`) · `13` ghi chú, nhãn phụ · `14` body, ô bảng,
tiêu đề card · `16` tên sản phẩm, input · `24` page title (600, `-0.02em`) · `32` giá trang sản phẩm,
KPI · `56` pin lớn, mã đơn ở trang xác nhận · `80` headline hero (800, `-0.03em`, leading `0.95`).

- Số luôn JetBrains Mono, `tabular-nums`. Đơn vị (`₫`, `%`) cỡ nhỏ hơn một bậc, màu phụ
  `#4E6B76`, `%` dính sát số; `₫` cách một khoảng hẹp. Ví dụ: **14.900.000** <small>₫</small>.
- Chữ phụ: `#4E6B76` (5.69:1 trên trắng, 5.14:1 trên page). Track thanh pin `#E3EAEC` (Midnight trên track 9.9:1).
- Giọng văn: tiếng Việt, ngắn, không dấu chấm than, không emoji, không câu "Không phải X. Mà là Y."

## 5. Bề mặt và hình khối

- Page `#F0F4F5`; panel trắng, bo `24px` (card) / `32px` (hero, khối lớn), **không viền, không đổ bóng**.
  Chỉ phần tử nổi (nav pill, giỏ hàng toast, modal) có bóng mềm `0 12px 32px rgb(7 59 76 / .12)`.
- Pill: nút, input search, chip lọc, stepper số lượng — bo `9999px`.
- Ảnh sản phẩm: ô ảnh nền `#F0F4F5`, ảnh `object-contain` + `mix-blend-mode: multiply`
  (ảnh seed nền trắng sẽ "tan" vào ô — chi tiết làm site trông cao cấp).
- Trạng thái hover: card nâng ô ảnh lên `scale(1.03)` 200ms; không đổi màu nền card.
- Focus: vòng `2px` Midnight, offset `2px`, mọi phần tử tương tác.

## 6. Từng màn

**Header / Hero (trang chủ).** Hero Sea Green bo 32px, cao ~440px (để lưới sản phẩm lộ ngay dưới
màn hình 900px). Trong hero: logo trái; nav pill Midnight chữ Sea Mist ở giữa (Cửa hàng · Tra cứu đơn ·
Quản trị); bên phải nút giỏ hàng pill trắng + số lượng trong vòng tròn Midnight chữ mono. Bên trái
nội dung: eyebrow `• MÁY ĐÃ KIỂM TRA · CÓ SỐ PIN THẬT`, headline 80px *"Biết rõ máy cũ / trước khi mua"*,
một dòng Instrument Serif nghiêng làm accent, 2 CTA (pill trắng "Xem máy →", pill viền Midnight
"Cách chấm grade"). Hàng số liệu **tính từ dữ liệu thật**: số máy còn hàng · pin trung bình ·
"Miễn phí giao từ 500.000 ₫". Bên phải: một "Phiếu tình trạng" — card trắng hơi nghiêng (−3°) của
máy nổi bật nhất (grade A, pin cao nhất), có ảnh, grade, thanh pin, giá. Không mockup điện thoại giả.
Ở các trang khác, header thu về dải Midnight bo 24px (cùng nav pill + giỏ hàng), không có hero.

**Thanh lọc.** Panel trắng sticky dưới hero: ô search pill có icon, segmented pill cho danh mục
(Tất cả · Laptop · Điện thoại · Máy tính bảng · Phụ kiện), chip grade A/B/C/Parts mang đúng màu
grade khi bật, select sắp xếp bên phải. Dòng phụ 13px: "Hiển thị 7 / 10 máy".

**Card sản phẩm (lưới 4 cột ở 1440).** Ô ảnh 4:3 → tên 16px/600 → hàng badge grade + "Pin **92%**"
mono kèm thanh mảnh → giá mono 600. Hết hàng: ảnh `grayscale(1)` + `opacity .6`, badge Raspberry
"Hết hàng" góc ô ảnh, giá giữ nguyên nhưng màu phụ. Card xuất hiện kiểu rise + fade, so le 40ms.

**Trang sản phẩm.** Hai cột 7/5. Trái: ô ảnh lớn bo 32px. Phải: eyebrow danh mục, tên 32px, badge
grade + câu giải nghĩa ("B · Trầy nhẹ — có vết dùng nhỏ, không ảnh hưởng sử dụng"), panel "Phiếu tình
trạng": pin 56px mono + thanh (grow từ trái 600ms), grade, tồn kho ("Còn 4 máy"; ≤ 3 thì chữ Raspberry).
Giá 32px. Stepper pill − 1 + (chặn ở tồn kho), CTA Sea Green chữ Midnight "Thêm vào giỏ" + vòng tròn
mũi tên Midnight. Thêm xong: số trên nút giỏ "nảy" (scale 1 → 1.2 → 1, 300ms) + toast nhỏ.

**Giỏ / Checkout.** Hai cột 8/4. Dòng hàng là hàng trong panel trắng (không kẻ viền; phân cách bằng
khoảng trắng 16px). Panel tổng sticky: Tạm tính / Phí giao / Tổng (mono, căn phải). Thanh tiến độ
"Còn **120.000 ₫** để được miễn phí giao hàng" (Sea Green fill) — rẻ mà đắt giá. Form checkout: input
pill cao 48px, label 13px phía trên, lỗi 13px Raspberry-ink dưới ô + viền ô Raspberry-ink.

**Xác nhận.** Panel Sea Green bo 32px nhỏ: eyebrow "ĐÃ NHẬN ĐƠN", mã đơn 56px mono, tổng tiền,
2 nút: "Tiếp tục mua" / "Tra cứu đơn".

**Admin (giọng dashboard Sundew).** Header Midnight, page title 24px. (Extra) dải KPI: 3 panel —
Doanh thu (56px, đơn vị ₫ 24px), Số đơn (32px), Sắp hết hàng (32px, Raspberry nếu > 0) + danh sách.
Bảng: header 11px uppercase chữ phụ, ô 14px, số căn phải mono, hover hàng nền `rgb(7 59 76 / .03)`,
không kẻ dọc. Trạng thái đơn = chấm màu + chữ (New Cerulean · Shipping Marigold · Completed Sea Green ·
Cancelled gạch ngang chữ phụ). Form sản phẩm trong drawer phải hoặc trang riêng; chọn ảnh bằng lưới
thumbnail các file trong `seed/images/` + ô "Không có ảnh".

**Feature tự chọn — So sánh.** Thanh compare nổi đáy màn hình (pill Midnight, thumbnail 3 máy,
nút "So sánh"). Trang `/compare`: 3 cột card trắng, hàng thuộc tính căn thẳng nhau; ô tốt nhất mỗi
hàng (pin cao nhất, giá/1% pin thấp nhất) được đánh dấu chip Sea Green "Tốt nhất".

## 7. Motion

Tất cả ease-out `cubic-bezier(.215,.61,.355,1)`, ≤ 800ms, chạy một lần, bọc trong
`@media (prefers-reduced-motion: no-preference)`. Danh sách đủ dùng: card rise so le · thanh pin grow ·
số giỏ hàng nảy · toast trượt lên · count-up tổng tiền ở trang xác nhận. Không parallax, không scroll-jacking
(Sundew có, nhưng shop không cần và dễ gây lỗi console).

## 8. Kỹ thuật

- Tailwind v4 (`@tailwindcss/vite`), tokens ở `frontend/src/styles/tokens.css`, utilities dùng chung
  (`panel`, `pill`, `eyebrow`, `badge-grade-*`, `figure`, `unit`) ở `utilities.css` — học cách Sundew
  đặt `@utility`.
- Font **offline** qua npm: `@fontsource-variable/instrument-sans`, `@fontsource/instrument-serif`,
  `@fontsource-variable/jetbrains-mono` (đã kiểm có trên npm, bản 5.3.0). Không phụ thuộc mạng.
- Icon: `lucide-react`. Không thư viện UI nặng.
- Component lõi (một file mỗi cái, ngắn): `Header`, `Hero`, `FilterBar`, `ProductCard`, `GradeBadge`,
  `BatteryBar`, `Money`, `Stepper`, `Toast`, `StatusDot`, `CompareBar`.

## 9. Cổng chất lượng UI (lead chạy trước khi nộp)

Chụp màn 1440×900 các trang Home, Product, Cart, Checkout (có lỗi), Confirmation, Admin, Compare rồi soát:

- [ ] Chỉ một mảng màu lớn mỗi màn (hero hoặc panel xác nhận)
- [ ] Không có viền panel, viền một cạnh, đường kẻ ngang trên đầu trang, gradient
- [ ] Font đúng 3 họ; số đều mono tabular; không có size ngoài thang §4
- [ ] Chữ nhỏ màu dùng biến thể `*-ink`; badge chữ trắng dùng nền `*-ink`
- [ ] Pin luôn có số; tiền luôn có `₫` dạng `190.000 ₫`
- [ ] Không chữ nào dấu chấm than; nhãn ngắn
- [ ] Console sạch; tắt motion (reduced motion) vẫn dùng được
