# KAYAN Remotion System — دستور استوديو كيان الرسمي (`v3.0 Creative Production Engine — RELEASE LOCKED`)

الدليل الإلزامي المعتمد لأي وكيل أو مطوّر يعمل على إنتاج فيديوهات فريق **كيان (`KAYAN.DEV`)** داخل **`D:\V\kayan-remotion\`** باستخدام **Remotion v4 (React + TypeScript + Tailwind CSS v4)** مع توافق كامل مع الرندر السحابي على **Linux CPU** (بدون Three.js أو WebGL أو اعتماد على GPU).

> **حالة الإصدار:** **`v3.0 Creative Production Engine` مكتمل ومقفول** (`P0–P6` + `5 Creative Benchmarks` متحققة بالكامل عبر `npm run qa` وفحص الصوت واللقطات الثابتة).

---

## 1. القواعد الإلزامية الاثنتا عشرة (`v2.0 Cinema Constitution`)

1. **Zero-Emoji Policy:** يُمنع منعاً باتاً استخدام الإيموجي النصي داخل محتوى الفيديو والعناوين والكابشن. تُستبدل جميع الرموز بأيقونات SVG موحّدة عبر `AnimatedIcon` (`lucide-react` أو مسارات SVG مخصصة).
2. **One Focal Point Per Beat:** بؤرة تركيز بصرية واحدة لكل ضربة إيقاعية أو جملة منطوقة؛ يُمنع تزاحم العناصر المتنافسة في نفس اللحظة.
3. **Kinetic Pacing:** دخول سريع وحاسم (`8–11` إطاراً عند `30fps`، قابلة للتحجيم تلقائياً مع أي `FPS`) متبوعاً بوقفة قراءة كافية لا تقل عن **`45` إطاراً** (`1.5s`).
4. **Breathing Pause:** وقفة تنفّس هادئة (`15` إطاراً مرجعياً عند `30fps` / `0.5s`) قبل الجمل المحورية والتحولات البصرية الحاسمة.
5. **85/15 Color Philosophy:** `85%` من المساحة ألوان محايدة وهادئة (`COLOR_PHILOSOPHY.neutral`)، و`15%` فقط لألوان العلامة التجارية (`#6C3AED` / `#E14B22`) مخصّصة للأحداث الجوهرية وCTA ونقاط التركيز.
6. **Safe Zones إلزامية:** الالتزام الصارم بحدود `SAFE_ZONES` حسب أبعاد الفيديو والمنصة (مرجعية `1080×1920`: أعلى `12%`، أسفل `22%`، يمين `15%`، يسار `5%`) مع فصل مناطق واجهة المنصة عن منطقة الكابشن وعن منطقة المحتوى الصافي عبر `computeSafeZones()`.
7. **Caption Safety:** عند استخدام الكابشن العلوي (`position="top"` عند `top: 220px`)، تكون قيمة الخلوص العلوي المرجعية لمحتوى المشاهد **`360px`** لفيديو `1080×1920` (تُقاس نسبياً لأي دقة أخرى عبر `captionZone.recommendedContentPaddingTop`).
8. **Arabic Typography Integrity:** الحفاظ الكامل على اتصال الحروف العربية والتشكيل والترقيم واتجاه `dir="rtl"` مع دعم النصوص المختلطة (عربي/إنجليزي). يُمنع تقسيم الحروف العربية إلى عقد منفصلة، ويُستخدم `MaskedText` أو `word.slice(0, charCount)` مع هوامش رأسية آمنة داخل الـ Mask لمنع قصّ التشكيل.
9. **Deterministic Rendering:** كل حركة قابلة لإعادة الإنتاج بنسبة 100% من `useCurrentFrame()` و`useVideoConfig().fps`. يُمنع تماماً استخدام `setTimeout` أو `requestAnimationFrame` أو CSS `@keyframes` المعتمدة على الزمن الحقيقي.
10. **Reusable Components:** استخدام مكونات النظام السينمائي (`src/components/cinema/`) وثوابت `src/brand/tokens.ts` بدلاً من إعادة بناء الظلال والألوان والمؤثرات بأرقام عشوائية داخل المشاهد أو القوالب.
11. **Performance First (Linux CPU-Safe):** الأولوية لجودة بصرية سينمائية بأقل تكلفة رندر ممكنة؛ يُمنع تطبيق فلاتر ثقيلة أو Blur دائم على كامل إطار الفيديو، ويُحصر الـ Blur الاتجاهي في نافذة الانتقال فقط (`SmartWhipTransition`).
12. **No Unverified APIs:** يُمنع افتراض أو استخدام أي API أو حزمة قبل التحقق الفعلي من وجودها وتوافقها في الإصدار المثبت داخل `node_modules`.

