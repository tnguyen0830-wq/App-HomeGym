# Câu lệnh tạo hình người 3D cho poster nhóm cơ

Mỗi tờ poster có một **hình lớn**: người 3D giống người thật, chỉ nhóm cơ đang tập sáng đỏ có thớ cơ, các cơ khác giữ màu da thường.

Cách dùng:
1. Mở công cụ tạo **ảnh** bằng AI, ví dụ Canva → "Tạo ảnh bằng AI" (Magic Media) hoặc công cụ khác bạn có.
2. Copy **Phần A** (dùng chung), xuống dòng, dán thêm **Phần B** của nhóm cơ muốn làm.
3. Chọn khung **dọc 4:5** (hoặc vuông 1:1). Tạo 2–4 lần rồi chọn hình đẹp nhất: đủ 5 ngón tay, đúng cơ được tô đỏ.
4. Lưu ảnh với đúng **Tên file**, gửi cho Claude để ghép vào poster.

---

## Phần A (dùng chung)

```
Hyper-realistic 3D render of a fit, athletic adult man with natural realistic skin, short dark hair, friendly neutral face, wearing plain dark grey athletic shorts, barefoot, full body from head to feet in frame. Anatomical fitness illustration style: the targeted muscle group is shown as exposed anatomical muscle in bright red-orange with clearly visible fine muscle fibre striations, with crisp edges following real human anatomy; every other part of the body keeps normal realistic skin with natural muscle definition, not highlighted. Dark charcoal-navy studio background with soft gradient, soft key light from above-front, subtle rim light, soft floor shadow. Sharp detail, high resolution, centered composition. No text, no labels, no logos, no watermark, no equipment.
```

## Phần B (từng nhóm cơ)

### 1. Ngực
**Tên file:** `poster-nguc.png`
```
Pose: standing facing the camera, arms slightly away from the body, chest proud. Highlighted muscles only: the pectoralis major and minor (whole chest, upper, middle and lower). Shoulders, arms and abs stay normal skin.
```

### 2. Lưng
**Tên file:** `poster-lung.png`
```
Pose: standing with the back to the camera, head turned slightly to the side, arms slightly away from the body so the back is fully visible. Highlighted muscles only: latissimus dorsi, trapezius (upper, middle, lower) and rhomboids. Arms, shoulders, lower back and glutes stay normal skin.
```

### 3. Vai
**Tên file:** `poster-vai.png`
```
Pose: three-quarter front view, standing, both arms raised out to the sides at shoulder height as in a lateral raise, fists closed. Highlighted muscles only: the deltoids (front, side and rear heads) on both shoulders. Chest, arms and back stay normal skin.
```

### 4. Tay
**Tên file:** `poster-tay.png`
```
Pose: three-quarter front view, standing, one arm flexed in a biceps curl position and the other arm straight down slightly behind the body so the back of the arm is visible. Highlighted muscles only: biceps, triceps and forearm muscles on both arms. Shoulders, chest and torso stay normal skin.
```

### 5. Đùi trước
**Tên file:** `poster-dui-truoc.png`
```
Pose: standing facing the camera in a shallow half-squat, feet shoulder width, hands on the hips. Highlighted muscles only: the quadriceps (front of both thighs, all four heads) and the calves. Glutes, hamstrings and upper body stay normal skin.
```

### 6. Mông & đùi sau
**Tên file:** `poster-mong-dui-sau.png`
```
Pose: three-quarter rear view, standing tall, one foot slightly behind, back of the body visible, wearing short fitted shorts that leave the hamstrings visible. Highlighted muscles only: gluteus maximus and medius (drawn as exposed muscle over the shorts area), hamstrings on the back of both thighs, and the lower back erector muscles. Upper back, arms and calves stay normal skin.
```

### 7. Bụng
**Tên file:** `poster-bung.png`
```
Pose: standing facing the camera, hands behind the head, torso very slightly twisted to show the side of the waist. Highlighted muscles only: rectus abdominis (six-pack) and the external obliques on both sides. Chest, shoulders and legs stay normal skin.
```

---

## Mẹo

- Nếu AI tô đỏ cả người, thêm vào cuối: `Only the listed muscles are red; the rest of the body is normal skin.`
- Nếu tay bị dị dạng, thêm: `anatomically correct hands with five fingers.`
- Nếu ra hình hoạt hình, thêm: `photorealistic, not cartoon, not illustration.`
- Muốn mặc áo che phần không tập thì **không nên**: hình sẽ khó nhìn cơ. Giữ cởi trần, quần đùi tối màu.
