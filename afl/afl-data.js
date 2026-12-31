/* AFL DATA - teams, players and staff. Everything here is safe to edit. */
var AFL_SETTINGS = {
  newOvertime: "2026-12-30", // both teams get the ball in overtime from this day on. Earlier games stay as they were played
  seed: "stuffed-football-2012",       // a new seed gives a completely different made-up history
  timezone: "America/Los_Angeles",     // a new day starts at midnight here
  otherTeamName: "Other Team"          // the players the 49ers face every week, whatever team they are playing as
};
/* abbreviation: [name, division, main color, second color, plays indoors] */
var AFL_TEAMS = {
  ARI: ["Arizona Cardinals", "NFC West", "#97233F", "#FFB612", 1], ATL: ["Atlanta Falcons", "NFC South", "#A71930", "#111111", 1], BAL: ["Baltimore Ravens", "AFC North", "#241773", "#9E7C0C"],
  BUF: ["Buffalo Bills", "AFC East", "#00338D", "#C60C30"], CAR: ["Carolina Panthers", "NFC South", "#0085CA", "#101820"], CHI: ["Chicago Bears", "NFC North", "#0B162A", "#C83803"],
  CIN: ["Cincinnati Bengals", "AFC North", "#FB4F14", "#111111"], CLE: ["Cleveland Browns", "AFC North", "#311D00", "#FF3C00"], DAL: ["Dallas Cowboys", "NFC East", "#003594", "#869397", 1],
  DEN: ["Denver Broncos", "AFC West", "#FB4F14", "#002244"], DET: ["Detroit Lions", "NFC North", "#0076B6", "#B0B7BC", 1], GB: ["Green Bay Packers", "NFC North", "#203731", "#FFB612"],
  HOU: ["Houston Texans", "AFC South", "#03202F", "#A71930", 1], IND: ["Indianapolis Colts", "AFC South", "#002C5F", "#A2AAAD", 1], JAX: ["Jacksonville Jaguars", "AFC South", "#006778", "#D7A22A"],
  KC: ["Kansas City Chiefs", "AFC West", "#E31837", "#FFB81C"], LAC: ["Los Angeles Chargers", "AFC West", "#0080C6", "#FFC20E", 1], LAR: ["Los Angeles Rams", "NFC West", "#003594", "#FFA300", 1],
  LV: ["Las Vegas Raiders", "AFC West", "#111111", "#A5ACAF", 1], MIA: ["Miami Dolphins", "AFC East", "#008E97", "#FC4C02"], MIN: ["Minnesota Vikings", "NFC North", "#4F2683", "#FFC62F", 1],
  NE: ["New England Patriots", "AFC East", "#002244", "#C60C30"], NO: ["New Orleans Saints", "NFC South", "#101820", "#D3BC8D", 1], NYG: ["New York Giants", "NFC East", "#0B2265", "#A71930"],
  NYJ: ["New York Jets", "AFC East", "#125740", "#FFFFFF"], PHI: ["Philadelphia Eagles", "NFC East", "#004C54", "#A5ACAF"], PIT: ["Pittsburgh Steelers", "AFC North", "#101820", "#FFB612"],
  SEA: ["Seattle Seahawks", "NFC West", "#002244", "#69BE28"], SF: ["San Francisco 49ers", "NFC West", "#AA0000", "#B3995D"], TB: ["Tampa Bay Buccaneers", "NFC South", "#D50A0A", "#34302B"],
  TEN: ["Tennessee Titans", "AFC South", "#0C2340", "#4B92DB"], WSH: ["Washington Commanders", "NFC East", "#5A1414", "#FFB612"]
};
/* names teams used to have: [last season with that name, abbreviation, name, indoors] */
var AFL_OLD_NAMES = {
  LAR: [[2015, "STL", "St. Louis Rams", 1], [2019, "LAR", "Los Angeles Rams", 0]],
  LAC: [[2016, "SD", "San Diego Chargers", 0], [2019, "LAC", "Los Angeles Chargers", 0]],
  LV: [[2019, "OAK", "Oakland Raiders", 0]],
  WSH: [[2021, "WSH", "Washington Football Team", 0]]
};
/* pos and number, side: S 49ers, O Other Team, F free agent when the league began, first and last season.
   r: passing, running, catching or blocking (whatever his position does most) / second skill / blocking / defense / returns / special teams.
   QB: arm, avoiding interceptions, running. RB: running, catching. WR and TE: catching, speed. K and P: main kick, accuracy or leg. */
