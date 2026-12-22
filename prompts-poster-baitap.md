# Câu lệnh tạo ảnh bài tập cho poster (thay hình ma-nơ-canh)

Mỗi câu lệnh tạo **1 ảnh ngang có 2 nửa**: **trái = Bắt đầu**, **phải = Kết thúc**. Cùng phong cách với 7 ảnh nhóm cơ.

Cách dùng:
1. Mở công cụ tạo ảnh AI, chọn khung **ngang 3:2** (hoặc 16:9).
2. Copy **Phần A**, xuống dòng, dán thêm câu lệnh của bài.
3. Chọn ảnh đúng nhất: 2 nửa cùng một người, cùng dụng cụ, tay cầm chắc, đủ 5 ngón, đúng cơ tô đỏ.
4. Gửi ảnh cho Claude (ghi tên bài hoặc tên file) để ghép vào poster.

## Phần A (dùng chung)

```
Hyper-realistic 3D render, two side-by-side panels in one wide image showing the SAME fit athletic adult man (natural realistic skin, short dark hair, plain dark grey athletic shorts, barefoot) doing one gym exercise. LEFT panel: starting position. RIGHT panel: ending position. Same camera angle, same lighting and same equipment in both panels, full body and equipment fully in frame, a thin dark gap between the panels. Anatomical fitness illustration style: the working muscles are shown as exposed anatomical muscle in bright red-orange with fine muscle fibre striations; the rest of the body keeps normal realistic skin. Dark charcoal-navy studio background with soft gradient, soft key light, subtle rim light, soft floor shadow. Anatomically correct hands with five fingers wrapped firmly around the handle or bar. Photorealistic, not cartoon. No text, no labels, no arrows, no logos, no watermark.
```

---

## NGỰC

### Đẩy ngực nằm trên Smith
**Tên file:** `bench.jpg`
```
Exercise: Smith bench press. Equipment: a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates) and a flat bench. Camera: side view.
LEFT panel (start): lying on the flat bench under the bar, arms straight, holding the bar above the chest.
RIGHT panel (end): the bar lowered to touch mid-chest, elbows about 45 degrees from the body.
Red highlighted muscles only: chest (pectorals), triceps, shoulders (deltoids).
```

### Đẩy ngực dốc lên trên Smith
**Tên file:** `incline.jpg`
```
Exercise: Smith incline press. Equipment: a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates) and a bench inclined at 30 degrees. Camera: side view.
LEFT panel (start): lying on the inclined bench, arms straight, bar above the upper chest.
RIGHT panel (end): bar lowered to the upper chest, elbows bent below the bar.
Red highlighted muscles only: chest (pectorals), shoulders (deltoids), triceps.
```

### Đẩy ngực với tạ đơn
**Tên file:** `dbpress.jpg`
```
Exercise: Dumbbell bench press. Equipment: adjustable dumbbells (dial-type, black and grey) and a flat bench. Camera: three-quarter side view.
LEFT panel (start): lying on the flat bench, a dumbbell in each hand pressed straight up above the chest.
RIGHT panel (end): dumbbells lowered beside the chest, elbows bent below the bench line.
Red highlighted muscles only: chest (pectorals), triceps, shoulders (deltoids).
```

### Ép ngực bằng cáp đôi
**Tên file:** `fly.jpg`
```
Exercise: Cable fly. Equipment: the cable pulley tower of a home Smith machine with two handles at shoulder height. Camera: front three-quarter view.
LEFT panel (start): standing between the cables, arms open wide to the sides, elbows slightly bent, holding a handle in each hand.
RIGHT panel (end): both hands brought together in front of the chest in a hugging arc.
Red highlighted muscles only: chest (pectorals).
```

---

## LƯNG

