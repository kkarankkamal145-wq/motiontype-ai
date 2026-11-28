import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: montserrat } = loadMontserrat("normal", { weights: ["800", "900"], subsets: ["latin"] });
const { fontFamily: montserratItalic } = loadMontserrat("italic", { weights: ["900"], subsets: ["latin"] });
const { fontFamily: inter } = loadInter("normal", { weights: ["700", "800"], subsets: ["latin"] });

export type TimelineEvent = {
  id: string;
  component: string;
  startMs: number;
  endMs: number;
  zone: string;
  props: Record<string, any>;
};

export const MotionOverlayItem: React.FC<{ event: TimelineEvent; preset: string }> = ({ event }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = Math.round((event.startMs / 1000) * fps);
  const endFrame = Math.round((event.endMs / 1000) * fps);
  if (frame < startFrame || frame > endFrame) return null;

  const f = frame - startFrame;
  const dur = Math.max(1, endFrame - startFrame);
  const pop = spring({ frame: f, fps, config: { damping: 13, stiffness: 280, mass: 0.5 } });
  const fade = interpolate(f, [0, 4, dur - 5, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 1. CREATOR NAME LOWER-THIRD ("THARUN SPEAKS" yellow italic 3D shadow style)
  if (event.component === "CreatorNameTitle") {
    return (
      <div style={{ position: "absolute", bottom: "6%", left: 0, right: 0, display: "flex", justifyContent: "center", opacity: fade, transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])}) translateY(${(1 - pop) * 30}px)` }}>
        <div style={{
          fontFamily: montserratItalic,
          fontWeight: 900,
          fontSize: 78,
          letterSpacing: "0.02em",
          textTransform: "uppercase",
          color: event.props.color || "#FACC15",
          WebkitTextStroke: "3px #09090B",
          textShadow: "0 6px 0 #09090B, 0 14px 30px rgba(0,0,0,0.85)",
        }}>
          {event.props.text || "CREATOR NAME"}
        </div>
      </div>
    );
  }

  // 2. FULL-SCREEN IMPACT INTERTITLE ("FIRST ASSIGNMENT!!" radial warp burst)
  if (event.component === "ImpactIntertitle") {
    const zoom = interpolate(f, [0, dur], [0.92, 1.15]);
    return (
      <AbsoluteFill style={{
        background: "radial-gradient(circle, #1e1b4b 0%, #09090b 65%, #000000 100%)",
        justifyContent: "center",
        alignItems: "center",
        opacity: fade,
      }}>
        <div style={{
          fontFamily: montserrat,
          fontWeight: 900,
          fontSize: 88,
          color: "#FFFFFF",
          textTransform: "uppercase",
          textAlign: "center",
          transform: `scale(${zoom * pop})`,
          textShadow: "0 0 40px rgba(255,255,255,0.6), 0 8px 0 #000",
        }}>
          {event.props.text || "CHAPTER TITLE"}
        </div>
      </AbsoluteFill>
    );
  }

  // 3. SPLIT SHOULDER TEXT ("COLOUR" left | "GRADING" right)
  if (event.component === "SplitShoulderText") {
    const slide = interpolate(pop, [0, 1], [60, 0]);
    return (
      <AbsoluteFill style={{ justifyContent: "center", pointerEvents: "none", opacity: fade }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 6%", width: "100%" }}>
          <span style={{
            fontFamily: montserratItalic, fontWeight: 900, fontSize: 64, color: "#FFFFFF",
            transform: `translateX(${-slide}px)`, WebkitTextStroke: "2px #000", textShadow: "0 8px 24px rgba(0,0,0,0.9)"
          }}>
            {event.props.leftText || "LEFT"}
          </span>
          <span style={{
            fontFamily: montserratItalic, fontWeight: 900, fontSize: 64, color: "#FFFFFF",
            transform: `translateX(${slide}px)`, WebkitTextStroke: "2px #000", textShadow: "0 8px 24px rgba(0,0,0,0.9)"
          }}>
            {event.props.rightText || "RIGHT"}
          </span>
        </div>
      </AbsoluteFill>
    );
  }

  // 4. VS COMPARISON BADGE ("GREEN SCREEN vs BLUE SCREEN")
  if (event.component === "VsComparison") {
    return (
      <div style={{ position: "absolute", bottom: "10%", left: "8%", right: "8%", display: "flex", justifyContent: "center", gap: 20, opacity: fade, transform: `scale(${pop})` }}>
        <div style={{ padding: "14px 28px", borderRadius: 14, background: "#16A34A", color: "#FFF", fontFamily: montserrat, fontWeight: 900, fontSize: 34, boxShadow: "0 10px 25px rgba(0,0,0,0.7)" }}>
          {event.props.leftLabel || "OPTION A"}
        </div>
        <div style={{ padding: "14px 20px", borderRadius: 999, background: "#09090B", color: "#FACC15", fontFamily: montserratItalic, fontWeight: 900, fontSize: 32, border: "2px solid #FACC15" }}>
          VS
        </div>
        <div style={{ padding: "14px 28px", borderRadius: 14, background: "#2563EB", color: "#FFF", fontFamily: montserrat, fontWeight: 900, fontSize: 34, boxShadow: "0 10px 25px rgba(0,0,0,0.7)" }}>
          {event.props.rightLabel || "OPTION B"}
        </div>
      </div>
    );
  }

  // 5. DEFAULT KINETIC POP / OUTRO CARD
  const isOutro = event.component === "OutroCredit";
  if (isOutro) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#000000", justifyContent: "center", alignItems: "center", opacity: fade }}>
        <div style={{ fontFamily: montserrat, fontWeight: 900, fontSize: 62, color: "#FFFFFF", textAlign: "center", whiteSpace: "pre-line", transform: `scale(${pop})` }}>
          {event.props.text || "EDIT BY -\nMOTIONTYPE AI"}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <div style={{ position: "absolute", bottom: "12%", left: "8%", right: "8%", display: "flex", justifyContent: "center", opacity: fade, transform: `scale(${pop})` }}>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#FFF", background: "rgba(9,11,16,0.9)", padding: "14px 32px", borderRadius: 14, borderBottom: "4px solid #FACC15" }}>
        {event.props.text || ""}
      </div>
    </div>
  );
};
