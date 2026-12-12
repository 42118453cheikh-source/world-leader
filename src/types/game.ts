
export interface Country {
  iso2: string;
  iso3: string;
  name_ar: string;
  capital_ar: string;
  government_type: string;
  currency: string;
  population: number;
}

export interface CountryStats {
  treasury: number;
  approval: number;
  stability: number;
  unemployment: number;
  inflation: number;
  gdp: number;
}

export type GameSection =
  | "overview"
  | "government"
  | "economy"
  | "people"
  | "defense"
  | "foreign"
  | "news";
