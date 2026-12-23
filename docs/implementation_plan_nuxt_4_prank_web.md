# Kế hoạch Triển khai Dự án: MomentDrop — OS-Aware Device Hijack Prank Web

Tài liệu này mô tả chi tiết kiến trúc kỹ thuật, kịch bản trải nghiệm (UX), giới hạn thực tế trên trình duyệt/OS, nguyên tắc an toàn và lộ trình triển khai cho ứng dụng web giả lập thiết bị bị chiếm quyền (prank/troll bạn bè), xây dựng trên **Nuxt 4** (workspace hiện tại: `moment-drop`) và deploy lên **Vercel**.

> **Ghi chú cập nhật:** Bản kế hoạch này đã được rà soát kỹ thuật & nâng cấp (bổ sung ma trận tương thích WebView Zalo/Messenger/iOS, chống cảnh báo Safe Browsing, sửa lỗi cache IP & OG absolute URL, bổ sung nhánh macOS và các nâng cấp UX có tỷ lệ hiệu quả/chi phí cao). Các mục có nhãn **[Đề xuất]** hoặc **[Cần chốt]** chờ xác nhận trước khi bắt đầu code.

---

## 1. Tổng quan & Nguyên tắc An toàn (Safety, Compliance & Anti-Flagging)

Để website mang lại trải nghiệm "đứng tim" chân thực nhưng vẫn **an toàn cho người dùng**, **không bị Google Safe Browsing / Microsoft SmartScreen gắn cờ Scareware / Tech Support Scam** hoặc Vercel khóa domain, dự án tuân thủ các nguyên tắc sau:

* **100% Client-side Visual Illusion:** Không thu thập dữ liệu cá nhân, không lưu log IP vào database, không tải file lạ, không yêu cầu quyền nhạy cảm (`Camera`, `Mic`, `Geolocation`, `Notification`).
* **Chống gắn cờ Phishing & Scareware (Nâng cấp quan trọng):**
  * Tuyệt đối không tạo form nhập mật khẩu, OTP, thông tin thẻ; không giả mạo ngân hàng/MXH; không dùng logo bản quyền chính thức của Apple/Microsoft/Google; không hiện số điện thoại giả hay yêu cầu chuyển tiền/chuộc dữ liệu.
  * **Kiểm soát ngữ điệu (Copy Calibration):** Giai đoạn đầu tạo cảm giác bất ngờ bằng dữ liệu kỹ thuật thật (IP, vùng mạng, kích thước màn hình, trình duyệt), nhưng từ nửa sau chuyển nhanh sang nội dung **troll hài hước phi lý** (*"Đang gửi 4.291 ảnh dìm lên story công khai..."*, *"Đang nhắn 'Em nhớ anh' cho người yêu cũ..."*) để vừa buồn cười hơn, vừa tránh bị bộ lọc/người xem nhầm là mã độc thật.
  * **Minh bạch trên trang tạo link (`/`):** Có dòng disclaimer rõ ràng ở footer (*"Ứng dụng giải trí client-side — không thu thập hay lưu trữ dữ liệu cá nhân"*) để trình duyệt/nền tảng hosting nhận diện đúng mục đích.
* **An toàn sức khỏe & giác quan (Accessibility Safety):**
  * **Chống động kinh ánh sáng (WCAG 2.3.1):** Mọi hiệu ứng chớp/glitch bị giới hạn tối đa **< 3 nhịp chớp/giây** (không nhấp nháy strobe tốc độ cao).
  * **Giới hạn âm lượng Web Audio:** Gắn `GainNode` tổng giới hạn mức an toàn (`<= 0.35`, kèm ramp `50ms` tránh tiếng nổ *pop/click* đột ngột gây đau tai khi nạn nhân đeo tai nghe).
* **Tự động kết thúc nhanh (Auto-Reveal):**
  * Mặc định rút gọn xuống **14–16 giây** (thay vì 22–25 giây) để tránh nạn nhân hoảng quá tắt ngang trình duyệt ở giây thứ 8–10 mà chưa kịp thấy màn hình lật kèo.
  * **[Đề xuất]** Cho người tạo chọn mức độ căng: `Nhẹ (10s)` / `Chuẩn (15s)` / `Căng (22s)`.
