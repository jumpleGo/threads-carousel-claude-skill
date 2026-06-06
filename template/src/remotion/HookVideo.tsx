import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { z } from "zod";
import { loadFont as loadUnbounded } from "@remotion/google-fonts/Unbounded";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/Playfair";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadManrope } from "@remotion/google-fonts/Manrope";
import { loadFont as loadRubik } from "@remotion/google-fonts/Rubik";
import { loadFont as loadRussoOne } from "@remotion/google-fonts/RussoOne";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { SURFACES, ACCENTS } from "../lib/presets";
import type { FontId, BgType } from "../lib/types";

const fonts = {
  minimal: loadUnbounded().fontFamily,
  editorial: loadPlayfair().fontFamily,
  clean: loadInter().fontFamily,
  mono: loadJetBrains().fontFamily,
  condensed: loadOswald().fontFamily,
  grotesk: loadManrope().fontFamily,
  rounded: loadRubik().fontFamily,
  poster: loadRussoOne().fontFamily,
  wide: loadMontserrat().fontFamily,
} satisfies Record<FontId, string>;

export const hookVideoSchema = z.object({
  text: z.string(),
  highlight: z.string().optional(),
  highlightStyle: z.enum(["default", "italic-box"]).optional(),
  badge: z.string().optional(),
  fontId: z.enum(["minimal", "editorial", "clean", "mono", "condensed", "grotesk", "rounded", "poster", "wide"]),
  surfaceId: z.enum(["dark", "white", "light", "paper", "gradient", "pastel", "neon", "ember"]),
  accentId: z.enum(["yellow", "red", "teal", "coral", "orange", "violet", "lime", "blue", "fuchsia", "pink", "amber"]),
  bgType: z.enum(["none", "blobs", "grid", "lines", "noise", "bignumber", "glow", "paper", "mesh", "waves", "rings", "cross", "confetti"]),
  formatId: z.enum(["threads-4x5", "instagram-square", "linkedin-square", "tiktok-9x16", "story-9x16", "wide-16x9"]),
  index: z.number(),
  total: z.number(),
  // Кастомный моушн hook-слайда. Пусто = чистый fade-in (дефолт).
  // Под конкретную карусель пишется bespoke-компонент и включается по id.
  motion: z.string().optional(),
});

export type HookVideoProps = z.infer<typeof hookVideoSchema>;

export const defaultHookProps: HookVideoProps = {
  text: "Мой AI не ждёт задач.\nОн ставит их себе сам.",
  highlight: "сам",
  highlightStyle: "default",
  badge: undefined,
  fontId: "mono",
  surfaceId: "dark",
  accentId: "yellow",
  bgType: "grid",
  formatId: "threads-4x5",
  index: 0,
  total: 9,
  motion: undefined,
};

