import {CX, CY, clamp} from './math';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const v3 = (x: number, y: number, z: number): Vec3 => ({x, y, z});
export const add3 = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.x + b.x,
  y: a.y + b.y,
  z: a.z + b.z,
});
export const sub3 = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});
export const scale3 = (a: Vec3, s: number): Vec3 => ({
  x: a.x * s,
  y: a.y * s,
  z: a.z * s,
});
export const dot3 = (a: Vec3, b: Vec3): number =>
  a.x * b.x + a.y * b.y + a.z * b.z;
export const cross3 = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
export const len3 = (a: Vec3): number => Math.hypot(a.x, a.y, a.z);
export const norm3 = (a: Vec3): Vec3 => {
  const l = len3(a) || 1;
  return {x: a.x / l, y: a.y / l, z: a.z / l};
};

export const rotX = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return {x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c};
};

export const rotY = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return {x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c};
};

export const rotZ = (p: Vec3, a: number): Vec3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return {x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z};
};

export const rotateEuler = (p: Vec3, rx: number, ry: number, rz: number): Vec3 =>
  rotZ(rotY(rotX(p, rx), ry), rz);

export interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  depth: number;
  visible: boolean;
}

/**
 * Projects a 3D point in camera space (camera at origin looking down +Z, or
 * with scene shifted by +camDist along +Z) onto 1920x1080 screen coordinates.
 */
export const projectPerspective = (
  p: Vec3,
  fov: number,
  camDist: number,
  cx = CX,
  cy = CY,
): ProjectedPoint => {
  const depth = p.z + camDist;
  if (depth <= 12) {
    return {x: cx, y: cy, scale: 0, depth, visible: false};
  }
  const scale = fov / depth;
  return {
    x: cx + p.x * scale,
    y: cy + p.y * scale,
    scale,
    depth,
    visible: true,
  };
};

export interface Mesh3D {
  vertices: Vec3[];
  faces: number[][];
}

export const createBoxMesh = (w: number, h: number, d: number): Mesh3D => {
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  const vertices: Vec3[] = [
    v3(-hw, -hh, -hd),
    v3(hw, -hh, -hd),
    v3(hw, hh, -hd),
    v3(-hw, hh, -hd),
    v3(-hw, -hh, hd),
    v3(hw, -hh, hd),
    v3(hw, hh, hd),
    v3(-hw, hh, hd),
  ];
  // Outward-facing winding (CCW when looking from outside in right-handed space where +Z is away)
  const faces: number[][] = [
    [0, 1, 2, 3], // front (-z)
    [5, 4, 7, 6], // back (+z)
    [4, 0, 3, 7], // left (-x)
    [1, 5, 6, 2], // right (+x)
    [4, 5, 1, 0], // top (-y)
    [3, 2, 6, 7], // bottom (+y)
  ];
  return {vertices, faces};
};

export const createPyramidMesh = (radius: number, height: number): Mesh3D => {
  const r = radius;
  const hTop = -height * 0.6;
  const hBot = height * 0.4;
  const vertices: Vec3[] = [
    v3(0, hTop, 0),
    v3(r, hBot, r),
    v3(-r, hBot, r),
    v3(-r, hBot, -r),
    v3(r, hBot, -r),
  ];
  const faces: number[][] = [
    [0, 4, 3],
    [0, 3, 2],
    [0, 2, 1],
    [0, 1, 4],
    [1, 2, 3, 4],
  ];
  return {vertices, faces};
};

export const createOctahedronMesh = (r: number): Mesh3D => {
  const vertices: Vec3[] = [
    v3(0, -r, 0),
    v3(r, 0, 0),
    v3(0, 0, r),
    v3(-r, 0, 0),
    v3(0, 0, -r),
    v3(0, r, 0),
  ];
  const faces: number[][] = [
    [0, 1, 4],
    [0, 4, 3],
    [0, 3, 2],
    [0, 2, 1],
    [5, 4, 1],
    [5, 3, 4],
    [5, 2, 3],
    [5, 1, 2],
  ];
  return {vertices, faces};
};

