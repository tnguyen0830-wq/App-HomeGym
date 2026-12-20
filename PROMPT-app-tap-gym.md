# Nhiệm vụ: viết app tập gym cá nhân cho tôi

Hãy viết một web app tiếng Việt để tôi dùng trên điện thoại trong lúc tập tại nhà. App cho biết hôm nay tập gì, chỉ cách tập bằng hình chuyển động, ghi lại tạ và số lần, đếm giờ nghỉ, rồi gợi ý mức tạ cho buổi sau.

Trong thư mục có file `trang-mau.html`. **Đọc hết file này trước khi viết code.** Nó là nguồn chuẩn cho nội dung và hình vẽ:

- `E`: 30 bài tập (tên, cơ chính, các bước, lỗi hay gặp, cách thay thế, dữ liệu hình).
- `D`: lịch 4 buổi. `W`: khởi động. `C`: giãn cơ.
- `draw`, `side`, `front`, `ik`, `lerp`: bộ vẽ người bằng SVG, tự tính khớp gối và khuỷu.

Dùng lại nguyên dữ liệu và bộ vẽ này. Không viết lại nội dung bài tập và không vẽ lại hình từ đầu. Nếu bảng trong prompt khác với file mẫu thì theo file mẫu và báo cho tôi.

## Người dùng và dụng cụ

- Một người dùng, mới tập hoặc tập lại. Đơn vị chính là lb, có thể đổi sang kg.
- **RitKeep PMAX 5600:** máy Smith có cáp đôi.
  - Thanh Smith nặng 35 lb.
  - Cáp tỉ lệ 2:1, khối tạ tăng theo nấc 12,5 lb. Lực kéo thật bằng khoảng một nửa số trên khối tạ.
  - Tổng tạ khối là 320 lb (bản chuẩn) hoặc 400 lb. Để mức tối đa mỗi bên trong Cài đặt, mặc định 160 lb, vì tôi cần kiểm tra lại trên máy thật.
- **BowFlex Results Series 52:** mỗi quả chỉ có các mức 5; 7,5; 10; 12,5; 15; 17,5; 20; 22,5; 25; 30; 35; 40; 45; 50; 52,5 lb.
- Ghế tập: hỏi ở lần mở đầu tiên. Nếu chưa có, hiện "Cách thay thế" (trường `k`) ở các bài cần ghế.

## Công nghệ

- HTML, CSS và JavaScript thuần, không framework, không bước build, không máy chủ, không đăng nhập.
- PWA: có `manifest.webmanifest`, icon và service worker, cài được lên màn hình chính và chạy khi mất mạng. Font phải có bản dự phòng hệ thống.
- Lưu dữ liệu bằng IndexedDB trên máy. Có số phiên bản dữ liệu và bước nâng cấp để bản app mới không làm mất lịch sử cũ.
- Cấu trúc gợi ý: `index.html`, `css/app.css`, `js/data.js` (bài tập, lịch), `js/figure.js` (bộ vẽ), `js/logic.js` (mức tạ, tăng tiến), `js/store.js`, `js/app.js`, `sw.js`, `tests/`.
- `js/logic.js` chỉ gồm hàm thuần, không đụng giao diện, để test được.

## Các màn hình

### 1. Hôm nay (màn hình mở đầu)
- Hiện buổi tập hôm nay. Ngày nghỉ thì hiện buổi kế tiếp và gợi ý đi bộ 20–30 phút.
- Nút lớn "Bắt đầu tập". Nếu đang tập dở, nút đổi thành "Tập tiếp".