---

## 2. أوامر الإنتاج الموحّدة (`CLI`)

| المهمة | الأمر |
| --- | --- |
| المعاينة التفاعلية (Remotion Studio) | `npm run dev` |
| فحص الأنواع (`TypeScript`) | `npx tsc --noEmit` |
| تحليل تعليق صوتي (`ffprobe + silencedetect`) | `node scripts/probe-voiceover.mjs <audioFile> --slug <slug>` |
| بناء المزج الصوتي الموحّد (`master_mix.wav`) | `node scripts/build-audio.mjs <slug>` |
| **أمر الإنتاج الموحّد (صوت + رندر + غلاف + تقرير JSON + فحص)** | `npm run produce -- <CompositionId> --slug <slug> --profile final --render --inspect --cover-frame <N>` |
| معاينة سريعة أثناء التطوير (`scale=0.5`, `ultrafast`) | `npm run produce -- <CompositionId> --slug <slug> --profile fast --render --inspect` |
| معاينة مراجعة متوازنة (`scale=0.75`, `veryfast`) | `npm run produce -- <CompositionId> --slug <slug> --profile review --render --inspect` |
| **بوابة الجودة التلقائية السريعة (`TS + Zero-Emoji + Assets + Invariants`)** | `npm run qa` |
| فحص جودة MP4 نهائي (`ffprobe + loudnorm + blackdetect`) | `npm run qa -- --mp4 out/<slug>.mp4` |
| مقارنة بصرية CPU-only (`SSIM / PSNR`) بين لقطتين ثابتتين | `npm run visual-diff -- <ref.png> <cand.png>` (أو `npm run qa -- --diff <ref> <cand>`) |
| **تحديث صوتي سريع في ثانيتين (`0` إعادة رندر)** | `npm run produce -- <CompositionId> --slug <slug> --audio-only` |
| فحص بصري فقط (8 إطارات شاملة قبل الأخير) | `npm run produce -- <CompositionId> --slug <slug> --inspect` |

> **قاعدة توحيد الإصدارات (`Version Lock`):** جميع حزم `remotion` و`@remotion/*` (`cli`, `google-fonts`, `media-utils`, `noise`, `paths`, `tailwind-v4`, `transitions`) مثبّتة برقم إصدار موحّد **`4.0.552`** بدون `^` أو `~`. الأيقونات تعتمد على `lucide-react`.

---

## 3. معدلات الإطارات وقواعد المدة (`Production Lock`)

1. **معدل الإطارات (`FPS`):**
   - **`30 FPS`** للفيديوهات التعليمية والتسويقية بالتعليق الصوتي (`35s – 60s+` — قاعدة `80%` قيمة / `20%` تسويق).
   - **`60 FPS`** للريلز التفاعلية القصيرة عالية الحركية (`8s – 15s` مثل `BenchmarkInteractiveReel`).
   - تُستخدم دوال `resolveKineticPacing(fps)` و`scaleFramesFrom30()` و`secToFrames()` من `src/brand/tokens.ts` لضمان تطابق الإيقاع عند أي `FPS`.
