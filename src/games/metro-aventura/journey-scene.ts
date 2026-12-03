import type { FleetId, MetroLine, PlatformSide } from "./data";
import type { JourneyPhase, View } from "./game-state";

export const accelerationDuration = 2600;
export const brakingDuration = 3000;

export type DriveStage = "await-accelerate" | "accelerating" | "cruising" | "await-brake" | "braking";

export interface JourneyFrame {
  line: MetroLine;
  route: string[];
  fleet: FleetId;
  stationIndex: number;
  phase: JourneyPhase;
  view: View;
  doorsOpen: boolean;
  platformSide: PlatformSide;
  driveStage: DriveStage;
  travelSeconds: number;
  speed: number;
}

export interface JourneyScene {
  mount(host: HTMLElement, frame: JourneyFrame): void;
  setSpeed(speed: number): void;
  unmount(): void;
}