### 2. Đang tập
- Đi theo thứ tự: khởi động → từng bài → giãn cơ.
- Mỗi bài có: hình chuyển động, tên, mức tạ gợi ý, số hiệp và số lần, ghi chú kỹ thuật ngắn, nút xem đủ các bước và lỗi hay gặp.
- Mỗi hiệp: điền sẵn tạ và số lần của lần trước, nút cộng trừ lớn, một chạm để xong hiệp. Sửa hoặc xóa được hiệp đã ghi.
- Xong một hiệp thì tự đếm giờ nghỉ: 120 giây với bài lớn, 75 giây với bài nhỏ. Có nút thêm 15 giây và bỏ qua. Hết giờ thì rung và kêu nhẹ.
- Đồng hồ tính theo mốc thời gian kết thúc, không đếm từng giây, để vẫn đúng sau khi khóa màn hình. Giữ màn hình sáng bằng Wake Lock khi máy hỗ trợ.
- Bài tính bằng giây (plank, giãn cơ) dùng đồng hồ đếm ngược. Bài tập từng bên thì nhắc đổi bên.
- Sau bài, hỏi một câu: "Dễ / Vừa / Nặng".
- Nút "Đổi bài" theo bảng thay thế bên dưới, giữ nguyên số hiệp và số lần của chỗ đó.
- Thoát giữa chừng vẫn giữ mọi thứ đã ghi.

### 3. Thư viện
- Lọc theo nhóm cơ và dụng cụ, tìm theo tên không cần gõ dấu.
- Trang chi tiết: hình đầu và cuối, nút xem chuyển động, các bước, lỗi, cách thay thế, lịch sử tạ của bài, link tìm video trên YouTube như trong file mẫu.

### 4. Tiến bộ
- Lịch tháng đánh dấu ngày đã tập, số buổi mỗi tuần.
- Biểu đồ tạ theo thời gian cho từng bài, và mức tốt nhất.
- Cân nặng cơ thể là mục tùy chọn.

### 5. Cài đặt
- lb hoặc kg, có ghế hay chưa, mức tạ tối đa mỗi bên cáp, các bánh tạ đang có, giờ nghỉ, 4 hoặc 3 buổi mỗi tuần, sáng hoặc tối.
- Xuất toàn bộ dữ liệu ra file JSON và nhập lại. Nhập phải kiểm tra file và hỏi trước khi ghi đè.
- Xóa dữ liệu phải hỏi xác nhận.

## Lịch tập

**Thứ Hai · Buổi A: ngực, vai, tay sau, lưng**
1. `bench` Đẩy ngực nằm trên Smith: 3 × 8–10
2. `row` Ngồi kéo cáp về bụng: 3 × 10–12
3. `dbohp` Đẩy vai với tạ đơn: 3 × 8–10
4. `fly` Ép ngực bằng cáp đôi: 2 × 12–15
5. `pushdown` Ấn cáp tay sau bằng dây thừng: 3 × 10–12
6. `plank` Plank chống khuỷu: 3 × 20–40 giây

**Thứ Ba · Buổi B: đùi, bắp chân, bụng**
1. `squat` Squat trên Smith: 3 × 8–10
2. `rdl` Gập hông trên Smith: 3 × 8–10
3. `lunge` Bước lùi với tạ đơn: 2 × 8–10 mỗi chân
4. `calf` Nhón gót trên Smith: 3 × 12–15
5. `crunch` Quỳ gập bụng với cáp: 3 × 10–15

**Thứ Năm · Buổi C: lưng, vai, tay**
1. `pulldown` Kéo xà cáp xuống ngực: 3 × 8–12
2. `incline` Đẩy ngực dốc lên trên Smith: 3 × 8–10
3. `dbrow` Chèo tạ đơn một tay: 3 × 8–12 mỗi bên
4. `dblat` Dang tay ngang với tạ đơn: 2 × 12–15
5. `face` Kéo dây thừng về mặt: 2 × 12–15
6. `hammer` Cuốn tạ đơn kiểu cầm búa: 3 × 10–12
7. `ohtri` Duỗi tay sau qua đầu: 2 × 10–12

**Thứ Sáu · Buổi D: mông, đùi, bụng**
1. `thrust` Đẩy hông trên Smith: 3 × 8–12
2. `dbsquat` Squat cầm hai tạ đơn: 2 × 10–12
3. `pullthru` Kéo cáp qua giữa hai chân: 3 × 12–15
4. `calf` Nhón gót trên Smith: 3 × 12–15
5. `knee` Treo xà co gối: 3 × 8–12
6. `pullup` Hít xà: 2 × 3–8, tập thêm nếu còn sức

