// Maps each real team to a HoopCityPro name and home area. Matching is on the real
// nickname, so "Boston Celtics" and "Celtics" both work. Teams not listed keep their name.
const TEAM_NAMES = [
  { keys: ["hawks"], name: "Atlanta Peaches", city: "Atlanta", state: "Georgia" },
  { keys: ["celtics"], name: "Boston Beacons", city: "Boston", state: "Massachusetts" },
  { keys: ["nets"], name: "Brooklyn Bridgemen", city: "Brooklyn", state: "New York" },
  { keys: ["hornets"], name: "Charlotte Pinecones", city: "Charlotte", state: "North Carolina" },
  { keys: ["bulls"], name: "Chicago Skyline", city: "Chicago", state: "Illinois" },
  { keys: ["cavaliers", "cavs"], name: "Cleveland Lakefronts", city: "Cleveland", state: "Ohio" },
  { keys: ["mavericks", "mavs"], name: "Dallas Skyliners", city: "Dallas", state: "Texas" },
  { keys: ["nuggets"], name: "Denver Peaks", city: "Denver", state: "Colorado" },
  { keys: ["pistons"], name: "Detroit Motormen", city: "Detroit", state: "Michigan" },
  { keys: ["warriors"], name: "Golden State Foghorns", city: "San Francisco", state: "California" },
  { keys: ["rockets"], name: "Houston Gulf Stars", city: "Houston", state: "Texas" },
  { keys: ["pacers"], name: "Indianapolis Speedsters", city: "Indianapolis", state: "Indiana" },
  { keys: ["clippers"], name: "Los Angeles Surfriders", city: "Los Angeles", state: "California" },
  { keys: ["lakers"], name: "Los Angeles Palms", city: "Los Angeles", state: "California" },
  { keys: ["grizzlies"], name: "Memphis Bluffs", city: "Memphis", state: "Tennessee" },
  { keys: ["heat"], name: "Miami Sunrays", city: "Miami", state: "Florida" },
  { keys: ["bucks"], name: "Milwaukee Cheddars", city: "Milwaukee", state: "Wisconsin" },
  { keys: ["timberwolves", "wolves"], name: "Minneapolis Frost", city: "Minneapolis", state: "Minnesota" },
  { keys: ["pelicans"], name: "New Orleans Bayou Blues", city: "New Orleans", state: "Louisiana" },
  { keys: ["knicks"], name: "New York Skyscrapers", city: "New York", state: "New York" },
  { keys: ["thunder"], name: "Oklahoma City Wranglers", city: "Oklahoma City", state: "Oklahoma" },
  { keys: ["magic"], name: "Orlando Citrus", city: "Orlando", state: "Florida" },
  { keys: ["76ers", "sixers"], name: "Philadelphia Keystones", city: "Philadelphia", state: "Pennsylvania" },
  { keys: ["suns"], name: "Phoenix Saguaros", city: "Phoenix", state: "Arizona" },
  { keys: ["trail blazers", "trailblazers", "blazers"], name: "Portland Rosebuds", city: "Portland", state: "Oregon" },
  { keys: ["kings"], name: "Sacramento Gold Rush", city: "Sacramento", state: "California" },
  { keys: ["spurs"], name: "San Antonio Riverwalkers", city: "San Antonio", state: "Texas" },
  { keys: ["raptors"], name: "Toronto Skydomes", city: "Toronto", state: "Ontario" },
  { keys: ["jazz"], name: "Salt Lake Summits", city: "Salt Lake City", state: "Utah" },
  { keys: ["wizards"], name: "Washington Monuments", city: "Washington", state: "District of Columbia" },
].map((team) => ({
  ...team,
  patterns: team.keys.map((key) => new RegExp(`\\b${key}\\b`, "i")),
}));

// Every area that has at least one team, A to Z.
export const TEAM_AREAS = [...new Set(TEAM_NAMES.map((team) => team.state))].sort();

// The HoopCityPro team names based in an area.
export function getTeamsInArea(area) {
  return TEAM_NAMES.filter((team) => team.state === area).map((team) => team.name);
}

// Takes a team object like { name, short_name } and returns it with the
// HoopCityPro name plus its city and state.
export function renameTeam(team) {
  const real = [team.name, team.short_name].filter(Boolean).join(" ");
  const found = TEAM_NAMES.find(({ patterns }) =>
    patterns.some((pattern) => pattern.test(real))
  );

  return found
    ? {
        ...team,
        name: found.name,
        short_name: found.name,
        city: found.city,
        state: found.state,
      }
    : team;
}