2. **الذيل الصامت النهائي (`Trailing Silence Cap`):** **`0.8s – 1.0s`** فقط بعد آخر كلمة منطوقة.
3. **مدة مشهد الخاتمة (`OutroBrandScene`):** **`5s – 7s` كحد أقصى** في الفيديوهات الطويلة (و`2s – 3s` في الريلز الخاطفة).
4. **معادلة `TransitionSeries` الصارمة (صفر إطارات سوداء):**
   $$\text{TotalFrames} = \sum \text{SceneDurations} - \sum \text{TransitionDurations}$$
5. **المناطق الآمنة المرجعية (`1080 × 1920` — `9:16`):**
   - واجهة المنصة (`SAFE_ZONES.reels`): أعلى `12%` · أسفل `22%` · يمين `15%` · يسار `5%`.
   - خلوص الكابشن العلوي: `360px` من أعلى الإطار عند استخدام `WordByWordCaption` بوضع `position="top"`.

---

## 4. نظام التصميم المركزي (`src/brand/tokens.ts` — v2.0)

| المجموعة | الغرض |
| --- | --- |
| `KINETIC_PACING` + `resolveKineticPacing(fps)` | ثوابت الإيقاع (`fastEntrance`: 8–11f، `readingHold`: >=45f، `breathingPause`: 15f، `transition`: 6–8f عند 30fps) قابلة للتحجيم لأي `FPS` |
| `COLOR_PHILOSOPHY` + `TONE_PALETTES` | فلسفة `85%` محايد / `15%` تمييز + خرائط ألوان `brand` / `danger` / `success` / `neutral` لوضعي `dark` و`light` |
| `SAFE_ZONES` + `computeSafeZones()` | حساب مناطق واجهة المنصة (`platformUi`) ومنطقة الكابشن (`captionZone`) ومنطقة المحتوى الصافي (`contentZone`) لأي دقة أو منصة |
| `STUDIO_SURFACES` / `STUDIO_SHADOWS` / `STUDIO_BORDERS` | بطاقات زجاجية متوازنة، حافة علوية عاكسة، ظلال متعددة الطبقات، وزوايا موحّدة |
| `AMBIENT_LIGHTING` / `FILM_GRAIN` / `CAMERA_PRESETS` | إعدادات الإضاءة العضوية بـ Noise حتمي، حبيبات الفيلم الخفيفة، وتقريب/منظور الكاميرا (`1.0 → 1.04`) |
| `ICON_SIZES` / `MOTION_EASING` / `MOTION_INTENSITY` | أحجام الأيقونات (`xs`..`xl`)، منحنيات `Easing` الموحّدة، ومعاملات شدة الحركة (`subtle` / `balanced` / `energetic`) |

---

## 5. مكتبة المكونات السينمائية (`src/components/cinema/`)

تُستورد جميعها من `src/components/cinema`:

| # | المكوّن | المسار | الوظيفة الأساسية |
| --- | --- | --- | --- |
| 1 | `AnimatedIcon` | `src/components/cinema/AnimatedIcon.tsx` | أيقونات `lucide-react` أو SVG مخصصة بدلاً من الإيموجي، مع كبسولة زجاجية، رسم مسار بـ `@remotion/paths` (`evolvePath`)، ونبض/لمعان هادئ |
| 2 | `CinematicCamera` | `src/components/cinema/CinematicCamera.tsx` | تقريب سينمائي مضبوط (`1.0 → 1.04`)، منظور CSS خفيف، إضاءة محيطية حتمية عبر `@remotion/noise` (`noise2D`)، وFilm Grain خفيف قابل لتعطيل كل طبقة مستقلة |
| 3 | `StudioSurface` | `src/components/cinema/StudioSurface.tsx` | بطاقات زجاجية نظيفة بحافة علوية عاكسة وظلال متعددة الطبقات ولمعان `Sheen` بطيء يظهر بعد استقرار البطاقة (`dark` / `light`) |
| 4 | `MaskedText` | `src/components/cinema/MaskedText.tsx` | ظهور نصي من الأسفل للأعلى بـ Overflow Mask مع حماية كاملة للتشكيل واتصال الحروف العربية + رسم خط سفلي حي بـ `@remotion/paths` |
| 5 | `DeviceFrame` | `src/components/cinema/DeviceFrame.tsx` | إطار احترافي للهاتف (`phone`) والمتصفح (`browser`) بمنظور 3D خفيف ودخول/خروج متزامن مع المشهد |
| 6 | `SafeZoneOverlay` | `src/components/cinema/SafeZoneOverlay.tsx` | طبقة فحص بصري للمناطق الآمنة والكابشن (`showSafeZones={false}` افتراضياً حتى لا تظهر في الرندر النهائي) |
| 7 | `SmartWhipTransition` + `smartWhip()` | `src/components/cinema/SmartWhipTransition.tsx` | انتقال خاطف (`directional-wipe` / `zoom-through`) بمدة `6–8` إطارات وتمويه اتجاهي خفيف محصور داخل نافذة الانتقال فقط (صفر Blur دائم) |
| 8 | `ParallaxLayer` | `src/components/cinema/ParallaxLayer.tsx` | فصل عمق حتمي (`translate3d` خالص، يدمج `style.transform` بأمان بدون طمس الحركة) |
| 9 | `MOTION_PRESETS` + `useBeatMotion` / `useExitMotion` / `useMotionContinuity` | `src/components/cinema/motion.ts` | محرك حركة حتمي قابل للتحجيم مع أي `FPS` بـ 6 لغات حركة (`cinematic`, `kinetic-type`, `organic`, `technical`, `elastic`, `dramatic`) وحفظ زخم الاتجاه بين المشاهد |
| 10 | `contrastFlip` / `clipWipe` / `scalePush` / `lightSweep` / `panelSlide` + `pickContextTransition()` | `src/components/cinema/transitions.ts` | مكتبة انتقالات CPU-only بدون Blur وبدون إطارات سوداء + اختيار سياقي يمنع تكرار نفس الانتقال مرتين متتاليتين |

---

## 5.1 محرك الحركة والانتقالات (`Phase P2`)

- **لغات الحركة (`src/components/cinema/motion.ts`):**
  - `cinematic`: دخول هادئ بـ `expoOut` وتقريب طفيف وانسياب حتمي.
  - `kinetic-type`: كشف تحريري خاطف واستقرار نظيف بدون اهتزاز (`cinemaTight`).
  - `organic`: منحنى سلس مع انسياب عضوي حتمي عبر `@remotion/noise`.
  - `technical`: انطباق ميكانيكي دقيق بدون أي ارتداد (`zero overshoot`).
  - `elastic`: نابض مرن للشارات وأزرار CTA.
  - `dramatic`: تأكيد بصري عالي التباين للحظات الذروة.
  - الدوال: `useBeatMotion(opts)`، `computeBeatMotion(frame, fps, opts)` (للقوائم المتتابعة)، `useExitMotion(opts)`، و`useMotionContinuity(opts)` لنقل الزخم الاتجاهي بسلاسة بين المشاهد المتتالية.
- **مكتبة الانتقالات (`src/components/cinema/transitions.ts`):**
  - `smartWhip()`: انتقال خاطف (`directional-wipe` / `zoom-through`).
  - `contrastFlip()`: جسر إضاءة/تعرّض مخصص لتحولات الداكن ↔ الفاتح بدون وميض مزعج أو سواد.
  - `clipWipe()`: كشف هندسي حاد عبر CSS `clip-path` (4 اتجاهات + `diagonal` + `inset` بدون Blur).
  - `scalePush()`: انتقال عمق كاميرا (`push-in` / `pull-out`) للدخول إلى الواجهات أو الكود أو المعمارية.
  - `lightSweep()`: مسحة شعاع ضوئي متدرج (بدون CSS Blur) تكشف المشهد التالي.
  - `panelSlide()`: انزلاق لوحي تحريري متناسق مع عمق Parallax وخط فاصل رفيع.
  - `pickContextTransition(fromCtx, toCtx, { previous, seed, fps })`: يختار الانتقال الأنسب سياقياً ويمنع تكرار الانتقال السابق مباشرةً.

