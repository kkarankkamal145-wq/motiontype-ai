#!/usr/bin/env python3
import json, sys, cv2
from faster_whisper import WhisperModel

def analyze(video_path: str, output_path: str = "context.json"):
    model = WhisperModel("base", device="cpu", compute_type="int8")
    segments, _ = model.transcribe(video_path, word_timestamps=True)
    words = [{"word_id": i, "word": w.word.strip(), "start_ms": int(w.start*1000), "end_ms": int(w.end*1000)}
             for i, w in enumerate(w for s in segments for w in s.words)]

    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    width, height = int(cap.get(3)), int(cap.get(4))
    cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")

    safe_zones, sec = [], 0
    while cap.isOpened():
        cap.set(cv2.CAP_PROP_POS_MSEC, sec * 1000)
        ret, frame = cap.read()
        if not ret: break
        faces = cascade.detectMultiScale(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), 1.2, 5)
        zone = "bottom-center"
        for (x, y, w, h) in faces:
            zone = "top-center" if (y + h/2)/height > 0.45 else ("middle-right" if (x + w/2)/width < 0.45 else "middle-left")
            break
        safe_zones.append({"time_ms": sec * 1000, "recommended_zone": zone})
        sec += 1
    cap.release()

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump({"video_path": video_path, "aspect_ratio": "9:16" if height > width else "16:9",
                   "resolution": {"width": width, "height": height, "fps": round(fps, 2)},
                   "duration_ms": sec * 1000, "words": words, "safe_zones": safe_zones}, f, indent=2)
    print(f"Saved {output_path} ({len(words)} words, {sec}s)")

if __name__ == "__main__":
    analyze(sys.argv[1])