- **Chế độ 4 buổi:** cố định theo thứ như trên.
- **Chế độ 3 buổi:** xoay vòng A → B → C → D → A, luôn tiếp từ buổi chưa tập. Không xếp hai ngày liền nhau.
- Bỏ lỡ một buổi: cho chọn tập bù hôm nay hoặc bỏ qua, không trách người dùng.

### Khởi động

1. Nâng gối tại chỗ: 2 phút
2. Mở và khép tay trước ngực: 15 lần
3. Mèo và bò: 10 lần
4. Đá chân trước sau: 12 lần mỗi chân
5. Squat tay không: 12 lần
6. Bước dài và với tay: 6 lần mỗi chân

### Giãn cơ sau tập

1. Giãn ngực vào khung máy: 30 giây mỗi bên
2. Giãn lưng xô: 30 giây, 2 lần
3. Giãn tay sau qua đầu: 30 giây mỗi bên
4. Giãn đùi trước: 30 giây mỗi chân
5. Giãn đùi sau: 30 giây mỗi chân
6. Giãn hông trước: 30 giây mỗi bên
7. Giãn bắp chân: 30 giây mỗi chân
8. Tư thế em bé: 45 giây

## Thư viện 30 bài

| Mã | Bài | Nhóm cơ | Dụng cụ | Cần ghế | Trong lịch |
|---|---|---|---|---|---|
| bench | Đẩy ngực nằm trên Smith (Smith bench press) | Ngực | Smith | Có | Có |
| incline | Đẩy ngực dốc lên trên Smith (Smith incline press) | Ngực | Smith | Có | Có |
| fly | Ép ngực bằng cáp đôi (Cable fly) | Ngực | Cáp |  | Có |
| dbpress | Đẩy ngực với tạ đơn (Dumbbell bench press) | Ngực | Tạ đơn | Có | Thay thế |
| pulldown | Kéo xà cáp xuống ngực (Lat pulldown) | Lưng | Cáp | Có | Có |
| row | Ngồi kéo cáp về bụng (Seated cable row) | Lưng | Cáp |  | Có |
| tbar | Chèo T-bar với landmine (T-bar row) | Lưng | Landmine |  | Thay thế |
| dbrow | Chèo tạ đơn một tay (One arm dumbbell row) | Lưng | Tạ đơn |  | Có |
| pullup | Hít xà (Pull-up) | Lưng | Xà |  | Có |
| squat | Squat trên Smith (Smith squat) | Đùi và bắp chân | Smith |  | Có |
| dbsquat | Squat cầm hai tạ đơn (Dumbbell squat) | Đùi và bắp chân | Tạ đơn |  | Có |
| split | Squat chân trước chân sau (Smith split squat) | Đùi và bắp chân | Smith |  | Thay thế |
| lunge | Bước lùi với tạ đơn (Dumbbell reverse lunge) | Đùi và bắp chân | Tạ đơn |  | Có |
| calf | Nhón gót trên Smith (Smith calf raise) | Đùi và bắp chân | Smith |  | Có |
| rdl | Gập hông trên Smith (Smith Romanian deadlift) | Đùi sau và mông | Smith |  | Có |
| dbrdl | Gập hông với tạ đơn (Dumbbell Romanian deadlift) | Đùi sau và mông | Tạ đơn |  | Thay thế |
| thrust | Đẩy hông trên Smith (Smith hip thrust) | Đùi sau và mông | Smith | Có | Có |
| pullthru | Kéo cáp qua giữa hai chân (Cable pull-through) | Đùi sau và mông | Cáp |  | Có |
| ohp | Ngồi đẩy vai trên Smith (Smith shoulder press) | Vai | Smith | Có | Thay thế |
| dbohp | Đẩy vai với tạ đơn (Dumbbell shoulder press) | Vai | Tạ đơn |  | Có |
| dblat | Dang tay ngang với tạ đơn (Dumbbell lateral raise) | Vai | Tạ đơn |  | Có |
| lateral | Dang tay ngang bằng cáp (Cable lateral raise) | Vai | Cáp |  | Thay thế |
| face | Kéo dây thừng về mặt (Face pull) | Vai | Cáp |  | Có |
| curl | Cuốn tay trước bằng cáp (Cable curl) | Tay | Cáp |  | Thay thế |
| hammer | Cuốn tạ đơn kiểu cầm búa (Dumbbell hammer curl) | Tay | Tạ đơn |  | Có |
| pushdown | Ấn cáp tay sau bằng dây thừng (Triceps pushdown) | Tay | Cáp |  | Có |
| ohtri | Duỗi tay sau qua đầu (Overhead cable extension) | Tay | Cáp |  | Có |
| crunch | Quỳ gập bụng với cáp (Cable crunch) | Bụng | Cáp |  | Có |
| plank | Plank chống khuỷu (Plank) | Bụng | Không dụng cụ |  | Có |
| knee | Treo xà co gối (Hanging knee raise) | Bụng | Xà |  | Có |