---

## 5.2 نظام التوجهات الإبداعية الستة (`Phase P4 — src/brand/presets.ts`)

تطوّر نظام `VISUAL_MOODS` إلى **6 توجهات إبداعية متكاملة** (`CREATIVE_DIRECTIONS`) مع حفظ التوافق العكسي الكامل مع أسماء v2.1 (`tech-env` → `futuristic-tech`، `ad-impact` → `bold-advertising`):

| التوجه الإبداعي (`direction`) | الأساس (`baseTheme`) | الطابع البصري والملمس | الحركة الافتراضية | الانتقالات المفضلة | الكثافة |
| --- | --- | --- | --- | --- | --- |
| `cinematic-dark` | `dark` | أوبسيديان عميق (`#080A10`) + إضاءة علوية موجهة + خطوط مائلة خفيفة | `cinematic` | `scalePush`, `lightSweep` | `balanced` |
| `editorial-minimal` | `light` | ألاباستر تحريري (`#F5F4F0`) + مسافات بيضاء سخية + خطوط فاصلة `1.5px` بدون ضجيج | `kinetic-type` | `clipWipe`, `panelSlide` | `airy` |
| `bold-advertising` | `dark` | تباين عالٍ (`#07070D`) + إضاءة ثنائية (بنفسجي + برتقالي) + حضور إعلاني حاسم | `elastic` / `dramatic` | `smartWhip`, `lightSweep` | `balanced` |
| `futuristic-tech` | `dark` | أردوازي تقني (`#060B14`) + شبكة إحداثيات سيان + أقواس Telemetry ركنية | `technical` | `panelSlide`, `clipWipe` | `dense` |
| `documentary` | `dark` | فحمي دافئ (`#0F1115`) + إضاءة دافئة هادئة + Vignette ناعم + خطوط سينمائية وملمس Grain أعلى | `organic` / `cinematic` | `contrastFlip`, `scalePush` | `airy` |
| `premium-light` | `light` | بورسلين فاخر (`#FAFAF9`) + ظلال ناعمة متعددة الطبقات + شبكة نقاط + شريط كيان علوي/سفلي | `cinematic` / `kinetic-type` | `contrastFlip`, `clipWipe` | `balanced` |

- **التنويع الحتمي بالبذرة (`resolveCreativeVariation(direction, seed)`):** يولّد تنويعاً حتمياً (صفر `Math.random()`) لزاوية الإضاءة (`spotlightOrigin`)، وبذرة الإضاءة المحيطية (`ambientSeed`)، وزاوية الخطوط المائلة، واختيار الانتقال الأساسي/الثانوي، وموضع التمييز — ويدعمه كل من `SceneShell` و`LightContrastFrame` عبر الخاصيتين الاختياريتين `direction` و`variationSeed`.

---

## 6. هندسة الصوت الموحدة (`scripts/build-audio.mjs`)

يقرأ السكربت `projects/<slug>/audio-config.json` وينتج ملف مزج بثّ موحّد في **`public/projects/<slug>/master_mix.wav`** يُمرّر وحده داخل Remotion عبر `<Audio src={staticFile("projects/<slug>/master_mix.wav")} volume={1} />`:

### الوضع 1 — التعليق الصوتي (`Broadcast Vocal Priority` — تلقائي عند وجود `voiceover`)
- **المتحدث (`voiceover`):** `highpass=85`, `afftdn`, `3kHz EQ`, `3:1 compressor`, ثم `loudnorm` عند **`-14 LUFS`**.
- **الموسيقى (`bgm`):** تكرار سلس عبر `acrossfade=2.2s` + **Vocal Carve EQ** (`lowpass=f=3800`, `-6dB @ 1200Hz`, `-5dB @ 2800Hz`) + معايرة خطية إلى **`-34 LUFS`** *قبل* الـ Ducking + `sidechaincompress=threshold=0.015:ratio=6:attack=15:release=350` (**ممنوع تماماً** تطبيق `loudnorm` بعد الـ Ducking) لتستقر أثناء الكلام عند **`-40` إلى `-42 LUFS`**.
- **المؤثرات (`sfx`):** **`-22 LUFS`**.
- **المزج النهائي:** `amix=normalize=0:dropout_transition=0` + `4× Oversampled True Peak Limiter` بحد أقصى **`True Peak <= -1.0 dBTP`**.

### الوضع 2 — بدون متحدث (`Music-Only Mode` — تلقائي عند غياب `voiceover`)
- يتخطى Voiceover Mastering وVocal Carve EQ وSidechain Ducking بالكامل.
- **`bgm`** عند **`-16 LUFS`** و **`sfx`** عند **`-14 LUFS`** (قابلة للتعديل عبر `sfxIntensity: "subtle" | "standard" | "punchy"`) مع `envelopes` ناعمة لمستوى الموسيقى لكل مشهد، و`amix=normalize=0` و **`True Peak <= -1.0 dBTP`** وفحص تلقائي للتشويه (`clippingDetected`).

### 6.1 مصدر الحقيقة الموحّد للجدول الزمني والصوت (`src/brand/timeline.ts` — Phase P5)
- `defineTimeline({ fps, scenes, transitions, sfxCues })`: يحسب تلقائياً `totalFrames` وفق معادلة تداخل `TransitionSeries` (صفر إطارات سوداء)، ومواضع كل مشهد، وتوقيتات SFX الدقيقة (`frame / fps`)، وأغلفة الموسيقى (`vocal-priority` / `music-only` / `tension-dip` / `impact-hit`).
- `toAudioConfig(timeline, opts)`: يُصدر إعداداً متوافقاً 100% مع `projects/<slug>/audio-config.json` لضمان عدم انجراف الصوت عن المشاهد بأكثر من `0` إطار.
- `alignCaptionsFromWords(words, opts)`: يحوّل مخرجات Whisper على مستوى الكلمة إلى كبسولات `WordByWordCaption` عربية/إنجليزية (`3–5` كلمات/كبسولة بدون أي تداخل زمني).

### 6.2 ملفات الرندر وتقارير الإنتاج وفحص الجودة (`Phase P6`)
- **ملفات الرندر (`scripts/produce.mjs`):** `--profile fast` (`scale=0.5`, `crf=28`, `ultrafast`, يدعم `--frames`) · `--profile review` (`scale=0.75`, `crf=23`, `veryfast`) · `--profile final` (`1080×1920`, `crf=18`, `medium` + غلاف PNG). يدعم `--concurrency <N>` لضبط خوادم Linux CPU، ويصدر تقريراً منظماً في **`inspect/<slug>-report.json`** عند كل `--render`.
- **بوابة الجودة (`scripts/qa-check.mjs`):** `npm run qa` يفحص في أقل من 10 ثوانٍ: `tsc --noEmit`، خلو الكود من الإيموجي، سلامة الأصول وحجم ملفات `bgm-*.mp3` السحابي، ومعادلات `TransitionSeries`. ومع `--mp4 <path>` يتحقق من الصوت و`True Peak <= -1.0 dBTP` وخلو الفيديو من الإطارات السوداء (`blackdetect`).
- **مقارنة بصرية حتمية (`scripts/visual-diff.mjs`):** يحسب `SSIM` و`PSNR` عبر FFmpeg (CPU-only) بين لقطة مرجعية ولقطة جديدة لاكتشاف التراجعات البصرية الكبيرة بدون فشل كاذب للتعديلات الطفيفة المقصودة.

