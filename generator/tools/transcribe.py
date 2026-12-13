#!/usr/bin/env python3
"""
transcribe.py - word-timed transcript of a recording, with faster-whisper.

  python transcribe.py work/talking-head.mp4 --language en --out work/transcript.json
  python transcribe.py output/final.mp4 --language ro --model small --out output/checks/final-transcript.json

Writes a list of words: [{"text": "Stop", "start": 0.52, "end": 0.81, "p": 0.98}, ...]
`--prompt` passes words the model should expect (brand names, the script itself), which
stops it mishearing them. Runs on CPU (int8); the model downloads on first use.
Needs: pip install faster-whisper
"""

import argparse
import json
import sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("media")
    ap.add_argument("--language", default=None, help="en, ro, ... (default: detect)")
    ap.add_argument("--model", default="small", help="tiny, base, small, medium, large-v3")
    ap.add_argument("--prompt", default=None, help="text the speech is expected to contain")
    ap.add_argument("--prompt-file", default=None, help="a script JSON: its spoken lines become the prompt")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("transcribe: faster-whisper is missing. Install it: pip install faster-whisper")

    prompt = a.prompt
    if a.prompt_file:
        sc = json.load(open(a.prompt_file, encoding="utf-8"))
        prompt = " ".join(b["spoken"] for b in sc.get("beats", []))[:800]

    # Decode with ffmpeg rather than faster-whisper's own PyAV reader, which breaks across
    # PyAV versions: 16 kHz mono float32 is what the model takes.
    import subprocess
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.media, "-vn", "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32)

    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    # vad_filter is off on purpose: it would hide the pauses cutlist.py needs to see,
    # and it can swallow a quiet first word.
    segments, info = model.transcribe(audio, language=a.language, word_timestamps=True,
                                      initial_prompt=prompt, vad_filter=False,
                                      condition_on_previous_text=False)
    words = []
    for s in segments:
        for w in s.words or []:
            words.append({"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3),
                          "p": round(w.probability, 3)})
    json.dump(words, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"transcribe: {len(words)} words, language {info.language}, {info.duration:.1f} s -> {a.out}", file=sys.stderr)


if __name__ == "__main__":
    main()