### Bảng đổi bài (hai chiều)

bench ↔ dbpress · squat ↔ dbsquat · rdl ↔ dbrdl · split ↔ lunge · row ↔ dbrow ↔ tbar · pulldown ↔ pullup · ohp ↔ dbohp · lateral ↔ dblat · curl ↔ hammer

Landmine (`tbar`) cần đòn tạ rời, nên chỉ gợi ý nếu trong Cài đặt có chọn đã có đòn.

## Quy tắc mức tạ

Cách ghi tạ, luôn ghi rõ trên màn hình:
- Smith: ghi **tổng** = 35 lb + bánh tạ hai bên. Hiện thêm mỗi bên lắp bao nhiêu.
- Cáp: ghi **số trên khối tạ** của một bên, dòng phụ ghi "tay kéo khoảng" = một nửa.
- Tạ đơn: ghi số lb của **mỗi quả**.
- Landmine: ghi tổng số bánh tạ lắp trên đòn.
- Xà và không dụng cụ: chỉ ghi số lần hoặc số giây.

Buổi đầu của mỗi bài: để người dùng tự tìm mức nhẹ, còn dư sức khoảng 2–3 lần. Gợi ý để thử với tạ đơn, mỗi quả: dang vai 5–7,5 lb; cuốn tay 10–15 lb; đẩy vai 15–20 lb; chèo lưng 20–30 lb. Smith bắt đầu bằng thanh không. Không tự bịa số cho các bài khác.

Tăng tạ cho lần sau:
1. Mọi hiệp đều đạt số lần cao nhất **và** không chọn "Nặng" → tăng một nấc.
2. Một nấc là: mức kế tiếp trong danh sách BowFlex; 12,5 lb với cáp; với Smith là cặp bánh nhỏ nhất đang có (mặc định 2 × 2,5 lb).
3. Nếu nấc kế lớn hơn 20% mức hiện tại → giữ tạ và tăng thêm 2 lần mỗi hiệp trước, đạt được rồi mới lên nấc.
4. Hai buổi liền có từ nửa số hiệp trở lên không đạt số lần thấp nhất → giảm một nấc.
5. Các trường hợp khác → giữ nguyên.
6. Không gợi ý quá mức tối đa của dụng cụ. Đến mức tối đa thì gợi ý tăng số lần hoặc hạ chậm hơn.
7. Nghỉ bài đó trên 14 ngày → gợi ý giảm một nấc.

Luôn ghi lý do ngắn cạnh gợi ý, ví dụ "Tăng 5 lb vì lần trước đủ 3 × 10". Người dùng luôn sửa được.

Chu kỳ 8 tuần: tuần 1 tập 2 hiệp mỗi bài; tuần 2–3 đủ hiệp; tuần 4–7 tăng tạ theo quy tắc trên; tuần 8 còn nửa số hiệp (làm tròn lên), không tăng tạ. Sau đó lặp lại từ tuần 2.