function getAdaptiveFontSize(text: string): number {
  const chars = text.replace(/\n/g, "").length;
  const lines = text.split("\n").length;
  const maxLineLen = Math.max(...text.split("\n").map((l) => l.length));

  let sizeByChars = 170;
  if (chars > 70) sizeByChars = 104;
  else if (chars > 50) sizeByChars = 120;
  else if (chars > 30) sizeByChars = 140;
  else if (chars > 20) sizeByChars = 156;

  let sizeByLines = 170;
  if (lines > 4) sizeByLines = 104;
  else if (lines > 3) sizeByLines = 120;
  else if (lines > 2) sizeByLines = 144;

  let sizeByMaxLine = 170;
  if (lines > 1) {
    if (maxLineLen > 14) sizeByMaxLine = 88;
    else if (maxLineLen > 12) sizeByMaxLine = 108;
    else if (maxLineLen > 10) sizeByMaxLine = 124;
    else if (maxLineLen > 8) sizeByMaxLine = 140;
  }

  return Math.min(sizeByChars, sizeByLines, sizeByMaxLine);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

function GlowBg({ accentColor, frame, fps }: { accentColor: string; frame: number; fps: number }) {
  const { r, g, b } = hexToRgb(accentColor);
  const t = frame / fps;
  const pulse = 0.18 + 0.07 * Math.sin(t * Math.PI * 0.8);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 30% 25%, rgba(${r},${g},${b},${pulse}) 0%, rgba(${r},${g},${b},0) 55%)`,
      }}
    />
  );
}

function DotsGrid({ color }: { color: string }) {
  const dots: React.ReactNode[] = [];
  const step = 60;
  for (let y = step; y < 1350; y += step) {
    for (let x = step; x < 1080; x += step) {
      dots.push(
        <circle key={`${x}-${y}`} cx={x} cy={y} r={2} fill={color} fillOpacity={0.18} />
      );
    }
  }
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 1080 1350" preserveAspectRatio="xMidYMid slice">
        {dots}
      </svg>
    </AbsoluteFill>
  );
}

function LinesBg({ color }: { color: string }) {
  return (
    <AbsoluteFill style={{ opacity: 0.08 }}>
      <svg width="100%" height="100%" viewBox="0 0 1080 1350" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 30 }).map((_, i) => (
          <line key={i} x1={-200 + i * 80} y1={-100} x2={400 + i * 80} y2={1500} stroke={color} strokeWidth={2} />
        ))}
      </svg>
    </AbsoluteFill>
  );
}

// ============================================================
// Анимация для hook-слайда: значок Claude бегает туда-сюда и
// переносит карточки-задачи из стопки «цифр продукта» (справа)
// в лоток с черновыми pull request'ами (слева). Пока я сплю —
// агент сам таскает работу.
// ============================================================

const CLAUDE_PATH =
  "m19.6 66.5 19.7-11 .3-1-.3-.5h-1l-3.3-.2-11.2-.3L14 53l-9.5-.5-2.4-.5L0 49l.2-1.5 2-1.3 2.9.2 6.3.5 9.5.6 6.9.4L38 49.1h1.6l.2-.7-.5-.4-.4-.4L29 41l-10.6-7-5.6-4.1-3-2-1.5-2-.6-4.2 2.7-3 3.7.3.9.2 3.7 2.9 8 6.1L37 36l1.5 1.2.6-.4.1-.3-.7-1.1L33 25l-6-10.4-2.7-4.3-.7-2.6c-.3-1-.4-2-.4-3l3-4.2L28 0l4.2.6L33.8 2l2.6 6 4.1 9.3L47 29.9l2 3.8 1 3.4.3 1h.7v-.5l.5-7.2 1-8.7 1-11.2.3-3.2 1.6-3.8 3-2L61 2.6l2 2.9-.3 1.8-1.1 7.7L59 27.1l-1.5 8.2h.9l1-1.1 4.1-5.4 6.9-8.6 3-3.5L77 13l2.3-1.8h4.3l3.1 4.7-1.4 4.9-4.4 5.6-3.7 4.7-5.3 7.1-3.2 5.7.3.4h.7l12-2.6 6.4-1.1 7.6-1.3 3.5 1.6.4 1.6-1.4 3.4-8.2 2-9.6 2-14.3 3.3-.2.1.2.3 6.4.6 2.8.2h6.8l12.6 1 3.3 2 1.9 2.7-.3 2-5.1 2.6-6.8-1.6-16-3.8-5.4-1.3h-.8v.4l4.6 4.5 8.3 7.5L89 80.1l.5 2.4-1.3 2-1.4-.2-9.2-7-3.6-3-8-6.8h-.5v.7l1.8 2.7 9.8 14.7.5 4.5-.7 1.4-2.6 1-2.7-.6-5.8-8-6-9-4.7-8.2-.5.4-2.9 30.2-1.3 1.5-3 1.2-2.5-2-1.4-3 1.4-6.2 1.6-8 1.3-6.4 1.2-7.9.7-2.6v-.2H49L43 72l-9 12.3-7.2 7.6-1.7.7-3-1.5.3-2.8L24 86l10-12.8 6-7.9 4-4.6-.1-.5h-.3L17.2 77.4l-4.7.6-2-2 .2-3 1-1 8-5.5Z";
const CLAUDE_ORANGE = "#D97757";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// Сам значок Claude + глазки, которые смотрят по ходу движения.
function ClaudeRunner({
  size,
  dir,
  blink,
}: {
  size: number;
  dir: number; // -1 влево, +1 вправо
  blink: number; // 1 открыты, 0 закрыты
}) {
  const eyeR = size * 0.072;
  const pupilR = eyeR * 0.5;
  const eyeY = size * 0.46;
  const pupilDX = dir * pupilR * 0.7;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <path d={CLAUDE_PATH} fill={CLAUDE_ORANGE} />
      </svg>
      {[size * 0.42, size * 0.58].map((cx, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: cx - eyeR,
            top: eyeY - eyeR,
            width: eyeR * 2,
            height: eyeR * 2,
            background: "#fff",
            borderRadius: "50%",
            transform: `scaleY(${blink})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: pupilR * 2,
              height: pupilR * 2,
              background: "#1a0f0a",
              borderRadius: "50%",
              transform: `translateX(${pupilDX}px)`,
            }}
          />
        </div>
      ))}
    </div>
  );
}