### Kéo xà cáp xuống ngực
**Tên file:** `pulldown.jpg`
```
Exercise: Lat pulldown. Equipment: the cable pulley tower of a home Smith machine with a long lat bar on the high pulley and a knee pad seat. Camera: rear three-quarter view.
LEFT panel (start): seated, arms fully extended overhead holding the wide bar.
RIGHT panel (end): bar pulled down to the upper chest, elbows down and back, shoulder blades squeezed.
Red highlighted muscles only: lats and upper back, biceps.
```

### Ngồi kéo cáp về bụng
**Tên file:** `row.jpg`
```
Exercise: Seated cable row. Equipment: the cable pulley tower of a home Smith machine with a handle on the low pulley. Camera: side view.
LEFT panel (start): seated on the floor facing the low pulley, legs slightly bent, arms extended forward holding the handle, back straight.
RIGHT panel (end): handle pulled to the belly, elbows behind the body, chest up, shoulder blades squeezed.
Red highlighted muscles only: lats and upper back, biceps.
```

### Chèo tạ đơn một tay
**Tên file:** `dbrow.jpg`
```
Exercise: One arm dumbbell row. Equipment: adjustable dumbbells (dial-type, black and grey) and a flat bench. Camera: side view.
LEFT panel (start): one knee and one hand on the bench, back flat, the other arm hanging straight down holding a dumbbell.
RIGHT panel (end): dumbbell rowed up to the hip, elbow pointing up close to the body.
Red highlighted muscles only: lats and upper back, biceps.
```

### Chèo T-bar với landmine
**Tên file:** `tbar.jpg`
```
Exercise: T-bar row. Equipment: a barbell anchored in a corner landmine with plates on the free end and a V-handle. Camera: side view.
LEFT panel (start): straddling the bar, hips hinged, back flat at about 45 degrees, arms straight holding the handle.
RIGHT panel (end): bar rowed up to the chest, elbows behind the body, back still flat.
Red highlighted muscles only: lats and upper back, biceps.
```

### Hít xà
**Tên file:** `pullup.jpg`
```
Exercise: Pull-up. Equipment: the pull-up bar on top of a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates). Camera: rear three-quarter view.
LEFT panel (start): hanging from the bar with straight arms, overhand grip slightly wider than shoulders.
RIGHT panel (end): chin above the bar, chest pulled toward the bar, elbows down.
Red highlighted muscles only: lats and upper back, biceps.
```

---

## VAI

### Ngồi đẩy vai trên Smith
**Tên file:** `ohp.jpg`
```
Exercise: Smith shoulder press. Equipment: a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates) and an upright bench. Camera: front three-quarter view.
LEFT panel (start): seated upright, bar at chin height, elbows under the wrists.
RIGHT panel (end): bar pressed overhead to straight arms.
Red highlighted muscles only: shoulders (deltoids), triceps.
```

### Đẩy vai với tạ đơn
**Tên file:** `dbohp.jpg`
```
Exercise: Dumbbell shoulder press. Equipment: adjustable dumbbells (dial-type, black and grey). Camera: front three-quarter view.
LEFT panel (start): standing, a dumbbell in each hand at shoulder height, palms forward.
RIGHT panel (end): both dumbbells pressed straight overhead, arms extended.
Red highlighted muscles only: shoulders (deltoids), triceps.
```

### Dang tay ngang với tạ đơn
**Tên file:** `dblat.jpg`
```
Exercise: Dumbbell lateral raise. Equipment: adjustable dumbbells (dial-type, black and grey). Camera: front view.
LEFT panel (start): standing tall, a light dumbbell in each hand at the sides.
RIGHT panel (end): both arms raised out to the sides to shoulder height, elbows slightly bent.
Red highlighted muscles only: shoulders (deltoids).
```

### Dang tay ngang bằng cáp
**Tên file:** `lateral.jpg`
```
Exercise: Cable lateral raise. Equipment: the cable pulley tower of a home Smith machine with a handle on the low pulley. Camera: front three-quarter view.
LEFT panel (start): standing sideways to the pulley, far hand holding the handle in front of the hips.
RIGHT panel (end): arm raised out to the side to shoulder height.
Red highlighted muscles only: shoulders (deltoids).
```

