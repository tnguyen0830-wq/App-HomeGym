# App HomeGym

Web app tiếng Việt để tập gym tại nhà bằng điện thoại. Máy dùng: Smith có cáp đôi RitKeep PMAX 5600 và tạ đơn BowFlex 52.
App cho biết hôm nay tập gì, chỉ cách tập bằng hình chuyển động, ghi lại tạ và số lần, đếm giờ nghỉ, rồi gợi ý mức tạ cho buổi sau.

Không cần máy chủ, không cần đăng nhập. Dữ liệu chỉ nằm trên điện thoại của bạn.

## Chạy trên máy tính

App cần chạy qua một máy chủ web nhỏ. Mở thẳng file `index.html` thì service worker sẽ không chạy.

```bash
cd App-HomeGym
python3 -m http.server 8000
```

Sau đó mở `http://localhost:8000` trên trình duyệt. Muốn xem như trên điện thoại thì bấm F12 rồi chọn chế độ điện thoại.

Chạy test:

```bash
node --test tests/logic.test.js   # quy tắc mức tạ, chu kỳ, lịch, đổi đơn vị
node tests/check-data.js          # 30 bài và hình vẽ phải giống hệt trang-mau.html
```

## Đưa lên mạng (HTTPS) để cài vào điện thoại

Muốn cài app lên màn hình chính và dùng khi mất mạng, app phải chạy qua HTTPS. Cách dễ nhất là GitHub Pages (miễn phí):

1. Vào kho `App-HomeGym` trên GitHub, chọn **Settings → Pages**.
2. Ở mục **Branch**, chọn nhánh `main`, thư mục `/ (root)`, rồi bấm **Save**.
3. Chờ 1–2 phút. Địa chỉ app sẽ có dạng `https://<tên-github>.github.io/App-HomeGym/`.
4. Mở địa chỉ đó trên điện thoại:
   - **Android (Chrome):** bấm ⋮ rồi chọn **Thêm vào màn hình chính** hoặc **Cài đặt ứng dụng**.
   - **iPhone (Safari):** bấm nút Chia sẻ rồi chọn **Thêm vào MH chính**.
5. Mở app một lần khi có mạng. Từ đó trở đi, tắt mạng vẫn mở và tập được.

Lưu ý: kho GitHub riêng tư chỉ bật được Pages với gói GitHub trả phí. Nếu dùng gói miễn phí, có hai cách: để kho ở chế độ công khai (trong code không có dữ liệu cá nhân, vì dữ liệu tập chỉ lưu trên điện thoại), hoặc dùng Netlify hoặc Cloudflare Pages.

**Cập nhật app:** sau khi sửa file, đổi số `VERSION` trong `sw.js` (ví dụ `homegym-v3`). Như vậy điện thoại mới tải bản mới. Mở app hai lần là thấy bản mới.

## Video mẫu cho từng bài

App tự phát video nếu có file trong thư mục `videos/` (ví dụ `videos/bench.mp4`, `videos/warm-1.mp4`, `videos/cool-1.mp4`). Bài chưa có video thì app hiện hình 3D (người giải phẫu trắng, cơ đang tập sáng đỏ, bàn tay nắm dụng cụ, kéo ngang để xoay).

- Danh sách tên file: `videos/README.md`.
- Câu lệnh để tạo video bằng AI cho cả 44 bài: `prompts-video.md`.
- Tải lên: trên GitHub mở thư mục `videos` → **Add file → Upload files**. Nên dùng MP4 8–10 giây, dưới 5 MB.
- Video không được lưu để dùng khi mất mạng (file lớn). Khi mất mạng app quay về hình 3D.

## Sao lưu dữ liệu

Dữ liệu nằm trong IndexedDB của trình duyệt trên điện thoại. Xóa app, xóa dữ liệu trình duyệt hoặc đổi máy đều làm mất dữ liệu.

- **Sao lưu:** vào **Cài đặt → Xuất dữ liệu (JSON)**. Lưu file `app-homegym-NGÀY.json` vào Google Drive, iCloud hoặc gửi email cho chính mình. Nên làm mỗi tuần.
- **Khôi phục:** vào **Cài đặt → Nhập dữ liệu từ file**. App sẽ kiểm tra file và hỏi trước khi ghi đè.
- File sao lưu có số phiên bản dữ liệu. Bản app mới hơn vẫn đọc được file cũ.

## Cấu trúc

| File | Nội dung |
|---|---|
| `index.html` | Khung trang, điều hướng dưới cùng |
| `css/app.css` | Giao diện: đỏ, đen, trắng; sân khấu tối cho hình người |
| `js/figure.js` | Bộ vẽ người SVG, **chép nguyên** từ `trang-mau.html` |
| `js/figure3d.js` | Dựng ma-nơ-canh 3D từ cùng dữ liệu tư thế |
| `vendor/` | three.js (MIT) |
| `js/data.js` | 30 bài, lịch `D`, khởi động `W`, giãn cơ `C`, **chép nguyên** từ `trang-mau.html`, cộng thêm dụng cụ và bảng đổi bài |
| `js/logic.js` | Hàm thuần: mức tạ, tăng tiến, chu kỳ 8 tuần, lịch, đổi đơn vị |
| `js/store.js` | IndexedDB, số phiên bản dữ liệu và bước nâng cấp |
| `js/app.js` | Các màn hình: Hôm nay, Đang tập, Thư viện, Tiến bộ, Cài đặt |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA: cài lên máy, chạy khi mất mạng |
| `tests/` | Test cho `logic.js` và kiểm tra dữ liệu so với file mẫu |

