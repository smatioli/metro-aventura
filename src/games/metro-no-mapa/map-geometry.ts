import { lines, type LineId } from "../metro-aventura/data";
import { accelerationDuration, brakingDuration, type DriveStage } from "../metro-aventura/journey-scene";
import railGeography from "./rail-geography.json";

type Point = readonly [number, number];

const geography: Record<string, { stations: Record<string, number[]>; tracks: Record<string, number[][]> }> = railGeography;
export const tileSize = 256;

export function project(longitude: number, latitude: number): Point {
  const radians = latitude * Math.PI / 180;
  return [(longitude + 180) / 360 * tileSize, (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 * tileSize];
}

function measure(points: Point[]) {
  let length = 0;
  const distances = points.map((point, i) => {
    if (i > 0) length += Math.hypot(point[0] - points[i - 1][0], point[1] - points[i - 1][1]);
    return length;
  });
  return { points, distances, length };
}

type Track = ReturnType<typeof measure>;

export function positionOn(track: Track, progress: number): { point: Point; angle: number } {
  const targetDistance = track.length * Math.max(0, Math.min(1, progress));
  const index = Math.max(1, track.distances.findIndex(distance => distance >= targetDistance));
  const from = track.points[index - 1];
  const to = track.points[index];
  const length = track.distances[index] - track.distances[index - 1];
  const ratio = length > 0 ? (targetDistance - track.distances[index - 1]) / length : 0;
  return {
    point: [from[0] + (to[0] - from[0]) * ratio, from[1] + (to[1] - from[1]) * ratio],
    angle: Math.atan2(to[1] - from[1], to[0] - from[0])
  };
}

function terminalApproach(track: Track): Track {
  const { point: [x, y], angle } = positionOn(track, 0);
  const approachDistance = 96 / (2 ** 16);
  return measure([[x - Math.cos(angle) * approachDistance, y - Math.sin(angle) * approachDistance], [x, y]]);
}

export function mapRoute(lineId: LineId, route: string[]) {
  const data = geography[lineId];
  const stations = route.flatMap(name => {
    const coordinate = data?.stations[name];
    return coordinate ? [{ name, point: project(coordinate[0], coordinate[1]) }] : [];
  });
  if (stations.length !== route.length || stations.length < 2) return undefined;

  const tracks = stations.slice(1).map((station, i) => {
    const previous = stations[i];
    const forward = data.tracks[`${previous.name}|${station.name}`];
    const reverse = data.tracks[`${station.name}|${previous.name}`];
    const path = forward ?? reverse?.slice().reverse();
    return measure(path ? path.map(([longitude, latitude]) => project(longitude, latitude)) : [previous.point, station.point]);
  });
  return { stations, tracks, approach: terminalApproach(tracks[0]) };
}

export const mapNetwork = lines.flatMap(line => {
  const route = mapRoute(line.id, line.stations);
  return route ? [{ line, ...route }] : [];
});

export function segmentProgress(stage: DriveStage, elapsed: number, cruiseDuration: number): number {
  if (stage === "await-accelerate") return 0;
  if (stage === "await-brake") return 0.84;
  const duration = stage === "accelerating" ? accelerationDuration : stage === "braking" ? brakingDuration : cruiseDuration;
  const ratio = Math.max(0, Math.min(1, elapsed / duration));
  if (stage === "accelerating") return 0.14 * ratio ** 2;
  if (stage === "cruising") return 0.14 + 0.70 * ratio;
  return 1 - 0.16 * (1 - ratio) ** 2;
}
