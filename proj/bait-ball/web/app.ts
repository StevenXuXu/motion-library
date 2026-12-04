import {drawSchool, projectCamera} from '../src/drawing';
import {clamp, defaultParticleCount, Flock, generator, mix, smooth, type LiveControls, type Vector} from '../src/flock';

const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = get<HTMLCanvasElement>('school');
const context = canvas.getContext('2d', {alpha: false});

if (context) {
  start(context);
} else {
  get('state-label').textContent = '浏览器无法启动画布';
}

function start(ctx: CanvasRenderingContext2D) {
  const viewport = get('viewport');
  const scene = get('scene');
  const ball = get<HTMLButtonElement>('ball');
  const ballHint = get('ball-hint');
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

  let paused = reducedMotion.matches;
  let width = 1;
  let height = 1;
  let clock = 0;
  let lastFrame = 0;
  let lastPaint = -100;
  let needsPaint = true;
  let patrolStart = 0;
  let manualPoint = ballHome;
  let ballDrag: {id: number; offsetX: number; offsetY: number; depth: number} | null = null;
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

  function positionHandle(point: ReturnType<ReturnType<typeof projectCamera>>) {
    ball.style.setProperty('--x', `${clamp(point.x, 28, width - 28)}px`);
    ball.style.setProperty('--y', `${clamp(point.y, 28, height - 28)}px`);
    ball.style.setProperty('--diameter', `${clamp(point.scale * 0.29, 26, 43)}px`);
    ball.hidden = false;
  }

  function drawWater(project: ReturnType<typeof projectCamera>) {
    ctx.fillStyle = '#040b14';
    ctx.fillRect(0, 0, width, height);
    const radius = Math.max(width * 0.65, height * 0.83);
    const wash = ctx.createRadialGradient(width * 0.48, height * 0.44, 0, width * 0.48, height * 0.44, radius);
    wash.addColorStop(0, '#122f3f');
    wash.addColorStop(0.47, '#0a1b28');
    wash.addColorStop(1, '#06101b');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);

    for (const speck of specks) {
      const x = ((speck.x + clock * 0.0035 * speck.size) % 1) * width;
      const y = speck.y * height + Math.sin(speck.x * 17 + clock * 0.5) * 4;
      ctx.fillStyle = `rgba(121,186,209,${speck.opacity})`;
      ctx.fillRect(x, y, speck.size, speck.size);
    }

    ctx.beginPath();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#5a9bb420';
    for (let mark = -5; mark <= 5; mark++) {
      const x1 = project(mark, -2.22, -5.5), x2 = project(mark, -2.22, 5.5);
      const z1 = project(-5.5, -2.22, mark), z2 = project(5.5, -2.22, mark);
      ctx.moveTo(x1.x, x1.y);
      ctx.lineTo(x2.x, x2.y);
      ctx.moveTo(z1.x, z1.y);
      ctx.lineTo(z2.x, z2.y);
    }
    ctx.stroke();
    const floorFade = ctx.createLinearGradient(0, height * 0.72, 0, height);
    floorFade.addColorStop(0, '#06101a00');
    floorFade.addColorStop(1, '#06101acc');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);
  }

  function paint(now: number) {
    const project = makeProjection();
    const point = project(...ballPosition(clock));
    drawWater(project);
    drawSchool(ctx, flock, project, {
      width, height, simTime: clock, trailLength: 0.96,
      glow: trailSwitch.checked ? 0.89 : 0,
      solidBodies: true, predator: null, predOpacity: 0, vivid: true,
    });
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
    positionHandle(point);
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
      clock += elapsed * speedInput.valueAsNumber;
      if (orbitSwitch.checked && !ballDrag) camera.yaw += elapsed * 0.23;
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
    orbitSwitch.checked = false;
    camera.yaw += yaw;
    camera.pitch = clamp(camera.pitch + pitch, -1.03, 1.03);
    needsPaint = true;
  }

  function zoomBy(factor: number) {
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
    predatorSwitch.checked = false;
    manualPoint = point;
    lastInteraction = performance.now();
    ballHint.hidden = true;
    positionHandle(makeProjection()(...point));
    if (ballDrag) {
      wake.push({point, at: lastInteraction});
      if (wake.length > 28) wake.shift();
    }
    if (paused) setPaused(false);
    needsPaint = true;
  }

  function resetBall() {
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

  ball.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    const position = ballPosition(clock);
    const bounds = ball.getBoundingClientRect();
    manualPoint = position;
    predatorSwitch.checked = false;
    ballDrag = {
      id: event.pointerId,
      offsetX: event.clientX - (bounds.left + bounds.width / 2),
      offsetY: event.clientY - (bounds.top + bounds.height / 2),
      depth: makeProjection()(...position).depth,
    };
    ballHint.hidden = true;
    ball.classList.add('is-dragging');
    ball.setPointerCapture(event.pointerId);
    needsPaint = true;
  });
  ball.addEventListener('pointermove', (event) => {
    if (ballDrag?.id !== event.pointerId) return;
    const bounds = scene.getBoundingClientRect();
    placeBall(
      event.clientX - bounds.left - ballDrag.offsetX,
      event.clientY - bounds.top - ballDrag.offsetY,
      ballDrag.depth,
    );
  });
  ball.addEventListener('lostpointercapture', () => {
    ballDrag = null;
    ball.classList.remove('is-dragging');
    needsPaint = true;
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
    if (!event.isPrimary || event.button !== 0) return;
    activePointer = {id: event.pointerId, x: event.clientX, y: event.clientY, travelled: 0};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!activePointer || activePointer.id !== event.pointerId) return;
    const dx = event.clientX - activePointer.x, dy = event.clientY - activePointer.y;
    activePointer.travelled += Math.hypot(dx, dy);
    activePointer.x = event.clientX;
    activePointer.y = event.clientY;
    if (activePointer.travelled >= 6) moveCamera(dx * 0.008, dy * 0.008);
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