* **Lối thoát khẩn cấp (Emergency Kill Switch):**
  * PC: Giữ `Space` hoặc `Esc` `2.5s–3s` → nhảy thẳng sang `REVEAL` và nhả toàn bộ lock.
  * Mobile: Chạm `5 lần` trong `2s` tại vùng góc trên-trái (`x < 80px, y < 80px`) → nhảy thẳng sang `REVEAL`.

---

## 2. Tech Stack & Trạng thái Workspace Hiện tại

* **Workspace hiện tại:** `d:\ca_nhan\moment-drop` (đã khởi tạo sẵn Nuxt `^4.7.1`, Vue `^3.5.46`, Vue Router `^5.5.3`, cấu trúc `app/` chuẩn Nuxt 4).
* **Tên vỏ bọc thương hiệu (Brand Disguise):** Tận dụng luôn tên **MomentDrop** (*"Chia sẻ khoảnh khắc tức thì"*) cho giao diện mồi nhử & domain — tự nhiên và đáng tin hơn nhiều so với tên miền chứa chữ `prank` hoặc `troll`.
* **Ngôn ngữ:** TypeScript (strict mode).
* **Styling:** **Tailwind CSS v4** cài trực tiếp qua `tailwindcss` + `@tailwindcss/vite` (nhẹ, không cần module trung gian, cấu hình trong `nuxt.config.ts`) + `effects.css` (Custom CSS Keyframes cho Glitch/Shake/CRT, ưu tiên `transform`/`opacity` chạy GPU).
* **Âm thanh:** Native **Web Audio API** (tổng hợp Oscillator & Noise Buffer, 0 file MP3, độ trễ 0ms).
* **Haptics:** `navigator.vibrate()` trên Android (có fallback rung hình ảnh + âm trầm trên iOS).
* **Hosting & Edge Data:** Vercel (tận dụng Vercel Geo/IP Headers qua Nitro Server Route `/api/recon`).
* **State & Storage:** 100% Stateless (không Database). Cấu hình cá nhân hóa được đóng gói gọn vào URL.

---

## 3. Ma trận Tương thích Thực tế (Mobile WebView, iOS, Android, Desktop)

> **Điểm mù quan trọng đã được xử lý:** Phần lớn người dùng Việt Nam mở link gửi qua **Zalo, Messenger, Telegram** sẽ chạy trong **In-App WebView**, không phải Chrome/Safari độc lập. Hệ thống được thiết kế để hoạt động mượt ở cả WebView lẫn trình duyệt gốc.

| Tính năng | iOS Safari / Zalo iOS WebView | Android Chrome / Zalo Android WebView | Desktop (Windows / macOS) | Giải pháp Fallback bắt buộc |
| :--- | :--- | :--- | :--- | :--- |
| **Fullscreen API** | **Không hỗ trợ** trên iPhone (non-video) | Hỗ trợ Chrome; WebView hay từ chối | Hỗ trợ đầy đủ | Thiết kế nền `fixed inset-0 h-[100dvh] w-screen` + `env(safe-area-inset-*)` để giả lập toàn màn hình mượt mà ngay cả khi Fullscreen API bị từ chối. |
| **Web Audio API** | Hỗ trợ nhưng **im lặng nếu gạt nút tắt chuông (Mute Switch)**; bắt buộc `resume()` **đồng bộ trong click handler** | Hỗ trợ tốt (cần user gesture) | Hỗ trợ tốt | Khởi tạo & `resume()` `AudioContext` ngay trong sự kiện `pointerdown`/`click` (không đặt sau `setTimeout`). Gọi kèm `navigator.audioSession.type = 'playback'` (nếu trình duyệt hỗ trợ). Hiệu ứng thị giác phải đủ "sốc" ngay cả khi tắt tiếng. |
| **Rung (`navigator.vibrate`)** | **Không hỗ trợ** | Hỗ trợ (trừ chế độ tiết kiệm pin / một số WebView) | Không áp dụng | Trên iOS: thay bằng hiệu ứng rung khung hình (`screen-shake`) + tiếng *thump* trầm. |
| **Battery API (`getBattery`)** | **Không hỗ trợ** (Safari/Firefox bỏ API này) | Hỗ trợ trên Chromium | Hỗ trợ Chrome/Edge; không có trên Safari/Firefox | Dùng bộ tín hiệu thật luôn có sẵn: `IP`, `City/Region`, `OS & Browser`, `Độ phân giải màn hình`, `Timezone`, `Ngôn ngữ`, `Số nhân CPU`, `Loại mạng (4G/Wi-Fi)` — chỉ hiện `% Pin` khi API có trả về. |
| **Nhận diện iPad / Windows 11** | iPadOS 13+ khai báo UA là `Macintosh` | Chrome freeze UA (`Android 10; K`) | Chrome freeze UA (`Windows NT 10.0`) | Dùng kết hợp `navigator.userAgentData` (Client Hints) + `navigator.maxTouchPoints > 1` để nhận đúng iPadOS (hiển thị `HijackIOS` + `GhostTouches`, không nhầm sang Desktop). |
| **Soft-Lock (Back / Close)** | Vuốt Back & nút `X` của WebView không chặn được bằng `beforeunload` | Nút Back chặn được 1 bước nếu có user gesture | **Không thể chặn `Ctrl+W`** bằng JS; chỉ chặn `contextmenu`, `F5`, `Ctrl+R`, `F12` | Chỉ push **1 state lịch sử** ngay khi click (dọn sạch khi vào `REVEAL`), tránh vòng lặp `pushState` gây lỗi trình duyệt hoặc bị gắn cờ abusive. |

