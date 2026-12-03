import type { JourneyFrame, JourneyScene } from "../metro-aventura/journey-scene";
import { mapNetwork, mapRoute, positionOn, segmentProgress, tileSize } from "./map-geometry";

const cameras = {
  cab: { zoom: 16, label: "Condução" },
  interior: { zoom: 15, label: "Panorâmica" },
  side: { zoom: 17, label: "Plataforma" }
} as const;

type Point = readonly [number, number];
type ProjectToScreen = (point: Point) => Point;
type RailRoute = NonNullable<ReturnType<typeof mapRoute>>;

function drawTracks(
  context: CanvasRenderingContext2D,
  toScreen: ProjectToScreen,
  tracks: RailRoute["tracks"],
  color: string,
  active: boolean
): void {
  context.beginPath();
  for (const track of tracks) {
    const [first, ...points] = track.points;
    context.moveTo(...toScreen(first));
    for (const point of points) context.lineTo(...toScreen(point));
  }
  context.lineWidth = active ? 11 : 7;
  context.strokeStyle = "#ffffffed";
  context.stroke();
  context.lineWidth = active ? 6 : 3.5;
  context.strokeStyle = color;
  context.stroke();
}

function drawStations(
  context: CanvasRenderingContext2D,
  toScreen: ProjectToScreen,
  frame: JourneyFrame,
  route: RailRoute,
  width: number,
  height: number
): void {
  const labelBounds: { left: number; right: number; top: number; bottom: number }[] = [];
  const draw = (station: RailRoute["stations"][number], color: string, active: boolean, target: boolean) => {
    const [x, y] = toScreen(station.point);
    if (x < -12 || x > width + 12 || y < -12 || y > height + 12) return;
    context.beginPath();
    context.arc(x, y, target ? 9 : active ? 5.5 : 4, 0, 2 * Math.PI);
    context.fillStyle = "#fff";
    context.fill();
    context.strokeStyle = target ? "#172b3a" : color;
    context.lineWidth = target ? 4 : active ? 2.5 : 2;
    context.stroke();

    context.font = `${target ? 800 : 700} ${target ? 16 : 13}px system-ui, sans-serif`;
    const labelWidth = context.measureText(station.name).width;
    const left = x + labelWidth + 20 > width ? x - labelWidth - 13 : x + 13;
    const top = y - (target ? 20 : 10);
    const bounds = { left, right: left + labelWidth, top: top - 9, bottom: top + 10 };
    if (
      bounds.left < 4 ||
      bounds.right > width - 4 ||
      labelBounds.some(box => bounds.left < box.right + 5 && bounds.right + 5 > box.left && bounds.top < box.bottom && bounds.bottom > box.top)
    ) return;
    labelBounds.push(bounds);
    context.textBaseline = "middle";
    context.lineWidth = 4;
    context.strokeStyle = "#fffffff2";
    context.strokeText(station.name, left, top);
    context.fillStyle = active ? "#182a37" : "#445662";
    context.fillText(station.name, left, top);
  };

  draw(route.stations[frame.stationIndex], frame.line.color, true, true);
  route.stations.forEach((station, i) => {
    if (i !== frame.stationIndex) draw(station, frame.line.color, true, false);
  });
  for (const { line, stations } of mapNetwork) {
    if (line.id === frame.line.id) continue;
    for (const station of stations) draw(station, line.color, false, false);
  }
}

function drawTrain(
  context: CanvasRenderingContext2D,
  point: Point,
  angle: number,
  { line, view, doorsOpen, platformSide }: JourneyFrame
): void {
  const scale = view === "side" ? 1.3 : view === "interior" ? 0.85 : 1;
  context.save();
  context.translate(...point);
  context.rotate(angle);
  context.scale(scale, scale);
  for (let car = 2; car >= 0; car--) {
    const x = 5 - car * 23;
    context.beginPath();
    context.roundRect(x - 11, -7, 22, 14, car === 0 ? [3, 7, 7, 3] : 3);
    context.fillStyle = "#142532";
    context.fill();
    context.strokeStyle = "#fff";
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = line.color;
    context.fillRect(x - 7, -4, 13, 8);
    context.fillStyle = car === 0 ? "#b5edf5" : "#92adba";
    context.fillRect(x + 5, -4, 4, 8);
    if (doorsOpen) {
      const y = platformSide === "right" ? 8 : -12;
      context.fillStyle = "#fff";
      context.fillRect(x - 3, y, 7, 4);
    }
  }
  context.restore();
}

