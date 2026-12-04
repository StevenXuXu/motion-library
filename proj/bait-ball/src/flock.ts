export type Vector = readonly [number, number, number];
export type Rule = 'separation' | 'alignment' | 'cohesion';

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const smooth = (start: number, end: number, value: number) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

export const generator = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};

const step = 1 / 15;
const cellSize = 0.82;
const cellCount = 28;
const cellIndex = (value: number) => clamp(Math.floor(value / cellSize) + 14, 1, cellCount - 2);
const hash = (x: number, y: number, z: number) => (z * cellCount + y) * cellCount + x;
const axis: Vector = [-0.179, 0.895, 0.403];

export const predatorAt = (time: number): Vector => [
  mix(-7.3, 5, smooth(0.65, 8.6, time)),
  -0.43 + Math.sin(time * 0.8) * 0.37,
  mix(1.6, -4.8, smooth(2.1, 7.8, time)),
];

type State = {position: Float32Array; velocity: Float32Array};

export class Flock {
  private readonly states: State[] = [];
  private readonly head = new Int32Array(cellCount ** 3);
  private readonly next: Int32Array;
  private readonly radius: Float32Array;
  private readonly latitude: Float32Array;

  constructor(readonly count: number, readonly seed: number) {
    const random = generator(seed);
    const position = new Float32Array(count * 3);
    const velocity = new Float32Array(count * 3);
    this.next = new Int32Array(count);
    this.radius = new Float32Array(count);
    this.latitude = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const height = random() * 2 - 1;
      const ring = Math.sqrt(1 - height * height);
      const radius = Math.cbrt(random());
      const offset = i * 3;
      position[offset] = Math.cos(angle) * ring * radius * 4.55 + 0.48;
      position[offset + 1] = height * radius * 2.15;
      position[offset + 2] = Math.sin(angle) * ring * radius * 2.7;
      velocity[offset] = 0.4 + random() * 1.25;
      velocity[offset + 1] = (random() - 0.5) * 1.05;
      velocity[offset + 2] = (random() - 0.5) * 1.1;
      this.radius[i] = 1.89 * (0.4 + 0.6 * Math.cbrt(random()));
      this.latitude[i] = this.radius[i] * (0.91 * height);
    }