---

## 4. Cấu trúc Thư mục (Nuxt 4 Standard — Workspace `moment-drop`)

```text
moment-drop/
├── nuxt.config.ts                 # Nuxt 4, @tailwindcss/vite, route rules, runtimeConfig
├── app/
│   ├── app.vue                    # Root shell, quản lý lock body class khi active
│   ├── assets/
│   │   └── css/
│   │       ├── main.css           # @import "tailwindcss"; + base tokens
│   │       └── effects.css        # Keyframes: glitch (<3Hz), screen-shake, crt-scanline, crack
│   ├── composables/
│   │   ├── usePrankEngine.ts      # State Machine 4 giai đoạn, timeline chính xác, bộ đếm panic clicks
│   │   ├── useSoundEngine.ts      # Web Audio API synthesizer (sync unlock, volume cap <= 0.35)
│   │   ├── useDeviceDetect.ts     # Nhận diện OS (iOS/iPadOS, Android, Windows, macOS) + real device signals
│   │   ├── useSoftLock.ts         # Fullscreen (best-effort), 1-step history trap, keyboard/touch lock, Kill Switch
│   │   └── usePayloadCodec.ts     # Encode/Decode compact + obfuscation Base64URL (UTF-8 safe, validate độ dài)
│   ├── components/
│   │   ├── bait/                  # Màn hình mồi nhử (Giai đoạn 1 — thương hiệu MomentDrop)
│   │   │   ├── BaitPhotoAlbum.vue # Vỏ bọc: Album ảnh kỷ niệm bị làm mờ
│   │   │   ├── BaitLuckyGift.vue  # Vỏ bọc: Hộp quà / Lì xì bí mật
│   │   │   ├── BaitBreakingNews.vue # Vỏ bọc: Tin nóng vừa đăng
│   │   │   └── BaitSecretMsg.vue  # [Đề xuất] Vỏ bọc: Tin nhắn ẩn danh mới gửi tới bạn
│   │   ├── effects/               # Lớp phủ hiệu ứng (Overlay)
│   │   │   ├── GlitchOverlay.vue  # Xé hình RGB split, chớp an toàn <3Hz (Giai đoạn 2)
│   │   │   ├── RogueCursor.vue    # Chuột giả đi ngược hướng dùng translate3d GPU (PC)
│   │   │   ├── GhostTouches.vue   # Loạn cảm ứng & vết nứt kính SVG nhẹ (Mobile/iPad)
│   │   │   └── FakeTerminal.vue   # Log chạy lệnh hiển thị dữ liệu thật của thiết bị
│   │   ├── hijack/                # Giao diện bị chiếm quyền theo OS (Giai đoạn 3)
│   │   │   ├── HijackIOS.vue      # Popup phong cách iOS frosted glass nhân bản khi bấm Hủy/Đóng
│   │   │   ├── HijackAndroid.vue  # Cảnh báo hệ thống tối + thanh pin giả + rung theo nhịp
│   │   │   └── HijackDesktop.vue  # Terminal → Windows BSOD (Windows) hoặc macOS Kernel Panic (macOS)
│   │   └── reveal/                # Màn hình lật kèo (Giai đoạn 4)
│   │       └── RevealScreen.vue   # Lời nhắn cá nhân, thống kê số lần bấm hoảng loạn, nút chơi lại ngược
│   └── pages/
│       ├── index.vue              # Trình tạo link troll + mẫu câu sẵn + xem thử an toàn + disclaimer
│       └── s/
│           └── [code].vue         # Trang đích cho nạn nhân (SSR Dynamic OG Meta; hỗ trợ redirect từ /v/[code] nếu cần)
├── server/
│   └── api/
│       └── recon.get.ts           # Đọc Vercel Headers (IP, City, Country, UA) với Cache-Control: no-store
└── public/
    └── og/                        # Ảnh thumbnail 1200x630 tĩnh cho từng vỏ bọc mồi nhử
        ├── og-photo.jpg
        ├── og-gift.jpg
        ├── og-news.jpg
        └── og-secret.jpg          # [Đề xuất]
```

