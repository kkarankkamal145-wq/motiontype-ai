import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MotionOverlayItem, TimelineEvent } from "./MotionOverlays";

type CompProps = { videoSrc: string; preset: string; events: TimelineEvent[]; durationInFrames: number; width: number; height: number; fps: number };

const MainComposition: React.FC<CompProps> = ({ videoSrc, preset, events }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const subtleZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.05], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${subtleZoom})` }}>
        {videoSrc ? <OffthreadVideo src={staticFile(videoSrc)} /> : null}
      </AbsoluteFill>
      {events.map((evt) => (
        <MotionOverlayItem key={evt.id} event={evt} preset={preset} />
      ))}
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MotionTypeVideo"
    component={MainComposition}
    durationInFrames={300}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{ videoSrc: "input.mp4", preset: "editorial-dark", events: [], durationInFrames: 300, width: 1920, height: 1080, fps: 30 }}
    calculateMetadata={({ props }) => ({
      durationInFrames: props.durationInFrames || 300,
      fps: props.fps || 30,
      width: props.width || 1920,
      height: props.height || 1080,
    })}
  />
);