export function createMapScene(): JourneyScene {
  const element = document.createElement("div");
  element.className = "rail-scene";
  element.innerHTML = `
    <div class="rail-tiles" aria-hidden="true"></div>
    <canvas class="rail-overlay" aria-hidden="true"></canvas>
    <div class="rail-status">
      <span class="rail-perspective"></span>
      <strong class="rail-station"></strong>
      <span class="rail-detail"></span>
    </div>
    <div class="rail-speed"><strong></strong><span> km/h</span></div>
    <div class="rail-attribution">
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>
      · <a href="https://github.com/roquerodrigo/transporte-sp/blob/main/NOTICE.md" target="_blank" rel="noopener">GeoSampa / transporte-sp</a>
    </div>`;
  const tiles = element.querySelector<HTMLElement>(".rail-tiles")!;
  const canvas = element.querySelector<HTMLCanvasElement>("canvas")!;
  const context = canvas.getContext("2d");
  const perspective = element.querySelector<HTMLElement>(".rail-perspective")!;
  const stationName = element.querySelector<HTMLElement>(".rail-station")!;
  const detail = element.querySelector<HTMLElement>(".rail-detail")!;
  const speedMeter = element.querySelector<HTMLElement>(".rail-speed")!;
  const speedNumber = speedMeter.querySelector("strong")!;
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const visibleTiles = new Map<string, HTMLImageElement>();
  let frame: JourneyFrame | undefined;
  let rail: RailRoute | undefined;
  let stageStart = 0;
  let animation = 0;

  function renderTiles(zoom: number, left: number, top: number, width: number, height: number): void {
    const shown = new Set<string>();
    for (let y = Math.floor(top / tileSize); y < Math.ceil((top + height) / tileSize); y++) {
      for (let x = Math.floor(left / tileSize); x < Math.ceil((left + width) / tileSize); x++) {
        const key = `${zoom}/${x}/${y}`;
        shown.add(key);
        let image = visibleTiles.get(key);
        if (!image) {
          const tile = document.createElement("img");
          tile.alt = "";
          tile.width = tileSize;
          tile.height = tileSize;
          tile.decoding = "async";
          tile.addEventListener("error", () => { tile.hidden = true; }, { once: true });
          tile.src = `https://tile.openstreetmap.org/${key}.png`;
          visibleTiles.set(key, tile);
          tiles.append(tile);
          image = tile;
        }
        image.style.transform = `translate3d(${x * tileSize - left}px, ${y * tileSize - top}px, 0)`;
      }
    }
    for (const [key, image] of visibleTiles) {
      if (!shown.has(key)) {
        image.remove();
        visibleTiles.delete(key);
      }
    }
  }

  function paint(now: number): void {
    if (!frame || !rail || !element.isConnected || !context) return;
    const { driveStage, phase, stationIndex, travelSeconds, view } = frame;
    const elapsed = now - stageStart;
    const moving = phase === "travelling" && !motionPreference.matches;
    const progress = phase !== "travelling" ? 1 : moving ? segmentProgress(driveStage, elapsed, travelSeconds * 1000) : 0;
    const track = stationIndex > 0 ? rail.tracks[stationIndex - 1] : rail.approach;
    const train = positionOn(track, progress);
    const { zoom } = cameras[view];
    const pixelsPerUnit = 2 ** zoom;
    const width = element.clientWidth;
    const height = element.clientHeight;
    if (width === 0 || height === 0) return;

    const left = train.point[0] * pixelsPerUnit - width / 2;
    const top = train.point[1] * pixelsPerUnit - height * 0.52;
    const toScreen: ProjectToScreen = ([x, y]) => [x * pixelsPerUnit - left, y * pixelsPerUnit - top];
    renderTiles(zoom, left, top, width, height);

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.lineJoin = "round";
    context.lineCap = "round";

    for (const nearby of mapNetwork) {
      if (nearby.line.id !== frame.line.id) drawTracks(context, toScreen, nearby.tracks, nearby.line.color, false);
    }
    const activeTrack = stationIndex === 0 && phase === "travelling" ? [rail.approach, ...rail.tracks] : rail.tracks;
    drawTracks(context, toScreen, activeTrack, frame.line.color, true);
    drawStations(context, toScreen, frame, rail, width, height);
    drawTrain(context, toScreen(train.point), train.angle, frame);

    const changing = driveStage === "accelerating" || driveStage === "cruising" || driveStage === "braking";
    if (moving && changing) animation = requestAnimationFrame(paint);
  }

  function repaint(): void {
    cancelAnimationFrame(animation);
    paint(performance.now());
  }

  const resize = new ResizeObserver(repaint);

  function setSpeed(speed: number): void {
    speedNumber.textContent = String(speed);
  }

  return {
    mount(host, nextFrame) {
      const changedRoute = !frame || frame.line.id !== nextFrame.line.id || frame.route[0] !== nextFrame.route[0];
      if (changedRoute) rail = mapRoute(nextFrame.line.id, nextFrame.route);
      if (changedRoute || frame?.stationIndex !== nextFrame.stationIndex || frame.driveStage !== nextFrame.driveStage) {
        stageStart = performance.now();
      }
      frame = nextFrame;
      perspective.textContent = `${cameras[frame.view].label} · ${frame.fleet}`;
      stationName.textContent = frame.route[frame.stationIndex];
      detail.textContent = frame.phase === "travelling"
        ? frame.view === "interior" && frame.stationIndex > 0
          ? `De ${frame.route[frame.stationIndex - 1]}`
          : "Próxima estação"
        : `${frame.doorsOpen ? "Portas abertas" : "Portas fechadas"} · ${frame.platformSide === "right" ? "→ Direita" : "← Esquerda"}`;
      speedMeter.hidden = frame.view !== "cab";
      setSpeed(frame.speed);
      host.replaceChildren(element);
      resize.observe(element);
      repaint();
    },
    setSpeed,
    unmount() {
      cancelAnimationFrame(animation);
      resize.disconnect();
      element.remove();
      tiles.replaceChildren();
      visibleTiles.clear();
      frame = undefined;
      rail = undefined;
    }
  };
}
