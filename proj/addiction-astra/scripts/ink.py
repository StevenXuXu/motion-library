"""Separate ink and paint in a drawing and fit editable, resolution-independent paths."""
import cv2 as cv
import numpy as np

cv.setNumThreads(1)


def hex_color(rgb):
    return '#' + bytes(np.clip(np.rint(rgb), 0, 255).astype('uint8')).hex()


def fit_paint(x, y, rgb, bounds, low_light):
    """Try a solid, a linear ramp, then a bivariate gradient for airbrushed paint."""
    mean = np.mean(rgb, axis=0)
    if len(x) < 24 or np.std(rgb, axis=0).max() < (1.8 if low_light else 5):
        return hex_color(mean)
    left, top, w, h = bounds
    x = 2 * (x - left) / w - 1
    y = 2 * (y - top) / h - 1
    terms = [np.ones_like(x), x, y, x*x, x*y, y*y, x**3, x*x*y, x*y*y, y**3]
    for n in (3, 6, 10):
        a = np.array(terms[:n]).T
        b = np.linalg.solve(a.T @ a + np.eye(n)*len(x)*0.00006, a.T @ rgb)
        err = np.abs(a @ b - rgb).mean()
        if err < (1.5 if low_light else 3.8) or len(x) < 80:
            break
    if n == 3:
        # Project the colour change onto the dominant spatial direction.
        _, axes = np.linalg.eigh(b[1:] @ b[1:].T)
        direction = axes[:, -1]
        if np.linalg.norm(b[1:].T @ axes[:, 0]) < 7:
            radius = np.abs(direction).sum()
            start = b[0] - radius * (direction @ b[1:])
            end = b[0] + radius * (direction @ b[1:])
            if min(*start, *end) >= -9 and max(*start, *end) <= 264:
                if np.abs(start-end).max() < (4 if low_light else 13):
                    return hex_color(mean)
                d = 2 * direction / [w, h]
                offset = radius * d / (d @ d)
                mid = np.array([left+w/2, top+h/2])
                return [*np.rint(np.r_[mid-offset, mid+offset]).astype(int).tolist(),
                        hex_color(start), hex_color(end)]
    return [*bounds, np.rint(b).astype(int).ravel().tolist()]


def outline(mask, ox=0, oy=0, ink=False):
    contours, _ = cv.findContours(mask, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE)
    paths = []
    for contour in contours:
        size = cv.arcLength(contour, True)
        if size < (13 if ink else 9):
            continue
        eps = (0.9 if ink else 1.45) if size > 150 else .82
        pts = cv.approxPolyDP(contour, eps, True).reshape(-1, 2) + [ox, oy]
        if len(pts) > 2:
            paths.append('M' + ' '.join(map(str, pts.flatten().tolist())) + 'Z')
    return ''.join(paths)


def regions(image, threshold, low_light):
    # Plateaus separated by ink, chroma edges or a sharp change in brightness.
    sm = cv.GaussianBlur(image, (5, 5), 1.05)
    delta = cv.subtract(cv.dilate(sm, None), cv.erode(sm, None))
    r, g, b = cv.split(delta)
    edge = cv.max(cv.max(r, g), b)
    interior = cv.compare(edge, threshold, cv.CMP_LT)
    if low_light:
        # In the dark a shadow can join several disjoint blue walls.
        # Separate broad bands of value before estimating each gradient.
        value = cv.GaussianBlur(sm.max(axis=2), (13, 13), 3)
        band = np.digitize(value, [7, 17, 29, 46, 72, 108, 150]).astype('uint8')
        # Preserve the smooth roll-off on the distant hills.
        sky = (np.arange(value.shape[1]) < 500) | (np.arange(value.shape[1]) >= 1420)
        band[:, sky] = value[:, sky] // 6 + 10
        interior[cv.dilate(band, None) != cv.erode(band, None)] = 0
    _, labels, stats, _ = cv.connectedComponentsWithStats(interior)
    keep = stats[:, 4] >= 20
    keep[0] = False
    seeds = keep[labels]
    # Restore the area underneath the outlines by extending each patch to
    # the medial axis of the adjacent edges.
    _, grown = cv.distanceTransformWithLabels((~seeds).astype('uint8'), cv.DIST_L2, 5)
    mapping = np.zeros(grown.max()+1, dtype='int32')
    mapping[grown[seeds]] = labels[seeds]
    return labels, mapping[grown], stats, keep


def separate(image, threshold=25, line_threshold=44, low_light=False):
    labels, grown, stats, keep = regions(image, threshold, low_light)
    height, width = labels.shape
    patches = []
    for i in np.argsort(-stats[:, 4]):
        if not keep[i]:
            continue
        x, y, w, h, area = map(int, stats[i])
        x0, y0 = max(0, x-32), max(0, y-32)
        x1, y1 = min(width, x+w+32), min(height, y+h+32)
        mask = cv.compare(grown[y0:y1, x0:x1], int(i), cv.CMP_EQ)
        path = outline(mask, x0, y0)
        if not path:
            continue
        # Sample only the interior. Avoid mixing the ink colour into a fill.
        step = max(1, int((area / 4000) ** .5))
        sy, sx = np.where(labels[y:y+h:step, x:x+w:step] == i)
        sx, sy = x+sx*step, y+sy*step
        rgb = image[sy, sx].astype('float64')
        paint = fit_paint(sx, sy, rgb, [x, y, w, h], low_light)
        patches.append([paint, path])
    # Black hat at pen width keeps internal details even on an open contour.
    gray = cv.cvtColor(image, cv.COLOR_RGB2GRAY)
    kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, (9, 9))
    detail = cv.morphologyEx(gray, cv.MORPH_BLACKHAT, kernel)
    pen = outline(cv.compare(detail, line_threshold, cv.CMP_GT), ink=True)
    return patches, pen