var AFL_PLAYERS = {
  "Boots": { pos: "QB", num: 12, side: "O", first: 2017, r: [86, 58, 60, 70, 0, 40] },
  "Jorge": { pos: "QB", num: 1, side: "O", first: 2019, r: [62, 66, 50, 58, 0, 45] },
  "Cloudy": { pos: "RB", num: 20, side: "O", first: 2016, r: [85, 68, 66, 76, 82, 55] },
  "Little Bear": { pos: "RB", num: 22, side: "O", first: 2012, r: [74, 84, 45, 60, 74, 55] },
  "Pebbles": { pos: "RB", num: 29, side: "O", first: 2020, r: [66, 62, 55, 62, 60, 55] },
  "Norris": { pos: "FB", num: 47, side: "O", first: 2017, r: [60, 58, 76, 66, 40, 70] },
  "Hoot": { pos: "WR", num: 19, side: "O", first: 2012, r: [97, 88, 62, 78, 60, 45] },
  "Maynard": { pos: "WR", num: 80, side: "O", first: 2017, r: [83, 72, 88, 77, 40, 60] },
  "Silly Monkey": { pos: "WR", num: 16, side: "O", first: 2015, r: [78, 95, 48, 70, 90, 60] },
  "Bear": { pos: "WR", num: 85, side: "O", first: 2012, r: [64, 60, 58, 64, 45, 62] },
  "Otto": { pos: "WR", num: 88, side: "O", first: 2017, r: [62, 64, 52, 60, 50, 60] },
  "Leo": { pos: "WR", num: 17, side: "O", first: 2018, r: [66, 66, 56, 62, 50, 58] },
  "Asterix": { pos: "WR", num: 87, side: "O", first: 2016, r: [61, 66, 50, 60, 55, 62] },
  "Flopsy": { pos: "WR", num: 86, side: "O", first: 2019, r: [58, 62, 48, 58, 48, 60] },
  "Geathers": { pos: "WR", num: 46, side: "O", first: 2020, r: [60, 64, 55, 62, 55, 92] },
  "Beep Bear": { pos: "TE", num: 89, side: "O", first: 2012, r: [93, 74, 38, 78, 30, 45] },
  "Husky": { pos: "TE", num: 82, side: "O", first: 2017, r: [64, 50, 88, 72, 25, 68] },
  "Bradley": { pos: "TE", num: 83, side: "O", first: 2019, r: [58, 50, 62, 58, 20, 60] },
  "Mr. Dog": { pos: "T", num: 77, side: "O", first: 2012, r: [60, 40, 84, 83, 10, 55] },
  "Stinky": { pos: "C", num: 64, side: "O", first: 2016, r: [62, 40, 86, 82, 10, 55] },
  "Monkey": { pos: "OL", num: 76, side: "O", first: 2012, r: [50, 40, 68, 66, 10, 58] },
  "Puffson": { pos: "OL", num: 72, side: "O", first: 2018, r: [50, 40, 74, 70, 10, 55] },
  "Trevor": { pos: "OL", num: 75, side: "O", first: 2019, r: [48, 40, 64, 64, 10, 55] },
  "Louis": { pos: "OL", num: 68, side: "O", first: 2019, r: [48, 40, 62, 64, 10, 56] },
  "Janchi Jr.": { pos: "K", num: 2, side: "O", first: 2019, r: [92, 78, 0, 0, 0, 0] },
  "Hamster": { pos: "P", num: 4, side: "O", first: 2012, r: [88, 70, 0, 0, 0, 0] },
  "Bee Bear": { pos: "P", num: 6, side: "F", first: 2012, r: [72, 72, 0, 0, 0, 0] },
  "Ruff": { pos: "QB", num: 4, side: "S", first: 2012, r: [88, 84, 58, 45, 0, 20] },
  "Oswald": { pos: "QB", num: 8, side: "S", first: 2019, r: [66, 68, 55, 62, 0, 45] },
  "Huckle": { pos: "QB", num: 11, side: "S", first: 2012, r: [58, 60, 60, 88, 0, 60] },
  "Piddles": { pos: "RB", num: 26, side: "S", first: 2017, r: [97, 72, 68, 82, 80, 55] },
  "Tommy": { pos: "RB", num: 38, side: "S", first: 2014, r: [70, 82, 56, 66, 58, 62] },
  "Scratch": { pos: "RB", num: 34, side: "S", first: 2012, r: [64, 58, 58, 62, 55, 82] },
  "Toots": { pos: "FB", num: 21, side: "S", first: 2018, r: [66, 64, 90, 68, 45, 94] },
  "Bubbles": { pos: "WR", num: 14, side: "S", first: 2016, r: [86, 93, 55, 78, 72, 50] },
  "Kanga": { pos: "WR", num: 87, side: "S", first: 2012, r: [87, 90, 72, 84, 40, 45] },
  "Ponzoe": { pos: "WR", num: 15, side: "S", first: 2012, r: [52, 60, 60, 60, 45, 97] },
  "Templeton": { pos: "WR", num: 12, side: "S", first: 2017, r: [72, 68, 64, 68, 50, 62] },
  "Bruno": { pos: "WR", num: 13, side: "O", first: 2017, r: [66, 97, 46, 62, 95, 68] },
  "Wilbur": { pos: "WR", num: 89, side: "S", first: 2019, r: [60, 64, 54, 60, 48, 60] },
  "White Doggey": { pos: "WR", num: 86, side: "S", first: 2012, r: [67, 64, 56, 63, 50, 58] },
  "Easter Bunny": { pos: "TE", num: 88, side: "S", first: 2012, r: [85, 70, 72, 80, 25, 50] },
  "Boing": { pos: "TE", num: 81, side: "S", first: 2018, r: [42, 40, 90, 70, 15, 68] },
  "Epimenio": { pos: "TE", num: 80, side: "S", first: 2018, r: [62, 52, 64, 60, 20, 60] },
  "Nico": { pos: "T", num: 70, side: "S", first: 2015, r: [58, 40, 84, 84, 10, 55] },
  "Boopsy": { pos: "C", num: 53, side: "O", first: 2012, r: [52, 40, 82, 80, 10, 55] },
  "Yellow Doggey": { pos: "OL", num: 73, side: "S", first: 2012, r: [48, 40, 66, 66, 10, 56] },
  "Roscoe": { pos: "OL", num: 68, side: "S", first: 2020, r: [50, 40, 74, 74, 10, 56] },
  "Fuzz Bear": { pos: "OL", num: 76, side: "S", first: 2012, r: [50, 40, 72, 72, 10, 58] },
  "Milky": { pos: "OL", num: 59, side: "S", first: 2016, r: [48, 40, 64, 66, 10, 56] },
  "Janchi": { pos: "P", num: 1, side: "S", first: 2013, r: [82, 94, 0, 0, 0, 0] },
  "Doogey": { pos: "K", num: 3, side: "S", first: 2012, r: [88, 86, 0, 0, 0, 0] },
  "Eduardo": { pos: "K", num: 8, side: "F", first: 2018, r: [80, 78, 0, 0, 0, 0] },
  "Pedro": { pos: "OL", num: 54, side: "S", first: 2018, r: [52, 46, 66, 62, 15, 60] },
  "Elephant": { pos: "C", num: 68, side: "S", first: 2012, last: 2019, r: [60, 40, 95, 93, 10, 50] },
  "Sally": { pos: "TE", num: 47, side: "O", first: 2012, r: [60, 56, 55, 58, 20, 58] },
  "Nibbles": { pos: "RB", num: 26, side: "O", first: 2019, r: [62, 60, 50, 58, 55, 58] },
  "Poo Poo Panda": { pos: "QB", num: 2, side: "S", first: 2016, r: [64, 62, 52, 58, 0, 40] },
  "Lob Ster": { pos: "TE", num: 81, side: "O", first: 2012, r: [60, 52, 66, 62, 15, 56] },
  "Bunny Hop": { pos: "TE", num: 84, side: "O", first: 2012, r: [63, 60, 55, 60, 30, 56] },
  "Nounours Bear": { pos: "WR", num: 11, side: "O", first: 2013, r: [63, 64, 55, 61, 40, 56] },
  "Mad Bear": { pos: "QB", num: 10, side: "O", first: 2012, r: [68, 58, 58, 64, 0, 40] },
  "Lambey": { pos: "TE", num: 83, side: "S", first: 2012, r: [59, 52, 60, 59, 15, 55] },
  "Carmel": { pos: "QB", num: 5, side: "O", first: 2015, r: [67, 64, 54, 62, 0, 40] },
  "Buttons": { pos: "OL", num: 71, side: "S", first: 2012, r: [48, 40, 66, 64, 10, 56] },
  "Brown Doggey": { pos: "WR", num: 81, side: "O", first: 2012, r: [62, 63, 52, 60, 45, 56] },
  "Parsons": { pos: "TE", num: 85, side: "F", first: 2020, r: [59, 54, 62, 60, 15, 58] },
  "Webster": { pos: "OL", num: 63, side: "F", first: 2020, r: [46, 40, 63, 62, 10, 55] },
  "Rawls": { pos: "RB", num: 33, side: "F", first: 2020, r: [63, 60, 54, 60, 58, 58] },
  "Parsnip": { pos: "OL", num: 65, side: "F", first: 2019, r: [46, 40, 63, 63, 10, 55] },
  "Hanley": { pos: "OL", num: 66, side: "F", first: 2019, r: [46, 40, 62, 63, 10, 55] },
  "Alfredo": { pos: "RB", num: 30, side: "F", first: 2019, r: [62, 63, 52, 59, 58, 56] },
  "Edgar": { pos: "WR", num: 84, side: "F", first: 2020, r: [62, 65, 50, 60, 52, 57] },
  "Chester": { pos: "OL", num: 64, side: "F", first: 2021, r: [47, 40, 65, 64, 10, 55] },
  "Randolph": { pos: "WR", num: 82, side: "F", first: 2019, r: [61, 63, 52, 60, 50, 57] },
  "Twiggles": { pos: "OL", num: 61, side: "F", first: 2019, r: [45, 40, 61, 62, 10, 55] },
  "Jonathan": { pos: "RB", num: 31, side: "F", first: 2020, r: [62, 59, 56, 60, 55, 58] },
  "Knot Ear Bunny": { pos: "WR", num: 83, side: "S", first: 2012, last: 2016, r: [70, 72, 54, 66, 62, 56] },
  "Otto the First": { pos: "WR", num: 81, side: "O", first: 2013, last: 2016, r: [68, 70, 52, 64, 58, 56] },
  "Dogmatix": { pos: "OL", num: 60, side: "F", first: 2016, r: [46, 40, 64, 64, 10, 56] },
  "Big Bear": { pos: "OL", num: 74, side: "O", first: 2012, last: 2019, r: [50, 40, 76, 74, 10, 52] },
  "Gray Bear": { pos: "OL", num: 79, side: "S", first: 2012, last: 2018, r: [50, 40, 75, 75, 10, 52] },
  "Sniffles": { pos: "OL", num: 67, side: "O", first: 2014, r: [47, 40, 65, 64, 10, 55] },
  "Bunny": { pos: "K", num: 9, side: "F", first: 2012, r: [74, 72, 0, 0, 0, 0] },
  "Tweet": { pos: "P", num: 7, side: "F", first: 2012, r: [74, 70, 0, 0, 0, 0] },
  "Barry": { pos: "TE", num: 85, side: "F", first: 2026, joined: "2026-12-30", from: "Oregon", r: [68, 54, 70, 64, 15, 62] } // joined: the day he signed, for players who arrive partway through a season
};
/* jersey numbers from the 2019 and 2020 rosters, except seven that did not fit the position rules (Stinky was 94, Boopsy 91, Milky 95, Pedro 45, Boing 18, Wilbur 35, Templeton 32). In other seasons players keep their number, except for a few who switch */
var AFL_NUMBERS = {
  2019: {"Janchi": 1, "Poo Poo Panda": 2, "Doogey": 3, "Ruff": 4, "Huckle": 11, "Bubbles": 14, "Boing": 81, "Toots": 21, "Scratch": 22, "Piddles": 26, "Pedro": 54, "Elephant": 68, "Nico": 70, "Buttons": 71, "Fuzz Bear": 76, "Epimenio": 80, "Leo": 82, "Lambey": 83, "White Doggey": 84, "Flopsy": 86, "Kanga": 87, "Easter Bunny": 88, "Milky": 59, "Ponzoe": 15, "Yellow Doggey": 73, "Wilbur": 89, "Carmel": 3, "Hamster": 4, "Eduardo": 8, "Mad Bear": 10, "Nounours Bear": 11, "Boots": 12, "Bruno": 13, "Silly Monkey": 15, "Hoot": 19, "Cloudy": 20, "Little Bear": 22, "Tommy": 38, "Puffson": 72, "Mr. Dog": 77, "Maynard": 80, "Lob Ster": 81, "Husky": 82, "Bradley": 83, "Bunny Hop": 84, "Asterix": 87, "Otto": 88, "Beep Bear": 89, "Boopsy": 53, "Stinky": 64, "Bear": 85, "Nibbles": 26, "Sally": 47},
  2020: {"Ruff": 4, "Oswald": 8, "Huckle": 11, "Janchi": 1, "Doogey": 3, "Piddles": 26, "Tommy": 38, "Toots": 21, "Scratch": 34, "Bubbles": 14, "Kanga": 87, "Ponzoe": 15, "Templeton": 12, "Bruno": 13, "Wilbur": 89, "Easter Bunny": 88, "Boing": 81, "Epimenio": 80, "Nico": 70, "Boopsy": 53, "Yellow Doggey": 73, "Roscoe": 68, "Fuzz Bear": 76, "Milky": 59, "Carmel": 5, "White Doggey": 86, "Buttons": 71, "Boots": 12, "Jorge": 1, "Janchi Jr.": 2, "Hamster": 4, "Cloudy": 20, "Little Bear": 22, "Pebbles": 29, "Hoot": 19, "Maynard": 80, "Silly Monkey": 16, "Bear": 85, "Geathers": 86, "Otto": 88, "Leo": 17, "Asterix": 87, "Beep Bear": 89, "Husky": 82, "Bradley": 83, "Mr. Dog": 77, "Stinky": 64, "Monkey": 76, "Puffson": 72, "Trevor": 75, "Louis": 68, "Norris": 47, "Mad Bear": 10, "Nibbles": 26, "Brown Doggey": 81, "Sally": 43}
};
var AFL_FULL = { "Barry": "Barry the Bear", "Otto the First": "Otto Otter the First" };
/* he plays offense only, defense only, never comes out, blocked on the depth chart, bounces around */
var AFL_TAGS = { offOnly: ["Ruff"], defOnly: ["Huckle"], iron: ["Stinky"], thirdDown: ["Little Bear", "Tommy"], blocker: ["Boing", "Husky"], weather: ["Janchi Jr."], fake: ["Janchi"], dual: ["Bee Bear", "Bunny"], hot: ["Mr. Dog", "Nico"], fragile: ["Cloudy"], teamsOnly: ["Ponzoe"],
  core: { S: ["Ruff", "Huckle", "Piddles", "Bubbles", "Kanga", "Easter Bunny", "Nico", "Toots", "Janchi", "Ponzoe", "Boing", "Elephant", "Roscoe", "Fuzz Bear", "Doogey"], O: ["Boots", "Cloudy", "Hoot", "Maynard", "Beep Bear", "Mr. Dog", "Stinky", "Silly Monkey", "Hamster", "Little Bear", "Husky", "Puffson", "Janchi Jr."] } };