---

## 7. الكابشن والأصول (`WordByWordCaption` & `staticFile`)

- **الأصول (`staticFile`):** كل ملف داخل `public/` يُستدعى حصراً عبر `staticFile("...")`.
- **كابشن كلمة بكلمة بدون اهتزاز (`WordByWordCaption.tsx` — Zero Layout Shift):**
  - `4–6` كلمات كحد أقصى لكل كبسولة، جاهز لـ Whisper عبر `words?: { word, startSec, endSec }[]`.
  - المواضع: `"top"` (`top: 220px` مع خلوص محتوى مرجعي `360px`)، `"bottom"` (`bottom: 400px`)، `"none"`.
  - كل كلمة ثابتة على `display: inline-block; padding: 4px 12px; border-radius: 10px` في جميع الحالات، ويتكيّف لونها تلقائياً مع `theme: "dark" | "light"` مع تطبيع الترقيم العربي (`،` `؛` `؟` `…`) والتشكيل عند مطابقة `highlight`.

---

## 8. كتالوج القوالب والمشاهد المعتمدة (`src/templates/` — مكتبة P3 الموسّعة)

جميع القوالب تدعم `theme?: "dark" | "light"`، و`direction?: CreativeDirectionName`، و`variationSeed?: string`، و`topClearancePx`، والمناطق الآمنة لـ Reels (`right: 15%`)، و**الإظهار التدريجي الحتمي (`Progressive Reveal`)**:

| # | القالب / المشهد | المسار | الاستخدام المثالي (متى نختاره لتجنّب التكرار) |
| --- | --- | --- | --- |
| 1 | `BrandRevealScene` *(جديد P3)* | `src/templates/BrandRevealScene.tsx` | افتتاحية قصة العلامة التجارية وإظهار الشعار داخل إطار هندسي حي (`evolvePath`) + ومضة ضوئية بدون CTA متابعة |
| 2 | `HookKineticScene` | `src/templates/HookKineticScene.tsx` | افتتاحية سريعة لريلز تعليمي أو تسويقي بخطاف مباشر وبطاقة قيمة فورية |
| 3 | `KineticStatementScene` *(جديد P3)* | `src/templates/KineticStatementScene.tsx` | ضربة نصية تحريرية كاملة بدون بطاقات (تكسر رتابة المشاهد المليئة بالـ Cards بين المراحل) |
| 4 | `BeforeAfterScene` *(جديد P3)* | `src/templates/BeforeAfterScene.tsx` | تحوّل حي من "قبل" إلى "بعد" بفاصل منزلق (`reveal-wipe`) أو تحوّل بصري (`split-transform`) + شارة فرق الأداء |
| 5 | `SplitCompareScene` | `src/templates/SplitCompareScene.tsx` | مقارنة تحليلية نقطية بين خيارين (`VS`) مع مقاييس زمنية أو تكلفة |
| 6 | `ProcessTimelineScene` *(جديد P3)* | `src/templates/ProcessTimelineScene.tsx` | رحلة عمل من `3–5` خطوات بمسار تقدم عمودي حي (`evolvePath`) وتمييز واضح بين المكتمل والنشط والقادم |
| 7 | `VisualShowcaseScene` *(موسّع P3)* | `src/templates/VisualShowcaseScene.tsx` | عرض منتجات وواجهات (`phone` / `browser` / `framed`) مع `imageFit` آمن + شارات مميزات (`highlights`) |
| 8 | `CodeLiveScene` | `src/templates/CodeLiveScene.tsx` | محرر كود TypeScript بظهور تدريجي + Terminal نتائج موثقة |
| 9 | `ArchitectureFlowScene` *(موسّع P3)* | `src/templates/ArchitectureFlowScene.tsx` | مخطط أنظمة ومعمارية بمسارات SVG حية + حزم تدفق بيانات (`showDataFlow`) ووسوم `layer` و`latency` |
| 10 | `StatChartScene` *(موسّع P3)* | `src/templates/StatChartScene.tsx` | سرد بيانات بـ 3 أنماط (`bars` / `line` عبر `evolvePath` / `kpi-grid`) + عدّاد حتمي منسّق + تعليق نقطة محورية |
| 11 | `OutroBrandScene` | `src/templates/OutroBrandScene.tsx` | خاتمة رسمية (`5–7s` حد أقصى) بـ `KayanLogo` و`KAYAN.DEV` وCTA الحفظ والمتابعة |
| 12 | التفاعل الحي (`BoundingBoxSelect` + `FannedCards3D` + `CommentCtaBox`) | `src/components/` | ريلز التفاعل وصيد التعليقات بمؤشر ماوس SVG وبطاقات 3D وكتابة متصلة |