## An toàn

Giữ nội dung an toàn trong file mẫu và đặt đúng lúc cần:
- Trước hiệp Smith đầu tiên của buổi: nhắc đặt chốt an toàn và thử móc khóa thanh.
- Trước bài tạ đơn đầu tiên: nhắc xoay núm khi tạ nằm trong khay, hai đầu cùng số, nhấc nhẹ để kiểm tra đã khóa. Không thả rơi.
- Không thêm bài nào phải ôm hoặc cầm vào bánh của tạ đơn chỉnh nấc.
- Nút "Tôi bị đau" trong lúc tập: dừng bài, cho đổi bài hoặc kết thúc buổi. Nếu đau ngực, khó thở bất thường hoặc ngất thì ghi rõ dừng tập và gọi 911.
- App không chẩn đoán và không hứa kết quả tăng cơ hay giảm cân.

## Giao diện

- Toàn bộ chữ là tiếng Việt, câu ngắn. Kiểm tra dấu hiển thị đúng.
- Ưu tiên điện thoại rộng 360–430px, dùng một tay, nút tối thiểu 48px, số tạ và đồng hồ thật lớn để nhìn từ xa.
- Giữ phong cách file mẫu: đỏ, đen, trắng, Saira Condensed cho tiêu đề và Be Vietnam Pro cho chữ thường. Phần tô đỏ trên hình là cơ đang tập.
- Có sáng và tối, tương phản đủ đọc. Tôn trọng `prefers-reduced-motion`.
- Thanh điều hướng dưới cùng: Hôm nay, Thư viện, Tiến bộ, Cài đặt.
- Không quảng cáo, không chuỗi ngày gây áp lực, không hiệu ứng thừa.

## Cách làm việc

Làm theo từng giai đoạn. Xong mỗi giai đoạn thì chạy thử, báo ngắn gọn, rồi làm tiếp:

1. Tách dữ liệu và bộ vẽ từ `trang-mau.html`, làm Thư viện. Đối chiếu đủ 30 bài và hình giống file mẫu.
2. Màn hình Hôm nay và Đang tập, đồng hồ nghỉ, lưu dữ liệu.
3. Quy tắc mức tạ, chu kỳ 8 tuần, đổi bài.
4. Tiến bộ, Cài đặt, xuất và nhập dữ liệu.
5. PWA, chạy khi mất mạng, kiểm tra cuối.

Chỉ hỏi tôi khi thiếu thông tin làm thay đổi cách làm. Còn lại hãy tự chọn phương án đơn giản nhất và ghi vào `README.md`.

## Tiêu chí hoàn thành

- [ ] Test tự động cho `logic.js`, có ít nhất các trường hợp: tạ đơn 25 → 30 lb; 50 → 52,5 lb; đang ở 52,5 lb không tăng nữa; cáp 25 → 37,5 lb bị quy tắc 20% chặn; giảm nấc sau hai buổi không đạt; nghỉ trên 14 ngày; tuần 1 và tuần 8; đổi lb sang kg rồi đổi lại không lệch.
- [ ] Tập trọn một buổi từ khởi động đến giãn cơ. Đóng app giữa buổi rồi mở lại vẫn còn dữ liệu.
- [ ] Đồng hồ nghỉ đúng sau khi chuyển app hoặc khóa màn hình.
- [ ] Xuất dữ liệu, xóa, nhập lại: lịch sử giống hệt.
- [ ] Tắt mạng vẫn mở được app và tập được.
- [ ] Không cuộn ngang ở 360px, đọc được ở cả sáng và tối, không lỗi trong console.
- [ ] `README.md` tiếng Việt: cách chạy trên máy tính, cách đưa lên mạng (HTTPS) để cài vào điện thoại, cách sao lưu.

Bắt đầu bằng việc đọc `trang-mau.html`, nêu kế hoạch ngắn và những điểm chưa rõ, rồi làm giai đoạn 1.
