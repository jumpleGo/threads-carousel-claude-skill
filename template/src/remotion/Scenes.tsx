import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export type TopicId =
  | "tech"
  | "business"
  | "finance"
  | "creative"
  | "health"
  | "education"
  | "social"
  | "abstract";

interface SceneProps {
  accentColor: string;
  textColor: string;
}

// ─────────────────────────────────────────────
// TechScene: terminal window + code + floating symbols
// ─────────────────────────────────────────────
export function TechScene({ accentColor, textColor }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const monitorSpring = spring({ frame, fps, config: { damping: 18, stiffness: 55 } });
  const cursorVisible = Math.sin(t * Math.PI * 2.4) > 0;

  const line1 = spring({ frame: frame - 12, fps, config: { damping: 22, stiffness: 90 } });
  const line2 = spring({ frame: frame - 22, fps, config: { damping: 22, stiffness: 90 } });
  const line3 = spring({ frame: frame - 32, fps, config: { damping: 22, stiffness: 90 } });
  const line4 = spring({ frame: frame - 42, fps, config: { damping: 22, stiffness: 90 } });

  const floatY1 = Math.sin(t * Math.PI * 0.7) * 9;
  const floatY2 = Math.sin(t * Math.PI * 0.55 + 1.4) * 7;
  const sym1Spring = spring({ frame: frame - 25, fps, config: { damping: 14, stiffness: 80 } });
  const sym2Spring = spring({ frame: frame - 40, fps, config: { damping: 14, stiffness: 80 } });
  const sym3Spring = spring({ frame: frame - 55, fps, config: { damping: 14, stiffness: 80 } });

  const circuitProg = interpolate(frame, [5, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Mac-style terminal: 500×340 centered in 600×520 viewBox
  const mw = 480; const mh = 320;
  const mx = 60; const my = 100;
  const titleH = 38;

  return (
    <svg width={600} height={520} viewBox="0 0 600 520" style={{ overflow: "visible" }}>
      {/* Circuit traces */}
      <g opacity={0.2 * circuitProg} stroke={accentColor} strokeWidth={1.5} fill="none">
        <polyline points="20,400 20,460 80,460" />
        <circle cx={20} cy={400} r={4} fill={accentColor} />
        <circle cx={80} cy={460} r={3} fill={accentColor} />
        <polyline points="560,80 580,80 580,140 540,140" />
        <circle cx={540} cy={140} r={4} fill={accentColor} />
        <polyline points="30,200 30,240 70,240 70,280" />
        <circle cx={70} cy={280} r={3} fill={accentColor} />
        <polyline points="540,380 570,380 570,440" />
        <circle cx={570} cy={440} r={4} fill={accentColor} />
      </g>

      {/* Monitor casing */}
      <g transform={`translate(300, ${my + mh / 2 + titleH / 2}) scale(${monitorSpring}) translate(-300, ${-(my + mh / 2 + titleH / 2)})`}>
        {/* Outer shadow */}
        <rect x={mx - 4} y={my - 4} width={mw + 8} height={mh + titleH + 8} rx={16} fill={textColor} fillOpacity={0.06} />
        {/* Screen body */}
        <rect x={mx} y={my} width={mw} height={mh + titleH} rx={12} fill={textColor} fillOpacity={0.07} stroke={textColor} strokeOpacity={0.4} strokeWidth={2} />
        {/* Title bar */}
        <rect x={mx} y={my} width={mw} height={titleH} rx={12} fill={textColor} fillOpacity={0.1} />
        <rect x={mx} y={my + titleH / 2} width={mw} height={titleH / 2} fill={textColor} fillOpacity={0.1} />
        {/* Traffic lights */}
        <circle cx={mx + 22} cy={my + titleH / 2} r={7} fill="#FF5F57" fillOpacity={0.8} />
        <circle cx={mx + 44} cy={my + titleH / 2} r={7} fill="#FFBD2E" fillOpacity={0.8} />
        <circle cx={mx + 66} cy={my + titleH / 2} r={7} fill="#28CA41" fillOpacity={0.8} />
        {/* Title text */}
        <rect x={mx + mw / 2 - 50} y={my + 12} width={100} height={12} rx={6} fill={textColor} fillOpacity={0.15} />

        {/* Code screen area */}
        <rect x={mx + 10} y={my + titleH + 8} width={mw - 20} height={mh - 18} rx={8} fill={textColor} fillOpacity={0.04} />

        {/* Prompt line */}
        <rect x={mx + 24} y={my + titleH + 24} width={14} height={18} rx={2} fill={accentColor} fillOpacity={0.6} />
        <rect x={mx + 46} y={my + titleH + 28} width={60} height={10} rx={5} fill={accentColor} fillOpacity={0.5} />

        {/* Code lines */}
        <g transform={`translate(${mx + 24}, ${my + titleH + 62})`}>
          {/* line1: keyword + identifier */}
          <rect x={0} y={0} width={72 * line1} height={11} rx={5} fill={accentColor} fillOpacity={0.7} />
          <rect x={82 * Math.min(line1, 1)} y={0} width={110 * line1} height={11} rx={5} fill={textColor} fillOpacity={0.25} />

          {/* line2: string value */}
          <rect x={16} y={24} width={18} height={11} rx={5} fill={textColor} fillOpacity={0.2} />
          <rect x={44} y={24} width={140 * line2} height={11} rx={5} fill="#4ade80" fillOpacity={0.55 * line2} />

          {/* line3: comment */}
          <rect x={0} y={48} width={190 * line3} height={11} rx={5} fill={textColor} fillOpacity={0.15 * line3} />

          {/* line4: return */}
          <rect x={0} y={72} width={68} height={11} rx={5} fill={accentColor} fillOpacity={0.6 * line4} />
          <rect x={78} y={72} width={90 * line4} height={11} rx={5} fill={textColor} fillOpacity={0.25 * line4} />

          {/* Blinking cursor */}
          {cursorVisible && (
            <rect
              x={78 + 90 * Math.min(line4, 1) + 6}
              y={70}
              width={3}
              height={16}
              fill={accentColor}
            />
          )}
        </g>

        {/* Bottom glow scanline */}
        <rect x={mx + 10} y={my + titleH + mh - 30} width={mw - 20} height={20} rx={0} fill={accentColor} fillOpacity={0.04} />

        {/* Monitor stand */}
        <rect x={mx + mw / 2 - 8} y={my + mh + titleH} width={16} height={30} rx={4} fill={textColor} fillOpacity={0.3} />
        <rect x={mx + mw / 2 - 50} y={my + mh + titleH + 30} width={100} height={10} rx={5} fill={textColor} fillOpacity={0.25} />
      </g>

      {/* Floating code symbols */}
      <g transform={`translate(30, ${90 + floatY1})`} opacity={sym1Spring}>
        <rect x={-4} y={-4} width={72} height={40} rx={10} fill={accentColor} fillOpacity={0.1} />
        <text fontSize={28} fontFamily="monospace" fontWeight="bold" fill={accentColor} fillOpacity={0.85} y={28}>&lt;/&gt;</text>
      </g>

      <g transform={`translate(512, ${160 + floatY2})`} opacity={sym2Spring}>
        <rect x={-4} y={-4} width={52} height={40} rx={10} fill={textColor} fillOpacity={0.08} />
        <text fontSize={26} fontFamily="monospace" fontWeight="bold" fill={textColor} fillOpacity={0.4} y={28}>{"{}"}</text>
      </g>

      <g transform={`translate(540, ${440 + floatY1 * 0.5})`} opacity={sym3Spring}>
        <rect x={-4} y={-4} width={58} height={32} rx={8} fill={accentColor} fillOpacity={0.08} />
        <text fontSize={18} fontFamily="monospace" fill={accentColor} fillOpacity={0.55} y={22}>{"() =>"}</text>
      </g>

      {/* Blinking status dot */}
      <circle cx={mx + mw - 14} cy={my + 19} r={6} fill={accentColor} opacity={cursorVisible ? 0.9 : 0.25} />
    </svg>
  );
}

// ─────────────────────────────────────────────
// BusinessScene: bar chart + trend + growth badge
// ─────────────────────────────────────────────
export function BusinessScene({ accentColor, textColor }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barVals = [0.32, 0.48, 0.42, 0.68, 0.58, 0.85];
  const bw = 56; const gap = 20;
  const chartH = 240; const baseY = 400;
  const startX = (600 - (barVals.length * (bw + gap) - gap)) / 2;

  const lineProgress = interpolate(frame, [45, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arrowSpring = spring({ frame: frame - 100, fps, config: { damping: 12, stiffness: 80 } });
  const badgeSpring = spring({ frame: frame - 110, fps, config: { damping: 10, stiffness: 90 } });

  const points = barVals.map((v, i) => {
    const x = startX + i * (bw + gap) + bw / 2;
    const y = baseY - chartH * v;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg width={600} height={520} viewBox="0 0 600 520" style={{ overflow: "visible" }}>
      {/* Axis */}
      <line x1={startX - 18} y1={baseY} x2={startX + barVals.length * (bw + gap)} y2={baseY} stroke={textColor} strokeOpacity={0.2} strokeWidth={2} />
      <line x1={startX - 18} y1={baseY - chartH - 20} x2={startX - 18} y2={baseY} stroke={textColor} strokeOpacity={0.2} strokeWidth={2} />

      {/* Grid lines */}
      {[0.25, 0.5, 0.75, 1.0].map((pct, i) => (
        <line key={i}
          x1={startX - 18} y1={baseY - chartH * pct}
          x2={startX + barVals.length * (bw + gap)} y2={baseY - chartH * pct}
          stroke={textColor} strokeOpacity={0.07} strokeWidth={1} strokeDasharray="5 5" />
      ))}

      {/* Bars */}
      {barVals.map((val, i) => {
        const h = spring({ frame: frame - i * 7 - 3, fps, config: { damping: 16, stiffness: 55 } }) * chartH * val;
        const x = startX + i * (bw + gap);
        const isTop = i === 5;
        return (
          <g key={i}>
            <rect x={x} y={baseY - h} width={bw} height={h} rx={9}
              fill={isTop ? accentColor : textColor}
              fillOpacity={isTop ? 0.88 : 0.16} />
            {isTop && h > 30 && (
              <rect x={x} y={baseY - h} width={bw} height={Math.min(h, 56)} rx={9}
                fill={accentColor} fillOpacity={0.3} />
            )}
          </g>
        );
      })}

      {/* Trend polyline */}
      <polyline points={points} fill="none" stroke={accentColor} strokeWidth={3.5}
        strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={520} strokeDashoffset={520 * (1 - lineProgress)}
        opacity={0.75} />

      {/* Dots on trend line */}
      {barVals.map((val, i) => {
        const dotP = interpolate(frame, [45 + i * 10, 60 + i * 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const x = startX + i * (bw + gap) + bw / 2;
        const y = baseY - chartH * val;
        return (
          <circle key={i} cx={x} cy={y} r={6 * dotP} fill={accentColor} opacity={dotP} />
        );
      })}

      {/* Up arrow */}
      <g transform={`translate(${startX + barVals.length * (bw + gap) + 18}, ${baseY - chartH * 0.85 - 10}) scale(${arrowSpring})`} opacity={arrowSpring}>
        <line x1={0} y1={36} x2={0} y2={0} stroke={accentColor} strokeWidth={3.5} strokeLinecap="round" />
        <line x1={0} y1={0} x2={-13} y2={18} stroke={accentColor} strokeWidth={3.5} strokeLinecap="round" />
        <line x1={0} y1={0} x2={13} y2={18} stroke={accentColor} strokeWidth={3.5} strokeLinecap="round" />
      </g>

      {/* Growth badge */}
      <g transform={`translate(${startX + 5 * (bw + gap) + bw / 2}, ${baseY - chartH * 0.85 - 50}) scale(${badgeSpring})`} opacity={badgeSpring}>
        <rect x={-38} y={-18} width={76} height={36} rx={18} fill={accentColor} fillOpacity={0.2} stroke={accentColor} strokeOpacity={0.7} strokeWidth={2} />
        <text x={0} y={7} textAnchor="middle" fontSize={18} fontWeight="700" fill={accentColor} fontFamily="system-ui, sans-serif">+164%</text>
      </g>
    </svg>
  );
}

// ─────────────────────────────────────────────
// FinanceScene: candlestick chart + price curve + coin
// ─────────────────────────────────────────────
export function FinanceScene({ accentColor, textColor }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const lineProgress = interpolate(frame, [8, 85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const coinSpring = spring({ frame: frame - 35, fps, config: { damping: 14, stiffness: 65 } });
  const coinPulse = 1 + 0.035 * Math.sin(t * Math.PI * 1.8);
  const floatY = Math.sin(t * Math.PI * 0.65) * 8;

  const candles = [
    { x: 80, o: 340, c: 305, h: 295, l: 355 },
    { x: 140, o: 310, c: 325, h: 300, l: 335 },
    { x: 200, o: 322, c: 290, h: 282, l: 330 },
    { x: 260, o: 295, c: 258, h: 248, l: 302 },
    { x: 320, o: 262, c: 280, h: 252, l: 290 },
    { x: 380, o: 278, c: 238, h: 228, l: 286 },
    { x: 440, o: 242, c: 220, h: 210, l: 250 },
    { x: 500, o: 224, c: 190, h: 180, l: 232 },
  ];

  const linePoints = candles.map(c => `${c.x},${(c.o + c.c) / 2}`).join(" ");

  return (
    <svg width={600} height={520} viewBox="0 0 600 520" style={{ overflow: "visible" }}>
      {/* Horizontal grid */}
      {[180, 240, 300, 360].map((y, i) => (
        <line key={i} x1={60} y1={y} x2={560} y2={y}
          stroke={textColor} strokeOpacity={0.07} strokeWidth={1} strokeDasharray="5 4" />
      ))}

      {/* Candlesticks */}
      {candles.map((c, i) => {
        const sp = spring({ frame: frame - i * 5 - 4, fps, config: { damping: 20, stiffness: 100 } });
        const isGreen = c.c < c.o;
        const color = isGreen ? accentColor : "#f87171";
        const bodyTop = Math.min(c.o, c.c);
        const bodyH = Math.max(Math.abs(c.o - c.c), 4);
        return (
          <g key={i} opacity={sp}>
            {/* Wick */}
            <line x1={c.x} y1={c.h} x2={c.x} y2={c.l} stroke={color} strokeWidth={2} strokeOpacity={0.6} />
            {/* Body */}
            <rect x={c.x - 14} y={bodyTop} width={28} height={bodyH} rx={3}
              fill={color} fillOpacity={isGreen ? 0.82 : 0.45} />
          </g>
        );
      })}

      {/* Price curve */}
      <polyline points={linePoints} fill="none" stroke={accentColor} strokeWidth={3}
        strokeLinecap="round" strokeLinejoin="round" opacity={0.45}
        strokeDasharray={560} strokeDashoffset={560 * (1 - lineProgress)} />

      {/* Glow on curve */}
      <polyline points={linePoints} fill="none" stroke={accentColor} strokeWidth={10}
        strokeLinecap="round" strokeLinejoin="round" opacity={0.08}
        strokeDasharray={560} strokeDashoffset={560 * (1 - lineProgress)} />

      {/* Coin */}
      <g transform={`translate(530, ${80 + floatY}) scale(${coinSpring * coinPulse})`} opacity={coinSpring}>
        <circle cx={0} cy={0} r={46} fill={accentColor} fillOpacity={0.12} stroke={accentColor} strokeWidth={3} />
        <circle cx={0} cy={0} r={36} fill={accentColor} fillOpacity={0.07} />
        <text x={0} y={15} textAnchor="middle" fontSize={36} fill={accentColor} fontWeight="800" fontFamily="system-ui">$</text>
      </g>

      {/* Last price label */}
      {(() => {
        const lsp = spring({ frame: frame - 80, fps, config: { damping: 12, stiffness: 90 } });
        return (
          <g transform={`translate(502, 176) scale(${lsp})`} opacity={lsp}>
            <rect x={-44} y={-16} width={88} height={30} rx={15} fill={accentColor} fillOpacity={0.2} stroke={accentColor} strokeOpacity={0.6} strokeWidth={1.5} />
            <text x={0} y={8} textAnchor="middle" fontSize={15} fontWeight="700" fill={accentColor} fontFamily="system-ui">▲ 24.3%</text>
          </g>
        );
      })()}
    </svg>
  );
}

// ─────────────────────────────────────────────
// CreativeScene: brush stroke + paint splashes + sparkles
// ─────────────────────────────────────────────
export function CreativeScene({ accentColor, textColor }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const strokeProgress = interpolate(frame, [0, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const strokeLen = 680;

  const splashes = [
    { cx: 380, cy: 170, r: 62, delay: 18, color: accentColor, op: 0.65 },
    { cx: 200, cy: 300, r: 48, delay: 28, color: textColor, op: 0.1 },
    { cx: 490, cy: 290, r: 40, delay: 33, color: accentColor, op: 0.35 },
    { cx: 150, cy: 190, r: 28, delay: 38, color: accentColor, op: 0.45 },
    { cx: 450, cy: 400, r: 22, delay: 44, color: textColor, op: 0.12 },
    { cx: 310, cy: 390, r: 18, delay: 50, color: accentColor, op: 0.4 },
    { cx: 560, cy: 160, r: 16, delay: 55, color: accentColor, op: 0.3 },
  ];

  const sparkles = [
    { x: 240, y: 120, delay: 22, size: 18 },
    { x: 500, y: 240, delay: 48, size: 14 },
    { x: 340, y: 380, delay: 60, size: 16 },
    { x: 100, y: 350, delay: 65, size: 12 },
  ];

  return (
    <svg width={600} height={520} viewBox="0 0 600 520" style={{ overflow: "visible" }}>
      {/* Paint splashes */}
      {splashes.map((s, i) => {
        const sc = spring({ frame: frame - s.delay, fps, config: { damping: 10, stiffness: 130 } });
        const floatY = Math.sin(t * Math.PI * 0.5 + i * 1.1) * 5;
        return (
          <circle key={i} cx={s.cx} cy={s.cy + floatY} r={s.r * sc}
            fill={s.color} fillOpacity={s.op * Math.min(sc, 1)} />
        );
      })}

      {/* Main brush stroke */}
      <path
        d="M 40 380 C 100 260, 190 310, 270 200 C 340 110, 440 230, 550 100"
        fill="none" stroke={accentColor} strokeWidth={28} strokeLinecap="round"
        strokeLinejoin="round" opacity={0.6}
        strokeDasharray={strokeLen} strokeDashoffset={strokeLen * (1 - strokeProgress)}
      />
      {/* Inner highlight on stroke */}
      <path
        d="M 40 380 C 100 260, 190 310, 270 200 C 340 110, 440 230, 550 100"
        fill="none" stroke={textColor} strokeWidth={8} strokeLinecap="round"
        strokeLinejoin="round" opacity={0.15}
        strokeDasharray={strokeLen} strokeDashoffset={strokeLen * (1 - strokeProgress * 0.9)}
      />

      {/* Sparkles */}
      {sparkles.map((s, i) => {
        const sp = spring({ frame: frame - s.delay, fps, config: { damping: 11, stiffness: 110 } });
        const floatY = Math.sin(t * Math.PI * 0.6 + i * 0.9) * 6;
        const r = s.size;
        return (
          <g key={i} transform={`translate(${s.x}, ${s.y + floatY}) scale(${sp})`} opacity={sp}>
            <line x1={0} y1={-r} x2={0} y2={r} stroke={accentColor} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={-r} y1={0} x2={r} y2={0} stroke={accentColor} strokeWidth={2.5} strokeLinecap="round" />
            <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke={accentColor} strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
            <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} stroke={accentColor} strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
            <circle cx={0} cy={0} r={3} fill={accentColor} />
          </g>
        );
      })}
    </svg>
  );
}

// ─────────────────────────────────────────────
// HealthScene: ECG line + traveling dot + heart
// ─────────────────────────────────────────────
export function HealthScene({ accentColor, textColor }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const lineProgress = interpolate(frame, [5, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const totalLen = 720;

  const heartSpring = spring({ frame: frame - 45, fps, config: { damping: 12, stiffness: 70 } });
  const heartPulse = 1 + 0.13 * Math.abs(Math.sin(t * Math.PI * 1.3));

  const dotX = interpolate(frame, [5, 80], [50, 570], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotOpacity = interpolate(frame, [5, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const ecg = "M 50 260 L 130 260 L 155 260 L 180 110 L 210 370 L 240 260 L 420 260 L 445 260 L 470 130 L 500 370 L 530 260 L 570 260";

  function yAtX(x: number): number {
    if (x <= 155) return 260;
    if (x <= 180) return 260 - ((x - 155) / 25) * 150;
    if (x <= 210) return 110 + ((x - 180) / 30) * 260;
    if (x <= 240) return 370 - ((x - 210) / 30) * 110;
    if (x <= 445) return 260;
    if (x <= 470) return 260 - ((x - 445) / 25) * 130;
    if (x <= 500) return 130 + ((x - 470) / 30) * 240;
    if (x <= 530) return 370 - ((x - 500) / 30) * 110;
    return 260;
  }

  const dotY = yAtX(dotX);

  // Ripples behind the dot
  const rippleProgress = interpolate(frame, [5, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg width={600} height={520} viewBox="0 0 600 520" style={{ overflow: "visible" }}>
      {/* Center baseline */}
      <line x1={50} y1={260} x2={570} y2={260} stroke={textColor} strokeOpacity={0.1} strokeWidth={1} strokeDasharray="4 4" />

      {/* ECG glow */}
      <path d={ecg} fill="none" stroke={accentColor} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round"
        opacity={0.1} strokeDasharray={totalLen} strokeDashoffset={totalLen * (1 - lineProgress)} />

      {/* ECG main line */}
      <path d={ecg} fill="none" stroke={accentColor} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round"
        opacity={0.9} strokeDasharray={totalLen} strokeDashoffset={totalLen * (1 - lineProgress)} />

      {/* Traveling dot */}
      <circle cx={dotX} cy={dotY} r={16} fill={accentColor} opacity={dotOpacity * 0.18} />
      <circle cx={dotX} cy={dotY} r={9} fill={accentColor} opacity={dotOpacity * 0.5} />
      <circle cx={dotX} cy={dotY} r={5} fill={accentColor} opacity={dotOpacity} />

      {/* Heart */}
      <g transform={`translate(530, 120) scale(${heartSpring * heartPulse})`} opacity={heartSpring}>
        {/* Shadow */}
        <path d="M 0 -26 C -6 -44, -38 -44, -38 -18 C -38 6, 0 36, 0 36 C 0 36, 38 6, 38 -18 C 38 -44, 6 -44, 0 -26"
          fill={accentColor} fillOpacity={0.15} transform="translate(4,4)" />
        {/* Heart */}
        <path d="M 0 -26 C -6 -44, -38 -44, -38 -18 C -38 6, 0 36, 0 36 C 0 36, 38 6, 38 -18 C 38 -44, 6 -44, 0 -26"
          fill={accentColor} fillOpacity={0.88} />
      </g>

      {/* BPM badge */}
      {(() => {
        const bsp = spring({ frame: frame - 90, fps, config: { damping: 12, stiffness: 80 } });
        return (
          <g transform={`translate(530, 180) scale(${bsp})`} opacity={bsp}>
            <rect x={-34} y={-14} width={68} height={28} rx={14} fill={accentColor} fillOpacity={0.18} stroke={accentColor} strokeOpacity={0.55} strokeWidth={1.5} />
            <text x={0} y={8} textAnchor="middle" fontSize={14} fontWeight="700" fill={accentColor} fontFamily="system-ui">72 BPM</text>
          </g>
        );
      })()}
    </svg>
  );
}

// ─────────────────────────────────────────────
// EducationScene: book + lines + diploma star
// ─────────────────────────────────────────────
export function EducationScene({ accentColor, textColor }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const bookSpring = spring({ frame, fps, config: { damping: 16, stiffness: 60 } });
  const starSpring = spring({ frame: frame - 80, fps, config: { damping: 10, stiffness: 90 } });
  const starRotate = interpolate(frame, [80, 210], [0, 720], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cx = 280; const bw = 320; const bh = 240;
  const bx = cx - bw / 2; const by = 150;

  const lineData = [
    { side: "left", y: 50, w: 0.72, accent: true, delay: 14 },
    { side: "left", y: 74, w: 0.55, accent: false, delay: 22 },
    { side: "left", y: 98, w: 0.84, accent: false, delay: 30 },
    { side: "left", y: 122, w: 0.60, accent: true, delay: 38 },
    { side: "right", y: 50, w: 0.78, accent: false, delay: 18 },
    { side: "right", y: 74, w: 0.62, accent: true, delay: 26 },
    { side: "right", y: 98, w: 0.88, accent: false, delay: 34 },
    { side: "right", y: 122, w: 0.50, accent: false, delay: 42 },
  ];

  const floatY = Math.sin(t * Math.PI * 0.45) * 6;

  return (
    <svg width={600} height={520} viewBox="0 0 600 520" style={{ overflow: "visible" }}>
      <g transform={`translate(280, ${by + bh / 2 + floatY}) scale(${bookSpring}) translate(-280, ${-(by + bh / 2)})`}>
        {/* Book shadow */}
        <rect x={bx + 8} y={by + 8} width={bw} height={bh} rx={12} fill={textColor} fillOpacity={0.05} />
        {/* Left page */}
        <rect x={bx} y={by} width={bw / 2} height={bh} rx={10} fill={textColor} fillOpacity={0.09} stroke={textColor} strokeOpacity={0.28} strokeWidth={2} />
        {/* Right page */}
        <rect x={cx} y={by} width={bw / 2} height={bh} rx={10} fill={textColor} fillOpacity={0.06} stroke={textColor} strokeOpacity={0.2} strokeWidth={2} />
        {/* Spine */}
        <rect x={cx - 5} y={by} width={10} height={bh} rx={3} fill={accentColor} fillOpacity={0.55} />
        {/* Spine highlight */}
        <rect x={cx - 1} y={by + 10} width={2} height={bh - 20} rx={1} fill={textColor} fillOpacity={0.3} />

        {/* Lines on pages */}
        {lineData.map((l, i) => {
          const p = spring({ frame: frame - l.delay, fps, config: { damping: 22, stiffness: 100 } });
          const pageX = l.side === "left" ? bx + 20 : cx + 20;
          const maxW = bw / 2 - 40;
          return (
            <rect key={i} x={pageX} y={by + l.y} width={maxW * l.w * Math.min(p, 1)} height={10} rx={5}
              fill={l.accent ? accentColor : textColor}
              fillOpacity={l.accent ? 0.72 : 0.18} />
          );
        })}

        {/* Small bookmark */}
        <rect x={bx + bw - 28} y={by - 20} width={16} height={50} rx={2} fill={accentColor} fillOpacity={0.55} />
        <path d={`M ${bx + bw - 28} ${by + 30} L ${bx + bw - 20} ${by + 42} L ${bx + bw - 12} ${by + 30}`} fill={textColor} fillOpacity={0.4} />
      </g>

      {/* Graduation star burst */}
      <g transform={`translate(460, 130) rotate(${starRotate}) scale(${starSpring})`} opacity={starSpring}>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * 45) * Math.PI / 180;
          const r = i % 2 === 0 ? 40 : 22;
          return <line key={i} x1={0} y1={0} x2={Math.cos(a) * r} y2={Math.sin(a) * r}
            stroke={accentColor} strokeWidth={3.5} strokeLinecap="round" />;
        })}
        <circle cx={0} cy={0} r={11} fill={accentColor} />
        <circle cx={0} cy={0} r={6} fill={textColor} fillOpacity={0.4} />
      </g>

      {/* Floating letters */}
      {[
        { ch: "A", x: 80, y: 140, delay: 55, size: 48 },
        { ch: "B", x: 520, y: 380, delay: 65, size: 36 },
        { ch: "✓", x: 100, y: 380, delay: 70, size: 40 },
      ].map((item, i) => {
        const sp = spring({ frame: frame - item.delay, fps, config: { damping: 14, stiffness: 80 } });
        const floatYi = Math.sin(t * Math.PI * 0.5 + i * 1.3) * 7;
        return (
          <text key={i} x={item.x} y={item.y + floatYi}
            fontSize={item.size} fontWeight="800" fontFamily="system-ui"
            fill={accentColor} fillOpacity={0.4 * sp} textAnchor="middle"
            transform={`scale(${sp}) translate(${item.x * (1 - 1 / Math.max(sp, 0.001))}, ${(item.y + floatYi) * (1 - 1 / Math.max(sp, 0.001))})`}
          >
            {item.ch}
          </text>
        );
      })}
    </svg>
  );
}

// ─────────────────────────────────────────────
// SocialScene: phone + floating like/share notifications
// ─────────────────────────────────────────────
export function SocialScene({ accentColor, textColor }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const phoneSpring = spring({ frame, fps, config: { damping: 16, stiffness: 58 } });

  const pw = 170; const ph = 300;
  const px = 215; const py = 110;

  const floatY = Math.sin(t * Math.PI * 0.5) * 8;

  const notifications = [
    { text: "❤️  2.4K", x: 370, y: 160, delay: 22 },
    { text: "💬  341", x: 390, y: 230, delay: 35 },
    { text: "↗  12.7K", x: 360, y: 300, delay: 50 },
    { text: "🔁  876", x: 100, y: 190, delay: 42 },
    { text: "⭐  4.9", x: 80, y: 270, delay: 58 },
  ];

  return (
    <svg width={600} height={520} viewBox="0 0 600 520" style={{ overflow: "visible" }}>
      <g transform={`translate(${px + pw / 2}, ${py + ph / 2 + floatY}) scale(${phoneSpring}) translate(${-(px + pw / 2)}, ${-(py + ph / 2)})`}>
        {/* Phone shadow */}
        <rect x={px + 6} y={py + 6} width={pw} height={ph} rx={28} fill={textColor} fillOpacity={0.06} />
        {/* Phone body */}
        <rect x={px} y={py} width={pw} height={ph} rx={24} fill={textColor} fillOpacity={0.08} stroke={textColor} strokeOpacity={0.38} strokeWidth={2.5} />
        {/* Screen */}
        <rect x={px + 10} y={py + 22} width={pw - 20} height={ph - 44} rx={16} fill={accentColor} fillOpacity={0.07} />
        {/* Notch */}
        <rect x={px + pw / 2 - 24} y={py + 12} width={48} height={10} rx={5} fill={textColor} fillOpacity={0.22} />
        {/* Camera dot */}
        <circle cx={px + pw / 2 + 16} cy={py + 17} r={3} fill={textColor} fillOpacity={0.25} />
        {/* Home bar */}
        <rect x={px + pw / 2 - 30} y={py + ph - 16} width={60} height={6} rx={3} fill={textColor} fillOpacity={0.28} />

        {/* App content: image placeholder */}
        <rect x={px + 18} y={py + 44} width={pw - 36} height={ph * 0.38} rx={10} fill={accentColor} fillOpacity={0.1} />

        {/* Like icon centered */}
        <text x={px + pw / 2} y={py + 44 + ph * 0.19 + 14} textAnchor="middle"
          fontSize={40} fill={accentColor} fillOpacity={0.7}>♡</text>

        {/* Content lines below image */}
        <rect x={px + 18} y={py + 44 + ph * 0.38 + 16} width={pw - 36} height={11} rx={5} fill={textColor} fillOpacity={0.14} />
        <rect x={px + 18} y={py + 44 + ph * 0.38 + 34} width={(pw - 36) * 0.7} height={11} rx={5} fill={textColor} fillOpacity={0.09} />

        {/* Action bar */}
        {["♡", "💬", "↗"].map((icon, i) => (
          <text key={i} x={px + 24 + i * 40} y={py + ph - 40}
            fontSize={22} fill={accentColor} fillOpacity={0.6}>{icon}</text>
        ))}
      </g>

      {/* Floating notification badges */}
      {notifications.map((n, i) => {
        const sp = spring({ frame: frame - n.delay, fps, config: { damping: 11, stiffness: 120 } });
        const floatYi = Math.sin(t * Math.PI * 0.45 + i * 1.2) * 5;
        return (
          <g key={i} transform={`translate(${n.x}, ${n.y + floatYi})`} opacity={sp}>
            <rect x={-10} y={-17} width={96} height={30} rx={15} fill={accentColor} fillOpacity={0.18} stroke={accentColor} strokeOpacity={0.45} strokeWidth={1.5} />
            <text x={38} y={7} textAnchor="middle" fontSize={13} fontWeight="700" fill={accentColor} fontFamily="system-ui, sans-serif">{n.text}</text>
          </g>
        );
      })}

      {/* Ripple rings from phone */}
      {[0, 18, 36].map((d, i) => {
        const rp = interpolate((frame - d) % 90, [0, 90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <circle key={i} cx={px + pw / 2} cy={py + ph / 2 + floatY}
            r={20 + rp * 100} fill="none" stroke={accentColor} strokeWidth={1.5}
            opacity={(1 - rp) * 0.18} />
        );
      })}
    </svg>
  );
}

// ─────────────────────────────────────────────
// AbstractScene: constellation / neural net (default)
// ─────────────────────────────────────────────
export function AbstractScene({ accentColor, textColor }: SceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const nodes = [
    { x: 300, y: 220, r: 22, orbitR: 0, orbitSpeed: 0, delay: 0, primary: true },
    { x: 300, y: 220, r: 10, orbitR: 120, orbitSpeed: 0.35, phase: 0, delay: 5 },
    { x: 300, y: 220, r: 8, orbitR: 120, orbitSpeed: 0.35, phase: Math.PI, delay: 10 },
    { x: 300, y: 220, r: 6, orbitR: 190, orbitSpeed: 0.22, phase: 0.5, delay: 15 },
    { x: 300, y: 220, r: 6, orbitR: 190, orbitSpeed: 0.22, phase: 0.5 + Math.PI, delay: 20 },
    { x: 300, y: 220, r: 5, orbitR: 190, orbitSpeed: 0.22, phase: 1.2, delay: 25 },
    { x: 300, y: 220, r: 4, orbitR: 250, orbitSpeed: 0.14, phase: 0.3, delay: 30 },
    { x: 300, y: 220, r: 4, orbitR: 250, orbitSpeed: 0.14, phase: 0.3 + Math.PI * 0.67, delay: 35 },
    { x: 300, y: 220, r: 4, orbitR: 250, orbitSpeed: 0.14, phase: 0.3 + Math.PI * 1.33, delay: 40 },
  ];

  const cx = 300; const cy = 220;

  const getPos = (n: typeof nodes[0], t: number) => {
    if (n.primary) return { x: n.x, y: n.y };
    const angle = t * (n.orbitSpeed ?? 0) + (n.phase ?? 0);
    return {
      x: cx + (n.orbitR ?? 0) * Math.cos(angle),
      y: cy + (n.orbitR ?? 0) * Math.sin(angle),
    };
  };

  // Orbit rings
  const ring1 = spring({ frame: frame - 8, fps, config: { damping: 20, stiffness: 45 } });
  const ring2 = spring({ frame: frame - 18, fps, config: { damping: 20, stiffness: 40 } });
  const ring3 = spring({ frame: frame - 30, fps, config: { damping: 20, stiffness: 35 } });

  return (
    <svg width={600} height={520} viewBox="0 0 600 520" style={{ overflow: "visible" }}>
      {/* Orbit rings */}
      <circle cx={cx} cy={cy} r={120 * ring1} fill="none" stroke={accentColor} strokeOpacity={0.12} strokeWidth={1.5} strokeDasharray="8 6" />
      <circle cx={cx} cy={cy} r={190 * ring2} fill="none" stroke={textColor} strokeOpacity={0.08} strokeWidth={1} strokeDasharray="5 7" />
      <circle cx={cx} cy={cy} r={250 * ring3} fill="none" stroke={accentColor} strokeOpacity={0.06} strokeWidth={1} strokeDasharray="4 8" />

      {/* Connection lines between nodes */}
      {nodes.slice(1).map((n, i) => {
        const pos = getPos(n, t);
        const sp = spring({ frame: frame - n.delay, fps, config: { damping: 18, stiffness: 55 } });
        return (
          <line key={i} x1={cx} y1={cy} x2={pos.x} y2={pos.y}
            stroke={accentColor} strokeOpacity={0.18 * sp} strokeWidth={1.2} />
        );
      })}

      {/* Cross-connections */}
      {[1, 2].map((a) => [3, 4].map((b) => {
        const posA = getPos(nodes[a], t);
        const posB = getPos(nodes[b], t);
        const sp = spring({ frame: frame - 30, fps, config: { damping: 20, stiffness: 40 } });
        return (
          <line key={`${a}-${b}`} x1={posA.x} y1={posA.y} x2={posB.x} y2={posB.y}
            stroke={textColor} strokeOpacity={0.08 * sp} strokeWidth={1} />
        );
      }))}

      {/* Node dots */}
      {nodes.map((n, i) => {
        const pos = getPos(n, t);
        const sp = spring({ frame: frame - n.delay, fps, config: { damping: 14, stiffness: 70 } });
        if (n.primary) {
          return (
            <g key={i}>
              {/* Core glow */}
              <circle cx={pos.x} cy={pos.y} r={n.r * 2.5 * sp} fill={accentColor} fillOpacity={0.1} />
              <circle cx={pos.x} cy={pos.y} r={n.r * 1.6 * sp} fill={accentColor} fillOpacity={0.18} />
              <circle cx={pos.x} cy={pos.y} r={n.r * sp} fill={accentColor} fillOpacity={0.9} />
              <circle cx={pos.x} cy={pos.y} r={n.r * 0.45 * sp} fill={textColor} fillOpacity={0.35} />
            </g>
          );
        }
        const isSatellite = (n.orbitR ?? 0) < 150;
        return (
          <g key={i}>
            <circle cx={pos.x} cy={pos.y} r={n.r * 1.8 * sp}
              fill={isSatellite ? accentColor : textColor} fillOpacity={0.1} />
            <circle cx={pos.x} cy={pos.y} r={n.r * sp}
              fill={isSatellite ? accentColor : textColor}
              fillOpacity={isSatellite ? 0.75 : 0.35}
              stroke={isSatellite ? accentColor : textColor}
              strokeOpacity={isSatellite ? 0.5 : 0.2}
              strokeWidth={1.5} />
          </g>
        );
      })}
    </svg>
  );
}

// Scene registry
export const SCENES: Record<TopicId, React.FC<SceneProps>> = {
  tech: TechScene,
  business: BusinessScene,
  finance: FinanceScene,
  creative: CreativeScene,
  health: HealthScene,
  education: EducationScene,
  social: SocialScene,
  abstract: AbstractScene,
};
