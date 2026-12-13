#!/usr/bin/env python3
"""Where is the face, moment by moment? Keeps the founder centred in a 9:16 Reel.

    python generator/tools/face_track.py <video> --out work/face.json
    python generator/tools/face_track.py <landscape recording> --crop-expr      # prints an ffmpeg crop filter

Samples the video every --step seconds (default 0.25), finds the largest face (OpenCV Haar cascade,
frontal, then profile as a fallback), fills gaps, then smooths the path so the "camera" follows the
head calmly instead of shaking with it (median, then an ease with a dead zone).

face.json (all values 0..1 of the frame, so they survive scaling):
    {"width": W, "height": H, "step": 0.25,
     "median": {"cx": .., "cy": .., "h": ..},          # whole take
     "track": [{"t": 0.0, "cx": .., "cy": .., "h": .., "found": true}, ...]}
build_edit.mjs reads it to centre the face in every layout (punch zoom origin, card-top face card).

--crop-expr prints the scale+crop filter for the 1080x1920 normaliser: scale to 1920 tall, then a
1080-wide window whose x follows the face (piecewise-linear in t, one key per second).
"""
import argparse
import json
import sys

import cv2
import numpy as np


def detect(frame, cascades):
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gray = cv2.equalizeHist(gray)
    H = gray.shape[0]
    for cas in cascades:
        faces = cas.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(H // 10, H // 10))
        if len(faces):
            x, y, w, h = max(faces, key=lambda f: f[2] * f[3])
            return x + w / 2, y + h / 2, h
    return None


def track(path, step):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        sys.exit(f"cannot open {path}")
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    dur = n / fps
    cascades = [cv2.CascadeClassifier(cv2.data.haarcascades + f) for f in
                ("haarcascade_frontalface_default.xml", "haarcascade_profileface.xml")]
    raw = []
    t = 0.0
    while t <= dur:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t * fps)))
        ok, frame = cap.read()
        if not ok:
            break
        f = detect(frame, cascades)
        raw.append((t, f))
        t = round(t + step, 4)
    cap.release()
    return W, H, raw


def smooth(W, H, raw):
    found = [(t, f) for t, f in raw if f]
    if not found:
        return None, []
    # fill gaps with the nearest detection
    ts = np.array([t for t, _ in found])
    filled = []
    for t, f in raw:
        if f is None:
            f = found[int(np.argmin(np.abs(ts - t)))][1]
            filled.append((t, f, False))
        else:
            filled.append((t, f, True))
    cx = np.array([f[0] / W for _, f, _ in filled]); cy = np.array([f[1] / H for _, f, _ in filled])
    hh = np.array([f[2] / H for _, f, _ in filled])
    # rolling median over ~1 s kills false detections
    k = 5
    def med(a):
        pad = np.pad(a, k // 2, mode="edge")
        return np.array([np.median(pad[i:i + k]) for i in range(len(a))])
    cx, cy, hh = med(cx), med(cy), med(hh)
    # calm camera: follow only when the face leaves a dead zone, then ease toward it
    def calm(a, dead=0.03, rate=0.45):
        out = [float(np.median(a[:8]))]  # start where the face mostly is in the first 2 s, not on frame 0
        for v in a[1:]:
            d = v - out[-1]
            out.append(out[-1] + (d - np.sign(d) * dead) * rate if abs(d) > dead else out[-1])
        return np.array(out)
    cx, cy = calm(cx), calm(cy, dead=0.04)
    trackl = [{"t": round(t, 3), "cx": round(float(a), 4), "cy": round(float(b), 4), "h": round(float(c), 4), "found": ok}
              for (t, _, ok), a, b, c in zip(filled, cx, cy, hh)]
    medn = {"cx": round(float(np.median(cx)), 4), "cy": round(float(np.median(cy)), 4), "h": round(float(np.median(hh)), 4)}
    return medn, trackl


def crop_expr(W, H, trackl, out_w=1080, out_h=1920):
    s = out_h / H
    SW = W * s  # scaled width
    keys = []
    for p in trackl:
        if not keys or p["t"] - keys[-1][0] >= 1.0 - 1e-6:
            x = min(max(p["cx"] * SW - out_w / 2, 0), SW - out_w)
            keys.append((p["t"], x))
    if len(keys) == 1:
        return f"scale=-2:{out_h},crop={out_w}:{out_h}:{int(keys[0][1])}:0"
    # piecewise-linear x(t), nested ifs (evaluated per frame by ffmpeg)
    expr = f"{keys[-1][1]:.1f}"
    for (t0, x0), (t1, x1) in reversed(list(zip(keys, keys[1:]))):
        expr = f"if(lt(t\\,{t1:.2f})\\,{x0:.1f}+({x1 - x0:.1f})*(t-{t0:.2f})/{t1 - t0:.2f}\\,{expr})"
    return f"scale=-2:{out_h},crop={out_w}:{out_h}:'trunc(({expr})/2)*2':0"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out")
    ap.add_argument("--step", type=float, default=0.25)
    ap.add_argument("--crop-expr", action="store_true", help="print the face-following ffmpeg scale+crop filter")
    a = ap.parse_args()
    W, H, raw = track(a.video, a.step)
    medn, trackl = smooth(W, H, raw)
    if medn is None:
        sys.exit("no face found: fall back to a fixed crop (face_frames.py)")
    hits = sum(p["found"] for p in trackl)
    if a.out:
        with open(a.out, "w", encoding="utf-8") as f:
            json.dump({"width": W, "height": H, "step": a.step, "median": medn, "track": trackl}, f)
        print(f"face.json: {hits}/{len(trackl)} samples with a face, median cx {medn['cx']} cy {medn['cy']} h {medn['h']}", file=sys.stderr)
    if a.crop_expr:
        if W <= H * 1080 / 1920 + 1:
            print("scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920")
        else:
            print(crop_expr(W, H, trackl))


if __name__ == "__main__":
    main()