## Những lựa chọn đã tự quyết

Prompt cho phép tự chọn cách đơn giản nhất và ghi lại ở đây:

- **Đối chiếu với file mẫu:** 30 bài, lịch, khởi động và giãn cơ trong prompt khớp hoàn toàn với `trang-mau.html`. Chỉ khác một chỗ: file mẫu ghi nghỉ 60–90 giây với bài cáp nhỏ, còn prompt ghi 75 giây. App theo prompt (bài lớn 120 giây, bài nhỏ 75 giây), và bạn chỉnh được trong Cài đặt.
- **Hình người 3D:** theo yêu cầu sau này của bạn, hình được dựng 3D bằng three.js (`js/figure3d.js`): ma-nơ-canh trắng, sân khấu tối, có bóng đổ, cơ đang tập phát sáng đỏ. Tư thế và chuyển động lấy từ dữ liệu trong file mẫu; khớp gối, khuỷu vẫn tính bằng `ik()` của bộ vẽ gốc. Trên màn hình Đang tập và trang chi tiết, kéo ngang để xoay hình. Danh sách dùng ảnh 3D tĩnh để máy chạy nhẹ. Máy không hỗ trợ WebGL thì app tự dùng hình vẽ 2D cũ. Giao diện mặc định là Tối.
- **three.js** (giấy phép MIT, `vendor/three-LICENSE.txt`) được lưu sẵn trong thư mục `vendor/` để chạy khi mất mạng, không cần bước build.
- **Lưu tạ:** mọi số tạ lưu bằng lb. Khi chọn kg, app chỉ đổi lúc hiện số. Khi gõ số bằng kg, app làm tròn về mức có thật trên dụng cụ, nên đổi qua lại không bị lệch.
- **Chọn tạ:** nút + và − đi theo đúng các mức của dụng cụ: danh sách BowFlex, cáp mỗi nấc 12,5 lb, Smith = 35 lb + các cặp bánh bạn có. Chạm vào số để gõ trực tiếp.
- **Cáp tối đa:** các mức cáp là bội số của 12,5 lb, không vượt mức tối đa trong Cài đặt. Với mặc định 160 lb, mức cao nhất là 150 lb. Hãy kiểm tra trên máy thật rồi sửa trong Cài đặt.
- **Bánh tạ Smith mặc định:** mỗi loại 2 bánh, gồm 2,5; 5; 10; 25; 45 lb. Sửa trong Cài đặt cho đúng số bánh bạn có.
- **Điền sẵn hiệp:** số tạ lấy theo mức gợi ý (là mức lần trước, đã điều chỉnh theo quy tắc). Số lần lấy theo hiệp cùng thứ tự của lần trước.
- **Tăng tạ chỉ từ tuần 4 đến 7**, đúng như prompt. Tuần 1–3 giữ tạ. Quy tắc giảm tạ (hai buổi liền không đạt, nghỉ quá 14 ngày) áp dụng mọi tuần.
- **Quy tắc 20%:** nếu nấc kế nặng hơn 20% thì giữ tạ và tăng mục tiêu thêm 2 lần mỗi hiệp. Đạt được thì mới lên nấc. Đúng 20% (ví dụ 25 → 30 lb) vẫn được tăng.
- **Chu kỳ 8 tuần** bắt đầu từ buổi tập đầu tiên. Bắt đầu lại được trong Cài đặt. Sau tuần 8 quay về tuần 2.
- **Lịch 4 buổi:** nếu một buổi trong tuần bị lỡ (tính từ thứ Hai), màn hình Hôm nay cho chọn tập bù hoặc bỏ qua.
- **Lịch 3 buổi:** xoay vòng A → B → C → D. Nếu hôm qua đã tập thì hôm nay là ngày nghỉ.
- **Landmine (`tbar`)** chỉ hiện trong lựa chọn Đổi bài khi Cài đặt có chọn "Đã có đòn tạ rời".
- **Bài tập từng bên:** mỗi hiệp ghi số lần của một bên. App nhắc đổi bên trước khi bấm Xong hiệp.
- **Font:** tải từ Google Fonts và được lưu lại sau lần mở đầu tiên. Khi chưa tải được, app dùng font hệ thống.
- **Âm báo hết giờ** chỉ kêu khi app đang mở. Nếu màn hình đã khóa, mở lại sẽ thấy "Hết giờ nghỉ". Đồng hồ luôn tính theo mốc giờ kết thúc nên vẫn đúng.

## An toàn

App chỉ hướng dẫn tập. App không chẩn đoán và không hứa kết quả tăng cơ hay giảm cân.
Nếu đau hoặc tức ngực, khó thở bất thường hoặc ngất: dừng tập và gọi 911.
