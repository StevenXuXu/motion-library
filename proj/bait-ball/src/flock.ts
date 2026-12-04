export type Vector = readonly [number, number, number];
export type Rule = 'separation' | 'alignment' | 'cohesion';

export const defaultParticleCount = 6000;
export const maximumParticleCount = 10000;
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

const step = 1 / 24;
const socialRadius = 0.57;
const socialRadiusSquared = socialRadius ** 2;
const cellCount = 36;
const totalCells = cellCount ** 3;
const cellIndex = (value: number) => clamp(Math.floor(value / socialRadius) + cellCount / 2, 1, cellCount - 2);
const hash = (x: number, y: number, z: number) => (z * cellCount + y) * cellCount + x;
const maxSamplesPerCell = 3;
const tau = 2 * Math.PI;

type State = {position: Float32Array; velocity: Float32Array; alarm: Float32Array};

export type LiveControls = {
  predator: (time: number) => Vector | null;
  predatorReach?: number;
  predatorForce?: number;
  separation: number;
  alignment: number;
  cohesion: number;
};

export const predatorAt = (time: number): Vector => {
  const strike = smooth(0.35, 4.2, time);
  const arc = smooth(3.2, 7.9, time);
  return [
    -6.9 + 5.85 * strike + 5.6 * arc,
    -0.64 + 0.37 * strike - 1.46 * arc + 2.75 * smooth(7.1, 9.4, time),
    1.2 + 0.44 * strike - 6.55 * arc,
  ];
};

class SchoolGrid {
  readonly starts = new Int32Array(totalCells + 1);
  readonly fish: Int32Array;
  private readonly next = new Int32Array(totalCells);
  private readonly cellOf: Int32Array;

  constructor(count: number) {
    this.cellOf = new Int32Array(count);
    this.fish = new Int32Array(count);
  }

  rebuild(position: Float32Array) {
    this.next.fill(0);
    for (let i = 0; i < this.fish.length; i++) {
      const offset = i * 3;
      const cell = hash(cellIndex(position[offset]), cellIndex(position[offset + 1]), cellIndex(position[offset + 2]));
      this.cellOf[i] = cell;
      this.next[cell]++;
    }
    let start = 0;
    for (let cell = 0; cell < totalCells; cell++) {
      this.starts[cell] = start;
      start += this.next[cell];
      this.next[cell] = this.starts[cell];
    }
    this.starts[totalCells] = start;
    for (let i = 0; i < this.fish.length; i++) {
      this.fish[this.next[this.cellOf[i]]++] = i;
    }
  }
}

export class Flock {
  private readonly states: State[] = [];
  private firstStep = 0;
  private readonly grid: SchoolGrid;
  private readonly cruise: Float32Array;
  private readonly beat: Float32Array;
  private readonly phase: Float32Array;
  private readonly separationRadius: number;

  constructor(readonly count: number, readonly seed: number, private readonly controls?: LiveControls) {
    const random = generator(seed);
    const position = new Float32Array(count * 3);
    const velocity = new Float32Array(count * 3);
    this.grid = new SchoolGrid(count);
    this.cruise = new Float32Array(count);
    this.beat = new Float32Array(count);
    this.phase = new Float32Array(count);
    this.separationRadius = clamp(0.22 * Math.cbrt(defaultParticleCount / count), 0.17, 0.36);

    for (let i = 0; i < count; i++) {
      const angle = random() * tau;
      const height = random() * 2 - 1;
      const ring = Math.sqrt(1 - height * height);
      const radius = Math.cbrt(random());
      const offset = i * 3;
      const x = Math.cos(angle) * ring * radius * 3.75 + 0.3;
      const y = height * radius * 1.29 + 0.31 * Math.sin(x);
      const z = Math.sin(angle) * ring * radius * 1.84;
      position[offset] = x;
      position[offset + 1] = y;
      position[offset + 2] = z;
      this.cruise[i] = mix(1.02, 1.75, random());
      this.beat[i] = mix(1.05, 2.35, random());
      this.phase[i] = random();

      const headingX = 0.68 + 0.94 * z + random() * 0.35;
      const headingY = 0.24 * Math.sin(x * 1.6) + (random() - 0.5) * 0.56;
      const headingZ = -0.37 * x + (random() - 0.5) * 0.9;
      const initialSpeed = this.cruise[i] / (Math.sqrt(headingX ** 2 + headingY ** 2 + headingZ ** 2) || 1);
      velocity[offset] = headingX * initialSpeed;
      velocity[offset + 1] = headingY * initialSpeed;
      velocity[offset + 2] = headingZ * initialSpeed;
    }

    this.states.push({position, velocity, alarm: new Float32Array(count)});
  }

  sample(seconds: number) {
    const sample = Math.max(this.firstStep, seconds / step);
    const index = Math.floor(sample);
    while (this.firstStep + this.states.length <= index + 1) this.advance();
    const offset = index - this.firstStep;
    return {before: this.states[offset], after: this.states[offset + 1], fraction: sample - index};
  }