---

## 5. Thiết kế Dữ liệu, Bảo mật Payload & Mã hóa URL (Stateless)

Thay vì dùng database, trang tạo link (`app/pages/index.vue`) đóng gói cấu hình thành một mảng nén nhỏ gọn, áp dụng bước xáo trộn byte nhẹ (XOR mask cố định) rồi mã hóa **Base64URL** (UTF-8 safe) và gắn vào đường dẫn `/s/[code]`.

### 5.1. Schema cấu hình (`PrankConfig`)
```ts
export type BaitTheme = 'photo' | 'gift' | 'news' | 'secret';
export type IntensityLevel = 0 | 1 | 2; // 0: Nhẹ (10s), 1: Chuẩn (15s - mặc định), 2: Căng (22s)

export interface PrankConfig {
  n: string;            // Target Name (Tên nạn nhân, max 40 ký tự)
  b: BaitTheme;         // Bait Theme (Vỏ bọc mồi nhử)
  m: string;            // Custom Reveal Message (Câu chốt khi lật kèo, max 180 ký tự)
  s?: string;           // Sender Name (Tên người gửi, max 40 ký tự)
  l?: IntensityLevel;   // [Đề xuất] Mức độ thời lượng (mặc định: 1 = 15s)
}
```

### 5.2. Nâng cấp Codec & Bảo mật
* **Giảm độ dài URL & giấu dấu vết JSON:** Thay vì encode nguyên JSON object (luôn bắt đầu bằng `eyJ...`, người rành kỹ thuật nhìn là biết Base64 JSON), chuyển thành mảng ngắn `[version, baitIndex, intensity, n, m, s]` → UTF-8 bytes → XOR obfuscate → Base64URL. URL ngắn hơn ~30–35% và trông giống mã chia sẻ tự nhiên (VD: `https://moment-drop.vercel.app/s/k9X2mQ7...`).
* **Validation & Chống XSS:**
  * Giới hạn kích thước raw `[code]` tối đa `1024` ký tự trước khi decode để tránh payload phình to làm nghẽn SSR.
  * Cắt độ dài & trim tất cả trường text (`n`, `m`, `s`).
  * **Tuyệt đối không dùng `v-html`** cho bất kỳ dữ liệu nào lấy từ URL (luôn render qua Vue text interpolation `{{ }}`).
* **Fallback an toàn:** Nếu `[code]` lỗi/rác/hết hạn định dạng, tự động trả về cấu hình mặc định sạch (`n: 'Bạn'`, `b: 'photo'`, `m: 'Hết hồn chưa? Bị troll rồi nhé! 😂'`, `l: 1`).

---

## 6. Server API & Dynamic Open Graph (SSR)