/* what animal everybody is, which decides the injuries they can get */
var AFL_ANIMALS = {
  bear: "Little Bear|Bear|Beep Bear|Puffson|Janchi Jr.|Bee Bear|Piddles|Bubbles|Boopsy|Fuzz Bear|Janchi|Eduardo|Nounours Bear|Mad Bear|Buttons|Parsons|Rawls|Parsnip|Edgar|Big Bear|Gray Bear|Barry",
  panda: "Poo Poo Panda|Roscoe",
  dog: "Geathers|Husky|Mr. Dog|Trevor|Ruff|Scratch|Ponzoe|Templeton|White Doggey|Nico|Yellow Doggey|Doogey|Brown Doggey|Dogmatix|Sniffles|Milky",
  cat: "Cloudy|Huckle|Sally|Carmel|Norris|Leo|Bradley",
  fox: "Boots",
  rabbit: "Flopsy|Oswald|Wilbur|Easter Bunny|Bunny Hop|Twiggles|Knot Ear Bunny|Bunny",
  otter: "Otto|Otto the First",
  squirrel: "Chester",
  hamster: "Hamster",
  hedgehog: "Alfredo",
  kangaroo: "Kanga",
  monkey: "Silly Monkey|Monkey|Bruno",
  horse: "Maynard",
  cow: "Toots",
  pig: "Stinky",
  sheep: "Epimenio|Nibbles|Lambey",
  deer: "Randolph|Jonathan",
  giraffe: "Jorge",
  hippo: "Pebbles",
  elephant: "Elephant",
  bird: "Hoot|Boing|Tweet",
  penguin: "Pedro",
  seal: "Louis|Hanley",
  turtle: "Tommy",
  lobster: "Lob Ster|Webster",
  person: "Asterix"
};
/* Injuries: [name, fewest weeks, most weeks, how common]. About 7 in 10 are football injuries.
   legs: needs knees and ankles, feet: needs feet that are not hooves, ribs: needs ribs. */