  private advance() {
    const {position, velocity, alarm} = this.states[this.states.length - 1];
    const time = (this.firstStep + this.states.length - 1) * step;
    const nextPosition = new Float32Array(position.length);
    const nextVelocity = new Float32Array(velocity.length);
    const nextAlarm = new Float32Array(this.count);
    const socialAlarm = this.states[Math.max(0, this.states.length - 3)].alarm;
    const predator = this.controls ? this.controls.predator(time + 0.27) : predatorAt(time + 0.27);
    const [predX, predY, predZ] = predator ?? [100, 100, 100];
    const predatorReach = this.controls?.predatorReach ?? 1;
    const predatorForce = this.controls?.predatorForce ?? 1;
    const separationStrength = this.controls?.separation ?? 1;
    const alignmentStrength = this.controls?.alignment ?? 1;
    const cohesionStrength = this.controls?.cohesion ?? 1;

    // A soft filming volume and slow current keep the action in shot. Fish
    // have no assigned shell, center line, latitude or circular trajectory.
    const pack = smooth(1, 5.2, time);
    const swell = smooth(5.2, 7.4, time) * (1 - 0.62 * smooth(7.8, 10.4, time));
    const envelope = mix(3.45, 1.56, pack) + swell * 0.42;
    const centerX = 0.53 - 0.74 * smooth(4.9, 9.6, time);
    const centerY = Math.sin(time * 0.9) * 0.14;
    const centerZ = Math.sin(time * 0.66) * 0.25 * pack;
    const axisX = -0.31 + 0.22 * Math.sin(time * 0.71);
    const axisZ = 0.41 + 0.31 * Math.cos(time * 0.58);
    const separationSquared = this.separationRadius ** 2;
    const gridStarts = this.grid.starts;
    const gridFish = this.grid.fish;
    this.grid.rebuild(position);

    for (let i = 0; i < this.count; i++) {
      const at = i * 3;
      const x = position[at], y = position[at + 1], z = position[at + 2];
      const vx = velocity[at], vy = velocity[at + 1], vz = velocity[at + 2];
      const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
      const fx = vx / speed, fy = vy / speed, fz = vz / speed;

      let alignX = 0, alignY = 0, alignZ = 0, alignWeight = 0;
      let attractX = 0, attractY = 0, attractZ = 0, attractWeight = 0;
      let separateX = 0, separateY = 0, separateZ = 0;
      let nearest = separationSquared;
      let neighboringAlarm = 0;
      const cx = cellIndex(x), cy = cellIndex(y), cz = cellIndex(z);
      const nearMinX = cellIndex(x - this.separationRadius), nearMaxX = cellIndex(x + this.separationRadius);
      const nearMinY = cellIndex(y - this.separationRadius), nearMaxY = cellIndex(y + this.separationRadius);
      const nearMinZ = cellIndex(z - this.separationRadius), nearMaxZ = cellIndex(z + this.separationRadius);

      for (let gz = cz - 1; gz <= cz + 1; gz++) {
        for (let gy = cy - 1; gy <= cy + 1; gy++) {
          for (let gx = cx - 1; gx <= cx + 1; gx++) {
            const cell = hash(gx, gy, gz);
            const start = gridStarts[cell];
            const occupants = gridStarts[cell + 1] - start;
            if (!occupants) continue;

            // Separation visits every fish in cells overlapping the close zone.
            // Heading and attraction sample each occupied cell with a fixed budget.
            if (gx >= nearMinX && gx <= nearMaxX && gy >= nearMinY && gy <= nearMaxY && gz >= nearMinZ && gz <= nearMaxZ) {
              for (let slot = start; slot < start + occupants; slot++) {
                const other = gridFish[slot];
                if (other === i) continue;
                const j = other * 3;
                const dx = x - position[j], dy = y - position[j + 1], dz = z - position[j + 2];
                const distanceSquared = dx * dx + dy * dy + dz * dz;
                if (distanceSquared >= separationSquared) continue;
                const weight = (separationSquared - distanceSquared) / (distanceSquared + separationSquared * 0.14);
                separateX += dx * weight;
                separateY += dy * weight;
                separateZ += dz * weight;
                nearest = Math.min(nearest, distanceSquared);
                neighboringAlarm = Math.max(neighboringAlarm, socialAlarm[other]);
              }
            }

            const samples = Math.min(occupants, maxSamplesPerCell);
            const phase = ((i * 31 + cell * 13) % 19) / 19;
            for (let sample = 0; sample < samples; sample++) {
              const other = gridFish[start + Math.floor((sample + phase) * occupants / samples)];
              if (other === i) continue;
              const j = other * 3;
              const dx = position[j] - x, dy = position[j + 1] - y, dz = position[j + 2] - z;
              const distanceSquared = dx * dx + dy * dy + dz * dz;
              if (distanceSquared >= socialRadiusSquared) continue;
              const forward = dx * fx + dy * fy + dz * fz;
              if (forward < 0 && forward * forward > distanceSquared * 0.42) continue;

              neighboringAlarm = Math.max(neighboringAlarm, socialAlarm[other] * 0.86);
              const reach = 1 - distanceSquared / socialRadiusSquared;
              const match = reach * reach;
              const attract = reach - match;
              const ovx = velocity[j], ovy = velocity[j + 1], ovz = velocity[j + 2];
              const orientationWeight = match / Math.sqrt(ovx * ovx + ovy * ovy + ovz * ovz);
              alignX += ovx * orientationWeight;
              alignY += ovy * orientationWeight;
              alignZ += ovz * orientationWeight;
              alignWeight += match;
              attractX += dx * attract;
              attractY += dy * attract;
              attractZ += dz * attract;
              attractWeight += attract;
            }
          }
        }
      }

      const awayX = x - predX, awayY = y - predY, awayZ = z - predZ;
      const predDistance = Math.sqrt(awayX * awayX + awayY * awayY + awayZ * awayZ) + 0.0001;
      const predRange = (1.22 + this.phase[i] * 0.48) * predatorReach;
      const seesPredator = (-awayX * fx - awayY * fy - awayZ * fz) / predDistance;
      const directAlarm = (1 - smooth(0.38, predRange, predDistance)) * mix(0.38, 1, smooth(-0.65, 0.1, seesPredator));
      // Use a delayed snapshot for social response, so a startle takes time to
      // spread and loses strength across hops once the predator moves away.
      const arousal = Math.max(alarm[i] * 0.91, mix(alarm[i], directAlarm, 0.44), neighboringAlarm * 0.82);
      nextAlarm[i] = arousal;

      const rx = x - centerX, ry = y - centerY, rz = z - centerZ;
      const distance = Math.sqrt(rx * rx + ry * ry + rz * rz) + 0.0001;
      const inward = clamp((distance - envelope) * 2.7, 0, 3.8) / distance;
      const avoidance = directAlarm * 6.9 * predatorForce / predDistance;
      const avoidCrowd = (1 - nearest / separationSquared) * 0.65;
      const alignment = (1.85 - avoidCrowd) * alignmentStrength / Math.max(alignWeight, 0.8);
      const attraction = mix(1.7, 3.15, pack) * (1 - avoidCrowd) * cohesionStrength / Math.max(attractWeight, 0.65);
      const current = mix(0.29, 0.88, pack) / Math.max(1, distance);
      const separation = mix(0.88, 1.7, avoidCrowd) * separationStrength;
      // Correlated changes in the current bend nearby trajectories together.
      const ripple = 0.38 * Math.sin(rx * 1.4 + rz * 1.2 - time * 1.8) + 0.13 * Math.sin(time * 5 + this.phase[i] * tau);
      const steerX = fx * 0.55 + alignX * alignment + attractX * attraction + separateX * separation
        - rx * inward + awayX * avoidance + current * (rz - axisZ * ry);
      const steerY = fy * 0.55 + alignY * alignment + attractY * attraction + separateY * separation
        - ry * inward + awayY * avoidance + current * (axisZ * rx - axisX * rz) + ripple;
      const steerZ = fz * 0.55 + alignZ * alignment + attractZ * attraction + separateZ * separation
        - rz * inward + awayZ * avoidance + current * (axisX * ry - rx);

      // Move along the heading's tangent plane and limit the angular step.
      const dot = fx * steerX + fy * steerY + fz * steerZ;
      const tx = steerX - fx * dot, ty = steerY - fy * dot, tz = steerZ - fz * dot;
      const turnRate = 1.9 + arousal * 3.25 + avoidCrowd * 0.8;
      const turn = Math.min(0.1, step * turnRate / Math.max(1, Math.sqrt(tx * tx + ty * ty + tz * tz)));
      const ux = fx + turn * tx, uy = fy + turn * ty, uz = fz + turn * tz;

      const cycle = time * this.beat[i] + this.phase[i];
      const burst = Math.exp(-6.8 * (cycle - Math.floor(cycle)));
      const targetSpeed = this.cruise[i] * (0.77 + 0.7 * burst) + 1.23 * arousal;
      const nextSpeed = mix(speed, targetSpeed, targetSpeed > speed ? 0.34 : 0.084);
      const velocityScale = nextSpeed / Math.sqrt(ux * ux + uy * uy + uz * uz);
      nextVelocity[at] = ux * velocityScale;
      nextVelocity[at + 1] = uy * velocityScale;
      nextVelocity[at + 2] = uz * velocityScale;
      nextPosition[at] = x + nextVelocity[at] * step;
      nextPosition[at + 1] = y + nextVelocity[at + 1] * step;
      nextPosition[at + 2] = z + nextVelocity[at + 2] * step;
    }
    this.states.push({position: nextPosition, velocity: nextVelocity, alarm: nextAlarm});
    // A live session needs only recent frames for the trails and alarm delay.
    if (this.controls && this.states.length > 32) {
      this.states.shift();
      this.firstStep++;
    }
  }
}
