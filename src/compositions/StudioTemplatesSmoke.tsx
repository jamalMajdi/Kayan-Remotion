import React from "react";
import {
  Activity,
  Bookmark,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries } from "@remotion/transitions";
import {
  COLOR_PHILOSOPHY,
  KAYAN_BRAND,
  KAYAN_COLORS,
  KAYAN_FONTS,
  resolveKineticPacing,
  type CreativeDirectionName,
} from "../brand/tokens";
import {
  CREATIVE_DIRECTIONS,
  CREATIVE_DIRECTION_LIST,
  resolveCreativeVariation,
} from "../brand/presets";
import { ProgressBar } from "../components/ProgressBar";
import { SceneShell, StepBadgePill } from "../components/SceneShell";
import {
  WordByWordCaption,
  type CaptionCue,
} from "../components/WordByWordCaption";
import {
  AnimatedIcon,
  DeviceFrame,
  MaskedText,
  SafeZoneOverlay,
  StudioSurface,
  clipWipe,
  contrastFlip,
  lightSweep,
  panelSlide,
  scalePush,
  smartWhip,
  smartWhipTiming,
  transitionTiming,
  useBeatMotion,
  useMotionContinuity,
} from "../components/cinema";
import {
  ArchitectureFlowScene,
  BeforeAfterScene,
  BrandRevealScene,
  CodeLiveScene,
  HookKineticScene,
  KineticStatementScene,
  OutroBrandScene,
  ProcessTimelineScene,
  SplitCompareScene,
  StatChartScene,
  VisualShowcaseScene,
} from "../templates";

/**
 * KAYAN Cinema v2.0 — StudioTemplatesSmoke (`smoke-v2`)
 * Exact 30 FPS TransitionSeries Duration Formula (ZERO black frames!):
 *   (66 + 68 + 66 + 66 + 68 + 61) - (5 * 7) = 395 - 35 = 360 frames (12.00s @ 30 FPS)
 */
export const SMOKE_FPS = 30;
export const SMOKE_DURATION_FRAMES = 360;

const T = 7; // Within v2.0 6–8 frame kinetic transition standard
const S = [66, 68, 66, 66, 68, 61] as const;

// Global start frames: [0, 59, 120, 179, 238, 299]
const STARTS = [0, 59, 120, 179, 238, 299] as const;

// Top caption clearance inside SceneShell (140 + 240 = 380px > 360px reference)
const TOP_CLEARANCE = 240;

const SMOKE_CAPTIONS: CaptionCue[] = [
  {
    startSec: 0.1,
    endSec: 1.85,
    text: "محرك كيان v2.0 لإنتاج سينمائي",
    highlight: "v2.0 سينمائي",
    icon: Sparkles,
    iconTone: "brand",
  },
  {
    startSec: 2.05,
    endSec: 3.85,
    text: "تحول فوري إلى تباين أبيض ناصع",
    highlight: "أبيض ناصع",
  },
  {
    startSec: 4.1,
    endSec: 5.85,
    text: "كود TypeScript نظيف بنتائج موثقة",
    highlight: "TypeScript موثقة",
  },
  {
    startSec: 6.05,
    endSec: 7.8,
    text: "معمارية متدرجة بمسارات SVG حية",
    highlight: "SVG حية",
  },
  {
    startSec: 8.05,
    endSec: 9.85,
    text: "تطبيق متكامل داخل إطار Phone 3D",
    highlight: "Phone 3D",
  },
  {
    startSec: 10.05,
    endSec: 11.4,
    text: "استوديو كيان جاهز للإنتاج السحابي",
    highlight: "كيان السحابي",
    accent: "orange",
  },
];

/**
 * Integrated real-world production scene combining:
 * SceneShell (CinematicCamera) + MaskedText (AR/EN + live underline) +
 * DeviceFrame (Phone) + StudioSurface + AnimatedIcon (all 4 semantic tones).
 */