var AFL_INJURIES = {
  football: [["concussion", 1, 2, 9], ["shoulder sprain", 1, 4, 8], ["back spasms", 1, 2, 5], ["neck strain", 1, 2, 4], ["oblique strain", 1, 4, 4], ["illness", 1, 1, 4], ["torn chest muscle", 9, 16, 1]],
  legs: [["ankle sprain", 1, 4, 13], ["high ankle sprain", 4, 7, 5], ["hamstring strain", 1, 4, 13], ["knee sprain", 2, 6, 9], ["groin strain", 1, 3, 6], ["calf strain", 1, 3, 6], ["quad strain", 1, 3, 5], ["torn MCL", 5, 9, 3], ["torn ACL", 30, 38, 2], ["torn Achilles", 30, 38, 1], ["broken leg", 12, 18, 1.5]],
  feet: [["foot sprain", 2, 5, 4], ["turf toe", 2, 5, 3]],
  ribs: [["bruised ribs", 1, 2, 6], ["cracked ribs", 3, 5, 2]],
  hands: [["broken hand", 3, 6, 4], ["finger sprain", 1, 2, 4], ["wrist sprain", 1, 3, 4]],
  stuffed: [["ripped seam", 1, 3, 5], ["loose stitches", 1, 2, 4], ["stuffing loss", 2, 5, 3], ["loose eye", 1, 2, 2], ["shrunk in the wash", 1, 1, 1]],
  paw: [["paw sprain", 1, 3, 7], ["broken paw", 3, 6, 5], ["torn paw pad", 1, 2, 4]],
  claw: [["broken claw", 1, 2, 4]],
  tail: [["tail sprain", 1, 2, 4], ["broken tail", 3, 6, 2]],
  ears: [["ear strain", 1, 2, 4], ["torn ear", 2, 4, 3]],
  hoof: [["hoof sprain", 1, 4, 8], ["cracked hoof", 3, 6, 6]],
  horn: [["broken horn", 2, 4, 4]],
  wing: [["wing sprain", 1, 4, 8], ["broken wing", 4, 7, 5], ["chipped beak", 1, 2, 4]],
  flipper: [["flipper sprain", 1, 4, 9], ["broken flipper", 4, 7, 5]],
  beak: [["chipped beak", 1, 2, 4]],
  trunk: [["trunk sprain", 1, 3, 9], ["ear strain", 1, 2, 3]],
  shell: [["cracked shell", 3, 6, 6], ["bruised shell", 1, 2, 5]],
  pincer: [["pincer sprain", 1, 3, 7], ["broken pincer", 3, 6, 5], ["cracked shell", 3, 6, 4]],
  quills: [["bent quills", 1, 2, 7]],
  pouch: [["pouch strain", 1, 2, 5]],
  longneck: [["pulled neck", 2, 4, 9]],
  snout: [["bruised snout", 1, 2, 5]]
};
/* which lists each animal uses. Everybody also gets football and stuffed. */
var AFL_BODIES = {
  bear: "legs feet ribs paw claw", panda: "legs feet ribs paw claw", dog: "legs feet ribs paw tail", cat: "legs feet ribs paw claw tail", fox: "legs feet ribs paw tail", rabbit: "legs feet ribs paw ears", otter: "legs feet ribs paw tail", squirrel: "legs feet ribs paw tail",
  hamster: "legs feet ribs paw", hedgehog: "legs feet ribs paw quills", kangaroo: "legs feet ribs paw tail pouch", monkey: "legs feet ribs hands tail", horse: "legs ribs hoof tail", cow: "legs ribs hoof horn tail", pig: "legs ribs hoof snout", sheep: "legs ribs hoof",
  deer: "legs ribs hoof", giraffe: "legs ribs hoof longneck", hippo: "legs feet ribs snout", elephant: "legs feet ribs trunk", bird: "legs feet ribs wing", penguin: "legs feet ribs flipper beak", seal: "ribs flipper", turtle: "legs feet shell", lobster: "pincer", person: "legs feet ribs hands", unknown: "legs ribs"
};
var AFL_STAFF = {
  coaches: { M: ["Curly", "curly"], A: ["Sharky", "sharky"] },
  commissioner: ["Nicholas", "nicholas"], announcer: ["Dr. Bones", "dr-bones"],
  refs: [["Lowley", "lowley"], ["Octo", "octo"], ["Star", "star"], ["Magnet Dog", "magnet-dog"], ["Magnet Monkey", "magnet-monkey"]]
};
var AFL_PHOTOS = "alfredo asterix barry-the-bear bear bee-bear beep-bear big-bear boing boopsy boots bradley brown-doggey bruno bubbles bunny bunny-hop buttons carmel chester cloudy curly dogmatix doogey dr-bones easter-bunny edgar eduardo elephant epimenio flopsy fuzz-bear geathers gray-bear hamster hanley hoot huckle husky janchi janchi-jr jonathan jorge kanga knot-ear-bunny lambey leo little-bear lob louis lowley mad-bear magnet-dog magnet-monkey maynard milky monkey mr-dog nibbles nicholas nico norris nounours-bear octo oswald otto otto-the-first parsnip parsons pebbles pedro piddles ponzoe poo-poo-panda puffson randolph rawls roscoe ruff sally scratch sharky silly-monkey sniffles star stinky templeton tommy-turtle toots trevor tweet twiggles webster white-doggey wilbur yellow-doggey".split(" ");
var AFL_PHOTO_NAME = { "Tommy": "tommy-turtle", "Lob Ster": "lob", "Barry": "barry-the-bear" };
/* a push up or down for the 49ers each season, in points per game. Their roster is about 8 points better than the Other Team, so -8 makes them average */
var AFL_EDGE = {2012: -2.5, 2013: 1, 2014: -9, 2015: -7.25, 2016: -11.5, 2017: -6.5, 2018: -8.5, 2019: 1.75, 2020: 1, 2021: -3.75, 2022: -7.25, 2023: -5.5, 2024: -7.25, 2025: -2.5, 2026: -8};
/* picks which made-up version of each season is used, so the made-up parts fit the real results around them */
var AFL_SALT = {2012: 13, 2013: 5, 2014: 23, 2015: 2, 2016: 9, 2017: 2, 2018: 117, 2019: 5, 2020: 0, 2021: 22, 2022: 12, 2023: 2, 2024: 0, 2025: 3, 2026: 4, wsh: 762};