/**
 * Renders a 3D monochrome polyhedron with orthographic/mild-perspective projection
 * and physical Lambertian point-lighting from the central Sun at (lightPos).
 */
export const renderLitPolyhedron = (
  ctx: CanvasRenderingContext2D,
  mesh: Mesh3D,
  center: Vec3,
  rot: Vec3,
  lightPos: Vec3,
  opacity = 1,
) => {
  const worldVerts = mesh.vertices.map((vert) =>
    add3(rotateEuler(vert, rot.x, rot.y, rot.z), center),
  );

  // Camera sits at (CX, CY, -1400) looking along +Z
  const camPos = v3(CX, CY, -1400);

  const renderFaces: Array<{
    pts: Array<{x: number; y: number}>;
    depth: number;
    brightness: number;
  }> = [];

  for (const face of mesh.faces) {
    const verts = face.map((i) => worldVerts[i]);
    const e1 = sub3(verts[1], verts[0]);
    const e2 = sub3(verts[2], verts[0]);
    // Screen space has +Y down, +Z into screen; normal pointing outward:
    const n = norm3(cross3(e1, e2));

    // Centroid
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const p of verts) {
      cx += p.x;
      cy += p.y;
      cz += p.z;
    }
    const centroid = v3(cx / verts.length, cy / verts.length, cz / verts.length);

    // Ensure outward normal points away from object center
    const toFace = sub3(centroid, center);
    const outwardN = dot3(n, toFace) >= 0 ? n : scale3(n, -1);

    const viewDir = norm3(sub3(camPos, centroid));
    const facing = dot3(outwardN, viewDir);
    if (facing <= 0.01) continue;

    // Point light from central sun
    const lightDir = norm3(sub3(lightPos, centroid));
    const diffuse = Math.max(0, dot3(outwardN, lightDir));
    const halfVec = norm3(add3(lightDir, viewDir));
    const spec = Math.pow(Math.max(0, dot3(outwardN, halfVec)), 18);

    // Monochrome shading: deep shadow faces still softly visible (~16), bright faces blazing (~255)
    const brightness = clamp(18 + diffuse * 228 + spec * 55 + facing * 16, 14, 255);

    // Mild perspective projection relative to screen center
    const pts = verts.map((p) => {
      const k = 1400 / (1400 + p.z);
      return {x: CX + (p.x - CX) * k, y: CY + (p.y - CY) * k};
    });

    renderFaces.push({pts, depth: centroid.z, brightness});
  }

  // Painter's algorithm: farthest first (+Z is farther)
  renderFaces.sort((a, b) => b.depth - a.depth);

  ctx.save();
  ctx.globalAlpha = clamp(opacity, 0, 1);
  for (const rf of renderFaces) {
    const c = Math.round(rf.brightness);
    ctx.beginPath();
    rf.pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = `rgb(${c},${c},${c})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(${Math.min(255, c + 12)},${Math.min(255, c + 12)},${Math.min(255, c + 12)},0.7)`;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
  ctx.restore();
};

/**
 * Renders a 3D lit monochrome sphere illuminated by a point light toward (lightX, lightY).
 */
export const renderLitSphere = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  lightX: number,
  lightY: number,
  opacity = 1,
) => {
  const ang = Math.atan2(lightY - y, lightX - x);
  const hx = x + Math.cos(ang) * r * 0.48;
  const hy = y + Math.sin(ang) * r * 0.48;

  ctx.save();
  ctx.globalAlpha = clamp(opacity, 0, 1);

  // Subtle shadow glow halo behind sphere
  const grad = ctx.createRadialGradient(hx, hy, r * 0.08, x, y, r * 1.12);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(242,242,242,1)');
  grad.addColorStop(0.68, 'rgba(130,130,130,1)');
  grad.addColorStop(0.92, 'rgba(38,38,38,1)');
  grad.addColorStop(1, 'rgba(18,18,18,1)');

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Crisp bright rim toward sun
  ctx.beginPath();
  ctx.arc(x, y, r, ang - 0.9, ang + 0.9);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.restore();
};