### Kéo dây thừng về mặt
**Tên file:** `face.jpg`
```
Exercise: Face pull. Equipment: the cable pulley tower of a home Smith machine with a rope on the high pulley. Camera: side three-quarter view.
LEFT panel (start): standing facing the pulley, arms extended forward holding the rope at face height.
RIGHT panel (end): rope pulled toward the face, elbows high and wide, hands beside the ears.
Red highlighted muscles only: shoulders (deltoids), lats and upper back.
```

---

## TAY

### Cuốn tay trước bằng cáp
**Tên file:** `curl.jpg`
```
Exercise: Cable curl. Equipment: the cable pulley tower of a home Smith machine with a straight bar on the low pulley. Camera: side view.
LEFT panel (start): standing facing the pulley, arms straight down holding the bar underhand.
RIGHT panel (end): bar curled up to the chest, elbows fixed at the sides.
Red highlighted muscles only: biceps.
```

### Cuốn tạ đơn kiểu cầm búa
**Tên file:** `hammer.jpg`
```
Exercise: Dumbbell hammer curl. Equipment: adjustable dumbbells (dial-type, black and grey). Camera: front three-quarter view.
LEFT panel (start): standing, a dumbbell in each hand at the sides, palms facing each other.
RIGHT panel (end): both dumbbells curled up to the shoulders, palms still facing each other, elbows at the sides.
Red highlighted muscles only: biceps, forearms.
```

### Ấn cáp tay sau bằng dây thừng
**Tên file:** `pushdown.jpg`
```
Exercise: Triceps pushdown. Equipment: the cable pulley tower of a home Smith machine with a rope on the high pulley. Camera: side view.
LEFT panel (start): standing facing the pulley, elbows bent at the sides, hands at chest height holding the rope.
RIGHT panel (end): arms pushed straight down, rope ends spread beside the thighs.
Red highlighted muscles only: triceps.
```

### Duỗi tay sau qua đầu
**Tên file:** `ohtri.jpg`
```
Exercise: Overhead cable extension. Equipment: the cable pulley tower of a home Smith machine with a rope on the high pulley. Camera: side view.
LEFT panel (start): facing away from the pulley, staggered stance, elbows pointing forward, hands holding the rope behind the head.
RIGHT panel (end): arms extended straight forward and up overhead.
Red highlighted muscles only: triceps.
```

---

## ĐÙI TRƯỚC

### Squat trên Smith
**Tên file:** `squat.jpg`
```
Exercise: Smith squat. Equipment: a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates). Camera: side view.
LEFT panel (start): standing tall under the bar, bar resting on the upper back, feet shoulder width.
RIGHT panel (end): deep squat, thighs parallel to the floor, chest up, knees over the toes.
Red highlighted muscles only: quadriceps, glutes.
```

### Squat cầm hai tạ đơn
**Tên file:** `dbsquat.jpg`
```
Exercise: Dumbbell squat. Equipment: adjustable dumbbells (dial-type, black and grey). Camera: side view.
LEFT panel (start): standing tall holding a dumbbell in each hand at the sides.
RIGHT panel (end): squatting down, thighs parallel to the floor, chest up, heels down.
Red highlighted muscles only: quadriceps, glutes.
```

### Squat chân trước chân sau
**Tên file:** `split.jpg`
```
Exercise: Smith split squat. Equipment: a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates). Camera: side view.
LEFT panel (start): split stance under the bar on the upper back, standing tall.
RIGHT panel (end): rear knee lowered close to the floor, front shin vertical.
Red highlighted muscles only: quadriceps, glutes.
```

### Bước lùi với tạ đơn
**Tên file:** `lunge.jpg`
```
Exercise: Dumbbell reverse lunge. Equipment: adjustable dumbbells (dial-type, black and grey). Camera: side view.
LEFT panel (start): standing tall, a dumbbell in each hand at the sides.
RIGHT panel (end): stepped one foot back into a lunge, back knee near the floor, torso upright.
Red highlighted muscles only: quadriceps, glutes.
```

