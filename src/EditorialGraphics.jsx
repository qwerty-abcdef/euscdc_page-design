import React from "react";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const flipColors = [
  "#f2eee4", "#e1cda9", "#cbb089", "#aa8157", "#815b3d", "#573b2c", "#30221e",
];
const flipColumns = Array.from({ length: 16 }, (_, index) => index);

export function ScrollFlip() {
  const band = React.useRef(null);

  React.useEffect(() => {
    const element = band.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let needsMeasure = true;
    let target = 0;
    let progress;
    let previousTime;

    function update(time) {
      frame = 0;
      if (reduce.matches) return;
      if (needsMeasure) {
        const { top, height: bandHeight } = element.getBoundingClientRect();
        const height = window.innerHeight;
        const startLine = Math.max(height * .62, height * .96 - bandHeight);
        target = clamp((startLine - top) / (startLine - height * .14), 0, 1);
        needsMeasure = false;
      }
      const elapsed = previousTime === undefined ? 16 : Math.min(64, time - previousTime);
      progress ??= target;
      progress += (target - progress) * (1 - Math.exp(-elapsed / 145));
      const settled = Math.abs(target - progress) < .001;
      if (settled) progress = target;
      element.style.setProperty("--flip-progress", progress.toFixed(4));
      previousTime = settled ? undefined : time;
      if (!settled) frame = requestAnimationFrame(update);
    }

    function schedule() {
      needsMeasure = true;
      if (!reduce.matches && !frame) frame = requestAnimationFrame(update);
    }

    function changePreference() {
      cancelAnimationFrame(frame);
      frame = 0;
      progress = undefined;
      previousTime = undefined;
      schedule();
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduce.addEventListener("change", changePreference);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduce.removeEventListener("change", changePreference);
    };
  }, []);

  return <div className="scroll-flip" ref={band} aria-hidden="true" style={{ "--flip-columns": flipColumns.length }}>
    {flipColors.map((color, row) => (
      <div className="scroll-flip-row" key={color} style={{ "--flip-row": row, "--flip-front": color, "--flip-back": flipColors.at(-row - 1) }}>
        {flipColumns.map(column => (
          <div className="scroll-flip-tile" key={column} style={{ "--flip-column": column }}>
            <div className="scroll-flip-cube"><span /><span /></div>
          </div>
        ))}
      </div>
    ))}
  </div>;
}

function watchArtwork(layer, paint) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, active: false };
  const motion = { time: 0, x: 0, y: 0, scroll: 0, pressure: 0 };
  let visible = false;
  let frame = 0;
  let previousTime;
  let bounds;

  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    bounds ??= layer.getBoundingClientRect();
    const { width, height, left, top } = bounds;
    if (!width || !height) return;

    if (reduce.matches) {
      previousTime = undefined;
      paint({ width, height, time: 0, x: 0, y: 0, scroll: 0, pressure: 0, pointerX: 0, pointerY: 0 });
      return;
    }

    const delta = previousTime === undefined ? 1 / 60 : Math.min(.05, (now - previousTime) / 1000);
    previousTime = now;
    const ease = 1 - Math.exp(-delta * 10);
    const pointerX = pointer.x - left;
    const pointerY = pointer.y - top;
    const targetX = pointer.active ? clamp(pointerX / width * 2 - 1, -1, 1) : 0;
    const targetY = pointer.active ? clamp(pointerY / height * 2 - 1, -1, 1) : 0;
    motion.time += delta;
    motion.x += (targetX - motion.x) * ease;
    motion.y += (targetY - motion.y) * ease;
    motion.scroll += (window.scrollY - motion.scroll) * ease;
    motion.pressure += (Number(pointer.active) - motion.pressure) * ease;
    paint({ ...motion, width, height, pointerX, pointerY });
    schedule();
  }

  function schedule() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = undefined;
  }

  function remeasure() {
    bounds = undefined;
    schedule();
  }

  function move(event) {
    if (event.pointerType === "touch") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }

  function release(event) {
    if (event?.type === "pointerout" && event.relatedTarget) return;
    pointer.active = false;
  }

  function refreshVisibility() {
    if (document.hidden) stop();
    else remeasure();
  }

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) remeasure();
    else stop();
  });
  visibility.observe(layer);
  const resize = new ResizeObserver(remeasure);
  resize.observe(layer);
  window.addEventListener("scroll", remeasure, { passive: true });
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerout", release, { passive: true });
  window.addEventListener("pointercancel", release, { passive: true });
  window.addEventListener("blur", release);
  document.addEventListener("visibilitychange", refreshVisibility);
  reduce.addEventListener("change", remeasure);
  return () => {
    stop();
    visibility.disconnect();
    resize.disconnect();
    window.removeEventListener("scroll", remeasure);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerout", release);
    window.removeEventListener("pointercancel", release);
    window.removeEventListener("blur", release);
    document.removeEventListener("visibilitychange", refreshVisibility);
    reduce.removeEventListener("change", remeasure);
  };
}

