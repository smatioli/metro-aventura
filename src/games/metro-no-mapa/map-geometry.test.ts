import { describe, expect, it } from "vitest";
import { lines } from "../metro-aventura/data";
import { routeFor } from "../metro-aventura/game-state";
import { accelerationDuration, brakingDuration } from "../metro-aventura/journey-scene";
import { mapRoute, positionOn, segmentProgress } from "./map-geometry";

describe("Metrô no Mapa", () => {
  it("covers every playable station and joins each pair in both directions", () => {
    for (const line of lines) {
      for (const direction of [1, -1] as const) {
        const route = routeFor(line.stations, direction);
        const map = mapRoute(line.id, route);
        expect(map?.stations.map(station => station.name)).toEqual(route);
        expect(map?.tracks).toHaveLength(route.length - 1);
        for (const [i, track] of map!.tracks.entries()) {
          expect(track.length).toBeGreaterThan(0);
          expect(positionOn(track, 0).point).toEqual(map!.stations[i].point);
          expect(positionOn(track, 1).point).toEqual(map!.stations[i + 1].point);
        }
      }
    }
  });

  it("keeps the train short of its destination for as long as it waits for braking", () => {
    expect(segmentProgress("await-accelerate", 90_000, 8000)).toBe(0);
    expect(segmentProgress("accelerating", accelerationDuration, 8000)).toBe(segmentProgress("cruising", 0, 8000));
    expect(segmentProgress("cruising", 8000, 8000)).toBeCloseTo(segmentProgress("await-brake", 90_000, 8000));
    expect(segmentProgress("braking", 0, 8000)).toBeCloseTo(segmentProgress("await-brake", 0, 8000));
    expect(segmentProgress("braking", brakingDuration, 8000)).toBe(1);
  });
});