    this.states.push({position, velocity});
  }

  sample(seconds: number) {
    const sample = Math.max(0, seconds) / step;
    const index = Math.floor(sample);
    while (this.states.length <= index + 1) this.advance();
    return {before: this.states[index], after: this.states[index + 1], fraction: sample - index};
  }

  private advance() {
    const {position, velocity} = this.states[this.states.length - 1];
    const time = (this.states.length - 1) * step;
    const nextPosition = new Float32Array(position.length);
    const nextVelocity = new Float32Array(velocity.length);
    const pressure = smooth(0.68, 4.9, time);
    const formation = smooth(2.9, 6.5, time);
    const [predX, predY, predZ] = predatorAt(time);
    const centerX = 0.67 - 0.58 * smooth(6.1, 10.5, time);
    this.head.fill(-1);

    for (let i = 0; i < this.count; i++) {
      const at = i * 3;
      const cell = hash(cellIndex(position[at]), cellIndex(position[at + 1]), cellIndex(position[at + 2]));
      this.next[i] = this.head[cell];
      this.head[cell] = i;
    }

    for (let i = 0; i < this.count; i++) {
      const at = i * 3;
      const x = position[at], y = position[at + 1], z = position[at + 2];
      const vx = velocity[at], vy = velocity[at + 1], vz = velocity[at + 2];
      const cx = cellIndex(x), cy = cellIndex(y), cz = cellIndex(z);
      let alignX = 0, alignY = 0, alignZ = 0;
      let cohesionX = 0, cohesionY = 0, cohesionZ = 0;
      let separationX = 0, separationY = 0, separationZ = 0;
      let neighbors = 0;

      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            for (let j = this.head[hash(cx + dx, cy + dy, cz + dz)]; j !== -1; j = this.next[j]) {
              const other = j * 3;
              const rx = position[other] - x, ry = position[other + 1] - y, rz = position[other + 2] - z;
              const distance = rx * rx + ry * ry + rz * rz;
              if (distance > 0.66 || distance < 0.00001) continue;
              neighbors++;
              alignX += velocity[other];
              alignY += velocity[other + 1];
              alignZ += velocity[other + 2];
              cohesionX += rx;
              cohesionY += ry;
              cohesionZ += rz;
              if (distance < 0.059) {
                const repel = 0.07 / (distance + 0.012);
                separationX -= rx * repel;
                separationY -= ry * repel;
                separationZ -= rz * repel;
              }
            }
          }
        }
      }

      const divisor = Math.max(neighbors, 1);
      let ax = separationX * 0.85 + 1.15 * (alignX - neighbors * vx) / divisor + 1.3 * cohesionX / divisor;
      let ay = separationY * 0.85 + 1.15 * (alignY - neighbors * vy) / divisor + 1.3 * cohesionY / divisor;
      let az = separationZ * 0.85 + 1.15 * (alignZ - neighbors * vz) / divisor + 1.3 * cohesionZ / divisor;

      // A passing predator repels nearby particles. The art-directed current contracts
      // the group and supplies a tangential drift to keep the bait ball rolling.
      const relX = x - centerX, relY = y, relZ = z;
      const radial = Math.hypot(relX, relY, relZ) + 0.001;
      const targetRadius = mix(2.2 + this.radius[i] * 0.72, this.radius[i], pressure);
      const pull = (targetRadius - radial) * mix(0.37, 7.1, pressure) / radial;
      const [axisX, axisY, axisZ] = axis;
      const altitude = relX * axisX + relY * axisY + relZ * axisZ;
      const latitudeForce = formation * 6.1 * (this.latitude[i] - altitude);
      const speed = 0.84 + (i % 13) * 0.024 + Math.sin(time * 0.8 + altitude * 2.3) * 0.13;
      const orbit = formation * 3.1;
      const centripetal = formation * speed ** 2;
      const wave = time * 1.9 + i * 0.618;
      const awayX = x - predX, awayY = y - predY, awayZ = z - predZ;
      const away = Math.hypot(awayX, awayY, awayZ) + 0.02;
      const flee = (1 - smooth(0.25, 2.15, away)) * 7.4 / away;

      ax += pull * relX + flee * awayX + Math.sin(wave) * 0.32;
      ay += pull * relY + flee * awayY + Math.cos(wave) * 0.34;
      az += pull * relZ + flee * awayZ + Math.sin(wave * 0.81) * 0.31;
      ax += orbit * (speed * (axisY * relZ - axisZ * relY) - vx) - centripetal * (relX - altitude * axisX) + latitudeForce * axisX;
      ay += orbit * (speed * (axisZ * relX - axisX * relZ) - vy) - centripetal * (relY - altitude * axisY) + latitudeForce * axisY;
      az += orbit * (speed * (axisX * relY - axisY * relX) - vz) - centripetal * (relZ - altitude * axisZ) + latitudeForce * axisZ;

      const drag = mix(0.67, 0.14, formation);
      const ux = vx + (ax - drag * vx) * step;
      const uy = vy + (ay - drag * vy) * step;
      const uz = vz + (az - drag * vz) * step;
      const limit = Math.max(1, Math.hypot(ux, uy, uz) / 4.2);
      nextVelocity[at] = ux / limit;
      nextVelocity[at + 1] = uy / limit;
      nextVelocity[at + 2] = uz / limit;
      nextPosition[at] = x + nextVelocity[at] * step;
      nextPosition[at + 1] = y + nextVelocity[at + 1] * step;
      nextPosition[at + 2] = z + nextVelocity[at + 2] * step;
    }
    this.states.push({position: nextPosition, velocity: nextVelocity});
  }
}
