import {drawLightShafts, drawSchool, haze, projectCamera} from '../src/drawing';
import {clamp, defaultParticleCount, Flock, generator, mix, smooth, type LiveControls, type Vector} from '../src/flock';

const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = get<HTMLCanvasElement>('school');
const context = canvas.getContext('2d', {alpha: false});
const axes = ['x', 'y', 'z'] as const;
type Axis = 0 | 1 | 2;
type AxisHandle = {x: number; y: number; length: number; unitsPerPixel: number};
type ProjectPoint = ReturnType<ReturnType<typeof projectCamera>>;

function offsetAxis(point: Vector, axis: Axis, distance: number): Vector {
  const moved: [number, number, number] = [...point];
  moved[axis] += distance;
  return moved;
}

if (context) {
  start(context);
} else {
  get('state-label').textContent = '浏览器无法启动画布';
}

function start(ctx: CanvasRenderingContext2D) {
  const viewport = get('viewport');
  const scene = get('scene');
  const lure = get('lure-controls');
  const ball = get<HTMLButtonElement>('ball');
  const ballHint = get('ball-hint');
  const axisButtons = axes.map((axis) => get<HTMLButtonElement>(`axis-${axis}`));
  const countInput = get<HTMLInputElement>('count');
  const speedInput = get<HTMLInputElement>('speed');
  const predatorSwitch = get<HTMLInputElement>('predator');
  const trailSwitch = get<HTMLInputElement>('trails');
  const orbitSwitch = get<HTMLInputElement>('orbit');
  const pauseButton = get<HTMLButtonElement>('pause');
  const playLabel = get('play-label');
  const playIcon = get('play-icon');
  const expandButton = get<HTMLButtonElement>('expand');
  const stateLight = get('state-light');
  const stateLabel = get('state-label');
  const liveCount = get<HTMLOutputElement>('live-count');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const formatter = new Intl.NumberFormat('zh-CN');
  const initialCamera = {yaw: -0.36, pitch: 0.18, zoom: 1};
  const ballHome: Vector = [-2.55, -0.28, 0.25];
  const camera = {...initialCamera};
  const rules = ['separation', 'alignment', 'cohesion'] as const;
  const ranges = [countInput, speedInput, ...rules.map((rule) => get<HTMLInputElement>(rule))];
  const screenDirections = Array.from({length: 8}, (_, index) => index * Math.PI / 4);

  let paused = reducedMotion.matches;
  let width = 1;
  let height = 1;
  let clock = 0;
  let lastFrame = 0;
  let lastPaint = -100;
  let needsPaint = true;
  let patrolStart = 0;
  let manualPoint = ballHome;
  let axisHandles: AxisHandle[] = [];
  let ballDrag: {id: number; axis: Axis; x: number; y: number; point: Vector; handle: AxisHandle} | null = null;
  let hoveringLure = false;
  let touchingLure = false;
  let lastInteraction = -Infinity;
  let wake: {point: Vector; at: number}[] = [];
  let activePointer: {id: number; x: number; y: number; travelled: number} | null = null;

  const controls: LiveControls = {
    predator: ballPosition,
    predatorReach: 1.28, predatorForce: 1.4,
    separation: 1, alignment: 1, cohesion: 1,
  };
  let flock = new Flock(defaultParticleCount, 2026, controls);

  const random = generator(3176);
  const specks = Array.from({length: 117}, () => ({
    x: random(), y: random(), opacity: 0.09 + random() * 0.27, size: 0.42 + random() ** 3 * 1.25,
  }));
  // A few large, out-of-focus particles in the foreground give the water depth.
  const motes = Array.from({length: 9}, () => ({
    x: random(), y: random(), radius: 6 + random() * 12, drift: 0.6 + random(),
    phase: random() * Math.PI * 2, alpha: 0.03 + random() * 0.04,
  }));

  function patrolPosition(time: number): Vector {
    const age = Math.max(0, time - patrolStart);
    const phase = age * Math.PI * 2 / 10;
    const blend = smooth(0, 1.1, age);
    return [
      mix(manualPoint[0], -3.5 * Math.cos(phase), blend),
      mix(manualPoint[1], -0.27 + 0.71 * Math.sin(phase * 2), blend),
      mix(manualPoint[2], 1.55 * Math.sin(phase), blend),
    ];
  }

  function ballPosition(time: number): Vector {
    return predatorSwitch.checked ? patrolPosition(time) : manualPoint;
  }

  function resize() {
    const bounds = scene.getBoundingClientRect();
    const pixelRatio = Math.min(devicePixelRatio, 1.55);
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    canvas.width = Math.ceil(width * pixelRatio);
    canvas.height = Math.ceil(height * pixelRatio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    needsPaint = true;
  }

  function cameraScale() {
    return Math.min(width * 0.163, height * 0.245) * camera.zoom;
  }

  function makeProjection() {
    return projectCamera(width * 0.5, height * 0.48, cameraScale(), camera.yaw, camera.pitch);
  }

  function lureBounds(point: ProjectPoint) {
    return {
      centerX: clamp(point.x, 28, width - 28),
      centerY: clamp(point.y, 28, height - 28),
      diameter: clamp(point.scale * 0.29, 26, 43),
    };
  }

  function positionHandles(project: ReturnType<typeof projectCamera>, position: Vector, point = project(...position)) {
    const {centerX, centerY, diameter} = lureBounds(point);
    lure.style.setProperty('--x', `${centerX}px`);
    lure.style.setProperty('--y', `${centerY}px`);

    const handleLength = diameter + 30;
    axisHandles = [];
    axisButtons.forEach((button, index) => {
      const axis = index as Axis;
      const end = project(...offsetAxis(position, axis, 1));
      const dx = end.x - point.x, dy = end.y - point.y;
      const pixelsPerUnit = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const preferredAngle = [0, -Math.PI / 2, Math.PI * 2 / 3][axis];
      // Use a screen direction when an axis points into the camera or its handle would overlap.
      const candidates = [
        ...(pixelsPerUnit > point.scale * 0.06 ? [angle, angle + Math.PI] : []),
        preferredAngle, ...screenDirections,
      ];
      const handleAt = (direction: number): AxisHandle => {
        const x = Math.cos(direction), y = Math.sin(direction);
        const roomX = Math.abs(x) < 0.001 ? Infinity : ((x > 0 ? width - centerX : centerX) - 14) / Math.abs(x);
        const roomY = Math.abs(y) < 0.001 ? Infinity : ((y > 0 ? height - centerY : centerY) - 14) / Math.abs(y);
        const sign = x * dx + y * dy < 0 ? -1 : 1;
        return {
          x, y, length: Math.min(handleLength, roomX, roomY),
          unitsPerPixel: sign / Math.max(pixelsPerUnit, point.scale * 0.26),
        };
      };
      const options = candidates.map(handleAt);
      const handle = ballDrag?.axis === axis ? handleAt(Math.atan2(ballDrag.handle.y, ballDrag.handle.x)) : options.find((option) =>
        option.length >= handleLength - 10 &&
        axisHandles.every((other) => other.x * option.x + other.y * option.y < 0.86),
      ) ?? options[0];
      axisHandles.push(handle);
      button.style.setProperty('--angle', `${Math.atan2(handle.y, handle.x)}rad`);
      button.style.setProperty('--length', `${handle.length}px`);
    });
    ball.hidden = false;
  }

  function drawWater(project: ReturnType<typeof projectCamera>) {
    // Light falls from the surface: brighter water above, ink below.
    const water = ctx.createLinearGradient(0, 0, 0, height);
    water.addColorStop(0, '#051a27');
    water.addColorStop(0.46, '#030d17');
    water.addColorStop(1, '#010509');
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, width, height);
    haze(ctx, width * 0.5, height * 0.48, Math.max(width * 0.65, height * 0.83), '13, 57, 77', 0.44);
    haze(ctx, width * 0.5, -height * 0.16, Math.max(width * 0.55, height * 0.9), '38, 118, 148', 0.22);
    drawLightShafts(ctx, clock, width * 0.5, 0.9, height / 1080);

    for (const speck of specks) {
      const x = ((speck.x + clock * 0.0035 * speck.size) % 1) * width;
      const y = speck.y * height + Math.sin(speck.x * 17 + clock * 0.5) * 4;
      ctx.fillStyle = `rgba(121,186,209,${speck.opacity})`;
      ctx.beginPath();
      ctx.arc(x, y, speck.size * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const mote of motes) {
      const x = ((mote.x + clock * 0.003 * mote.drift) % 1) * width;
      const y = mote.y * height + Math.sin(clock * 0.21 + mote.phase) * 14;
      haze(ctx, x, y, mote.radius, '150,212,230', mote.alpha * (0.7 + 0.3 * Math.sin(clock * 0.5 + mote.phase)));
    }

    // Floor lines recede into the water: near lines are crisp, far ones fade.
    const fade = (depth: number) => clamp(0.14 + (5.5 - depth) * 0.078, 0.12, 1);
    const rule = (a: ProjectPoint, b: ProjectPoint) => {
      const stroke = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      stroke.addColorStop(0, `rgba(104,158,184,${0.2 * fade(a.depth)})`);
      stroke.addColorStop(1, `rgba(104,158,184,${0.2 * fade(b.depth)})`);
      ctx.strokeStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };
    ctx.lineWidth = 1;
    for (let mark = -5; mark <= 5; mark++) {
      rule(project(mark, -2.22, -5.5), project(mark, -2.22, 5.5));
      rule(project(-5.5, -2.22, mark), project(5.5, -2.22, mark));
    }

    const reach = Math.hypot(width, height) * 0.62;
    const vignette = ctx.createRadialGradient(width * 0.5, height * 0.48, reach * 0.42, width * 0.5, height * 0.48, reach);
    vignette.addColorStop(0, 'rgba(0,3,8,0)');
    vignette.addColorStop(1, 'rgba(0,3,8,0.6)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }

  function drawLure(now: number, project: ReturnType<typeof projectCamera>, point: ProjectPoint) {
    wake = wake.filter((sample) => now - sample.at < 520);
    for (let i = 1; i < wake.length; i++) {
      const from = project(...wake[i - 1].point), to = project(...wake[i].point);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(255,147,104,${0.32 * (1 - (now - wake[i].at) / 520) ** 2})`;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }

    const {centerX: x, centerY: y, diameter} = lureBounds(point);
    const radius = diameter / 2;
    const glowRadius = radius + 23;
    const glow = ctx.createRadialGradient(x, y, radius * 0.7, x, y, glowRadius);
    glow.addColorStop(0, '#f571565e');
    glow.addColorStop(1, '#f5715600');
    ctx.fillStyle = glow;
    ctx.fillRect(x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);

    const fill = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.46, 0, x, y, radius);
    fill.addColorStop(0, '#fff5d1');
    fill.addColorStop(0.21, '#ffb379');
    fill.addColorStop(0.49, '#fa6449');
    fill.addColorStop(0.76, '#b72c2a');
    fill.addColorStop(1, '#68192e');
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#ffc5a179';
    ctx.stroke();

    const active = hoveringLure || touchingLure || ballDrag;
    ctx.beginPath();
    ctx.arc(x, y, (radius + 7) * (active ? 1.22 : 1), 0, Math.PI * 2);
    ctx.strokeStyle = active ? '#ffc5a1ac' : '#ffac9461';
    ctx.stroke();
  }

  function paint(now: number) {
    const project = makeProjection();
    const position = ballPosition(clock);
    const point = project(...position);
    drawWater(project);
    drawSchool(ctx, flock, project, {
      width, height, simTime: clock, trailLength: 0.96,
      glow: trailSwitch.checked ? 0.89 : 0,
      solidBodies: true, predator: null, predOpacity: 0, vivid: true,
      depthObject: {depth: point.depth, draw: () => drawLure(now, project, point)},
    });
    positionHandles(project, position, point);
    const responding = now - lastInteraction < 1050 && flock.sample(clock).before.alarm.some((level) => level > 0.22);
    const state = paused ? 'paused' : ballDrag || responding ? 'disturbed' : 'running';
    const label = paused ? '已暂停' : ballDrag ? '正在拖动' : responding ? '鱼群避让中' : predatorSwitch.checked ? '小球巡游中' : '实时模拟';
    if (stateLight.dataset.state !== state) stateLight.dataset.state = state;
    if (stateLabel.textContent !== label) stateLabel.textContent = label;
  }

  function animate(now: number) {
    const elapsed = lastFrame ? Math.min(0.07, (now - lastFrame) / 1000) : 0;
    lastFrame = now;
    if (!paused) {
      const step = elapsed * speedInput.valueAsNumber;
      const interacting = ballDrag || hoveringLure || touchingLure || lure.matches(':has(:focus-visible)');
      clock += step;
      if (predatorSwitch.checked && interacting) patrolStart += step;
      if (orbitSwitch.checked && !interacting) camera.yaw += elapsed * 0.23;
    }
    if (needsPaint || (!paused && now - lastPaint >= 1000 / 50)) {
      paint(now);
      lastPaint = now;
      needsPaint = false;
    }
    requestAnimationFrame(animate);
  }

  function updateRange(input: HTMLInputElement) {
    const value = input.valueAsNumber;
    const position = (value - Number(input.min)) / (Number(input.max) - Number(input.min));
    input.style.setProperty('--filled', `${position * 100}%`);
    const display = input === countInput ? formatter.format(value) : `${value.toFixed(input === speedInput ? 2 : 1).replace(/(\.\d)0$/, '$1')}×`;
    get<HTMLOutputElement>(`${input.id}-value`).value = display;
    input.setAttribute('aria-valuetext', input === countInput ? `${display} 条鱼` : display);
  }

  function rebuild() {
    flock = new Flock(countInput.valueAsNumber, 2026, controls);
    clock = 0;
    patrolStart = 0;
    wake = [];
    liveCount.value = formatter.format(flock.count);
    needsPaint = true;
  }

  function setPaused(next: boolean) {
    paused = next;
    playLabel.textContent = paused ? '继续' : '暂停';
    playIcon.classList.toggle('is-paused', paused);
    needsPaint = true;
  }

  function moveCamera(yaw: number, pitch: number) {
    if (ballDrag) return;
    orbitSwitch.checked = false;
    camera.yaw += yaw;
    camera.pitch = clamp(camera.pitch + pitch, -1.03, 1.03);
    needsPaint = true;
  }

  function zoomBy(factor: number) {
    if (ballDrag) return;
    camera.zoom = clamp(camera.zoom * factor, 0.56, 2.7);
    needsPaint = true;
  }

  function placeBall(sx: number, sy: number, depth: number) {
    const perspective = cameraScale() * 11 / Math.max(4.5, 11 + depth);
    const side = (clamp(sx, 28, width - 28) - width * 0.5) / perspective;
    const up = (height * 0.48 - clamp(sy, 28, height - 28)) / perspective;
    const away = depth * Math.cos(camera.pitch) - up * Math.sin(camera.pitch);
    const point: Vector = [
      side * Math.cos(camera.yaw) + away * Math.sin(camera.yaw),
      up * Math.cos(camera.pitch) + depth * Math.sin(camera.pitch),
      away * Math.cos(camera.yaw) - side * Math.sin(camera.yaw),
    ];
    moveBall(point);
  }

  function moveBall(point: Vector) {
    if (point.every((value, index) => value === manualPoint[index]) && !predatorSwitch.checked) return;
    predatorSwitch.checked = false;
    manualPoint = point;
    lastInteraction = performance.now();
    ballHint.hidden = true;
    positionHandles(makeProjection(), point);
    if (ballDrag) {
      wake.push({point, at: lastInteraction});
      if (wake.length > 28) wake.shift();
    }
    if (paused) setPaused(false);
    needsPaint = true;
  }

  function moveBallOnAxis(position: Vector, axis: Axis, distance: number) {
    const project = makeProjection();
    const start = project(...position);
    const limit = 2 * Math.hypot(width, height) / cameraScale();
    const travel = clamp(position[axis] + distance, Math.min(-limit, position[axis]), Math.max(limit, position[axis])) - position[axis];
    const inView = (fraction: number) => {
      const p = project(...offsetAxis(position, axis, travel * fraction));
      return p.x >= Math.min(28, start.x) && p.x <= Math.max(width - 28, start.x) &&
        p.y >= Math.min(28, start.y) && p.y <= Math.max(height - 28, start.y);
    };
    let low = 0, high = 1;
    if (inView(high)) {
      low = high;
    } else {
      // Keep the sphere within the same viewport margin used for click placement.
      for (let i = 0; i < 12; i++) {
        const middle = (low + high) / 2;
        if (inView(middle)) low = middle;
        else high = middle;
      }
    }
    moveBall(offsetAxis(position, axis, travel * low));
  }

  function setTouchingLure(open: boolean) {
    touchingLure = open;
    lure.classList.toggle('is-open', open);
    needsPaint = true;
  }

  function setHoveringLure(hovered: boolean) {
    if (hoveringLure === hovered) return;
    hoveringLure = hovered;
    lure.classList.toggle('is-hovered', hovered);
    needsPaint = true;
  }

  function resetBall() {
    setTouchingLure(false);
    predatorSwitch.checked = false;
    manualPoint = ballHome;
    lastInteraction = -Infinity;
    wake = [];
    ballHint.hidden = false;
    needsPaint = true;
  }

  function setExpanded(open: boolean) {
    viewport.classList.toggle('expanded', open);
    document.body.classList.toggle('expanded-view', open);
    expandButton.setAttribute('aria-pressed', String(open));
    expandButton.setAttribute('aria-label', open ? '退出放大观察' : '放大观察区');
  }

  for (const input of ranges) {
    updateRange(input);
    input.addEventListener('input', () => updateRange(input));
  }
  countInput.addEventListener('change', rebuild);
  for (const rule of rules) {
    const input = get<HTMLInputElement>(rule);
    input.addEventListener('input', () => { controls[rule] = input.valueAsNumber; });
  }
  predatorSwitch.addEventListener('change', () => {
    if (predatorSwitch.checked) {
      patrolStart = clock;
      ballHint.hidden = true;
    } else {
      manualPoint = patrolPosition(clock);
    }
    needsPaint = true;
  });
  trailSwitch.addEventListener('change', () => { needsPaint = true; });
  pauseButton.addEventListener('click', () => setPaused(!paused));
  get('zoom-out').addEventListener('click', () => zoomBy(1 / 1.18));
  get('zoom-in').addEventListener('click', () => zoomBy(1.18));
  get('center-view').addEventListener('click', () => {
    Object.assign(camera, initialCamera);
    needsPaint = true;
  });
  get('reset-ball').addEventListener('click', resetBall);
  expandButton.addEventListener('click', () => setExpanded(!viewport.classList.contains('expanded')));

  get('reset').addEventListener('click', () => {
    for (const input of ranges) {
      input.value = input.defaultValue;
      updateRange(input);
    }
    for (const rule of rules) controls[rule] = 1;
    for (const toggle of [predatorSwitch, trailSwitch, orbitSwitch]) toggle.checked = toggle.defaultChecked;
    Object.assign(camera, initialCamera);
    resetBall();
    rebuild();
    setPaused(reducedMotion.matches);
  });

  lure.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') setHoveringLure(true);
  });
  lure.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'touch') setHoveringLure(false);
  });
  scene.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') setHoveringLure(false);
  }, {capture: true});

  axisButtons.forEach((button, index) => {
    const axis = index as Axis;
    button.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0 || ballDrag || activePointer) return;
      const point = ballPosition(clock);
      manualPoint = point;
      predatorSwitch.checked = false;
      ballDrag = {id: event.pointerId, axis, x: event.clientX, y: event.clientY, point, handle: axisHandles[axis]};
      ballHint.hidden = true;
      lure.classList.add('is-dragging');
      button.classList.add('is-active');
      button.setPointerCapture(event.pointerId);
      needsPaint = true;
    });
    button.addEventListener('pointermove', (event) => {
      if (ballDrag?.id !== event.pointerId) return;
      const {x, y, unitsPerPixel} = ballDrag.handle;
      const pixels = (event.clientX - ballDrag.x) * x + (event.clientY - ballDrag.y) * y;
      moveBallOnAxis(ballDrag.point, axis, pixels * unitsPerPixel);
    });
    button.addEventListener('lostpointercapture', (event) => {
      if (ballDrag?.id !== event.pointerId) return;
      ballDrag = null;
      lure.classList.remove('is-dragging');
      button.classList.remove('is-active');
      needsPaint = true;
    });
    button.addEventListener('keydown', (event) => {
      const direction = Number(event.key === 'ArrowUp' || event.key === 'ArrowRight') -
        Number(event.key === 'ArrowDown' || event.key === 'ArrowLeft');
      if (!direction || ballDrag) return;
      event.preventDefault();
      moveBallOnAxis(ballPosition(clock), axis, direction * (event.shiftKey ? 0.45 : 0.15));
    });
  });
  ball.addEventListener('pointerdown', (event) => {
    if (event.isPrimary && event.pointerType === 'touch') setTouchingLure(!touchingLure);
  });
  ball.addEventListener('click', (event) => {
    if (event.detail === 0) placeBall(width * 0.5, height * 0.48, 0);
  });
  ball.addEventListener('keydown', (event) => {
    const distance = event.shiftKey ? 42 : 14;
    const dx = distance * (Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft'));
    const dy = distance * (Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp'));
    if (!dx && !dy) return;
    event.preventDefault();
    const point = makeProjection()(...ballPosition(clock));
    placeBall(clamp(point.x, 28, width - 28) + dx, clamp(point.y, 28, height - 28) + dy, point.depth);
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || ballDrag) return;
    setTouchingLure(false);
    activePointer = {id: event.pointerId, x: event.clientX, y: event.clientY, travelled: 0};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!activePointer || activePointer.id !== event.pointerId) return;
    const dx = event.clientX - activePointer.x, dy = event.clientY - activePointer.y;
    activePointer.travelled += Math.hypot(dx, dy);
    activePointer.x = event.clientX;
    activePointer.y = event.clientY;
    if (activePointer.travelled >= 6) moveCamera(dx * 0.008, -dy * 0.008);
  });
  canvas.addEventListener('pointerup', (event) => {
    if (!activePointer || activePointer.id !== event.pointerId) return;
    if (activePointer.travelled < 6) {
      const bounds = canvas.getBoundingClientRect();
      placeBall(event.clientX - bounds.left, event.clientY - bounds.top, 0);
    }
    activePointer = null;
  });
  canvas.addEventListener('lostpointercapture', () => { activePointer = null; });
  canvas.addEventListener('wheel', (event) => {
    // Keep browser zoom available and let touch users use the zoom buttons.
    if (event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    zoomBy(Math.exp(-clamp(event.deltaY, -120, 120) * 0.002));
  }, {passive: false});

  canvas.addEventListener('keydown', (event) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => moveCamera(-0.12, 0),
      ArrowRight: () => moveCamera(0.12, 0),
      ArrowUp: () => moveCamera(0, -0.12),
      ArrowDown: () => moveCamera(0, 0.12),
      '+': () => zoomBy(1.18),
      '=': () => zoomBy(1.18),
      '-': () => zoomBy(1 / 1.18),
      Enter: () => ball.focus(),
      ' ': () => setPaused(!paused),
    };
    const action = Object.hasOwn(actions, event.key) ? actions[event.key] : undefined;
    if (action) {
      event.preventDefault();
      action();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && viewport.classList.contains('expanded')) {
      setExpanded(false);
      expandButton.focus();
    }
  });
  new ResizeObserver(resize).observe(scene);
  resize();
  setPaused(paused);
  requestAnimationFrame(animate);
}
