# MotionType AI

Open-source **Claude Skill** and local motion-graphics engine that analyzes input videos with Whisper + OpenCV, interviews you on visual style, and renders kinetic typography, counters, and frosted-glass overlays via Remotion.

## Quick Install
git clone https://github.com/kkarankkamal145-wq/motiontype-ai.git ~/.claude/skills/motiontype-ai
cd ~/.claude/skills/motiontype-ai
python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
cd remotion-renderer && npm install

## Usage in Claude Code
/motiontype-ai edit ./my-video.mp4