### Nhón gót trên Smith
**Tên file:** `calf.jpg`
```
Exercise: Smith calf raise. Equipment: a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates). Camera: side view.
LEFT panel (start): standing under the bar on the upper back, heels flat.
RIGHT panel (end): raised high onto the toes, calves contracted.
Red highlighted muscles only: calves.
```

---

## MÔNG & ĐÙI SAU

### Gập hông trên Smith
**Tên file:** `rdl.jpg`
```
Exercise: Smith Romanian deadlift. Equipment: a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates). Camera: side view.
LEFT panel (start): standing tall holding the bar in front of the thighs, knees soft.
RIGHT panel (end): hips pushed back, back flat, bar slid down to mid-shin.
Red highlighted muscles only: hamstrings, glutes, lower back.
```

### Gập hông với tạ đơn
**Tên file:** `dbrdl.jpg`
```
Exercise: Dumbbell Romanian deadlift. Equipment: adjustable dumbbells (dial-type, black and grey). Camera: side view.
LEFT panel (start): standing tall holding a dumbbell in each hand in front of the thighs.
RIGHT panel (end): hips pushed back, back flat, dumbbells at mid-shin close to the legs.
Red highlighted muscles only: hamstrings, glutes, lower back.
```

### Đẩy hông trên Smith
**Tên file:** `thrust.jpg`
```
Exercise: Smith hip thrust. Equipment: a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates) and a flat bench, a pad on the bar. Camera: side view.
LEFT panel (start): seated on the floor, upper back against the bench, bar over the hips, knees bent, hips low.
RIGHT panel (end): hips driven up, body straight from shoulders to knees, shins vertical.
Red highlighted muscles only: glutes, hamstrings.
```

### Kéo cáp qua giữa hai chân
**Tên file:** `pullthru.jpg`
```
Exercise: Cable pull-through. Equipment: the cable pulley tower of a home Smith machine with a rope on the low pulley. Camera: side view.
LEFT panel (start): facing away from the pulley, rope between the legs, hips hinged back, back flat.
RIGHT panel (end): standing tall, hips driven forward, glutes squeezed, rope in front of the hips.
Red highlighted muscles only: glutes, hamstrings.
```

---

## BỤNG

### Quỳ gập bụng với cáp
**Tên file:** `crunch.jpg`
```
Exercise: Cable crunch. Equipment: the cable pulley tower of a home Smith machine with a rope on the high pulley. Camera: side view.
LEFT panel (start): kneeling facing the pulley, holding the rope beside the head, torso upright.
RIGHT panel (end): torso curled down, elbows toward the knees, abs contracted.
Red highlighted muscles only: abdominals and obliques.
```

### Plank chống khuỷu
**Tên file:** `plank.jpg`
```
Exercise: Plank. Equipment: a black exercise mat. Camera: side view.
LEFT panel (start): forearm plank, elbows under the shoulders, body in a straight line from head to heels.
RIGHT panel (end): same forearm plank held steady, abs braced (identical pose).
Red highlighted muscles only: abdominals and obliques.
```

### Treo xà co gối
**Tên file:** `knee.jpg`
```
Exercise: Hanging knee raise. Equipment: the pull-up bar on top of a home Smith machine (two vertical steel guide rails, barbell sliding on the rails, black iron plates). Camera: side view.
LEFT panel (start): hanging from the bar with straight arms and straight legs.
RIGHT panel (end): knees raised up toward the chest, pelvis curled.
Red highlighted muscles only: abdominals and obliques.
```

---

## Mẹo

- Nếu AI chỉ vẽ 1 người: thêm `exactly two panels, the same man appears twice`.
- Nếu dụng cụ sai: tạo lại, hoặc bỏ bớt chi tiết trong phần Equipment.
- Có thể làm dần: ưu tiên các bài trong lịch tập (có ghi Thứ trên poster) trước.