const IntegratedMobileScenarioScene: React.FC = () => {
  const { fps } = useVideoConfig();
  const pacing = resolveKineticPacing(fps);
  const neutral = COLOR_PHILOSOPHY.neutral.dark;

  return (
    <SceneShell
      theme="dark"
      accentHex={COLOR_PHILOSOPHY.accent.brand}
      cameraPreset="subtle"
    >
      <div
        className="flex h-full w-full flex-col items-center justify-between"
        style={{ paddingTop: TOP_CLEARANCE, paddingBottom: 18 }}
      >
        {/* Header */}
        <div className="flex w-full flex-col items-center gap-2 text-center">
          <StepBadgePill stepBadge="05" stepLabel="المشهد المتكامل" theme="dark" />
          <MaskedText
            as="h2"
            text="تجربة تطبيق KAYAN Mobile"
            underlinePhrase="KAYAN Mobile"
            underlineColor={COLOR_PHILOSOPHY.accent.brand}
            theme="dark"
            fontSize={62}
            fontWeight={900}
            delayFrames={2}
            durationFrames={pacing.fastEntrance}
          />
        </div>

        {/* Integrated Phone DeviceFrame + StudioSurface + 4 AnimatedIcon Tones */}
        <div className="mt-3 flex flex-1 items-center justify-center">
          <DeviceFrame
            variant="phone"
            theme="dark"
            width={490}
            height={760}
            statusTime="9:41"
            perspective3D
            rotateXDeg={3.0}
            rotateYDeg={-4.0}
            enterDelayFrames={4}
            enterDurationFrames={pacing.fastEntrance}
            viewportPadding="20px 18px"
          >
            <div dir="rtl" className="flex h-full w-full flex-col justify-between gap-4">
              {/* Mobile Top App Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AnimatedIcon
                    icon={Zap}
                    tone="brand"
                    theme="dark"
                    size={26}
                    capsule
                    startFrame={6}
                  />
                  <div className="flex flex-col">
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.display,
                        fontSize: 26,
                        fontWeight: 900,
                        color: neutral.ink,
                      }}
                    >
                      لوحة المراقبة
                    </span>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 16,
                        fontWeight: 700,
                        color: neutral.inkMuted,
                        textAlign: "right",
                      }}
                    >
                      KAYAN v2.0 LIVE
                    </span>
                  </div>
                </div>

                <AnimatedIcon
                  icon={Activity}
                  tone="neutral"
                  theme="dark"
                  size={22}
                  capsule
                  pulse={false}
                  startFrame={10}
                />
              </div>

              {/* Hero Live KPI Card inside StudioSurface */}
              <StudioSurface
                theme="dark"
                accent="success"
                animateEntrance
                delayFrames={12}
                durationFrames={pacing.fastEntrance}
                padding="18px 20px"
                radius={20}
                sheen
              >
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.display,
                        fontSize: 22,
                        fontWeight: 700,
                        color: neutral.inkMuted,
                      }}
                    >
                      استقرار الخدمة
                    </span>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 42,
                        fontWeight: 900,
                        color: KAYAN_COLORS.success,
                        textAlign: "right",
                      }}
                    >
                      99.98%
                    </span>
                  </div>
                  <AnimatedIcon
                    icon={TrendingUp}
                    tone="success"
                    theme="dark"
                    size={28}
                    capsule
                    startFrame={14}
                  />
                </div>
              </StudioSurface>

              {/* Two Compact Semantic Status Rows (brand / danger) */}
              <div className="flex flex-col gap-3">
                <StudioSurface
                  theme="dark"
                  accent="none"
                  animateEntrance
                  delayFrames={18}
                  durationFrames={pacing.fastEntrance}
                  padding="14px 16px"
                  radius={18}
                  sheen={false}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AnimatedIcon
                        icon={ShieldCheck}
                        tone="success"
                        theme="dark"
                        size={22}
                        capsule
                        pulse={false}
                        sheen={false}
                        startFrame={18}
                      />
                      <span
                        style={{
                          fontFamily: KAYAN_FONTS.display,
                          fontSize: 24,
                          fontWeight: 800,
                          color: neutral.ink,
                        }}
                      >
                        تشفير وحماية مفعّلة
                      </span>
                    </div>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#86EFAC",
                      }}
                    >
                      TLS 1.3
                    </span>
                  </div>
                </StudioSurface>

                <StudioSurface
                  theme="dark"
                  accent="danger"
                  animateEntrance
                  delayFrames={24}
                  durationFrames={pacing.fastEntrance}
                  padding="14px 16px"
                  radius={18}
                  sheen={false}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AnimatedIcon
                        icon={ShieldAlert}
                        tone="danger"
                        theme="dark"
                        size={22}
                        capsule
                        pulse={false}
                        sheen={false}
                        startFrame={24}
                      />
                      <span
                        style={{
                          fontFamily: KAYAN_FONTS.display,
                          fontSize: 24,
                          fontWeight: 800,
                          color: neutral.ink,
                        }}
                      >
                        حجب هجمات تلقائي
                      </span>
                    </div>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 17,
                        fontWeight: 800,
                        color: "#FDA4AF",
                      }}
                    >
                      0 BREACH
                    </span>
                  </div>
                </StudioSurface>
              </div>
            </div>
          </DeviceFrame>
        </div>
      </div>
    </SceneShell>
  );
};