### 6.1. Server Route: `server/api/recon.get.ts`
Tận dụng các header miễn phí của Vercel Edge để lấy dữ liệu thật theo thời gian thực:
* **Bắt buộc đặt header:** `Cache-Control: no-store, no-cache, must-revalidate` để Vercel CDN **không bao giờ cache chéo** IP/City của người này trả về cho người khác.
* **Thứ tự đọc IP:** `x-vercel-forwarded-for` → `x-real-ip` → `x-forwarded-for` (chỉ lấy phần tử đầu tiên). Nếu là IPv6 dài, rút gọn khéo léo (VD: `2402:800:63a4::****`) để hiển thị đẹp trên terminal mà vẫn giữ độ chân thực.
* **Vị trí mạng:** `x-vercel-ip-city` & `x-vercel-ip-country` (`decodeURIComponent` an toàn bằng `try/catch`). Lưu ý thực tế mạng 4G/5G Việt Nam thường định tuyến về gateway lớn (HN/HCM), nên hiển thị nhãn trung thực kiểu `ISP Node: Ho Chi Minh City, VN` thay vì giả danh GPS chính xác.
* **Không gọi `/api/recon` trong SSR của `/s/[code]`:** Chỉ fetch ngầm ở phía client khi đang ở giai đoạn `BAIT`, giúp trang SSR sạch, không lộ IP của bot crawler Facebook/Zalo và tránh hydration mismatch.
* **Fallback Localhost (`dev`):** Trả dữ liệu mô phỏng hợp lý (`113.161.48.92`, `Ho Chi Minh City, VN`) để test dễ dàng.

### 6.2. Dynamic Open Graph chuẩn Zalo / Messenger / Telegram tại `app/pages/s/[code].vue`
* **Sửa lỗi đường dẫn ảnh tương đối:** Luôn dùng **URL tuyệt đối** ghép từ `useRequestURL().origin` (hoặc `runtimeConfig.public.siteUrl`) cho `ogImage` và `ogUrl` — vì Zalo và Facebook Messenger thường bỏ qua ảnh khi `og:image` chỉ là `/og/og-photo.jpg`.
* **Đầy đủ thẻ meta chuẩn:** `ogTitle`, `ogDescription`, `ogImage`, `ogImageWidth: 1200`, `ogImageHeight: 630`, `ogType: 'website'`, `ogUrl`, `twitterCard: 'summary_large_image'`.
* **Cá nhân hóa tiêu đề OG theo tên (nếu có):**
  * `photo`: *"{{ n ? n + ' ơi, có' : 'Có' }} album ảnh kỷ niệm mới được chia sẻ với bạn"* (`og-photo.jpg`)
  * `gift`: *"{{ s ? s + ' vừa gửi cho bạn' : 'Bạn vừa nhận được' }} 1 hộp quà bí mật!"* (`og-gift.jpg`)
  * `news`: *"Tin nóng vừa đăng: Xem ngay kẻo bị gỡ!"* (`og-news.jpg`)
  * `secret` **[Đề xuất]**: *"Có người vừa gửi 1 tin nhắn ẩn danh cho {{ n || 'bạn' }}..."* (`og-secret.jpg`)

---

## 7. Kịch bản State Machine & Timeline 4 Giai đoạn

Quản lý bằng `usePrankEngine.ts` với 4 trạng thái: `BAIT` → `GLITCH` → `HIJACK` → `REVEAL`. Toàn bộ timer được quản lý tập trung và tự động `clearTimeout`/`clearInterval` khi người dùng kích hoạt Kill Switch hoặc rời trang.

*Ví dụ mốc thời gian dưới đây theo cấu hình **Chuẩn (`15s`)** — các mức `Nhẹ (10s)` và `Căng (22s)` sẽ tự scale tỷ lệ tương ứng.*