export function EditorialBackdrop() {
  const layer = React.useRef(null);

  React.useEffect(() => {
    const element = layer.current;
    return watchArtwork(element, ({ time, x, y, scroll }) => {
      const travel = scroll / 640;
      element.style.setProperty("--arch-x", `${Math.sin(travel) * 56 + Math.sin(time * .45) * 14}px`);
      element.style.setProperty("--arch-y", `${Math.cos(travel) * 45 - 45 + Math.sin(time * .37) * 18}px`);
      element.style.setProperty("--dots-x", `${x * 25 + Math.cos(time * .4) * 11 - 11}px`);
      element.style.setProperty("--dots-y", `${y * 28 + Math.sin(time * .5) * 9}px`);
      element.style.setProperty("--plate-y", `${Math.sin(travel * .8) * 64 + Math.sin(time * .55) * 12}px`);
    });
  }, []);

  return <div className="editorial-backdrop" ref={layer} aria-hidden="true">
    <div className="editorial-arch" />
    <div className="editorial-dots" />
    <div className="editorial-plate" />
  </div>;
}

const tileColors = [
  "#211e18", "#2b251b", "#34291c", "#412f1e", "#523920", "#634323",
  "#754e26", "#885b2a", "#9b682f", "#ae7737", "#c28642", "#d3954d",
  "#e0a659", "#ecb970", "#f3cb89", "#f7dfa8",
];

function glow(x, y) {
  const falloff = Math.max(0, 1 - x * x - y * y);
  return falloff * falloff;
}

function tileGrid(width, height) {
  const step = Math.round(clamp(Math.min(width, height) / 14, 13, 23));
  const columns = Math.ceil(width / step);
  const rows = Math.ceil(height / step);
  const tiles = [];

  for (let row = 0; row < rows; row++) {
    const y = (row + .5) * step + (height - rows * step) / 2;
    for (let column = 0; column < columns; column++) {
      const x = (column + .5) * step + (width - columns * step) / 2;
      const grain = ((column * 67 + row * 29 + column * row * 11) % 31) / 30;
      tiles.push({ x, y, u: x / width, v: y / height, grain });
    }
  }
  return { width, height, step, tiles };
}

function paintTiles(context, grid, { time, scroll, pressure, pointerX, pointerY }) {
  const { width, height, step, tiles } = grid;
  const idle = time * .55;
  const travel = scroll / 390;
  const mainX = .57 + Math.sin(idle * .75 + travel) * .23;
  const mainY = .5 + Math.cos(idle * .56 - travel * .75) * .22;
  const echoX = .18 + Math.sin(idle * .55 - travel * .9) * .15;
  const echoY = .24 + Math.sin(idle * .8 + travel) * .15;
  const radius = clamp(Math.min(width, height) * .52, 47, 135);

  context.fillStyle = "#191713";
  context.fillRect(0, 0, width, height);

  for (const { x, y, u, v, grain } of tiles) {
    const main = glow((u - mainX) / .56, (v - mainY + (u - .5) * .56) / .68);
    const echo = glow((u - echoX) / .46, (v - echoY - (u - .4) * .48) / .46);
    const ridge = (1 + Math.sin(u * 9 - v * 10 + idle * .8 + travel * 1.15)) * .038;
    const dx = (x - pointerX) / radius;
    const dy = (y - pointerY) / radius;
    const lift = glow(dx, dy) * pressure;
    const light = clamp(.08 + main * .7 + echo * .34 + ridge + grain * .075 + lift * .43, 0, .999);
    const size = step - 1.4 - lift * 1.45;
    const left = x + dx * lift * 6 - size / 2;
    const top = y + dy * lift * 6 - size / 2 - lift * 2;

    context.fillStyle = tileColors[Math.floor(light * tileColors.length)];
    context.beginPath();
    context.roundRect(left, top, size, size, Math.min(3, size * .16));
    context.fill();

    context.fillStyle = light > .45 ? "#fff2cc3b" : "#fff2cc14";
    context.fillRect(left + 3, top + 1.15, size - 6, 1);
  }
}

export function TileField() {
  const frame = React.useRef(null);
  const artwork = React.useRef(null);

  React.useEffect(() => {
    const canvas = artwork.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    let grid;

    return watchArtwork(frame.current, (motion) => {
      const { width, height } = motion;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (!grid || grid.width !== width || grid.height !== height) grid = tileGrid(width, height);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      paintTiles(context, grid, motion);
    });
  }, []);

  return <div className="tile-field" ref={frame} aria-hidden="true">
    <canvas ref={artwork} />
  </div>;
}