- **شريط التقدم المرافق:** `src/components/ProgressBar.tsx` (`3px` يتكيّف تلقائياً مع `dark` و`light`).

---

## 9. مجموعة المراجع الإبداعية الخمسة (`v3.0 Creative Benchmarks`)

خمسة نماذج مرجعية مستقلة داخل `src/compositions/benchmarks/` ومُسجّلة في `src/Root.tsx`، يبرهن كل منها على توجه إبداعي وهيكلة مشاهد وحركة وانتقالات ومزج صوتي مختلف تماماً (`<= -1.0 dBTP`، صفر إطارات سوداء):

| # | المعرّف (`CompositionId`) | التوجه الإبداعي (`direction`) | البنية والانتقالات | أمر التشغيل السريع (`fast`) / النهائي (`final`) |
| --- | --- | --- | --- | --- |
| 1 | `BenchmarkTechAd` | `bold-advertising` | `KineticStatement` → `BeforeAfter` (wipe) → `OutroBrand` (`smartWhip`, `panelSlide`) | `npm run produce -- BenchmarkTechAd --slug bench-tech-ad --profile fast --render --inspect` |
| 2 | `BenchmarkEduExplainer` | `futuristic-tech` | `HookKinetic` → `ArchitectureFlow` (`showDataFlow`) → `CodeLive` + كابشن `alignCaptionsFromWords` (`clipWipe`, `scalePush`) | `npm run produce -- BenchmarkEduExplainer --slug bench-edu-explainer --profile fast --render --inspect` |
| 3 | `BenchmarkProductShowcase` | `premium-light` → `cinematic-dark` | `BrandReveal` → `VisualShowcase` (`phone` + `highlights`) → `OutroBrand` (`scalePush`, `contrastFlip`) | `npm run produce -- BenchmarkProductShowcase --slug bench-product-showcase --profile fast --render --inspect` |
| 4 | `BenchmarkDataStory` | `editorial-minimal` | `KineticStatement` → `StatChart` (`line`) → `ProcessTimeline` (`clipWipe`, `panelSlide`) | `npm run produce -- BenchmarkDataStory --slug bench-data-story --profile fast --render --inspect` |
| 5 | `BenchmarkCinematicStory` | `cinematic-dark` → `documentary` → `premium-light` | `BrandReveal` → `KineticStatement` → `ProcessTimeline` → `OutroBrand` (`lightSweep`, `contrastFlip`, `bgm-calm`) | `npm run produce -- BenchmarkCinematicStory --slug bench-cinematic-story --profile fast --render --inspect` |

> استبدل `--profile fast` بـ `--profile final` لإخراج نسخة النشر الكاملة بدقة `1080×1920` مع صورة الغلاف وتقرير الإنتاج الكامل `inspect/<slug>-report.json`.
