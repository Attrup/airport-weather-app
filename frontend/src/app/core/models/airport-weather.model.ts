export type CloudCoverage =
  | 'Unknown'
  | 'SkyClear'
  | 'Clear'
  | 'NoSignificantClouds'
  | 'NoCloudDetected'
  | 'Few'
  | 'Scattered'
  | 'Broken'
  | 'Overcast'
  | 'VerticalVisibility'
  | 'Cavok';

export interface Temperature {
  celsius: number | null;
}

export interface Pressure {
  hectopascals: number | null;
  inchesOfMercury: number | null;
  reportedInHectopascals: boolean | null;
}

export interface Visibility {
  meters: number | null;
  statuteMiles: number | null;
}

export interface Wind {
  speedKnots: number | null;
  directionDegrees: number | null;
  gustKnots: number | null;
}

export interface WindComponents {
  /** Negative is a tailwind. */
  headwindKnots: number | null;
  /** Negative is a wind from the left. */
  crosswindKnots: number | null;
}

export interface CloudLayer {
  coverage: CloudCoverage | null;
  altitudeFeet: number | null;
  isCeiling: boolean | null;
}

/** Whether the clouds and the visibility allow a flight. */
export type FlightCategory = 'Go' | 'Maybe' | 'NoGo';

export interface Metar {
  observedAt: string | null;
  rawMetar: string | null;
  temperature: Temperature | null;
  pressure: Pressure | null;
  visibility: Visibility | null;
  wind: Wind | null;
  windComponents: WindComponents | null;
  cloudLayers: CloudLayer[] | null;
  flightCategory: FlightCategory | null;
}

export type FlightRules = 'Unknown' | 'Vfr' | 'Mvfr' | 'Ifr' | 'Lifr';

export type TafGroupKind = 'Base' | 'From' | 'Becoming' | 'Temporary' | 'Probable';

/** One group of a forecast. A value is null when the group does not state it, i.e. it is unchanged. */
export interface TafGroup {
  kind: TafGroupKind;
  probabilityPercent: number | null;
  validFrom: string | null;
  validTo: string | null;
  flightRules: FlightRules | null;
  flightCategory: FlightCategory | null;
  wind: Wind | null;
  visibility: Visibility | null;
  cloudLayers: CloudLayer[] | null;
  weather: string[] | null;
  rawText: string | null;
}

export interface Taf {
  station: string | null;
  issuedAt: string | null;
  validFrom: string | null;
  validTo: string | null;
  rawTaf: string | null;
  /** The timeline of prevailing conditions, ordered by start time. */
  periods: TafGroup[];
  /** Temporary or probable deviations from the periods, ordered by start time. */
  variations: TafGroup[];
}

export interface AirportWeather {
  icao: string;
  /** The runway heading that wind components are relative to, the same for every airport for now. */
  runwayHeadingDegrees: number;
  /** Null when there is no current observation for the airport. */
  metar: Metar | null;
  /** Null when there is no forecast for the airport. */
  taf: Taf | null;
}
