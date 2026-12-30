# KAYAN Remotion System — دستور استوديو كيان الرسمي (`v1.0 Production Lock`)

الدليل الإلزامي المعتمد لإنتاج جميع فيديوهات فريق **كيان (`KAYAN.DEV`)** داخل **`d:\V\kayan-remotion\`** باستخدام **Remotion v4 (React + TypeScript + Tailwind CSS v4)**.

---

## 1. أوامر الإنتاج الموحّدة (`CLI`)

| المهمة | الأمر |
| --- | --- |
| المعاينة التفاعلية (Remotion Studio) | `npm run dev` |
| فحص الأنواع (`TypeScript`) | `npx tsc --noEmit` |
| تحليل تعليق صوتي (`ffprobe + silencedetect`) | `node scripts/probe-voiceover.mjs <audioFile> --slug <slug>` |
| بناء المزج الصوتي الموحّد (`master_mix.wav`) | `node scripts/build-audio.mjs <slug>` |
| **أمر الإنتاج الموحّد (صوت + رندر + غلاف + فحص)** | `npm run produce -- <CompositionId> --slug <slug> --render --inspect --cover-frame <N>` |
| **تحديث صوتي سريع في ثانيتين (`0` إعادة رندر)** | `npm run produce -- <CompositionId> --slug <slug> --audio-only` |
| فحص بصري فقط (8 إطارات شاملة قبل الأخير) | `npm run produce -- <CompositionId> --slug <slug> --inspect` |

> **قاعدة توحيد الإصدارات:** جميع حزم `remotion` و`@remotion/*` مثبّتة برقم إصدار موحّد (`4.0.552`) بدون `^` أو `~`.

---

## 2. معدلات الإطارات وقواعد المدة (`Production Lock`)

1. **معدل الإطارات (`FPS`):**
   - **`30 FPS`** للفيديوهات التعليمية والتسويقية الطويلة بالتعليق الصوتي (`35s – 60s` — قاعدة `80%` قيمة / `20%` تسويق) لتسريع الرندر بمقدار الضعف مع سلاسة كاملة.
   - **`60 FPS`** للريلز التفاعلية القصيرة عالية الحركية (`8s – 15s` مثل `BenchmarkInteractiveReel`).
2. **الذيل الصامت النهائي (`Trailing Silence Cap`):** **`0.8s – 1.0s`** فقط بعد آخر كلمة منطوقة لمنع أي برود في النهاية.
3. **مدة مشهد الخاتمة (`OutroBrandScene`):** **`5s – 7s` كحد أقصى** في الفيديوهات الطويلة (و`2s – 3s` في الريلز الخاطفة).
4. **معادلة `TransitionSeries` الصارمة (صفر إطارات سوداء):**
   $$\text{TotalFrames} = \sum \text{SceneDurations} - \sum \text{TransitionDurations}$$
5. **المنطقة الآمنة (`1080 × 1920` — `9:16`):**
   - الهامش العلوي `140px`، السفلي `340px`، الجانبان `90px` يميناً ويساراً (العرض الصافي `900px`، الارتفاع الصافي `1440px`).

---

## 3. هندسة الصوت الموحدة (`scripts/build-audio.mjs`)

يقرأ السكربت `projects/<slug>/audio-config.json` وينتج ملف مزج بثّ موحّد في **`public/projects/<slug>/master_mix.wav`** يُمرّر وحده داخل Remotion عبر `<Audio src={staticFile("projects/<slug>/master_mix.wav")} volume={1} />`:

### الوضع 1 — التعليق الصوتي (`Broadcast Vocal Priority` — تلقائي عند وجود `voiceover`)
- **المتحدث (`voiceover`):** `highpass=85`, `afftdn`, `3kHz EQ`, `3:1 compressor`, ثم `loudnorm` عند **`-14 LUFS`**.
- **الموسيقى (`bgm`):** تكرار سلس عبر `acrossfade=2.2s` + **Vocal Carve EQ** (`lowpass=f=3800`, `-6dB @ 1200Hz`, `-5dB @ 2800Hz`) + معايرة خطية إلى **`-34 LUFS`** *قبل* الـ Ducking + `sidechaincompress=threshold=0.015:ratio=6:attack=15:release=350` (**ممنوع تماماً** تطبيق `loudnorm` بعد الـ Ducking) لتستقر أثناء الكلام عند **`-40` إلى `-42 LUFS`**.
- **المؤثرات (`sfx`):** **`-22 LUFS`**.
- **المزج النهائي:** `amix=normalize=0:dropout_transition=0` + `4× Oversampled True Peak Limiter` بحد أقصى **`True Peak <= -1.0 dBTP`**.

### الوضع 2 — بدون متحدث (`Music-Only Mode` — تلقائي عند غياب `voiceover`)
- يتخطى Voiceover Mastering وVocal Carve EQ وSidechain Ducking بالكامل.
- **`bgm`** عند **`-16 LUFS`** و **`sfx`** عند **`-14 LUFS`** مع `amix=normalize=0` و **`True Peak <= -1.0 dBTP`**.

---

## 4. القواعد البصرية والعربية الإلزامية

- **الأصول (`staticFile`):** كل ملف داخل `public/` يُستدعى حصراً عبر `staticFile("...")`.
- **الحروف العربية المتصلة 100%:** يُضبط `dir="rtl"` على الجذر، ويُحمّل خط **`Cairo`** عبر `@remotion/google-fonts/Cairo`. للكتابة التدريجية يُستخدم `word.slice(0, charCount)` على عقدة نصية واحدة (**ممنوع** تقسيم الحروف إلى `<span>` منفصلة).
- **كابشن كلمة بكلمة بدون اهتزاز (`WordByWordCaption.tsx` — Zero Layout Shift):**
  - `4–6` كلمات كحد أقصى لكل كبسولة، جاهز لـ Whisper عبر `words?: { word, startSec, endSec }[]`.
  - المواضع: `"top"` (`top: 220px`)، `"bottom"` (`bottom: 400px`)، `"none"`.
  - كل كلمة ثابتة على `display: inline-block; padding: 4px 12px; border-radius: 10px` في جميع الحالات، ويتكيّف لونها تلقائياً مع `theme: "dark" | "light"`.

---

## 5. كتالوج القوالب الـ 8 المعتمدة (`src/templates/` + التفاعلية)

جميع القوالب تدعم `theme?: "dark" | "light"` (مع `LightContrastFrame` تلقائياً في الوضع الفاتح)، و`stepBadge?: string`، و**الإظهار التدريجي الحتمي (`Progressive Reveal`)**:

| # | القالب / المكوّن | المسار | الاستخدام المثالي |
| --- | --- | --- | --- |
| 1 | `HookKineticScene` | `src/templates/HookKineticScene.tsx` | افتتاحية خاطفة بعنوان 3D مجسّم وشارة بريق |
| 2 | `SplitCompareScene` | `src/templates/SplitCompareScene.tsx` | مقارنة الخطأ (`#F43F5E`) مقابل الصواب (`#22C55E`) نقطة تلو الأخرى |
| 3 | `VisualShowcaseScene` | `src/templates/VisualShowcaseScene.tsx` | عرض 1–3 لقطات واجهات حقيقية (`staticFile`) مع `Spotlight` 3D |
| 4 | `CodeLiveScene` | `src/templates/CodeLiveScene.tsx` | محرر كود ملوّن بظهور تدريجي + Terminal نتائج نجاح (`✓`) |
| 5 | `ArchitectureFlowScene` | `src/templates/ArchitectureFlowScene.tsx` | مخطط معماري SVG حي بعقد وحزم بيانات نابضة مرحلة بمرحلة |
| 6 | `StatChartScene` | `src/templates/StatChartScene.tsx` | عدّاد رقمي متحرك وأعمدة نسب تصعد بالتتابع مع إضاءة كيان |
| 7 | `OutroBrandScene` | `src/templates/OutroBrandScene.tsx` | خاتمة رسمية (`5–7s` حد أقصى) بـ `KayanLogo` و`KAYAN.DEV` وCTA مخصص |
| 8 | التفاعل الحي (`BoundingBoxSelect` + `FannedCards3D` + `CommentCtaBox`) | `src/components/` | ريلز التفاعل وصيد التعليقات بمؤشر ماوس SVG وبطاقات 3D وكتابة متصلة |

- **شريط التقدم المرافق:** `src/components/ProgressBar.tsx` (`3px` يتكيّف تلقائياً مع `dark` و`light`).
