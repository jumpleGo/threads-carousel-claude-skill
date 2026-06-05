import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";
import { z } from "zod";
import { loadFont as loadUnbounded } from "@remotion/google-fonts/Unbounded";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/Playfair";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { SURFACES, ACCENTS } from "../lib/presets";
import type { FontId, BgType } from "../lib/types";
import { SCENES, type TopicId } from "./Scenes";

const fonts = {
  minimal: loadUnbounded().fontFamily,
  editorial: loadPlayfair().fontFamily,
  clean: loadInter().fontFamily,
  mono: loadJetBrains().fontFamily,
  condensed: loadOswald().fontFamily,
} satisfies Record<FontId, string>;

export const hookVideoSchema = z.object({
  text: z.string(),
  highlight: z.string().optional(),
  highlightStyle: z.enum(["default", "italic-box"]).optional(),
  badge: z.string().optional(),
  fontId: z.enum(["minimal", "editorial", "clean", "mono", "condensed"]),
  surfaceId: z.enum(["dark", "white", "light", "paper", "gradient", "pastel", "neon", "ember"]),
  accentId: z.enum(["yellow", "red", "teal", "coral", "orange", "violet", "lime", "blue", "fuchsia", "pink", "amber"]),
  bgType: z.enum(["none", "blobs", "grid", "lines", "noise", "bignumber", "glow", "paper"]),
  formatId: z.enum(["threads-4x5", "instagram-square", "linkedin-square", "tiktok-9x16", "story-9x16", "wide-16x9"]),
  index: z.number(),
  total: z.number(),
  topic: z.enum(["tech", "business", "finance", "creative", "health", "education", "social", "abstract"]).optional(),
});

export type HookVideoProps = z.infer<typeof hookVideoSchema>;

export const defaultHookProps: HookVideoProps = {
  text: "Тренд:\nпервый слайд карусели —\nкороткое видео",
  highlight: "видео",
  highlightStyle: "default",
  badge: undefined,
  fontId: "minimal",
  surfaceId: "dark",
  accentId: "yellow",
  bgType: "glow",
  formatId: "threads-4x5",
  index: 0,
  total: 6,
  topic: "abstract",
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

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

// ──────────────────────────────────────────────
// Background layers
// ──────────────────────────────────────────────

function GlowBg({ accentColor, frame, fps }: { accentColor: string; frame: number; fps: number }) {
  const { r, g, b } = hexToRgb(accentColor);
  const t = frame / fps;
  const pulse1 = 0.20 + 0.08 * Math.sin(t * Math.PI * 0.75);
  const pulse2 = 0.12 + 0.05 * Math.sin(t * Math.PI * 0.55 + 1.2);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{
        background: `radial-gradient(circle at 28% 22%, rgba(${r},${g},${b},${pulse1}) 0%, rgba(${r},${g},${b},0) 52%)`,
      }} />
      <AbsoluteFill style={{
        background: `radial-gradient(circle at 75% 80%, rgba(${r},${g},${b},${pulse2}) 0%, rgba(${r},${g},${b},0) 45%)`,
      }} />
    </AbsoluteFill>
  );
}

function DotsGrid({ color }: { color: string }) {
  const dots: React.ReactNode[] = [];
  const step = 60;
  for (let y = step; y < 1920; y += step) {
    for (let x = step; x < 1920; x += step) {
      dots.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={2} fill={color} fillOpacity={0.15} />);
    }
  }
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 1080 1350" preserveAspectRatio="xMidYMid slice">{dots}</svg>
    </AbsoluteFill>
  );
}

function LinesBg({ color }: { color: string }) {
  return (
    <AbsoluteFill style={{ opacity: 0.07 }}>
      <svg width="100%" height="100%" viewBox="0 0 1080 1350" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 30 }).map((_, i) => (
          <line key={i} x1={-200 + i * 80} y1={-100} x2={400 + i * 80} y2={1500}
            stroke={color} strokeWidth={2} />
        ))}
      </svg>
    </AbsoluteFill>
  );
}

function Background({ bgType, bgGradient, bg, accentColor, textColor, frame, fps }: {
  bgType: BgType; bgGradient?: string; bg: string;
  accentColor: string; textColor: string; frame: number; fps: number;
}) {
  return (
    <AbsoluteFill style={{ background: bgGradient || bg }}>
      {bgType === "glow" && <GlowBg accentColor={accentColor} frame={frame} fps={fps} />}
      {bgType === "grid" && <DotsGrid color={textColor} />}
      {bgType === "lines" && <LinesBg color={textColor} />}
    </AbsoluteFill>
  );
}

// ──────────────────────────────────────────────
// Highlighted word renderer (inline)
// ──────────────────────────────────────────────
function renderHighlightedLine(
  line: string,
  highlight: string | undefined,
  highlightStyle: string | undefined,
  accentColor: string,
  editorialFont: string,
  frame: number,
  fps: number,
): React.ReactNode {
  if (!highlight) return line;

  const parts = line.split(new RegExp(`(${highlight})`, "gi"));
  return parts.map((part, i) => {
    if (part.toLowerCase() !== highlight.toLowerCase()) return <React.Fragment key={i}>{part}</React.Fragment>;

    if (highlightStyle === "italic-box") {
      return (
        <span key={i} style={{
          display: "inline-block",
          fontFamily: editorialFont,
          fontStyle: "italic",
          fontWeight: 700,
          background: accentColor,
          color: "#fff",
          padding: "0 0.2em",
          borderRadius: 6,
          textTransform: "none",
          letterSpacing: "-0.01em",
          whiteSpace: "nowrap",
        }}>
          {part}
        </span>
      );
    }

    const t = frame / fps;
    const huePulse = 0.82 + 0.18 * Math.sin(t * Math.PI * 1.2);
    return (
      <span key={i} style={{ color: accentColor, filter: `brightness(${huePulse})` }}>
        {part}
      </span>
    );
  });
}

