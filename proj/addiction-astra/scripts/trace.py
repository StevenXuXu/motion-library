"""Compile the hand-drawn exposures into fills, contour paths and accents.

Run with an MP4 argument. Requires ffmpeg, opencv-python-headless and numpy.
No footage, colour bitmaps or image sequences are required by the player.
"""
import json
import subprocess
import sys
from pathlib import Path

import cv2 as cv
import numpy as np
from ink import separate, outline

DEST = Path(__file__).resolve().parents[1] / 'src/drawings'
SHOTS = {
    'cascade': (97, 164), 'flip': (190, 214), 'match': (264, 278),
    'night': (352, 413), 'fall': (468, 552), 'tunnel': (571, 694),
    'signs': (694, 818), 'orbit': (849, 902), 'spiral': (902, 936),
    'burst': (936, 978), 'flashes': (978, 1038),
}
# Only the moving arm is traced in the two closing shots.
REACH = [1105,1107,1109,1111,1112,1114,1115,1116,1117,1119,1122,1123,1126,
         1230,1231,1233,1235,1236,1238,1241,1242,1244,1247,1258,1259,1261,1263,1266,1267,1270]
HAND = [1272,1273,1274,1275,1276,1279,1280,1283,1285,1286,1288,1289,1290,
        1308,1309,1310,1311,1312,1313,1315,1317,1320,1326,1328,1329,1332,1333,1335,
        1338,1343,1345,1357,1360,1361,1362,1363,1364]


def hand(image, close):
    x, y = (524, 444) if close else (715, 448)
    crop = image[y:798, x:1150]
    red = cv.inRange(crop, (136, 0, 0), (255, 165, 110))
    red = cv.morphologyEx(red, cv.MORPH_CLOSE, cv.getStructuringElement(cv.MORPH_ELLIPSE, (5, 5)))
    hull = max(cv.findContours(red, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)[0], key=cv.contourArea)
    red[:] = 0
    cv.fillPoly(red, [hull], 255)
    if close:
        lines = cv.compare(crop[:, :, 0], 158, cv.CMP_LT)
    else:
        # At this scale thin creases keep much of the colour of the hand.
        gray = cv.cvtColor(crop, cv.COLOR_RGB2GRAY)
        kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, (19, 19))
        detail = cv.morphologyEx(gray, cv.MORPH_BLACKHAT, kernel)
        lines = cv.compare(detail, 36, cv.CMP_GT)
        lines[:, :155] = 0  # Keep only the hand, omit the elbow.
    nails = cv.bitwise_and(cv.erode(red, None), lines)
    smooth = cv.GaussianBlur(red, (9, 9), 1.9)
    return outline(cv.compare(smooth, 120, cv.CMP_GT), x, y), outline(nails, x, y, True)


def highlights(image, channel, contrast, size=7):
    kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, (size, size))
    gloss = cv.morphologyEx(image[:, :, channel], cv.MORPH_TOPHAT, kernel)
    return outline(cv.compare(gloss, contrast, cv.CMP_GT), ink=True)


def spotlight(image, frame):
    if 798 <= frame <= 811 or 849 <= frame <= 873 or 882 <= frame <= 891:
        mask = cv.inRange(image, (192, 185, 170), (255, 255, 255))
        _, _, stats, pts = cv.connectedComponentsWithStats(mask)
        for i in 1 + np.argsort(-stats[1:, 4]):
            x, y = pts[i]
            if 798 <= frame <= 811:
                if x < 1140 or y > 610:
                    continue
            elif not (785 < x < 1050 and 320 < y < 615):
                continue
            if stats[i, 4] >= 25:
                return [round(x), round(y)]
    return []


def cel(frame, image):
    dark = 352 <= frame < 413
    backlit = 493 <= frame < 552
    orbit = 849 <= frame < 902
    threshold = 10 if dark else 19 if backlit or orbit else 24
    if 936 <= frame < 978:
        # Adjacent rays can have the same brightness and differ only in hue.
        threshold = 7
    elif 978 <= frame < 1029:
        threshold = 13
    paint_image = image
    if 849 <= frame <= 891:
        # Isolate the moving black strips from the falloff of the blue light.
        r, g, b = cv.split(image)
        blue = (b > 19) & (r < 18) & (g < b*.58)
        paint_image = image.copy()
        paint_image[cv.medianBlur(blue.astype("uint8"), 5) > 0] = (0, 63, 255)
    patches, pen = separate(paint_image, threshold, 23 if frame < 415 else 36, low_light=dark)
    glow = ''
    if dark:
        glow = highlights(image, 2, 27)
    elif backlit:
        glow = highlights(image, 0, 37)
    elif 468 <= frame < 493:
        glow = highlights(image, 1, 56, 13)
    elif frame >= 1029:
        glow = highlights(image, 1, 42)
    return [patches, pen, glow, spotlight(image, frame)]


def frames(source):
    args = ['ffmpeg', '-loglevel', 'error', '-i', source, '-vf',
            'scale=in_color_matrix=bt709,format=rgb24', '-fps_mode', 'passthrough',
            '-f', 'rawvideo', '-']
    with subprocess.Popen(args, stdout=subprocess.PIPE) as pipe:
        while data := pipe.stdout.read(1920 * 1080 * 3):
            yield np.frombuffer(data, 'uint8').reshape(1080, 1920, 3)
        if pipe.wait():
            raise RuntimeError('Could not decode the reference')


def write(name, values):
    path = DEST / (name + '.json')
    lines = [f'"{t}":' + json.dumps(v, separators=(',', ':')) for t, v in values.items()]
    path.write_text('{\n' + ',\n'.join(lines) + '\n}\n')
    print(name, len(values), path.stat().st_size, flush=True)


def compile_art(source):
    DEST.mkdir(exist_ok=True)
    arms, hands = {}, {}
    frame = -1
    for frame, image in enumerate(source):
        if frame in REACH:
            arms[frame] = hand(image, False)
        if frame in HAND:
            hands[frame] = hand(image, True)
        for name, (start, end) in SHOTS.items():
            if start <= frame < end:
                small = cv.resize(image, (320, 180), interpolation=cv.INTER_AREA)
                if frame == start:
                    keys = {}
                # Repeated exposures have small AVC noise but no pose change.
                if frame == start or cv.absdiff(small, previous).mean() > .18:
                    keys[frame] = cel(frame, image)
                    previous = small
                if frame == end - 1:
                    write(name, keys)
    if frame != 1402:
        raise ValueError('Expected exactly 1403 frames')
    write('reach', arms)
    write('hand', hands)


if __name__ == '__main__':
    compile_art(frames(sys.argv[1]))