// Маленькая карточка-задача, которую переносит бегунок.
function TaskCard({
  w,
  accent,
  paper,
  ink,
}: {
  w: number;
  accent: string;
  paper: string;
  ink: string;
}) {
  const h = w * 0.74;
  return (
    <div
      style={{
        width: w,
        height: h,
        background: paper,
        borderRadius: w * 0.12,
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
        padding: w * 0.13,
        display: "flex",
        flexDirection: "column",
        gap: h * 0.13,
        border: `2px solid ${accent}`,
      }}
    >
      <div style={{ width: w * 0.3, height: h * 0.13, background: accent, borderRadius: 99 }} />
      <div style={{ width: "85%", height: h * 0.1, background: ink, opacity: 0.5, borderRadius: 99 }} />
      <div style={{ width: "60%", height: h * 0.1, background: ink, opacity: 0.5, borderRadius: 99 }} />
    </div>
  );
}

function CourierScene({
  w,
  h,
  frame,
  fps,
  accent,
  textColor,
  bg,
}: {
  w: number;
  h: number;
  frame: number;
  fps: number;
  accent: string;
  textColor: string;
  bg: string;
}) {
  const intro = spring({ frame: frame - 6, fps, config: { damping: 16 } });

  const floorY = h * 0.84;
  const xLeft = w * 0.2;
  const xRight = w * 0.8;
  const runnerSize = h * 0.1;
  const cardW = runnerSize * 0.62;

  // Цикл: туда (пусто) -> схватил -> обратно (с карточкой) -> бросил.
  const cycle = 84;
  const tt = (frame % cycle) / cycle;
  const goingRight = tt < 0.5;
  const dir = goingRight ? 1 : -1;
  const legP = goingRight ? tt / 0.5 : (tt - 0.5) / 0.5;
  const e = easeInOutCubic(legP);
  const x = goingRight ? lerp(xLeft, xRight, e) : lerp(xRight, xLeft, e);

  // Скорость (0 у станций, 1 в середине) — гасит «походку» на старте/торможении.
  const vel = Math.sin(legP * Math.PI);
  const stride = Math.sin(frame * 0.95);
  const bob = -Math.abs(stride) * runnerSize * 0.14 * vel;
  const squashY = 1 + 0.1 * Math.sin(frame * 1.9) * vel;
  const squashX = 1 - 0.07 * Math.sin(frame * 1.9) * vel;
  const lean = dir * 11 * vel;

  // Доставленные карточки (растёт стопка в лотке).
  const delivered = Math.min(4, Math.floor(frame / cycle));
  // Поп новой карточки в лотке сразу после броска.
  const dropAge = frame - Math.floor(frame / cycle) * cycle;
  const dropPop = delivered > 0 ? spring({ frame: dropAge, fps, config: { damping: 12 } }) : 0;

  // Несомая карточка: появляется в начале обратного пути (хват) и едет над головой.
  const carryIn = goingRight ? 0 : interpolate(legP, [0, 0.12], [0, 1], { extrapolateRight: "clamp" });
  const carrySway = Math.sin(frame * 0.95) * runnerSize * 0.03 * vel;

  const runnerCx = x;
  const runnerTop = floorY - runnerSize + bob;
  const shadowScale = 1 - Math.abs(stride) * 0.18 * vel;

  return (
    <AbsoluteFill style={{ opacity: intro }}>
      {/* Пол */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: floorY + runnerSize * 0.02,
          height: 2,
          background: textColor,
          opacity: 0.14,
        }}
      />

      {/* Станция-источник справа: стопка «цифр продукта» с мини-барчартом */}
      <div
        style={{
          position: "absolute",
          left: xRight - cardW * 0.5,
          top: floorY - cardW * 0.74 - runnerSize * 0.04,
          width: cardW,
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i * 3,
              top: -i * 6,
              transform: `rotate(${(i - 1) * 3}deg)`,
            }}
          >
            <div
              style={{
                width: cardW,
                height: cardW * 0.74,
                background: bg,
                border: `2px solid ${textColor}`,
                borderRadius: cardW * 0.12,
                opacity: 0.5 + i * 0.12,
                display: "flex",
                alignItems: "flex-end",
                gap: cardW * 0.08,
                padding: cardW * 0.13,
                boxSizing: "border-box",
              }}
            >
              {[0.4, 0.7, 1].map((bh, j) => (
                <div key={j} style={{ flex: 1, height: `${bh * 60}%`, background: accent, opacity: 0.8, borderRadius: 3 }} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Лоток-приёмник слева: черновые PR копятся стопкой */}
      <div
        style={{
          position: "absolute",
          left: xLeft - cardW * 0.62,
          top: floorY - runnerSize * 0.04,
          width: cardW * 1.24,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -4,
            left: 0,
            right: 0,
            height: cardW * 0.34,
            background: textColor,
            opacity: 0.1,
            borderRadius: cardW * 0.1,
          }}
        />
        {Array.from({ length: delivered }).map((_, i) => {
          const isTop = i === delivered - 1;
          const pop = isTop ? dropPop : 1;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: cardW * 0.12,
                top: -i * (cardW * 0.2) - cardW * 0.04,
                transform: `scale(${pop}) translateY(${(1 - pop) * -cardW * 0.4}px)`,
                transformOrigin: "center bottom",
              }}
            >
              <TaskCard w={cardW} accent={accent} paper={textColor} ink={bg} />
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            top: cardW * 0.42,
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: runnerSize * 0.16,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: textColor,
            opacity: 0.7,
          }}
        >
          PR · draft
        </div>
      </div>

      {/* Тень под бегунком */}
      <div
        style={{
          position: "absolute",
          left: runnerCx - runnerSize * 0.3,
          top: floorY + runnerSize * 0.02 - 6,
          width: runnerSize * 0.6,
          height: runnerSize * 0.13,
          background: "rgba(0,0,0,0.4)",
          borderRadius: "50%",
          transform: `scaleX(${shadowScale})`,
          filter: "blur(3px)",
        }}
      />

      {/* Пыль из-под ног */}
      {[0, 1, 2].map((i) => {
        const puff = Math.max(0, Math.sin(frame * 0.95 - i * 1.1)) * vel;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: runnerCx - dir * (runnerSize * 0.28 + i * 14),
              top: floorY - 4 - i * 4,
              width: 8 + i * 4,
              height: 8 + i * 4,
              background: textColor,
              opacity: puff * 0.18,
              borderRadius: "50%",
            }}
          />
        );
      })}

      {/* Бегунок Claude + несомая карточка */}
      <div
        style={{
          position: "absolute",
          left: runnerCx - runnerSize / 2,
          top: runnerTop,
          width: runnerSize,
          height: runnerSize,
          transform: `rotate(${lean}deg) scale(${squashX}, ${squashY})`,
          transformOrigin: "50% 90%",
        }}
      >
        {carryIn > 0 && (
          <div
            style={{
              position: "absolute",
              left: runnerSize * 0.5 - cardW / 2 + carrySway,
              top: -cardW * 0.74 - runnerSize * 0.06,
              transform: `scale(${carryIn})`,
              transformOrigin: "center bottom",
            }}
          >
            <TaskCard w={cardW} accent={accent} paper={textColor} ink={bg} />
          </div>
        )}
        <ClaudeRunner size={runnerSize} dir={dir} blink={frame % 70 < 3 ? 0.15 : 1} />
      </div>
    </AbsoluteFill>
  );
}

