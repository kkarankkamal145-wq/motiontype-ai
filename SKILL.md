---
name: motiontype-ai
description: Analyze any input video, interview the user on their desired motion graphics style and animation preferences, plan documentary/creator-grade kinetic typography, and render it over the original footage using Remotion and FFmpeg.
---

# MotionType AI — Interactive Motion Graphics Director

## Step 1: Interactive Creative Intake (MANDATORY)
Before analyzing or rendering, ask the user these 4 quick questions:
1. **Creator style?** `[A] Documentary & Editorial` | `[B] High-Retention & Punchy` | `[C] Story & Adventure Vlog` | `[D] Frosted Glass & Minimal`
2. **Priority animations?** Kinetic word reveals, Animated counters/stats, Date/location pins, Editorial info cards, Arrows/callouts, Highlighted keywords/underlines, or *Auto-pick*.
3. **Pacing?** `Subtle` (10-15s) | `Balanced` (5-8s) | `Aggressive` (2-4s)
4. **Aspect ratio & mode?** `16:9` or `9:16` — `Auto-Render` vs. `Preview JSON First`.

*Wait for the user's reply before proceeding.*

## Step 2: Video Understanding
1. Run `~/.claude/skills/motiontype-ai/.venv/bin/python ~/.claude/skills/motiontype-ai/scripts/analyze_video.py "<video_path>"` to generate `context.json`.
2. Read `context.json` for exact word timestamps (`start_ms`, `end_ms`) and face-safe zones (`recommended_zone`).

## Step 3: Timeline Planning & Render
1. Read `references/styles.md`, `references/components.md`, and `references/schema.md`.
2. Generate `timeline.json` anchored to exact word timestamps and placed strictly in `recommended_zone`.
3. Run `bash ~/.claude/skills/motiontype-ai/scripts/render.sh "<video_path>" "timeline.json" "output.mp4"`.
