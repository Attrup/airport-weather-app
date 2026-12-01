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
}

export interface WindComponents {
  runwayHeadingDegrees: number;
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

export interface Metar {
  observedAt: string | null;
  rawMetar: string | null;
  temperature: Temperature | null;
  pressure: Pressure | null;
  visibility: Visibility | null;
  wind: Wind | null;
  windComponents: WindComponents | null;
  cloudLayers: CloudLayer[] | null;
}

export interface AirportWeather {
  icao: string;
  /** Null when there is no current observation for the airport. */
  metar: Metar | null;
}
