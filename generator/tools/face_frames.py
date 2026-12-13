#!/usr/bin/env python3
"""Where is the face? Pick the 9:16 crop before normalising a landscape (or odd) recording.

    python generator/tools/face_frames.py <recording> [--out face.jpg]

Writes 3 frames (20/50/80 % in) side by side, scaled to 1920 px tall like the normaliser does, with
the 1080-wide 9:16 crop window drawn at the centre (white) and with yellow guide lines every 10 % of
the width labelled with the crop_x that centres the window on that line. Read it, then pass that
crop_x to the normaliser (modal_edit.py --crop-x N, or crop=1080:1920:N:0 in step 1).
For portrait recordings it draws 25/50/75 % height lines instead (where the face sits).

Idea from TakeOff-Team/claude-shortform-video-editor (tools/face_frames.sh, MIT), extended for crops.
"""
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path


def probe(p, entry):
    return subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", entry, "-of", "csv=p=0", str(p)],
                          capture_output=True, text=True).stdout.strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("media")
    ap.add_argument("--out", default="face.jpg")
    a = ap.parse_args()
    dur = float(probe(a.media, "format=duration") or subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.media], capture_output=True, text=True).stdout)
    with tempfile.TemporaryDirectory() as td:
        # one autorotated frame to learn the displayed size
        f0 = Path(td) / "probe.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "0.5", "-i", a.media, "-frames:v", "1", str(f0)], check=True)
        w, h = map(int, probe(f0, "stream=width,height").split(","))
        landscape = w * 16 > h * 9
        if landscape:
            sw = round(w * 1920 / h)  # width after scaling to 1920 tall
            centre = (sw - 1080) // 2
            draw = [f"drawbox=x={centre}:y=0:w=1080:h=1920:color=white@0.9:t=8"]
            for i in range(1, 10):
                x = sw * i // 10
                cx = max(0, min(sw - 1080, x - 540))
                draw.append(f"drawbox=x={x - 3}:y=0:w=6:h=1920:color=yellow@0.9:t=fill")
                draw.append(f"drawtext=text='{cx}':x={x + 8}:y=40:fontsize=48:fontcolor=yellow:box=1:boxcolor=black@0.6")
            vf = f"scale={sw}:1920," + ",".join(draw) + ",scale=-2:640"
        else:
            vf = ("scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
                  + ",".join(f"drawbox=x=0:y={y}:w=1080:h=6:color=red@0.9:t=fill" for y in (480, 960, 1440)) + ",scale=-2:640")
        frames = []
        for i, f in enumerate((0.2, 0.5, 0.8)):
            p = Path(td) / f"{i}.png"
            r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{dur * f:.2f}", "-i", a.media, "-frames:v", "1", "-vf", vf, str(p)],
                               capture_output=True, text=True)
            if r.returncode != 0:  # ffmpeg without drawtext: lines only
                vf2 = ",".join(x for x in vf.split(",") if not x.startswith("drawtext"))
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{dur * f:.2f}", "-i", a.media, "-frames:v", "1", "-vf", vf2, str(p)], check=True)
            frames.append(p)
        args = sum((["-i", str(p)] for p in frames), [])
        subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", "vstack=inputs=3" if landscape else "hstack=inputs=3", a.out], check=True)
    print(f"{a.out}: " + ("landscape - yellow lines are labelled with the crop_x that centres the face on them; white box = centre crop"
                          if landscape else "portrait - red lines at 25/50/75 % height"))


if __name__ == "__main__":
    sys.exit(main())
