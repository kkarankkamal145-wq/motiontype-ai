import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type TimelineEvent = {
  id: string; component: string; startMs: number; endMs: number; zone: string; props: Record<string, any>;
};

const zoneStyle = (zone: string): React.CSSProperties => {
  const base: React.CSSProperties = { position: "absolute", left: "8%", right: "8%", display: "flex", justifyContent: "center", pointerEvents: "none" };
  if (zone === "top-center") return { ...base, top: "10%" };
  if (zone === "middle-left") return { ...base, top: "42%", right: "48%", justifyContent: "flex-start" };
  if (zone === "middle-right") return { ...base, top: "42%", left: "48%", justifyContent: "flex-end" };
  return { ...base, bottom: "12%" };
};

export const MotionOverlayItem: React.FC<{ event: TimelineEvent; preset: string }> = ({ event }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = Math.round((event.startMs / 1000) * fps);
  const endFrame = Math.round((event.endMs / 1000) * fps);
  if (frame < startFrame || frame > endFrame) return null;

  const localFrame = frame - startFrame;
  const dur = Math.max(1, endFrame - startFrame);
  const pop = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 220, mass: 0.6 } });
  const opacity = interpolate(localFrame, [0, 6, dur - 6, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  if (event.component === "StatCounter") {
    const val = Math.round(interpolate(localFrame, [0, Math.min(35, dur)], [Number(event.props.from ?? 0), Number(event.props.to ?? 100)], { extrapolateRight: "clamp" }));
    return (
      <div style={{ ...zoneStyle(event.zone), opacity, transform: `scale(${pop})` }}>
        <div style={{ fontFamily: "sans-serif", fontWeight: 900, fontSize: 76, color: "#22C55E", textShadow: "0 6px 24px rgba(0,0,0,0.85)", WebkitTextStroke: "2px #000" }}>
          {event.props.prefix || ""}{val.toLocaleString()}{event.props.suffix || ""}
        </div>
      </div>
    );
  }

  if (event.component === "GlassTitle") {
    return (
      <div style={{ ...zoneStyle(event.zone), opacity, transform: `translateY(${(1 - pop) * 24}px)` }}>
        <div style={{ padding: "18px 36px", borderRadius: 20, backdropFilter: "blur(18px)", background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.38)", boxShadow: "0 12px 32px rgba(0,0,0,0.35)", color: "#FFF", fontFamily: "sans-serif", fontWeight: 700, fontSize: 48 }}>
          {event.props.text || "Title"}
        </div>
      </div>
    );
  }

  return (
    <div style={{ ...zoneStyle(event.zone), opacity, transform: `scale(${pop})` }}>
      <div style={{ padding: "14px 28px", borderRadius: 12, background: "rgba(13,15,18,0.88)", borderLeft: "5px solid #F59E0B", color: "#F8FAFC", fontFamily: "sans-serif", fontWeight: 800, fontSize: 42, boxShadow: "0 8px 24px rgba(0,0,0,0.6)" }}>
        {event.props.text || event.props.title || ""}
      </div>
    </div>
  );
};