| Giai đoạn | Mốc thời gian (Chuẩn 15s) | Hành vi & Hiệu ứng chi tiết |
| :--- | :--- | :--- |
| **1. `BAIT`** | Chờ tương tác đầu tiên | Giao diện vỏ bọc MomentDrop sạch đẹp, nút CTA hấp dẫn. Gọi ngầm `/api/recon` và thu thập sẵn tín hiệu thiết bị (`useDeviceDetect`). Nếu có query `?preview=1`, hiển thị nút nhỏ *"Đang xem thử • Thoát"* ở góc dưới. |
| **2. `GLITCH`** | `0.0s` → `2.2s` (Ngay khi click) | 1. **Đồng bộ trong click handler:** Khởi tạo & `resume()` `AudioContext`, gọi `requestFullscreen()` (best-effort), gọi `useSoftLock().engage()`.<br>2. Đóng băng nút bấm `0.35s` (tạo cảm giác đơ máy thật), sau đó xé hình RGB split + 2 nhịp chớp tối an toàn (< 3Hz).<br>3. Phát tiếng rè tĩnh điện ngắn + 1 tiếng *bíp* hệ thống. Rung 3 nhịp trên Android. |
| **3. `HIJACK`** | `2.2s` → `15.0s` | 1. Mount component theo đúng OS (`HijackIOS`, `HijackAndroid`, `HijackDesktop` — phân tách Windows/macOS).<br>2. Terminal/cảnh báo chạy **dữ liệu thật**: `Target: [Tên]`, `IP`, `ISP Node (City)`, `Device/OS`, `Screen`, `Battery %` (nếu có).<br>3. Bật `RogueCursor` (PC) hoặc `GhostTouches` (Mobile/iPad).<br>4. Đếm số lần nạn nhân bấm/chạm hoảng loạn (`panicClicks++`), mỗi lần chạm sinh phản hồi lỗi + rung nhẹ + tiếng bíp ngắn.<br>5. **Cao trào chuyển tông hài (`9.5s` → `15.0s`):** Thanh tiến trình *"Đang đăng 4.291 ảnh dìm trong thư viện lên story công khai..."* / *"Đang gửi 'Em nhớ anh' cho người yêu cũ..."* chạy nhanh lên **99%** ở giây `13.2s` rồi đứng khựng `1.8s` trước khi nổ màn lật kèo. |
| **4. `REVEAL`** | `15.0s`+ | 1. Dừng ngay âm thanh cảnh báo, phát giai điệu vui/chiến thắng nhẹ.<br>2. Nhả `useSoftLock().release()`, dọn state lịch sử đã push và thoát Fullscreen.<br>3. Hiện màn hình lật kèo: lời nhắn cá nhân hóa của người gửi + thẻ thống kê hài hước (**"Bạn đã bấm loạn xạ X lần trong 15 giây hoảng loạn!"**) + 2 nút CTA: **"Troll lại [Tên người gửi]"** (đảo sẵn vai người gửi ↔ nạn nhân) và **"Tạo link troll người khác"**. |

---

## 8. Đặc tả UI/UX Chi tiết

### 8.1. Giao diện OS-Aware (`Hijack*`)
* **iOS & iPadOS (`HijackIOS.vue`):**
  * Nền tối mờ (`100dvh`), font `-apple-system, BlinkMacSystemFont`.
  * Hộp thoại Alert phong cách iOS (bo góc `14px`, `backdrop-filter: blur(20px)`, đường kẻ nút mảnh `0.5px`, không dùng logo Apple thật).
  * Nội dung: *"Cảnh báo phiên kết nối: Phát hiện thao tác từ xa trên thiết bị của [Tên]. Tiến trình đồng bộ thư viện ảnh đang chạy..."*
  * Khi bấm *"Hủy"* hoặc *"Đóng"*, không tắt mà nhân bản thêm hộp thoại lệch tọa độ (tối đa 6–8 lớp để giữ mượt 60fps trên máy yếu) + đẩy dần log sang nội dung troll hài.
* **Android (`HijackAndroid.vue`):**
  * Thanh trạng thái giả ở vùng an toàn mép trên (pin đỏ 1%, icon cảnh báo) + nền đen chữ đỏ/trắng kiểu màn hình chuẩn đoán hệ thống.
  * Kết hợp `navigator.vibrate([180, 90, 180, 90, 350])` lặp mỗi 3 giây (dừng lập tức khi vào `REVEAL` hoặc unmount).
