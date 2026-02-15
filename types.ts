
export interface SimulationState {
  isPaused: boolean;
  speedMultiplier: number;
  time: number;
}

export interface PhaseInfo {
  name: string;
  illumination: number;
  isWaxing: boolean;
  description?: string;
}

export enum MoonPhase {
  NEW_MOON = "New Moon",
  WAXING_CRESCENT = "Waxing Crescent",
  FIRST_QUARTER = "First Quarter",
  WAXING_GIBBOUS = "Waxing Gibbous",
  FULL_MOON = "Full Moon",
  WANING_GIBBOUS = "Waning Gibbous",
  THIRD_QUARTER = "Third Quarter",
  WANING_CRESCENT = "Waning Crescent"
}