// ──────────────────────────────────────────────
// Main composition
// ──────────────────────────────────────────────
export const HookVideo: React.FC<HookVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  const surface = SURFACES[props.surfaceId];
  const accent = ACCENTS[props.accentId];
  const fontFamily = fonts[props.fontId];
  const editorialFont = fonts.editorial;

  const topic = props.topic ?? "abstract";
  const SceneComponent = SCENES[topic as TopicId];

  // Slow Ken Burns zoom
  const zoomProgress = interpolate(frame, [0, durationInFrames - 1], [1.0, 1.06]);

  // Tail fade at end
  const tailFade = interpolate(
    frame,
    [durationInFrames - 15, durationInFrames - 1],
    [1, 0.88],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Badge entrance
  const badgeSpring = spring({ frame: frame - 3, fps, config: { damping: 14 } });
  const badgeY = interpolate(badgeSpring, [0, 1], [14, 0]);

  // Scene entrance
  const sceneOpacity = interpolate(frame, [8, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const fontSize = getAdaptiveFontSize(props.text);

  // Split text into lines for line-by-line animation
  const lines = props.text.split("\n");

  // Determine layout: with scene, text goes to top-left area
  const hasScene = true; // always show scene (abstract for no topic)

  // Portrait vs landscape layout
  const isLandscape = width > height;
  const paddingH = isLandscape ? 96 : 80;
  const paddingTop = hasScene ? (isLandscape ? 80 : 96) : 80;

  // Scene sizing
  const sceneW = isLandscape ? width * 0.52 : width * 0.92;
  const sceneH = isLandscape ? height * 0.88 : height * 0.52;

  // Scene scale factor to map 600×520 SVG into the container
  const sceneScaleX = sceneW / 600;
  const sceneScaleY = sceneH / 520;
  const sceneScale = Math.min(sceneScaleX, sceneScaleY);

  // Counter line entrance
  const counterOpacity = interpolate(frame, [20, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: surface.bgGradient || surface.bg, overflow: "hidden" }}>
      {/* Background with slow zoom */}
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

      {/* Topic scene — positioned bottom-right (portrait) or right (landscape) */}
      <div style={{
        position: "absolute",
        right: isLandscape ? -30 : -60,
        bottom: isLandscape ? -10 : -80,
        width: sceneW,
        height: sceneH,
        opacity: sceneOpacity * 0.88,
        pointerEvents: "none",
        transform: `scale(${sceneScale})`,
        transformOrigin: "right bottom",
      }}>
        <SceneComponent accentColor={accent.color} textColor={surface.textColor} />
      </div>

      {/* Radial vignette so scene fades toward text */}
      <AbsoluteFill style={{
        background: isLandscape
          ? `radial-gradient(ellipse at 20% 50%, ${surface.bgGradient || surface.bg} 0%, transparent 65%)`
          : `radial-gradient(ellipse at 50% 30%, ${surface.bgGradient || surface.bg} 0%, transparent 62%)`,
        opacity: 0.82,
      }} />

      {/* Text layer */}
      <AbsoluteFill style={{
        paddingLeft: paddingH,
        paddingRight: isLandscape ? "52%" : paddingH,
        paddingTop,
        paddingBottom: 80,
        fontFamily,
        display: "flex",
        flexDirection: "column",
        justifyContent: isLandscape ? "center" : "flex-start",
        opacity: tailFade,
        zIndex: 2,
      }}>
        {/* Badge */}
        {props.badge && (
          <div style={{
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
            opacity: badgeSpring,
            transform: `translateY(${badgeY}px)`,
          }}>
            {props.badge}
          </div>
        )}

        {/* Line-by-line text entrance */}
        <div style={{ letterSpacing: "-0.03em" }}>
          {lines.map((line, lineIdx) => {
            const lineSpring = spring({
              frame: frame - lineIdx * 16 - 5,
              fps,
              config: { damping: 16, stiffness: 72 },
            });
            const lineY = (1 - lineSpring) * (fontSize * 0.55);
            const lineOpacity = interpolate(lineSpring, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });

            return (
              <div
                key={lineIdx}
                style={{
                  overflow: "hidden",
                  height: `${fontSize * 1.08}px`,
                  marginBottom: lineIdx < lines.length - 1 ? `${fontSize * 0.02}px` : 0,
                }}
              >
                <div style={{
                  fontSize,
                  fontWeight: 800,
                  color: surface.textColor,
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                  transform: `translateY(${lineY}px)`,
                  opacity: lineOpacity,
                }}>
                  {renderHighlightedLine(
                    line,
                    props.highlight,
                    props.highlightStyle,
                    accent.color,
                    editorialFont,
                    frame,
                    fps,
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Accent bar that appears after all lines */}
        {(() => {
          const barFrame = lines.length * 16 + 20;
          const barSpring = spring({ frame: frame - barFrame, fps, config: { damping: 18, stiffness: 80 } });
          return (
            <div style={{
              marginTop: 36,
              width: 96 * barSpring,
              height: 4,
              borderRadius: 2,
              background: accent.color,
              opacity: barSpring * 0.8,
            }} />
          );
        })()}
      </AbsoluteFill>

      {/* Slide counter */}
      <div style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 40,
        textAlign: "center",
        fontFamily,
        fontSize: 18,
        letterSpacing: "0.2em",
        color: surface.accentColor,
        opacity: counterOpacity * tailFade * 0.7,
        zIndex: 3,
      }}>
        {String(props.index + 1).padStart(2, "0")} / {String(props.total).padStart(2, "0")}
      </div>
    </AbsoluteFill>
  );
};
