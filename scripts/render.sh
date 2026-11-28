#!/usr/bin/env bash
set -euo pipefail
VIDEO_PATH="$1"
TIMELINE_PATH="$2"
OUTPUT_PATH="${3:-output.mp4}"
SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RENDER_DIR="$SKILL_DIR/remotion-renderer"

cp "$VIDEO_PATH" "$RENDER_DIR/public/input.mp4"
PROPS_JSON=$("$SKILL_DIR/.venv/bin/python" -c '
import json, sys, cv2
tl = json.load(open(sys.argv[1]))
cap = cv2.VideoCapture(sys.argv[2])
fps = round(cap.get(cv2.CAP_PROP_FPS) or 30)
frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 300)
w, h = int(cap.get(3) or 1920), int(cap.get(4) or 1080)
cap.release()
print(json.dumps({"videoSrc":"input.mp4","preset":tl.get("preset","editorial-dark"),"events":tl.get("events",[]),"durationInFrames":frames,"width":w,"height":h,"fps":fps}))
' "$TIMELINE_PATH" "$VIDEO_PATH")

cd "$RENDER_DIR"
npx remotion render src/index.ts MotionTypeVideo "$OUTPUT_PATH" --props="$PROPS_JSON"
echo "Rendered final video to $OUTPUT_PATH"
