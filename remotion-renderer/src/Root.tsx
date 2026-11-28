import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, staticFile } from "remotion";
import { MotionOverlayItem, TimelineEvent } from "./MotionOverlays";

type CompProps = { videoSrc: string; preset: string; events: TimelineEvent[]; durationInFrames: number; width: number; height: number; fps: number };

const MainComposition: React.FC<CompProps> = ({ videoSrc, preset, events }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {videoSrc ? <OffthreadVideo src={staticFile(videoSrc)} /> : null}
    {events.map((evt) => (
      <MotionOverlayItem key={evt.id} event={evt} preset={preset} />
    ))}
  </AbsoluteFill>
);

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