function Background({
  bgType,
  bgGradient,
  bg,
  accentColor,
  textColor,
  frame,
  fps,
}: {
  bgType: BgType;
  bgGradient?: string;
  bg: string;
  accentColor: string;
  textColor: string;
  frame: number;
  fps: number;
}) {
  return (
    <AbsoluteFill style={{ background: bgGradient || bg }}>
      {bgType === "glow" && <GlowBg accentColor={accentColor} frame={frame} fps={fps} />}
      {bgType === "grid" && <DotsGrid color={textColor} />}
      {bgType === "lines" && <LinesBg color={textColor} />}
    </AbsoluteFill>
  );
}

export const HookVideo: React.FC<HookVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  const surface = SURFACES[props.surfaceId];
  const accent = ACCENTS[props.accentId];
  const fontFamily = fonts[props.fontId];

  const words = props.text.split(/(\s+|\n)/);
  const wordStartFrame = 4;
  const wordStepFrame = 5;

  const zoomProgress = interpolate(frame, [0, durationInFrames - 1], [1.0, 1.05]);
  const tailFade = interpolate(frame, [durationInFrames - 12, durationInFrames - 1], [1, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const badgeOpacity = spring({ frame: frame - 3, fps, config: { damping: 14 } });
  const badgeTranslate = interpolate(badgeOpacity, [0, 1], [12, 0]);

  const fontSize = getAdaptiveFontSize(props.text);
  const lineHeight = props.highlightStyle === "italic-box" ? 1.15 : 1.02;

  return (
    <AbsoluteFill
      style={{
        background: surface.bgGradient || surface.bg,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill style={{ transform: `scale(${zoomProgress})`, transformOrigin: "50% 50%" }}>
        <Background
          bgType={props.bgType}
          bgGradient={surface.bgGradient}
          bg={surface.bg}
          accentColor={accent.color}
          textColor={surface.textColor}
          frame={frame}
          fps={fps}
        />
      </AbsoluteFill>

      {props.motion === "courier" && (
        <CourierScene
          w={width}
          h={height}
          frame={frame}
          fps={fps}
          accent={accent.color}
          textColor={surface.textColor}
          bg={surface.bg}
        />
      )}

      <AbsoluteFill
        style={{
          padding: "80px",
          fontFamily,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          opacity: tailFade,
        }}
      >
        {props.badge && (
          <div
            style={{
              display: "inline-block",
              alignSelf: "flex-start",
              fontFamily,
              fontSize: 26,
              fontWeight: 800,
              padding: "10px 22px",
              border: `3px solid ${surface.accentColor}`,
              color: surface.accentColor,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              marginBottom: 40,
              borderRadius: 6,
              opacity: badgeOpacity,
              transform: `translateY(${badgeTranslate}px)`,
            }}
          >
            {props.badge}
          </div>
        )}

        <div
          style={{
            fontSize,
            fontWeight: 800,
            color: surface.textColor,
            lineHeight,
            whiteSpace: "pre-line",
            letterSpacing: "-0.03em",
            textWrap: "balance" as const,
          }}
        >
          {(() => {
            let wIdx = 0;
            return words.map((part, i) => {
              if (part === "\n") return <br key={i} />;
              if (/^\s+$/.test(part)) return <span key={i}>{part}</span>;

              const startFrame = wordStartFrame + wIdx * wordStepFrame;
              wIdx += 1;
              const wOpacity = interpolate(frame, [startFrame, startFrame + 8], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const wY = interpolate(wOpacity, [0, 1], [10, 0]);

              const isHi =
                props.highlight && part.toLowerCase() === props.highlight.toLowerCase();

              if (isHi && props.highlightStyle === "italic-box") {
                return (
                  <span
                    key={i}
                    style={{
                      display: "inline-block",
                      opacity: wOpacity,
                      transform: `translateY(${wY}px)`,
                      fontFamily: fonts.editorial,
                      fontStyle: "italic",
                      fontWeight: 700,
                      background: accent.color,
                      color: "#fff",
                      padding: "0 0.22em",
                      borderRadius: 6,
                      textTransform: "none",
                      letterSpacing: "-0.01em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {part}
                  </span>
                );
              }

              if (isHi) {
                const huePulse = 0.85 + 0.15 * Math.sin((frame / fps) * Math.PI * 1.2);
                return (
                  <span
                    key={i}
                    style={{
                      display: "inline-block",
                      opacity: wOpacity,
                      transform: `translateY(${wY}px)`,
                      color: accent.color,
                      filter: `brightness(${huePulse})`,
                    }}
                  >
                    {part}
                  </span>
                );
              }

              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    opacity: wOpacity,
                    transform: `translateY(${wY}px)`,
                  }}
                >
                  {part}
                </span>
              );
            });
          })()}
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 40,
          textAlign: "center",
          fontFamily,
          fontSize: 18,
          letterSpacing: "0.2em",
          color: surface.accentColor,
          opacity: tailFade * 0.7,
        }}
      >
        {String(props.index + 1).padStart(2, "0")} / {String(props.total).padStart(2, "0")}
      </div>
    </AbsoluteFill>
  );
};