const DirectionQaSlide: React.FC<{
  direction: CreativeDirectionName;
  index: number;
  seed: string;
}> = ({ direction, index, seed }) => {
  const preset = CREATIVE_DIRECTIONS[direction];
  const variation = resolveCreativeVariation(direction, seed);
  const isLight = preset.baseTheme === "light";
  const beat = useBeatMotion({
    preset: preset.defaultMotionPreset,
    startFrame: 0,
    direction: "up",
    seed: `qa-${direction}`,
  });
  const continuity = useMotionContinuity({
    incomingDirection: index % 2 === 0 ? "left" : "up",
    preset: preset.defaultMotionPreset,
  });

  return (
    <SceneShell
      direction={direction}
      variationSeed={seed}
      cameraPreset="subtle"
      captionPosition="none"
    >
      <div
        className="flex h-full w-full flex-col items-center justify-between py-8"
        style={{
          paddingTop: preset.density === "airy" ? 130 : 96,
          paddingBottom: preset.density === "airy" ? 90 : 54,
          ...continuity.style,
        }}
      >
        <div className="flex w-full flex-col items-center gap-4 text-center">
          <div className="inline-flex items-center gap-3">
            <StepBadgePill
              stepBadge={`0${index + 1}`}
              stepLabel={preset.labelAr}
              theme={preset.baseTheme}
            />
            <span
              dir="ltr"
              className="rounded-full px-4 py-1.5"
              style={{
                background: isLight
                  ? "rgba(15, 23, 42, 0.06)"
                  : "rgba(255, 255, 255, 0.07)",
                border: `1px solid ${preset.palette.border}`,
                fontFamily: KAYAN_FONTS.mono,
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: preset.typography.letterSpacingEn,
                color: preset.palette.inkSecondary,
              }}
            >
              {preset.labelEn}
            </span>
          </div>

          <MaskedText
            as="h2"
            text={`اتجاه ${preset.labelAr} لهوية كيان`}
            underlinePhrase={preset.labelAr}
            underlineColor={variation.accentHex}
            theme={preset.baseTheme}
            fontSize={64}
            fontWeight={preset.typography.headlineWeight}
            lineHeight={preset.typography.lineHeightAr}
            delayFrames={0}
          />
          <p
            className="m-0 max-w-[760px]"
            style={{
              fontFamily: KAYAN_FONTS.display,
              fontSize: 30,
              fontWeight: preset.typography.bodyWeight,
              color: preset.palette.inkMuted,
            }}
          >
            تباين قراءة مدروس وتناسق إضاءة وحركة حتمية على معالجات Linux CPU
          </p>
        </div>

        <div className="w-full" style={beat.style}>
          <StudioSurface
            theme={preset.baseTheme}
            accent={
              direction === "bold-advertising"
                ? "cta"
                : direction === "futuristic-tech"
                  ? "brand"
                  : "none"
            }
            animateEntrance={false}
            radius={preset.surface.radius}
            sheen={preset.surface.enableSheen}
            sheenIntensity={preset.surface.sheenIntensity}
            padding={preset.density === "airy" ? "34px 36px" : "26px 30px"}
            style={{
              background: preset.surface.fill,
              borderColor: preset.surface.border,
              boxShadow: preset.surface.shadow,
            }}
          >
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <AnimatedIcon
                    icon={
                      direction === "futuristic-tech"
                        ? Cpu
                        : direction === "bold-advertising"
                          ? Zap
                          : direction === "documentary"
                            ? Layers
                            : Sparkles
                    }
                    tone={direction === "bold-advertising" ? "danger" : "brand"}
                    theme={preset.baseTheme}
                    size={28}
                    capsule
                    startFrame={2}
                    pulse={false}
                  />
                  <div className="flex flex-col text-right">
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.display,
                        fontSize: 32,
                        fontWeight: 800,
                        color: preset.palette.ink,
                      }}
                    >
                      حزمة التوجه الإبداعي
                    </span>
                    <span
                      dir="ltr"
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 17,
                        fontWeight: 700,
                        color: preset.palette.inkMuted,
                        textAlign: "right",
                      }}
                    >
                      motion: {preset.defaultMotionPreset} · density: {preset.density}
                    </span>
                  </div>
                </div>
                <span
                  dir="ltr"
                  className="rounded-full px-4 py-1.5"
                  style={{
                    background: `${variation.accentHex}20`,
                    border: `1.5px solid ${variation.accentHex}77`,
                    color: isLight ? preset.palette.ink : "#FFFFFF",
                    fontFamily: KAYAN_FONTS.mono,
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  {variation.primaryTransition}
                </span>
              </div>

              <div
                className="grid grid-cols-3 gap-3 pt-2"
                style={{ borderTop: `1px solid ${preset.palette.hairline}` }}
              >
                {[
                  { k: "THEME", v: preset.baseTheme.toUpperCase() },
                  {
                    k: "LIGHT",
                    v: `${variation.spotlightOrigin.xPct}%/${variation.spotlightOrigin.yPct}%`,
                  },
                  { k: "TRANSITION", v: variation.secondaryTransition },
                ].map((cell) => (
                  <div
                    key={cell.k}
                    dir="ltr"
                    className="flex flex-col gap-1 rounded-xl px-3.5 py-2.5"
                    style={{
                      background: isLight
                        ? "rgba(15, 23, 42, 0.035)"
                        : "rgba(255, 255, 255, 0.04)",
                      border: `1px solid ${preset.palette.hairline}`,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 13,
                        fontWeight: 700,
                        color: preset.palette.inkMuted,
                      }}
                    >
                      {cell.k}
                    </span>
                    <span
                      style={{
                        fontFamily: KAYAN_FONTS.mono,
                        fontSize: 20,
                        fontWeight: 800,
                        color: preset.palette.ink,
                      }}
                    >
                      {cell.v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </StudioSurface>
        </div>

        <div
          dir="ltr"
          className="inline-flex items-center gap-3 rounded-full px-5 py-2"
          style={{
            background: isLight
              ? "rgba(15, 23, 42, 0.05)"
              : "rgba(255, 255, 255, 0.06)",
            border: `1px solid ${preset.palette.hairline}`,
            fontFamily: KAYAN_FONTS.mono,
            fontSize: 18,
            fontWeight: 700,
            color: preset.palette.inkSecondary,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "9999px",
              background: variation.accentHex,
            }}
          />
          <span>KAYAN v3.0 · {direction} · seed:{seed}</span>
        </div>
      </div>
    </SceneShell>
  );
};

export interface StudioTemplatesSmokeProps {
  /** Optional QA SafeZoneOverlay check toggle (defaults strictly to false) */
  showSafeZones?: boolean;
  /** Optional verification mode: "cinema" (default 6-scene smoke), "showcase", "directions", "transitions", or "p3-library" */
  mode?: "cinema" | "showcase" | "directions" | "transitions" | "p3-library";
}

export const StudioTemplatesSmoke: React.FC<StudioTemplatesSmokeProps> = ({
  showSafeZones = false,
  mode = "cinema",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (mode === "p3-library") {
    const slotLen = 45;
    return (
      <AbsoluteFill
        dir="rtl"
        style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
      >
        {/* 0: BrandRevealScene (cinematic-dark) */}
        <Sequence from={slotLen * 0} durationInFrames={slotLen}>
          <BrandRevealScene
            direction="cinematic-dark"
            variationSeed="p3-brand"
            kicker="KAYAN STUDIO · V3 LAUNCH"
            tagline="هندسة بصرية تليق بمنتجك"
            underlinePhrase="تليق بمنتجك"
            storyLine="منصة إنتاج حتمية تصمم وتبني وتُخرج بهوية معمارية دقيقة"
            pillars={["هندسة دقيقة", "حركة سينمائية", "أداء سحابي"]}
          />
        </Sequence>

        {/* 1: KineticStatementScene (editorial-minimal light, zero cards!) */}
        <Sequence from={slotLen * 1} durationInFrames={slotLen}>
          <KineticStatementScene
            direction="editorial-minimal"
            variationSeed="p3-statement"
            eyebrow="فلسفة الهندسة في كيان"
            indexNumber="02"
            lines={["التفاصيل الصغيرة", "تصنع الفارق", "عند كل مستخدم"]}
            highlightPhrase="تصنع الفارق"
            supportingCaption="إيقاع بصري نقي يركز الانتباه على الفكرة الجوهرية بدون ضجيج"
          />
        </Sequence>

        {/* 2: ProcessTimelineScene (documentary dark, 4 steps) */}
        <Sequence from={slotLen * 2} durationInFrames={slotLen}>
          <ProcessTimelineScene
            direction="documentary"
            variationSeed="p3-process"
            stepBadge="03"
            stepLabel="المسار"
            title="رحلة بناء التطبيق"
            activeStepIndex={2}
            steps={[
              { title: "تحليل المنتج والمعمارية", detail: "تحديد النطاق وتجربة المستخدم", badge: "DAY 01" },
              { title: "تصميم النظام والواجهات", detail: "مكونات متسقة وهوية عربية متقنة", badge: "DAY 04" },
              { title: "تطوير الكود والاختبارات", detail: "بنية TypeScript قابلة للتوسع", badge: "LIVE" },
              { title: "الإطلاق والمراقبة السحابية", detail: "أداء مستقر وجاهزية إنتاجية", badge: "DAY 14" },
            ]}
            footerNote="تسليم منضبط بمراحل قابلة للقياس"
          />
        </Sequence>

        {/* 3: BeforeAfterScene (bold-advertising dark, reveal-wipe) */}
        <Sequence from={slotLen * 3} durationInFrames={slotLen}>
          <BeforeAfterScene
            direction="bold-advertising"
            variationSeed="p3-ba"
            stepBadge="04"
            stepLabel="التحول"
            title="قبل وبعد هندسة كيان"
            mode="reveal-wipe"
            revealRatio={0.54}
            before={{
              label: "قبل",
              tag: "LEGACY BUILD",
              metric: "1.8s",
              headline: "تطبيق بطيء ومعرض للانهيار",
              points: ["تداخل في الواجهات والحالة", "توقف مفاجئ عند الذروة", "صيانة مكلفة لكل تحديث"],
            }}
            after={{
              label: "بعد كيان",
              tag: "KAYAN V3 ARCHITECTURE",
              metric: "140ms",
              headline: "استقرار وسرعة إنتاجية فائقة",
              points: ["معمارية معزولة ونظيفة", "استقرار 99.98% تحت الضغط", "تحديثات سريعة بدون أعطال"],
            }}
            deltaBadge="+340% أسرع"
            resultSummary="قفزة فورية في سرعة الاستجابة وثقة المستخدم"
          />
        </Sequence>

        {/* 4: Extended VisualShowcaseScene (premium-light, phone + highlights) */}
        <Sequence from={slotLen * 4} durationInFrames={slotLen}>
          <VisualShowcaseScene
            direction="premium-light"
            variationSeed="p3-showcase"
            stepBadge="05"
            stepLabel="المنتج"
            title="تطبيق كيان للموبايل"
            deviceType="phone"
            items={[
              { label: "لوحة تحكم العميل", tag: "MOBILE APP", accent: KAYAN_COLORS.purple },
            ]}
            highlights={[
              { icon: Zap, label: "استجابة", value: "18ms", tone: "brand" },
              { icon: ShieldCheck, label: "حماية", value: "TLS 1.3", tone: "success" },
              { icon: TrendingUp, label: "تقييم", value: "4.9", tone: "brand" },
            ]}
          />
        </Sequence>

        {/* 5: Extended StatChartScene (cinematic-dark, line chart via evolvePath) */}
        <Sequence from={slotLen * 5} durationInFrames={slotLen}>
          <StatChartScene
            direction="cinematic-dark"
            variationSeed="p3-line"
            stepBadge="06"
            stepLabel="البيانات"
            title="نمو سرعة الإنجاز"
            variant="line"
            toValue={94.6}
            format="decimal"
            prefix="+"
            suffix="%"
            metricLabel="كفاءة الإنتاج الربعية"
            comparisonSubtitle="Q1 – Q4 · MEASURED GROWTH"
            highlightNote="ذروة الأداء في Q4"
            linePoints={[
              { label: "Q1", value: 28, valueLabel: "28%" },
              { label: "Q2", value: 51, valueLabel: "51%" },
              { label: "Q3", value: 74, valueLabel: "74%" },
              { label: "Q4", value: 95, valueLabel: "95%", highlight: true },
            ]}
            insight="تحسن مستمر وموثق عبر جميع المشاريع"
          />
        </Sequence>

        {/* 6: Extended StatChartScene (premium-light, kpi-grid) */}
        <Sequence from={slotLen * 6} durationInFrames={slotLen}>
          <StatChartScene
            direction="premium-light"
            variationSeed="p3-kpi"
            stepBadge="07"
            stepLabel="المؤشرات"
            title="أرقام تعكس الجودة"
            variant="kpi-grid"
            toValue={99.9}
            format="decimal"
            prefix=""
            suffix="%"
            metricLabel="جاهزية الأنظمة السحابية"
            comparisonSubtitle="PRODUCTION TELEMETRY · LIVE"
            kpiCards={[
              { label: "سرعة الإطلاق", value: 3.4, suffix: "x", delta: "+240%", tone: "success", format: "decimal", icon: Zap },
              { label: "استقرار الخوادم", value: 99.9, suffix: "%", delta: "SLA", tone: "brand", format: "decimal", icon: ShieldCheck },
              { label: "تراجع الأعطال", value: 84, prefix: "-", suffix: "%", delta: "QA", tone: "success", icon: CheckCircle2 },
              { label: "زمن الاستجابة", value: 18, suffix: "ms", delta: "P95", tone: "neutral", icon: Activity },
            ]}
          />
        </Sequence>

        {/* 7: Extended ArchitectureFlowScene (futuristic-tech, data flow + latency + layer) */}
        <Sequence from={slotLen * 7} durationInFrames={slotLen}>
          <ArchitectureFlowScene
            direction="futuristic-tech"
            variationSeed="p3-arch"
            stepBadge="08"
            stepLabel="النظام"
            title="تدفق البيانات الحقيقي"
            showDataFlow
            nodes={[
              {
                title: "بوابة الحافة والتوثيق",
                subtitle: "حماية فورية وتوجيه ذكي للطلبات",
                tag: "GATEWAY",
                layer: "EDGE",
                latency: "4ms",
                status: "healthy",
                accent: KAYAN_COLORS.info,
                icon: ShieldCheck,
                tone: "brand",
              },
              {
                title: "محرك الخدمات الأساسية",
                subtitle: "معالجة متوازية عالية الكفاءة",
                tag: "CORE API",
                layer: "CORE",
                latency: "12ms",
                status: "active",
                accent: KAYAN_COLORS.purple,
                icon: Cpu,
                tone: "brand",
              },
              {
                title: "طبقة التخزين والنسخ",
                subtitle: "مزامنة فورية ونسخ احتياطي تلقائي",
                tag: "STORAGE",
                layer: "DATA",
                latency: "2ms",
                status: "healthy",
                accent: KAYAN_COLORS.success,
                icon: Database,
                tone: "success",
              },
            ]}
            statusLabel="DATA FLOW ACTIVE · 18ms END-TO-END"
          />
        </Sequence>

        <SafeZoneOverlay
          showSafeZones={showSafeZones}
          platform="reels"
          captionPosition="none"
        />
      </AbsoluteFill>
    );
  }

  if (mode === "directions") {
    const slot = Math.min(
      CREATIVE_DIRECTION_LIST.length - 1,
      Math.floor(frame / 60)
    );
    const dir = CREATIVE_DIRECTION_LIST[slot];
    return (
      <AbsoluteFill
        dir="rtl"
        style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
      >
        <DirectionQaSlide direction={dir} index={slot} seed="p4-qa" />
        <SafeZoneOverlay
          showSafeZones={showSafeZones}
          platform="reels"
          captionPosition="none"
        />
      </AbsoluteFill>
    );
  }

  if (mode === "transitions") {
    const segDur = 40;
    const tDur = 10;
    return (
      <AbsoluteFill
        dir="rtl"
        style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
      >
        <TransitionSeries>
          <TransitionSeries.Sequence durationInFrames={segDur}>
            <DirectionQaSlide direction="cinematic-dark" index={0} seed="tr-0" />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={contrastFlip({ fromTheme: "dark", toTheme: "light" })}
            timing={transitionTiming(fps, tDur)}
          />
          <TransitionSeries.Sequence durationInFrames={segDur}>
            <DirectionQaSlide direction="premium-light" index={5} seed="tr-1" />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={clipWipe({ direction: "from-right" })}
            timing={transitionTiming(fps, tDur)}
          />
          <TransitionSeries.Sequence durationInFrames={segDur}>
            <DirectionQaSlide direction="futuristic-tech" index={3} seed="tr-2" />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={scalePush({ mode: "push-in" })}
            timing={transitionTiming(fps, tDur)}
          />
          <TransitionSeries.Sequence durationInFrames={segDur}>
            <DirectionQaSlide direction="bold-advertising" index={2} seed="tr-3" />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={lightSweep({ direction: "right-to-left" })}
            timing={transitionTiming(fps, tDur)}
          />
          <TransitionSeries.Sequence durationInFrames={segDur}>
            <DirectionQaSlide direction="editorial-minimal" index={1} seed="tr-4" />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition
            presentation={panelSlide({ direction: "from-right" })}
            timing={transitionTiming(fps, tDur)}
          />
          <TransitionSeries.Sequence durationInFrames={segDur}>
            <DirectionQaSlide direction="documentary" index={4} seed="tr-5" />
          </TransitionSeries.Sequence>
        </TransitionSeries>
      </AbsoluteFill>
    );
  }

  if (mode === "showcase") {
    const showStat = frame >= 180;
    return (
      <AbsoluteFill
        dir="rtl"
        style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
      >
        {showStat ? (
          <StatChartScene
            theme="light"
            stepBadge="06"
            stepLabel="النتائج"
            title="قفزة سرعة الإنتاج"
            toValue={82}
            prefix="+"
            suffix="%"
            metricLabel="تحسّن كفاءة الإخراج"
            bars={[
              { label: "يدوي", valueLabel: "25%", pct: 28, color: KAYAN_COLORS.error },
              { label: "قوالب", valueLabel: "64%", pct: 64, color: KAYAN_COLORS.purple },
              { label: "كيان v2.1", valueLabel: "96%", pct: 96, color: KAYAN_COLORS.success },
            ]}
            insight="رندر أسرع وأوضح على Linux CPU"
            topClearancePx={TOP_CLEARANCE}
          />
        ) : (
          <VisualShowcaseScene
            theme="dark"
            stepBadge="03"
            stepLabel="الواجهات"
            title="عرض تطبيقات كيان"
            items={[
              { label: "لوحة تحليلات كيان", tag: "DASHBOARD", accent: KAYAN_COLORS.purple },
              { label: "شعار وهوية كيان", tag: "BRAND UI", imagePath: KAYAN_BRAND.lockup, accent: KAYAN_COLORS.orange },
            ]}
            topClearancePx={TOP_CLEARANCE}
          />
        )}
        <ProgressBar theme={showStat ? "light" : "dark"} />
        <SafeZoneOverlay
          showSafeZones={showSafeZones}
          platform="reels"
          captionPosition="top"
        />
      </AbsoluteFill>
    );
  }

  // Light theme during Scene 2 (frames 59..120) and Scene 4 (frames 179..238)
  const activeTheme: "dark" | "light" =
    (frame >= STARTS[1] + 3 && frame < STARTS[2] + 3) ||
    (frame >= STARTS[3] + 3 && frame < STARTS[4] + 3)
      ? "light"
      : "dark";

  return (
    <AbsoluteFill
      dir="rtl"
      style={{ backgroundColor: KAYAN_COLORS.void, overflow: "hidden" }}
    >
      <TransitionSeries>
        {/* 1. HookKineticScene (Dark · MaskedText + AnimatedIcon + StudioSurface) */}
        <TransitionSeries.Sequence durationInFrames={S[0]}>
          <HookKineticScene
            theme="dark"
            stepBadge="01"
            stepLabel="الافتتاحية"
            badgeText="KAYAN CINEMA v2.0"
            icon={Zap}
            iconTone="brand"
            headline={"ابنِ تطبيقك\nبمعيار KAYAN v2.0"}
            underlinePhrase="KAYAN v2.0"
            accentWord="بسرعة وهندسة"
            topClearancePx={TOP_CLEARANCE}
            surfaceContent={
              <div className="flex items-center justify-around gap-3">
                <div className="flex items-center gap-2.5">
                  <AnimatedIcon icon={Zap} tone="brand" size={24} capsule startFrame={12} pulse={false} />
                  <span style={{ fontFamily: KAYAN_FONTS.display, fontSize: 26, fontWeight: 800 }}>
                    حركة سينمائية
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <AnimatedIcon icon={CheckCircle2} tone="success" size={24} capsule startFrame={16} pulse={false} />
                  <span style={{ fontFamily: KAYAN_FONTS.display, fontSize: 26, fontWeight: 800 }}>
                    رندر سحابي
                  </span>
                </div>
              </div>
            }
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={smartWhip({ mode: "directional-wipe", direction: "from-right" })}
          timing={smartWhipTiming(fps, T)}
        />

        {/* 2. SplitCompareScene (Light — Dark -> Light Flip! StudioSurface + AnimatedIcon) */}
        <TransitionSeries.Sequence durationInFrames={S[1]}>
          <SplitCompareScene
            theme="light"
            stepBadge="02"
            stepLabel="المقارنة"
            title="الفرق في الهندسة"
            wrong={{
              label: "التنفيذ العشوائي",
              metric: "840ms",
              points: ["تداخل مهام بدون ترتيب", "صعوبة الصيانة والتوسع"],
              note: "تكلفة عالية عند النمو",
            }}
            right={{
              label: "هندسة كيان v2.0",
              metric: "140ms",
              points: ["مكونات معزولة وقابلة لإعادة الاستخدام", "توازي وأداء مستقر على Linux CPU"],
              note: "جاهز للنمو والإنتاج",
            }}
            topClearancePx={TOP_CLEARANCE}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={smartWhip({ mode: "zoom-through" })}
          timing={smartWhipTiming(fps, T)}
        />

        {/* 3. CodeLiveScene (Dark · DeviceFrame Browser + StudioSurface Terminal) */}
        <TransitionSeries.Sequence durationInFrames={S[2]}>
          <CodeLiveScene
            theme="dark"
            stepBadge="03"
            stepLabel="الكود الحي"
            title="بناء حتمي بسطور نظيفة"
            filename="kayan-cinema.ts"
            lang="TypeScript"
            lines={[
              "// KAYAN Cinema Polish v2.0",
              "export function renderReel() {",
              '  const mix = buildAudio("smoke-v2");',
              '  return produce({ fps: 30, mix });',
              "}",
            ]}
            command="$ npm run produce -- --render"
            outputBadge="PASS"
            outputText="Build clean · 0 TS errors · -1.5 dBTP"
            status="success"
            topClearancePx={TOP_CLEARANCE}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={smartWhip({ mode: "directional-wipe", direction: "from-left" })}
          timing={smartWhipTiming(fps, T)}
        />

        {/* 4. ArchitectureFlowScene (Light — Dark -> Light Flip! @remotion/paths + AnimatedIcon) */}
        <TransitionSeries.Sequence durationInFrames={S[3]}>
          <ArchitectureFlowScene
            theme="light"
            stepBadge="04"
            stepLabel="المعمارية"
            title="مسار الإنتاج الذكي"
            nodes={[
              {
                title: "نظام التصميم المركزي",
                subtitle: "ألوان 85/15 ومزاج بصري موحّد",
                tag: "TOKENS v2",
                accent: KAYAN_COLORS.purple,
                icon: Layers,
                tone: "brand",
              },
              {
                title: "مكونات سينمائية حتمية",
                subtitle: "حركة دقيقة وعمق Parallax",
                tag: "CINEMA UI",
                accent: KAYAN_COLORS.info,
                icon: Cpu,
                tone: "neutral",
              },
              {
                title: "مزج بث ورندر سحابي",
                subtitle: "توافق Linux CPU و-1.5 dBTP",
                tag: "CLOUD MP4",
                accent: KAYAN_COLORS.orange,
                icon: Database,
                tone: "brand",
              },
            ]}
            statusLabel="99.9% DETERMINISTIC · LINUX READY"
            topClearancePx={TOP_CLEARANCE}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={smartWhip({ mode: "zoom-through" })}
          timing={smartWhipTiming(fps, T)}
        />

        {/* 5. Integrated Multi-Component Mobile Scenario (Dark · Phone DeviceFrame + StudioSurface + 4 Icon Tones) */}
        <TransitionSeries.Sequence durationInFrames={S[4]}>
          <IntegratedMobileScenarioScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={smartWhip({ mode: "directional-wipe", direction: "from-right" })}
          timing={smartWhipTiming(fps, T)}
        />

        {/* 6. OutroBrandScene (Dark · MaskedText + AnimatedIcon + Calm Settling Tail) */}
        <TransitionSeries.Sequence durationInFrames={S[5]}>
          <OutroBrandScene
            theme="dark"
            domain={KAYAN_BRAND.domain}
            tagline="استوديو كيان v2.0 جاهز"
            underlinePhrase="v2.0"
            subtext="هندسة برمجية وإخراج سينمائي"
            ctaText="احفظ وابدأ مشروعك"
            ctaIcon={Bookmark}
            handle={KAYAN_BRAND.handle}
            topClearancePx={185}
            logoSize={320}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Adaptive 3px Progress Bar */}
      <ProgressBar theme={activeTheme} />

      {/* Top Zero-Layout-Shift Arabic/English Captions */}
      <WordByWordCaption
        captions={SMOKE_CAPTIONS}
        position="top"
        theme={activeTheme}
      />

      {/* QA Safe Zone Overlay (strictly hidden by default unless showSafeZones={true}) */}
      <SafeZoneOverlay
        showSafeZones={showSafeZones}
        platform="reels"
        captionPosition="top"
      />

      {/* Unified Pre-Mastered Broadcast Audio Track (volume=1, ZERO clipping) */}
      <Audio
        src={staticFile("projects/smoke-v2/master_mix.wav")}
        volume={1}
      />
    </AbsoluteFill>
  );
};
