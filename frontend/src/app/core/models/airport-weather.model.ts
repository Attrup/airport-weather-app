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

export interface CloudLayer {
  coverage: CloudCoverage | null;
  altitudeFeet: number | null;
  isCeiling: boolean | null;
}

export interface AirportWeather {
  icao: string;
  observedAt: string | null;
  rawMetar: string | null;
  temperature: Temperature | null;
  pressure: Pressure | null;
  visibility: Visibility | null;
  wind: Wind | null;
  cloudLayers: CloudLayer[] | null;
}