* **Desktop (`HijackDesktop.vue`) — Hỗ trợ cả Windows & macOS:**
  * **Giai đoạn đầu (`2.2s` → `9.5s`):** Cửa sổ Terminal giả chạy lệnh `connect --ip=...`, `scan_device`, `sync_gallery --target="..."` kết hợp `RogueCursor` đi ngược hướng chuột thật (render bằng `transform: translate3d` + `cursor: none`).
  * **Giai đoạn sau (`9.5s` → `15.0s`):**
    * **Windows:** Màn hình xanh phong cách BSOD hài hước với mặt mếu `:(`, mã lỗi vui (`ERR_TOO_MUCH_ANH_DIM`) và thanh `%` dừng ở `99%`.
    * **macOS:** Màn hình tối kiểu Kernel Panic đa ngôn ngữ kèm thanh tiến trình đồng bộ ảnh dìm lên iCloud công khai dừng ở `99%` (giữ trọn ảo giác thật cho người dùng Mac!).

### 8.2. Trang Tạo Link (`app/pages/index.vue`) — Nâng cấp Trải nghiệm Người gửi
* Form đơn giản, điền xong trong 15 giây:
  1. **Tên nạn nhân** (tùy chọn, mặc định *"Bạn"*).
  2. **Chọn vỏ bọc mồi nhử** (Card trực quan: Album ảnh / Hộp quà / Tin nóng / *[Đề xuất]* Tin nhắn ẩn danh).
  3. **Lời nhắn lật kèo** + **3–4 chip mẫu câu bấm 1 chạm** (VD: *"Hết hồn chưa? Ra trà sữa tạ lỗi nha 🧋"*, *"Bị lừa rồi nhé! 😂"*, *"Đùa tí thôi, chúc mừng sinh nhật! 🎂"*).
  4. **Tên người gửi** (tùy chọn — dùng cho lời nhắn & nút "Troll lại" ở màn Reveal).
  5. **[Đề xuất] Độ căng:** `Nhẹ (10s)` | `Chuẩn (15s)` | `Căng (22s)`.
* **Nút hành động:**
  * **Sao chép link / Chia sẻ ngay** (ưu tiên `navigator.share()` trên Mobile để đẩy thẳng sang Zalo/Messenger, fallback `navigator.clipboard.writeText()`).
  * **Xem thử an toàn** (mở `/s/[code]?preview=1` để tự kiểm tra hiệu ứng trên máy mình trước khi gửi).
  * **[Đề xuất] Khung xem trước thẻ link Zalo/Messenger** ngay trong form để người tạo thấy chính xác nạn nhân sẽ nhìn thấy gì khi nhận link.
* **Footer minh bạch:** Disclaimer ngắn gọn xác nhận đây là web giải trí client-side, không thu thập dữ liệu.

---

## 9. Lộ trình Triển khai (Implementation Phases)

