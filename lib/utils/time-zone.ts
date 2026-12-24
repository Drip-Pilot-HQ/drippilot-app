/** Browsers still use the old names of these cities. */
const RENAMED_CITIES: Record<string, string> = {
  Calcutta: "Kolkata",
  Katmandu: "Kathmandu",
  Kiev: "Kyiv",
  Rangoon: "Yangon",
  Saigon: "Ho Chi Minh City",
};

const WINTER = new Date("2026-01-15T12:00:00Z");
const SUMMER = new Date("2026-07-15T12:00:00Z");

export interface TimezoneOption {
  id: string;
  city: string;
  /** "Eastern Time" */
  name: string;
  /** "GMT-5" */
  offset: string;
  /** Lowercase: the city, the region, the name and short forms such as EST. */
  searchText: string;
}

export function getBrowserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** "America/New_York" → "New York" */
export function cityOf(timezone: string): string {
  const city = timezone.split("/").pop()!.replaceAll("_", " ");
  return RENAMED_CITIES[city] ?? city;
}

/** "New York time", but "UTC" */
export function describeTimezone(timezone: string): string {
  return timezone === "UTC" ? timezone : `${cityOf(timezone)} time`;
}

/** "3:40 PM" */
export function timeIn(timezone: string, at: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
  }).format(at);
}

/** "15:40" */
export function clockIn(timezone: string, at: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(at);
}

/** "Asia/Kolkata" and "Asia/Calcutta" are the same time zone. */
export function isSameTimezone(a: string, b: string): boolean {
  return a === b || canonical(a) === canonical(b);
}

function canonical(timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
    }).resolvedOptions().timeZone;
  } catch {
    return timezone;
  }
}

let options: TimezoneOption[] | undefined;

/** All time zones by city. The first call takes some 50 ms, so call it when a list opens. */
export function listTimezones(): TimezoneOption[] {
  options ??= ["UTC", ...Intl.supportedValuesOf("timeZone")]
    .filter((id, index, all) => all.indexOf(id) === index)
    .map(toOption)
    .sort((a, b) => a.city.localeCompare(b.city));
  return options;
}

export function toOption(id: string): TimezoneOption {
  const city = cityOf(id);
  const name = nameOf(id, "longGeneric", WINTER);
  const seasons = [WINTER, SUMMER].map((day) => nameOf(id, "long", day));
  const shortForms = [name, ...seasons].map((text) =>
    text.replace(/[^A-Z]/g, ""),
  );
  return {
    id,
    city,
    name,
    offset: nameOf(id, "shortOffset", new Date()),
    searchText: [id.replaceAll("_", " "), city, name, ...seasons, ...shortForms]
      .join(" ")
      .toLowerCase(),
  };
}

function nameOf(
  timeZone: string,
  timeZoneName: "long" | "longGeneric" | "shortOffset",
  at: Date,
): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName,
  }).formatToParts(at);
  return parts.find(({ type }) => type === "timeZoneName")?.value ?? "";
}

/** Every word has to match, in any order: "york new", "eastern", "est". */
export function searchTimezones(query: string): TimezoneOption[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return listTimezones().filter(({ searchText }) =>
    words.every((word) => searchText.includes(word)),
  );
}
