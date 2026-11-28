import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

const { fontFamily: montserrat } = loadMontserrat("normal", { weights: ["800", "900"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });
const { fontFamily: playfair } = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });

export type TimelineEvent = {
  id: string;
  component: string;
  startMs: number;
  endMs: number;
  zone: string;
  props: Record<string, any>;
};

const getZonePosition = (zone: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    position: "absolute",
    left: "7%",
    right: "7%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    pointerEvents: "none",
  };
  if (zone === "top-center") return { ...base, top: "9%" };
  if (zone === "middle-left") return { ...base, top: "38%", right: "46%", alignItems: "flex-start" };
  if (zone === "middle-right") return { ...base, top: "38%", left: "46%", alignItems: "flex-end" };
  return { ...base, bottom: "11%" };
};

export const MotionOverlayItem: React.FC<{ event: TimelineEvent; preset: string }> = ({ event, preset }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = Math.round((event.startMs / 1000) * fps);
  const endFrame = Math.round((event.endMs / 1000) * fps);
  if (frame < startFrame || frame > endFrame) return null;

  const f = frame - startFrame;
  const dur = Math.max(1, endFrame - startFrame);
  const snap = spring({ frame: f, fps, config: { damping: 14, stiffness: 260, mass: 0.55 } });
  const smooth = spring({ frame: f, fps, config: { damping: 22, stiffness: 140, mass: 0.9 } });
  const fadeOut = interpolate(f, [dur - 7, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 1. PUNCHY YOUTUBE CAPTION / KINETIC REVEAL (MrBeast / Shorts / Iman hook style)
  if (event.component === "KineticWordReveal" || preset === "high-retention") {
    const words: string[] = (event.props.text || "").split(" ");
    const highlightIdx = Number(event.props.highlightIndex ?? words.length - 1);
    return (
      <div style={{ ...getZonePosition(event.zone), opacity: fadeOut, transform: `scale(${interpolate(snap, [0, 1], [0.78, 1])})` }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "14px", maxWidth: "85%" }}>
          {words.map((w, i) => {
            const wordPop = spring({ frame: Math.max(0, f - i * 2), fps, config: { damping: 13, stiffness: 280, mass: 0.5 } });
            const isAccent = i === highlightIdx;
            return (
              <span
                key={i}
                style={{
                  fontFamily: montserrat,
                  fontWeight: 900,
                  fontSize: 64,
                  textTransform: "uppercase",
                  letterSpacing: "-0.02em",
                  color: isAccent ? "#FACC15" : "#FFFFFF",
                  transform: `scale(${wordPop}) translateY(${(1 - wordPop) * 14}px)`,
                  textShadow: "0 4px 0 #000, 0 10px 28px rgba(0,0,0,0.9)",
                  WebkitTextStroke: "2.5px #09090B",
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. ROLLING STAT COUNTER (Documentary / Finance / Retention)
  if (event.component === "StatCounter") {
    const from = Number(event.props.from ?? 0);
    const to = Number(event.props.to ?? 100);
    const progress = interpolate(f, [0, Math.min(36, dur * 0.7)], [0, 1], { extrapolateRight: "clamp" });
    const eased = 1 - Math.pow(1 - progress, 3);
    const val = Math.round(from + (to - from) * eased);
    const accent = event.props.color || "#22C55E";

    return (
      <div style={{ ...getZonePosition(event.zone), opacity: fadeOut, transform: `scale(${interpolate(snap, [0, 1], [0.85, 1])})` }}>
        <div
          style={{
            padding: "20px 42px",
            borderRadius: 24,
            background: "linear-gradient(180deg, rgba(17,24,39,0.92) 0%, rgba(9,11,16,0.96) 100%)",
            border: `1.5px solid rgba(255,255,255,0.14)`,
            boxShadow: `0 20px 50px rgba(0,0,0,0.75), 0 0 40px ${accent}33`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {event.props.label && (
            <span style={{ fontFamily: inter, fontWeight: 700, fontSize: 18, letterSpacing: "0.18em", textTransform: "uppercase", color: "#94A3B8", marginBottom: 4 }}>
              {event.props.label}
            </span>
          )}
          <div style={{ fontFamily: montserrat, fontWeight: 900, fontSize: 82, lineHeight: 1, color: accent, textShadow: `0 0 30px ${accent}55` }}>
            {event.props.prefix || ""}{val.toLocaleString()}{event.props.suffix || ""}
          </div>
        </div>
      </div>
    );
  }

  // 3. FROSTED GLASS BEVEL CARD (Modern Tech / Iman Gadzhi Essay)
  if (event.component === "GlassTitle") {
    const blur = interpolate(smooth, [0, 1], [12, 0]);
    return (
      <div style={{ ...getZonePosition(event.zone), opacity: fadeOut * smooth, transform: `translateY(${(1 - smooth) * 28}px)` }}>
        <div
          style={{
            padding: "22px 44px",
            borderRadius: 22,
            backdropFilter: "blur(22px) saturate(160%)",
            WebkitBackdropFilter: "blur(22px) saturate(160%)",
            background: "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 100%)",
            border: "1px solid rgba(255,255,255,0.38)",
            boxShadow: "0 24px 48px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.6)",
            filter: `blur(${blur}px)`,
            textAlign: "center",
          }}
        >
          {event.props.kicker && (
            <div style={{ fontFamily: inter, fontWeight: 700, fontSize: 16, letterSpacing: "0.2em", textTransform: "uppercase", color: "#FDE047", marginBottom: 6 }}>
              {event.props.kicker}
            </div>
          )}
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 50, letterSpacing: "-0.02em", color: "#FFFFFF", textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}>
            {event.props.text || "Headline"}
          </div>
        </div>
      </div>
    );
  }

  // 4. LOCATION / CHAPTER PIN (Ryan Trahan / Vox Documentary)
  if (event.component === "DateLocationLabel") {
    return (
      <div style={{ ...getZonePosition(event.zone), opacity: fadeOut, transform: `translateX(${(1 - smooth) * -30}px)` }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 28px",
            borderRadius: 999,
            background: "rgba(12, 14, 18, 0.9)",
            border: "1px solid rgba(255,255,255,0.18)",
            boxShadow: "0 14px 34px rgba(0,0,0,0.65)",
          }}
        >
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#EF4444", boxShadow: "0 0 12px #EF4444" }} />
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 28, letterSpacing: "0.06em", textTransform: "uppercase", color: "#F8FAFC" }}>
            {event.props.text || "LOCATION"}
          </span>
        </div>
      </div>
    );
  }

  // 5. EDITORIAL DOCUMENTARY CARD WITH HAND-DRAWN UNDERLINE
  const sweep = interpolate(f, [6, 24], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ ...getZonePosition(event.zone), opacity: fadeOut * smooth, transform: `translateY(${(1 - smooth) * 20}px)` }}>
      <div
        style={{
          padding: "24px 40px",
          borderRadius: 18,
          background: "linear-gradient(145deg, rgba(15,18,24,0.94), rgba(9,11,15,0.97))",
          border: "1px solid rgba(245, 158, 11, 0.35)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.8)",
          maxWidth: "82%",
        }}
      >
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#F8FAFC", lineHeight: 1.2 }}>
          {event.props.text || ""}{" "}
          {event.props.emphasis && (
            <span style={{ fontFamily: playfair, fontStyle: "italic", color: "#FBBF24", position: "relative", display: "inline-block" }}>
              {event.props.emphasis}
              <span style={{ position: "absolute", left: 0, bottom: -4, height: 4, width: `${sweep}%`, background: "#F59E0B", borderRadius: 2 }} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