### Phase 1: Hạ tầng & Dữ liệu cốt lõi
- [x] Khởi tạo project Nuxt 4 (`moment-drop` — đã có sẵn `nuxt ^4.7.1`, `vue ^3.5.46`).
- [ ] Cài đặt Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`), cấu hình `nuxt.config.ts` và `app/assets/css/main.css`.
- [ ] Xây dựng `server/api/recon.get.ts` (đọc Vercel headers, format IPv6, `Cache-Control: no-store`, fallback localhost).
- [ ] Xây dựng `usePayloadCodec.ts` (compact array + XOR obfuscation + Base64URL UTF-8 + giới hạn độ dài + unit test nhỏ xác minh encode/decode tiếng Việt & input lỗi).
- [ ] Xây dựng `useDeviceDetect.ts` (UA + Client Hints + iPadOS touch detection + fallback khi không có Battery API).
- [ ] Thiết lập route `app/pages/s/[code].vue` với Dynamic `useSeoMeta()` dùng **absolute URL** cho `og:image`.

### Phase 2: Engine Âm thanh, Hiệu ứng & Soft-Lock
- [ ] Xây dựng `useSoundEngine.ts` bằng Web Audio API (sync unlock trong click, volume cap `<= 0.35`, ramp chống tiếng pop, static/beep/alarm/reveal chime).
- [ ] Xây dựng `useSoftLock.ts` (best-effort fullscreen, 1-step history trap có cleanup, keyboard/touch lock thực tế, Kill Switch PC & Mobile).
- [ ] Viết `effects.css` (glitch `< 3Hz`, screen-shake, CRT scanline) và tạo `GlitchOverlay.vue`, `RogueCursor.vue`, `GhostTouches.vue`, `FakeTerminal.vue`.

### Phase 3: 4 Giai đoạn & Giao diện OS-Aware
- [ ] Xây dựng `usePrankEngine.ts` (State Machine 4 bước, hỗ trợ 3 mức thời lượng, đếm `panicClicks`, cleanup timer tuyệt đối).
- [ ] Tạo các component mồi nhử (`BaitPhotoAlbum`, `BaitLuckyGift`, `BaitBreakingNews`, và `BaitSecretMsg` nếu chốt).
- [ ] Tạo 3 component Hijack (`HijackIOS`, `HijackAndroid`, `HijackDesktop` gồm cả Windows BSOD + macOS Kernel Panic).
- [ ] Tạo `RevealScreen.vue` (lời nhắn cá nhân + panic stats + nút boomerang troll ngược).

### Phase 4: Trang Tạo Link, Tài sản OG & Kiểm thử Chéo thiết bị
- [ ] Xây dựng `app/pages/index.vue` (form + chip mẫu câu + chia sẻ nhanh + chế độ `?preview=1` + disclaimer).
- [ ] Tạo bộ ảnh thumbnail chuẩn `1200x630` trong `public/og/`.
- [ ] Kiểm thử thực tế trên:
  * Chrome Desktop (Windows/macOS) — kiểm tra `RogueCursor`, Fullscreen, Kill Switch `Space`.
  * iPhone Safari **và Zalo/Messenger iOS WebView** — kiểm tra `100dvh`, `safe-area`, âm thanh khi bật/tắt nút gạt im lặng, fallback không có Battery/Vibrate.
  * Android Chrome **và Zalo/Messenger Android WebView** — kiểm tra rung, fullscreen fallback, nút Back.

### Phase 5: Deploy & Xác minh Production trên Vercel
- [ ] Push code lên GitHub và deploy Vercel.
- [ ] Xác minh `/api/recon` trả về đúng IP & City thật và có header `Cache-Control: no-store`.
- [ ] Gửi link thật vào chat cá nhân trên Zalo & Messenger để kiểm tra khung preview OG (ảnh `1200x630` + tiêu đề cá nhân hóa) và test toàn bộ luồng đầu-cuối.

---

## 10. Các Quyết định Cần Chốt Trước Khi Code `[Cần chốt]`

1. **Kênh chia sẻ & mục tiêu chính:** Dự án chủ yếu dùng chơi nội bộ với bạn bè qua Zalo/Messenger, hay có ý định làm viral công khai (TikTok/Facebook)?
2. **Độ "căng" & Thời lượng mặc định:** Chốt mặc định **15 giây** + chuyển tông hài từ giây thứ ~9.5 (an toàn, giữ chân được đến Reveal), hay giữ kiểu căng **20–25 giây** như bản nháp ban đầu?
3. **Phạm vi MVP cho các đề xuất nâng cấp:** Có chốt đưa vào bản đầu (MVP) các mục sau không?
   * Vỏ bọc thứ 4: **Tin nhắn ẩn danh (`BaitSecretMsg`)**
   * Thanh chọn độ căng (`Nhẹ 10s / Chuẩn 15s / Căng 22s`)
   * Khung xem trước thẻ link Zalo/Messenger ngay trên trang tạo link (`/`)
   * Nhánh **macOS Kernel Panic** trong `HijackDesktop.vue`
4. **Đường dẫn chia sẻ & Thương hiệu:** Chốt dùng tên vỏ bọc **MomentDrop** và route `/s/[code]` (kèm obfuscate gọn URL), hay vẫn giữ `/v/[code]`?
5. **Ảnh OG (`public/og/*.jpg`):** Bạn muốn tự cung cấp ảnh thật/thiết kế riêng, hay để mình tạo sẵn bộ ảnh `1200x630` chuyên nghiệp luôn khi triển khai?
