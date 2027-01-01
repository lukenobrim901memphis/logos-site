/* ============================================================
   ABA DATA - this is the file to edit.
   ============================================================ */

/* 1. TEAMS
   "nba" is the real team whose schedule each ABA team follows. */
var ABA_TEAMS = [
  {name:"Tootville", conf:"W", nba:"SA", w1819:57, l1819:25, streak:"L2"},
  {name:"Doo Nip", conf:"W", nba:"OKC", w1819:55, l1819:27, streak:"W4"},
  {name:"Dooville", conf:"W", nba:"LAC", w1819:54, l1819:28, streak:"W4"},
  {name:"Dogville", conf:"W", nba:"GS", w1819:50, l1819:32, streak:"W5"},
  {name:"Dog Doo", conf:"W", nba:"SAC", w1819:47, l1819:35, streak:"W2"},
  {name:"Doo Oo", conf:"W", nba:"POR", w1819:45, l1819:37, streak:"L2"},
  {name:"Doo Pudle", conf:"W", nba:"PHX", w1819:44, l1819:38, streak:"L1"},
  {name:"Niff Doo", conf:"W", nba:"MEM", w1819:44, l1819:38, streak:"W1"},
  {name:"Sniffville", conf:"W", nba:"MIN", w1819:42, l1819:40, streak:"L1"},
  {name:"Doo Dog", conf:"W", nba:"HOU", w1819:42, l1819:40, streak:"W1"},
  {name:"Dog Nip", conf:"W", nba:"DAL", w1819:37, l1819:45, streak:"L3"},
  {name:"Dog Bay", conf:"W", nba:"NO", w1819:34, l1819:48, streak:"W1"},
  {name:"Nip Pudle", conf:"W", nba:"LAL", w1819:33, l1819:49, streak:"W2"},
  {name:"Scratch Doo", conf:"W", nba:"DEN", w1819:27, l1819:55, streak:"L2"},
  {name:"Nipville", conf:"W", nba:"UTAH", w1819:23, l1819:59, streak:"W1"},
  {name:"Pudle Nippy", conf:"E", nba:"MIA", w1819:58, l1819:24, streak:"W4"},
  {name:"Scratch Bone", conf:"E", nba:"IND", w1819:50, l1819:32, streak:"W1"},
  {name:"Pudleville", conf:"E", nba:"BKN", w1819:49, l1819:33, streak:"W2"},
  {name:"Firehydrant", conf:"E", nba:"CHI", w1819:44, l1819:38, streak:"L2"},
  {name:"Dog Bone", conf:"E", nba:"DET", w1819:43, l1819:39, streak:"W1"},
  {name:"Oo Pudle", conf:"E", nba:"NY", w1819:42, l1819:40, streak:"L2"},
  {name:"Dog Dogy", conf:"E", nba:"ORL", w1819:42, l1819:40, streak:"L1"},
  {name:"Doo Dogy", conf:"E", nba:"CLE", w1819:42, l1819:40, streak:"W3"},
  {name:"Nip Oo", conf:"E", nba:"WSH", w1819:41, l1819:41, streak:"W1"},
  {name:"Arf Toot", conf:"E", nba:"CHA", w1819:40, l1819:42, streak:"L1"},
  {name:"Nip Puppy", conf:"E", nba:"TOR", w1819:40, l1819:42, streak:"W1"},
  {name:"Oo Dog", conf:"E", nba:"ATL", w1819:34, l1819:48, streak:"L1"},
  {name:"Pudle Bay", conf:"E", nba:"BOS", w1819:31, l1819:51, streak:"L1"},
  {name:"Doo Bone", conf:"E", nba:"MIL", w1819:24, l1819:58, streak:"L1"},
  {name:"Pudle Nip", conf:"E", nba:"PHI", w1819:17, l1819:65, streak:"L4"}
];

/* TEAM COLORS: main and second color of each real NBA team (a third is a backup when both look like the other team). */
var ABA_COLORS = {
  ATL: ["#E03A3E", "#C1D32F"], BOS: ["#007A33", "#BA9653"], BKN: ["#111111", "#FFFFFF"], CHA: ["#1D1160", "#00788C", "#A1A1A4"], CHI: ["#CE1141", "#111111"], CLE: ["#860038", "#FDBB30"],
  DAL: ["#00538C", "#B8C4CA"], DEN: ["#0E2240", "#FEC524"], DET: ["#C8102E", "#1D42BA"], GS: ["#1D428A", "#FFC72C"], HOU: ["#CE1141", "#C4CED4"], IND: ["#002D62", "#FDBB30"],
  LAC: ["#C8102E", "#1D428A"], LAL: ["#552583", "#FDB927"], MEM: ["#5D76A9", "#F5B112"], MIA: ["#98002E", "#F9A01B"], MIL: ["#00471B", "#EEE1C6"], MIN: ["#0C2340", "#78BE20"],
  NO: ["#0C2340", "#C8102E"], NY: ["#006BB6", "#F58426"], OKC: ["#007AC1", "#EF3B24"], ORL: ["#0077C0", "#C4CED4"], PHI: ["#006BB6", "#ED174C"], PHX: ["#1D1160", "#E56020"],
  POR: ["#E03A3E", "#111111"], SA: ["#C4CED4", "#111111"], SAC: ["#5A2D81", "#63727A", "#C4CED4"], TOR: ["#CE1141", "#111111"], UTAH: ["#002B5C", "#F9A01B"], WSH: ["#002B5C", "#E31837"]
};

/* 2. SETTINGS
   Changing "seed" (or a team's nba code) gives a different history. */
var ABA_SETTINGS = {
  seed: "dogville",
  timezone: "America/Los_Angeles",
  otherTeamName: "Other Team",
  newClock: "2027-01-02" // from this day on, quarters end the way they do in the NBA. Games before it keep their results
};

/* 3. WHEN PLAYERS JOINED THE LEAGUE (the year their first season started).
   Anyone not listed was there in 2012-13. */
var ABA_ARRIVED = {
  "Janchi": 2013, "Otto the First": 2013, "Nounours": 2013,
  "Sniffles": 2014,
  "Silly Monkey": 2015, "Carmel": 2015, "Nico": 2015,
  "Dogmatix": 2016, "Poo Poo": 2016, "Cloudy": 2016, "Stinky": 2016, "Asterix": 2016, "Bubbles": 2016, "Milky": 2016,
  "Bruno": 2017, "Husky": 2017, "Maynard": 2017, "Toots": 2017, "Norris": 2017, "Boing": 2017, "Boots": 2017, "Otto": 2017, "Dr. Bones": 2017,
  "Bradley": 2018, "Pedro": 2018, "Epimenio": 2018, "Piddles": 2018, "Puffson": 2018,
  "Roscoe": 2018,
  "Alfredo": 2019, "Flopsy": 2019, "Hanley": 2019, "Leo": 2019, "Trevor": 2019, "Louis": 2019, "Oswald": 2019, "Wilbur": 2019,
  "Parsnip": 2019, "Randolph": 2019, "Templeton": 2019, "Twiggles": 2019,
  "Edgar": 2020, "Eduardo": 2020, "Geathers": 2020, "Janchi Jr.": 2020, "Jonathan": 2020, "Jorge": 2020, "Nibbles": 2020,
  "Parsons": 2020, "Pebbles": 2020, "Rawls": 2020, "Webster": 2020,
  "Chester": 2021,
  "Barry": 2026
};

/* Players who join partway through a season: the day they arrive and where they come from. They start as free agents
   and any team can sign them. (To put one on a team right away add team: "D" for Dogville or "O" for the opponent.) Their year in ABA_ARRIVED is the year that season started. */
var ABA_JOINED = {
  "Barry": { date: "2026-12-30", from: "Oregon" }
};

/* Players with no real basketball stats on file. Leave {} to let the game give them their own
   random strengths, or set mpg (0 to 38, how big their role is) and team (D = Dogville, O = the opponent). */
var ABA_EXTRA = {
  "Tommy": { freeAgent: true }, "Barry": { mpg: 14, freeAgent: true },
  "Knot Ear Bunny": { mpg: 18, team: "D" }, "Otto the First": { mpg: 12, team: "D" },
  "Nounours": {}, "Epimenio": {}, "Piddles": {}, "Puffson": {},
  "Alfredo": {}, "Flopsy": {}, "Hanley": {}, "Leo": {}, "Trevor": {}, "Louis": {}, "Oswald": {}, "Wilbur": {},
  "Parsnip": {}, "Randolph": {}, "Templeton": {}, "Twiggles": {},
  "Edgar": {}, "Eduardo": {}, "Geathers": {}, "Janchi Jr.": {}, "Jonathan": {}, "Jorge": {}, "Nibbles": {},
  "Parsons": {}, "Pebbles": {}, "Rawls": {}, "Webster": {}, "Chester": {}
};

/* POSITIONS. These decide who starts and who can play together. */
var ABA_POS = {
  "White Doggey": "PG", "Sniffles": "SG", "Bunny": "PF", "Beep Bear": "SF", "Mr. Dog": "C", "Bear": "PG", "Bruno": "G", "Sally": "PF", "Elephant": "SF",
  "Fuzz Bear": "C", "Hamster": "PG", "Gray Bear": "C", "Maynard": "F", "Poo Poo": "PG", "Monkey": "C", "Piddles": "PG", "Boots": "SF", "Bubbles": "PF",
  "Toots": "SF", "Nico": "C", "Nibbles": "PG", "Bradley": "SG", "Janchi": "SF", "Puffson": "F/C", "Carmel": "G", "Tommy": "SG", "Otto": "SF", "Kanga": "SF",
  "Cloudy": "G", "Edgar": "SF", "Silly Monkey": "PG", "Scratch": "PG", "Asterix": "SF", "Easter Bunny": "SG", "Ruff": "PG", "Boopsy": "SG", "Mad Bear": "PF",
  "Bunny Hop": "SF", "Buttons": "C", "Yellow Doggey": "PG", "Brown Doggey": "SG", "Bee Bear": "PF", "Huckle": "SF", "Dogmatix": "C", "Ponzoe": "SG",
  "Little Bear": "PG", "Husky": "SF", "Hoot": "C", "Pedro": "PF", "Milky": "PG", "Leo": "SG", "Stinky": "PF", "Epimenio": "SF", "Norris": "C", "Nounours": "PG",
  "Flopsy": "SG", "Boing": "PF", "Twiggles": "SF", "Dr. Bones": "C", "Jorge": "PG", "Eduardo": "SG", "Louis": "C", "Lambey": "C", "Doogey": "PF",
  /* guesses, change these if they are wrong */
  "Alfredo": "PG", "Big Bear": "C", "Chester": "PG", "Geathers": "PF", "Hanley": "C", "Janchi Jr.": "SG", "Jonathan": "SF", "Knot Ear Bunny": "SF", "Oswald": "SG",
  "Otto the First": "SF", "Parsnip": "PF", "Parsons": "PF", "Pebbles": "C", "Randolph": "PF", "Rawls": "SG", "Roscoe": "SG", "Templeton": "SF", "Trevor": "SG",
  "Webster": "C", "Wilbur": "PF", "Barry": "SF"
};

/* STORYLINES. "text" is just a note for you and does not show on the site. The rest changes how they play:
   times: multiply a rating (mpg minutes, u shots, orb/drb rebounds, ast, pf fouls, tS steals, tT turnovers, p3 share of threes)
   plus: add to a rating (f2/f3/ft shooting, d = what opponents shoot against them, so negative is good defense)
   early: extra times for seasons before 2017-18     floor/cap: limits on good and bad years
   hurt: how often they get injured (1 is normal)    bench, starts: comes off the bench, or starts
   threes: share of shots that are 3s, by season (years in between are filled in)
   mid: midrange shooter   joke: chucks up bad 3s at the end of blowouts   enforcer: steps in when teammates get into it
   roams: leaves the ABA for a year or more at a time, then comes back
   turn: chance (0 to 1) of getting into a game when healthy, for players at the end of the bench
   sticks: chance (0 to 1) of having a roster spot each season    tussle, fast, bumbly, lefty: special plays */
var ABA_STORY = {
  "White Doggey": { text: "Best player in the league.", star: 1, floor: -0.2, plus: { f2: 0.012, f3: 0.01 }, times: { mpg: 1.06, u: 1.04 } },
  "Ruff": { text: "Second best player in the league. Good shooter.", star: 1, floor: -0.6, cap: 0.7, plus: { f3: 0.01 } },
  "Sniffles": { text: "Brother of White Doggey.", with: "White Doggey" },
  "Mr. Dog": { text: "Big man who gets a lot of rebounds. More of an enforcer than a shooter.", enforcer: 1, threes: { 2012: 0.008 }, times: { drb: 1.06, orb: 1.04 } },
  "Bear": { text: "Aggressive and an aggravator. Gets into tussles.", tussle: 1, times: { pf: 1.3 } },
  "Huckle": { text: "Irritator.", tussle: 0.6, times: { pf: 1.15 } },
  "Bruno": { text: "Very fast.", fast: 1, times: { tS: 1.4 } },
  "Elephant": { text: "Retired after an eye injury." },
  "Gray Bear": { text: "Very old.", threes: { 2012: 0.02 }, sticks: 0.5, hurt: 1.4, times: { mpg: 0.8 } },
  "Nico": { text: "Bumbly player. Sometimes tries a 3 as a joke at the end of games, but he is bad at them.", joke: 1, threes: { 2012: 0.015 }, bumbly: 1, sticks: 0.55, times: { tT: 1.8 } },
  "Kanga": { text: "Injury prone.", hurt: 2.6 },
  "Scratch": { text: "End of the bench player who comes and goes: some years in the ABA, some overseas or in the D-League.", sticks: 0.95, roams: 1, turn: 0.5, times: { mpg: 0.8 } },
  "Easter Bunny": { text: "Bench player who provides a spark.", bench: 1, spark: 1, sticks: 0.8 },
  "Boopsy": { text: "3 and D player.", times: { p3: 1.12 }, plus: { d: -0.02 } },
  "Mad Bear": { text: "Aggressive rebounder and high-energy big man who does not shoot 3s.", energy: 1, threes: { 2012: 0.012 }, times: { orb: 1.15, drb: 1.05, pf: 1.1 } },
  "Bunny Hop": { text: "Good shooter but a bad defender.", plus: { f3: 0.01, d: 0.018 } },
  "Buttons": { text: "Backup who is now a starter, but a poor defender.", threes: { 2012: 0.004 }, starts: 1, times: { mpg: 1.12 }, early: { mpg: 0.6 }, plus: { d: 0.018 } },
  "Bee Bear": { text: "Used to be a starter but now comes off the bench. Did not shoot 3s early in his career but takes more of them now.", threes: { 2012: 0.015, 2017: 0.02, 2018: 0.04, 2020: 0.1, 2025: 0.24 }, bench: 1, times: { mpg: 0.72 }, early: { mpg: 1.35 } },
  "Hamster": { text: "3-point specialist who almost only shoots 3s. Mostly a benchwarmer.", sticks: 0.8, bench: 1, threes: { 2012: 0.6, 2017: 0.65, 2018: 0.74, 2020: 0.88 }, times: { mpg: 0.55 }, plus: { f3: 0.02 } },
  "Norris": { text: "Shoots 3s in the D-League but is asked to play in the paint in the ABA.", threes: { 2012: 0.02 } },
  "Fuzz Bear": { text: "Stretched his game out to the 3-point line in 2019 and keeps shooting more of them.", threes: { 2012: 0.02, 2017: 0.03, 2018: 0.08, 2019: 0.14, 2024: 0.32 } },
  "Dogmatix": { text: "Inside player who does not shoot 3s.", threes: { 2012: 0.02 } },
  "Sally": { text: "Shoots a 3 now and then, but not often.", threes: { 2012: 0.1 } },
  "Monkey": { text: "Had to start shooting 3s to stay in the league.", sticks: 0.45, threes: { 2012: 0.02, 2017: 0.03, 2018: 0.29, 2021: 0.42 } },
  "Pedro": { text: "Lefty big man who can shoot.", sticks: 0.5, lefty: 1, times: { p3: 1.5 }, plus: { f3: 0.02 } },
  "Lambey": { text: "Good offensive rebounder and midrange shooter who started taking more 3s in 2019.", mid: 1, threes: { 2012: 0.03, 2017: 0.05, 2018: 0.25, 2022: 0.33 }, times: { orb: 1.15 } },
  "Barry": { text: "Tallish bear from Oregon. Rebounds well for a forward and does not shoot many 3s.", threes: { 2026: 0.08 }, times: { orb: 2, drb: 1.6 } },
  "Doogey": { text: "Old dog. Not a good shooter, but sticks around the league.", threes: { 2012: 0.03 }, sticks: 0.95, plus: { f2: -0.02, f3: -0.03 } }
};

/* Players who left for good. last = the last season they played (start year). */
var ABA_GONE = {
  "Knot Ear Bunny": { last: 2016, why: "Got lost and never played again" },
  "Otto the First": { last: 2016, why: "Disappeared at the same time as Knot Ear Bunny" },
  "Elephant": { last: 2020, why: "Had to retire because one of his eyes fell out", retired: true },
  "Dr. Bones": { last: 2017, why: "Went on to be the league's announcer", staff: true }
};

/* INJURIES: name, fewest games out, most games out. 99 means out for the season. */
var ABA_INJURIES = {
  minor: [["loose stitching", 1, 4], ["a stubbed paw", 1, 3], ["a scuffed nose", 1, 2], ["a bent ear", 1, 3], ["matted fur", 1, 1], ["a sore paw", 1, 4], ["a tweaked ankle", 1, 4],
    ["back spasms", 1, 5], ["a bruised knee", 1, 4], ["a jammed paw", 1, 3], ["a tight hamstring", 2, 5], ["the flu", 1, 3], ["an upset stuffing", 1, 2]],
  medium: [["a popped seam", 5, 12], ["a stuffing leak", 6, 14], ["a loose button eye", 5, 12], ["a twisted tail", 5, 10], ["a sprained tail", 6, 15], ["a sprained ankle", 5, 14], ["a pulled hamstring", 7, 16],
    ["a strained calf", 6, 13], ["bruised ribs", 5, 10], ["a concussion", 4, 9], ["a sprained knee", 9, 18]],
  major: [["a ripped seam", 15, 30], ["a torn seam", 18, 35], ["a ripped arm", 25, 45], ["a major stuffing loss", 18, 40], ["a broken paw", 22, 42], ["an eye that fell out", 25, 50],
    ["a torn meniscus", 22, 45], ["a stress fracture", 25, 50], ["a dislocated shoulder", 15, 32], ["a high ankle sprain", 14, 26]],
  season: [["a torn ACL", 99, 99], ["a broken leg", 99, 99], ["a ruptured Achilles", 99, 99], ["a tail torn clean off", 99, 99]]
};

/* Where players go when they are not in the ABA. About half are in the D-League, the rest abroad.
   ABA_HOME: players who usually play in one country when they are away. */
// Overseas leagues, stronger ones with higher numbers. Better players go to the stronger leagues.
var ABA_COUNTRIES = { "Spain": 10, "Turkey": 9, "China": 8, "France": 7, "Germany": 7, "Israel": 7, "Italy": 7, "Greece": 7, "Australia": 5, "Lithuania": 4, "Serbia": 4, "Japan": 3, "Belgium": 1, "Poland": 1, "South Korea": 1, "Puerto Rico": 1 };
var ABA_HOME = { "Nounours": "France", "Asterix": "France", "Dogmatix": "France", "Janchi": "Hungary", "Janchi Jr.": "Hungary" };

/* Players who were around but playing overseas before their first ABA season. */
var ABA_OVERSEAS = { "Sniffles": { 2014: "Spain", 2015: "Spain", 2016: "Turkey", 2017: "Turkey" } };

/* Full names, shown on player pages. */
var ABA_FULL = {
  "Tommy": "Tommy Turtle", "Sally": "Sally Cat", "Alfredo": "Alfredo the Hedgehog", "Boing": "Boing Chicken", "Toots": "Toots Cow", "Boots": "Boots Fox", "Chester": "Chester Squirrel",
  "Edgar": "Edgar the Bear", "Eduardo": "Eduardo the Bear", "Epimenio": "Epimenio Sheep", "Flopsy": "Flopsy the Bunny", "Geathers": "Geathers the Dog",
  "Hanley": "Hanley the Seal", "Husky": "Husky Dog", "Jonathan": "Jonathan the Deer", "Jorge": "Jorge the Giraffe", "Leo": "Leo the Tiger", "Trevor": "Trevor the Dog",
  "Louis": "Louis the Seal", "Nibbles": "Nibbles the Sheep", "Nounours": "Nounours Bear", "Oswald": "Oswald Bunny", "Wilbur": "Wilbur Bunny",
  "Otto": "Otto Otter the Second", "Otto the First": "Otto Otter the First", "Parsnip": "Parsnip the Bear", "Parsons": "Parsons the Bear", "Pebbles": "Pebbles the Hippo",
  "Piddles": "Piddles the Bear", "Puffson": "Puffson the Bear", "Randolph": "Randolph the Deer", "Rawls": "Rawls the Bear", "Roscoe": "Roscoe the Red Panda",
  "Templeton": "Templeton the Dog", "Twiggles": "Twiggles the Bunny", "Webster": "Webster the Lobster", "Poo Poo": "Poo Poo Panda", "Barry": "Barry the Bear"
};

/* League staff: name, photo. */
var ABA_STAFF = {
  commissioner: ["Nicholas the Dog", "nicholas"],
  announcer: ["Dr. Bones", "dr-bones"],
  coaches: { D: ["Star the Starfish", "star"], O: ["Octo the Octopus", "octo"] }, // head coaches: D is Dogville, O is the other team
  referees: [["Magnet Dog", "magnet-dog"], ["Magnet Monkey", "magnet-monkey"], ["Tweet the Bird", "tweet"], ["Sharky", "sharky"], ["Lowley Worm", "lowley"], ["Curly the Seahorse", "curly"], ["Lob Ster", "lob"]]
};

/* Photos in photos/ (name in lowercase with dashes, .webp). */
var ABA_PHOTOS = "alfredo asterix barry-the-bear bear bee-bear beep-bear big-bear boing boopsy boots bradley brown-doggey bruno bubbles bunny bunny-hop buttons carmel chester cloudy curly dogmatix doogey dr-bones easter-bunny edgar eduardo elephant epimenio flopsy fuzz-bear geathers gray-bear hamster hanley hoot huckle husky janchi janchi-jr jonathan jorge kanga knot-ear-bunny lambey leo little-bear lob louis lowley mad-bear magnet-dog magnet-monkey maynard milky monkey mr-dog nibbles nicholas nico norris nounours-bear octo oswald otto otto-the-first parsnip parsons pebbles pedro piddles ponzoe poo-poo-panda puffson randolph rawls roscoe ruff sally scratch sharky silly-monkey sniffles star stinky templeton tommy-turtle toots trevor tweet twiggles webster white-doggey wilbur yellow-doggey".split(" ");
var ABA_PHOTO_NAME = { "Poo Poo": "poo-poo-panda", "Nounours": "nounours-bear", "Tommy": "tommy-turtle", "Barry": "barry-the-bear" };

/* Real opening night rosters. out = injured on opening night. */
var ABA_OPENING = {
  "2017": { D: ["White Doggey","Ponzoe","Bee Bear","Kanga","Mr. Dog","Poo Poo","Easter Bunny","Doogey","Elephant","Fuzz Bear","Nico","Yellow Doggey","Big Bear","Monkey","Milky"],
    O: ["Ruff","Boopsy","Mad Bear","Bunny Hop","Lambey","Bear","Brown Doggey","Bunny","Buttons","Sally","Hamster","Little Bear","Cloudy","Carmel","Norris"], out: {} },
  "2018": { D: ["White Doggey","Sniffles","Bunny","Beep Bear","Mr. Dog","Bear","Bruno","Sally","Elephant","Fuzz Bear","Hamster","Gray Bear","Maynard","Poo Poo","Monkey"],
    O: ["Ruff","Boopsy","Mad Bear","Bunny Hop","Buttons","Yellow Doggey","Brown Doggey","Bee Bear","Huckle","Dogmatix","Ponzoe","Little Bear","Husky","Hoot","Pedro"], out: { D: ["Kanga"], O: ["Lambey"] } }
};

/* 4. THE REAL SEASONS, keyed by the year they started.
   name, GP, GS, MIN, FG, FGA, 3P, 3PA, FT, FTA, DRB, ORB, AST, PF, PTS, STL, BLK, TO
   ESTIMATED, because they were not on the original sheets:
     2017-18: MIN, AST, PF, STL, BLK, TO     2018-19: STL, BLK, TO
   Everything else is exactly as recorded.
   Dogville's 2017-18 line comes from the game logs. */
var ABA_REAL = { "2017": {
 reg: { D: [
  ["White Doggey",77,77,3041,830,1501,366,674,454,502,426,131,474,180,2480,98,23,257],
  ["Ponzoe",73,73,2354,345,786,89,217,217,261,328,79,221,116,996,59,19,90],
  ["Bee Bear",68,68,2089,308,631,2,11,152,212,291,82,387,130,770,64,78,152],
  ["Kanga",69,68,2265,387,766,144,314,213,257,311,87,247,158,1131,105,10,106],
  ["Mr. Dog",75,74,2538,357,562,2,4,135,339,964,272,288,159,851,85,153,94],
  ["Poo Poo",20,1,183,15,35,5,16,5,5,10,6,22,13,40,7,2,10],
  ["Easter Bunny",78,7,817,80,158,28,55,38,46,76,24,76,45,226,42,9,24],
  ["Doogey",68,6,715,84,143,2,4,67,78,110,34,86,64,237,19,10,27],
  ["Elephant",44,1,435,59,92,17,25,41,47,31,15,35,23,176,8,4,20],
  ["Fuzz Bear",69,5,704,70,117,0,4,31,52,111,27,56,51,171,9,19,27],
  ["Nico",60,1,475,35,55,0,1,13,16,54,11,41,31,83,7,4,38],
  ["Yellow Doggey",37,1,348,43,78,25,40,16,16,15,8,42,21,127,20,2,17],
  ["Big Bear",32,0,224,9,14,0,0,0,0,10,4,21,13,18,6,3,9],
  ["Monkey",43,1,355,18,41,1,1,13,19,30,9,33,23,50,6,5,14],
  ["Milky",6,0,40,1,2,0,1,0,0,0,0,4,3,2,2,0,1],
  ["Otto",52,3,490,45,89,15,30,21,23,37,12,49,29,126,13,6,17],
  ["Tommy",15,0,110,9,11,2,3,2,2,4,1,11,7,22,4,2,4],
  ["Gray Bear",30,2,264,17,31,1,1,4,7,24,11,21,16,39,5,5,12],
  ["Beep Bear",34,11,541,79,144,20,50,33,36,58,16,49,32,211,11,5,29],
  ["Bubbles",1,0,6,0,0,0,0,0,0,0,0,1,0,0,0,0,0],
  ["Scratch",39,0,310,8,38,2,8,16,22,19,3,36,17,34,8,3,12],
  ["Huckle",42,0,401,53,85,20,35,27,28,38,15,35,22,153,10,2,19],
  ["Bear",30,4,373,54,94,19,37,35,36,33,12,46,24,162,11,2,25],
  ["Maynard",4,0,29,1,2,0,1,1,1,2,1,3,2,3,1,0,1],
  ["Sally",24,6,314,32,75,7,28,8,10,27,5,32,18,79,6,4,15],
  ["Little Bear",5,0,40,4,6,0,1,0,0,1,1,4,3,8,1,0,1],
  ["Boots",19,1,177,15,28,4,9,9,9,11,1,16,11,43,6,3,6],
  ["Cloudy",3,0,21,1,1,0,0,0,0,2,0,2,1,2,1,0,1]
],
 O: [
  ["Ruff",74,74,2923,670,1246,266,486,326,368,375,101,391,183,1932,66,20,282],
  ["Boopsy",69,68,2370,408,797,152,310,214,242,276,60,309,145,1182,68,27,138],
  ["Mad Bear",69,68,2246,365,653,7,15,175,218,333,71,272,162,912,38,57,96],
  ["Bunny Hop",71,69,2432,439,771,154,288,206,235,338,92,291,184,1238,103,35,140],
  ["Lambey",58,55,1765,198,317,5,15,85,168,543,131,175,126,486,47,122,69],
  ["Bear",48,1,458,43,82,16,33,23,29,30,9,62,33,125,15,4,30],
  ["Brown Doggey",79,11,1015,114,230,32,68,71,78,98,29,109,56,331,48,6,44],
  ["Bunny",77,10,970,117,204,31,61,65,78,100,32,99,58,330,25,8,35],
  ["Buttons",76,26,1392,198,258,1,3,64,114,421,134,117,99,461,33,47,61],
  ["Sally",50,0,407,17,40,5,9,12,16,27,7,46,27,51,8,6,14],
  ["Hamster",61,3,606,56,104,20,35,31,35,38,8,65,38,163,17,5,31],
  ["Little Bear",27,1,241,17,31,7,10,15,17,12,1,29,16,56,7,3,10],
  ["Cloudy",6,0,46,1,3,0,1,0,0,2,0,5,4,2,2,0,1],
  ["Carmel",17,0,133,8,15,2,3,4,4,4,1,15,10,22,2,1,4],
  ["Norris",13,0,110,6,11,0,1,2,3,10,3,11,8,14,5,2,5],
  ["Hoot",3,0,24,2,2,0,0,0,0,1,1,2,2,4,0,0,1],
  ["Beep Bear",40,2,412,42,68,13,22,21,26,40,16,40,27,118,12,4,17],
  ["Huckle",35,11,623,108,171,37,64,54,56,84,15,59,38,307,30,4,27],
  ["Dogmatix",27,1,235,15,22,0,0,1,1,28,5,19,16,31,4,5,5],
  ["Gray Bear",25,0,204,13,21,0,0,8,9,10,6,17,13,34,5,4,11],
  ["Yellow Doggey",26,4,353,56,82,13,32,34,35,38,4,46,24,159,27,2,17],
  ["Elephant",28,5,358,43,83,16,35,35,38,41,11,31,22,137,7,4,16],
  ["Doogey",5,0,61,8,13,0,0,7,7,10,5,8,6,23,2,1,3],
  ["Boing",10,1,114,12,21,3,6,7,7,12,3,13,8,34,3,1,5],
  ["Silly Monkey",16,0,127,7,13,0,1,0,0,7,2,10,8,14,4,1,4],
  ["Milky",1,0,10,0,2,0,1,2,2,0,0,1,1,2,1,0,0],
  ["Husky",1,0,12,2,3,1,1,1,1,2,0,1,1,6,0,0,1],
  ["Dr. Bones",4,0,34,1,4,0,0,0,0,4,1,4,3,2,1,0,2]
] },
 po: { D: [
  ["White Doggey",13,13,468,135,240,65,109,52,52,60,10,58,20,387,17,4,41],
  ["Ponzoe",13,13,418,41,111,2,33,18,22,51,5,31,15,102,8,3,20],
  ["Bee Bear",13,13,418,54,104,0,0,28,34,55,7,62,19,136,11,16,23],
  ["Kanga",13,13,430,73,136,31,59,35,38,55,4,38,22,212,20,2,22],
  ["Mr. Dog",12,12,393,72,99,0,0,16,25,131,43,36,18,160,13,18,15],
  ["Bear",13,0,142,13,29,5,9,4,4,4,1,14,6,35,4,1,9],
  ["Easter Bunny",13,0,143,14,32,4,10,2,2,9,0,11,6,34,7,1,4],
  ["Sally",12,0,129,7,22,1,4,2,2,5,0,11,5,17,3,2,5],
  ["Beep Bear",13,0,149,23,41,8,13,18,18,20,4,11,6,72,3,2,6],
  ["Fuzz Bear",12,1,151,17,26,0,0,2,4,25,3,10,8,36,2,4,7],
  ["Otto",8,0,84,5,9,0,2,3,3,2,0,7,4,13,2,1,4],
  ["Gray Bear",7,0,71,2,3,0,0,0,0,3,0,4,3,4,2,1,4],
  ["Doogey",9,0,93,4,6,0,0,2,2,3,0,9,6,10,2,1,4],
  ["Boots",3,0,31,2,2,0,0,0,0,1,0,2,1,4,1,1,1]
],
 O: [
  ["Ruff",13,13,451,106,194,47,89,48,53,61,2,54,21,307,8,2,48],
  ["Boopsy",12,12,396,68,123,23,53,33,39,44,10,46,18,192,10,4,28],
  ["Mad Bear",12,12,389,65,106,0,1,25,26,60,9,42,21,155,6,9,16],
  ["Bunny Hop",13,12,403,38,119,5,53,14,18,56,6,43,23,95,18,4,22],
  ["Lambey",13,13,419,64,97,2,5,18,37,102,27,37,23,148,10,31,16],
  ["Yellow Doggey",13,0,143,18,33,5,14,2,2,10,0,17,7,43,10,0,7],
  ["Brown Doggey",13,0,142,5,28,3,8,3,4,12,0,14,6,16,6,1,6],
  ["Bunny",13,0,142,13,28,3,8,7,8,9,2,13,7,36,4,1,5],
  ["Huckle",10,3,182,35,59,14,22,20,22,25,4,16,9,104,6,1,9],
  ["Buttons",13,0,155,41,51,0,0,15,17,65,12,12,8,97,4,6,8],
  ["Elephant",8,0,85,8,13,3,3,1,1,1,1,7,4,20,2,1,4],
  ["Dogmatix",7,0,71,0,2,0,0,0,0,1,0,5,4,0,1,1,2],
  ["Hamster",9,0,91,1,3,1,1,0,0,0,0,9,5,3,2,1,6],
  ["Silly Monkey",4,0,41,2,2,1,1,0,0,0,0,3,2,5,1,0,1],
  ["Husky",1,0,10,0,0,0,0,0,0,0,0,1,1,0,1,0,1]
] },
 /* conference, round, team, wins, team, wins, then every score (a 1 at the end means overtime) */
 bracket: [
  ["W",1,"Tootville",4,"Doo Dog",1,[[114,109],[91,84],[88,91],[104,82],[113,76]]],
  ["W",1,"Scratch Doo",3,"Niff Doo",4,[[100,95],[106,109,1],[99,93],[110,113],[95,97,1],[110,101],[111,114]]],
  ["W",1,"Doo Nip",2,"Dogville",4,[[91,85],[93,105],[92,99],[90,93],[113,106],[94,96]]],
  ["W",1,"Dooville",4,"Nip Pudle",0,[[106,92],[103,87],[107,103],[94,90]]],
  ["E",1,"Pudle Nippy",4,"Doo Bone",0,[[108,88],[86,77],[113,95],[115,106]]],
  ["E",1,"Oo Dog",4,"Pudle Bay",1,[[102,99],[106,90],[101,105],[89,86],[95,80]]],
  ["E",1,"Scratch Bone",4,"Oo Pudle",1,[[99,102],[99,92],[127,109],[110,96],[107,102]]],
  ["E",1,"Firehydrant",4,"Pudleville",1,[[96,103],[114,86],[87,84,1],[121,101],[97,92]]],
  ["W",2,"Tootville",4,"Niff Doo",0,[[120,97],[96,91],[109,83],[106,93]]],
  ["W",2,"Dooville",4,"Dogville",3,[[84,95],[121,110],[79,76],[88,101],[91,101],[93,66],[92,89]]],
  ["E",2,"Pudle Nippy",4,"Oo Dog",1,[[107,103],[101,97],[110,116],[127,115],[103,88]]],
  ["E",2,"Firehydrant",2,"Scratch Bone",4,[[106,101],[92,114],[101,106],[110,83],[104,110],[102,107]]],
  ["W",3,"Tootville",4,"Dooville",2,[[103,95],[98,93],[98,121],[105,102],[82,95],[97,89]]],
  ["E",3,"Pudle Nippy",4,"Scratch Bone",3,[[107,103],[86,102],[110,95],[107,115],[98,86],[99,104,1],[110,106]]],
  ["F",4,"Tootville",3,"Pudle Nippy",4,[[86,85],[80,83],[86,70],[79,93],[129,107],[85,86],[87,109]]]
 ],
 standings: [
  ["Tootville",58,24,""],
  ["Dooville",51,31,""],
  ["Doo Nip",49,33,""],
  ["Scratch Doo",47,35,""],
  ["Niff Doo",46,36,""],
  ["Dogville",45,37,""],
  ["Nip Pudle",43,39,""],
  ["Doo Dog",41,41,""],
  ["Doo Pudle",38,44,""],
  ["Nipville",37,45,""],
  ["Sniffville",35,47,""],
  ["Doo Oo",35,47,""],
  ["Dog Bay",33,49,""],
  ["Dog Doo",31,51,""],
  ["Dog Nip",30,52,""],
  ["Pudle Nippy",64,18,""],
  ["Firehydrant",49,33,""],
  ["Scratch Bone",48,34,""],
  ["Oo Dog",47,35,""],
  ["Pudle Bay",46,36,""],
  ["Oo Pudle",45,37,""],
  ["Pudleville",44,38,""],
  ["Doo Bone",40,42,""],
  ["Nip Puppy",37,45,""],
  ["Dog Bone",34,48,""],
  ["Nip Oo",34,48,""],
  ["Pudle Nip",33,49,""],
  ["Doo Dogy",31,51,""],
  ["Dog Dogy",28,54,""],
  ["Arf Toot",25,57,""]
 ]
}, "2018": {
 reg: { D: [
  ["White Doggey",60,60,1871,392,871,153,430,225,296,196,52,317,124,1162,68,17,145],
  ["Sniffles",67,67,2003,307,636,70,182,217,272,224,57,237,136,901,51,30,134],
  ["Bee Bear",38,38,1166,183,357,4,15,97,115,206,49,227,87,467,37,54,91],
  ["Kanga",26,25,764,161,321,49,135,73,92,96,16,89,61,444,44,5,37],
  ["Mr. Dog",55,55,1746,281,455,0,5,105,166,578,237,211,123,667,64,119,70],
  ["Bear",74,19,1408,286,631,124,339,123,160,127,29,188,101,819,48,10,110],
  ["Easter Bunny",14,1,209,12,44,3,19,11,13,18,6,19,11,38,11,3,6],
  ["Sally",77,24,1521,136,341,8,32,81,120,127,50,166,99,361,45,16,60],
  ["Beep Bear",77,49,2045,312,648,169,409,126,227,176,58,193,135,919,47,18,92],
  ["Fuzz Bear",76,25,1535,192,438,11,36,74,99,360,167,125,126,469,20,49,65],
  ["Otto",20,1,192,15,34,4,13,8,8,14,5,20,12,42,5,3,7],
  ["Gray Bear",60,2,595,66,120,0,2,15,24,89,28,45,39,147,12,14,32],
  ["Doogey",24,1,217,26,49,0,2,19,25,27,7,30,26,71,10,2,7],
  ["Boots",15,0,92,7,15,3,8,2,2,9,2,6,5,19,4,2,4],
  ["Janchi",3,0,9,0,1,0,0,0,0,3,0,1,0,0,0,0,0],
  ["Nico",13,0,81,12,22,0,1,2,3,17,1,5,6,26,1,1,4],
  ["Toots",18,0,114,10,26,1,2,5,8,8,1,29,9,26,6,1,5],
  ["Ponzoe",37,6,641,98,195,29,81,41,53,62,21,69,40,266,16,7,29],
  ["Bruno",65,11,1255,185,429,150,371,87,112,89,33,158,85,607,21,10,84],
  ["Little Bear",5,0,5,0,0,0,0,0,0,1,0,1,0,0,0,0,0],
  ["Poo Poo",25,0,143,21,40,15,31,11,15,11,6,21,13,68,7,2,7],
  ["Bradley",6,0,40,4,7,0,0,3,3,2,0,3,4,11,1,0,2],
  ["Elephant",43,7,801,102,241,36,103,47,62,62,20,66,45,287,16,12,35],
  ["Maynard",38,2,307,32,79,11,33,17,21,28,11,26,22,92,10,3,9],
  ["Cloudy",2,0,6,1,1,1,1,0,0,0,0,0,0,3,0,0,0],
  ["Stinky",2,0,8,1,3,0,1,0,0,1,0,2,2,2,0,0,0],
  ["Monkey",15,0,58,6,14,2,4,1,2,10,2,4,4,15,2,1,2],
  ["Bunny",33,17,785,88,210,0,13,35,49,54,17,70,39,211,30,5,29],
  ["Hamster",25,0,188,16,49,16,47,6,6,8,4,16,9,54,6,2,10]
],
 O: [
  ["Ruff",65,65,2039,442,989,199,510,298,370,201,36,269,127,1381,44,15,206],
  ["Boopsy",66,66,2067,344,741,134,338,170,235,240,55,265,126,992,52,29,143],
  ["Mad Bear",68,52,1855,246,500,1,5,102,142,232,103,220,135,595,36,29,89],
  ["Bunny Hop",55,55,1700,223,509,67,192,133,170,173,37,199,130,646,84,23,81],
  ["Lambey",39,39,1139,135,278,21,69,78,126,239,75,108,82,369,21,91,53],
  ["Yellow Doggey",77,14,1413,226,508,94,258,98,127,116,30,181,97,644,81,11,72],
  ["Brown Doggey",75,13,1328,143,390,68,221,70,96,101,36,139,71,424,55,8,54],
  ["Bunny",44,12,888,93,192,4,17,50,58,85,26,95,60,240,31,6,35],
  ["Huckle",77,26,1669,219,569,94,263,130,182,138,42,152,102,662,61,13,69],
  ["Buttons",76,40,1889,282,490,1,1,131,191,554,247,150,135,696,44,87,69],
  ["Dogmatix",63,3,702,56,130,0,6,28,40,98,40,49,47,140,11,15,17],
  ["Hamster",39,2,447,58,140,34,93,27,34,40,21,50,29,177,10,3,26],
  ["Elephant",27,1,293,33,63,7,21,10,13,23,4,24,19,83,6,5,13],
  ["Silly Monkey",32,0,316,32,73,8,26,9,12,25,5,21,19,81,9,3,9],
  ["Asterix",13,0,83,4,15,1,5,5,5,7,4,12,6,14,4,1,4],
  ["Hoot",28,1,238,28,65,14,37,5,6,17,8,12,14,75,6,2,10],
  ["Husky",27,0,235,28,64,17,42,20,24,17,4,24,15,93,6,2,11],
  ["Scratch",24,0,105,2,12,1,3,5,6,11,1,15,5,10,3,1,4],
  ["Pedro",13,0,78,3,16,2,10,3,5,5,3,12,5,11,3,1,4],
  ["Norris",3,0,12,1,2,0,0,0,0,0,0,0,0,2,0,0,0],
  ["Milky",1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ["Little Bear",29,1,147,18,46,12,32,8,8,8,2,18,10,56,4,2,6],
  ["Big Bear",5,0,15,0,1,0,0,0,0,0,0,0,0,0,1,0,1],
  ["Bee Bear",32,17,793,134,304,2,12,56,89,162,67,170,50,326,22,31,53],
  ["Ponzoe",29,3,322,30,84,22,66,14,23,23,5,25,11,96,8,3,15],
  ["Bubbles",7,0,19,2,5,0,1,0,0,2,1,1,0,4,1,0,1],
  ["Roscoe",5,0,12,1,3,0,0,0,0,4,0,2,1,2,0,0,1]
] },
 po: { D: [
  ["White Doggey",18,18,656,142,312,53,152,108,122,37,6,82,36,445,23,6,52],
  ["Sniffles",18,18,649,86,185,10,37,40,46,48,17,77,37,222,13,10,46],
  ["Bunny",18,18,712,104,208,0,6,39,53,53,15,55,41,247,26,4,27],
  ["Beep Bear",18,18,644,68,167,42,118,28,36,38,7,43,39,206,15,7,30],
  ["Mr. Dog",18,18,664,123,217,0,0,38,61,227,98,55,36,284,24,43,30],
  ["Bear",18,0,230,38,94,16,45,6,7,17,1,35,17,98,7,2,16],
  ["Bruno",17,0,226,40,107,40,106,13,13,16,19,30,17,133,4,2,15],
  ["Sally",16,0,167,15,46,0,0,3,5,12,2,17,16,33,5,2,6],
  ["Elephant",13,0,152,13,47,0,11,11,12,14,6,18,11,37,3,2,7],
  ["Fuzz Bear",16,0,169,30,55,2,10,10,13,38,16,19,8,72,3,5,8],
  ["Gray Bear",5,0,17,0,3,0,0,0,0,7,0,3,3,0,0,0,1],
  ["Hamster",6,0,17,3,9,3,9,0,0,3,1,4,1,9,1,0,1],
  ["Kanga",4,0,42,5,13,0,6,6,6,3,2,4,7,16,2,0,3]
],
 O: [
  ["Ruff",18,18,669,118,281,52,146,79,96,35,5,84,29,367,12,4,59],
  ["Boopsy",18,18,655,60,194,19,82,44,54,36,10,50,55,183,16,6,40],
  ["Mad Bear",17,17,580,84,177,0,0,41,50,66,33,59,38,209,13,7,24],
  ["Bunny Hop",18,18,665,96,217,35,97,49,60,40,4,47,41,276,25,7,35],
  ["Lambey",18,18,633,69,163,16,52,35,51,61,18,33,30,189,10,40,23],
  ["Yellow Doggey",15,0,221,32,80,14,39,9,11,25,2,25,16,87,13,1,11],
  ["Brown Doggey",12,0,154,19,45,4,22,8,8,14,3,17,11,50,6,1,6],
  ["Bee Bear",18,1,327,117,238,0,1,56,67,94,44,67,28,290,11,7,17],
  ["Huckle",14,0,185,26,72,11,33,14,15,13,4,21,16,77,5,1,9],
  ["Buttons",15,0,231,42,73,0,0,16,23,56,29,35,15,100,5,8,8],
  ["Dogmatix",6,0,13,2,4,0,0,0,0,6,0,4,2,4,0,0,0],
  ["Ponzoe",5,0,12,0,5,0,3,4,4,2,1,7,6,4,0,0,1]
] },
 seeds: { "Dog Dogy": 6, "Oo Pudle": 7 },
 bracket: [
  ["W",1,"Tootville",4,"Niff Doo",1],["W",1,"Dogville",4,"Dog Doo",2],["W",1,"Dooville",4,"Doo Oo",1],["W",1,"Doo Nip",4,"Doo Pudle",1],
  ["E",1,"Pudle Nippy",4,"Doo Dogy",0],["E",1,"Dog Bone",4,"Firehydrant",3],["E",1,"Pudleville",4,"Dog Dogy",2],["E",1,"Scratch Bone",4,"Oo Pudle",2],
  ["W",2,"Dogville",4,"Tootville",3],["W",2,"Dooville",4,"Doo Nip",2],["E",2,"Dog Bone",4,"Pudle Nippy",3],["E",2,"Scratch Bone",4,"Pudleville",0],
  ["W",3,"Dooville",4,"Dogville",1],["E",3,"Scratch Bone",4,"Dog Bone",1],["F",4,"Scratch Bone",4,"Dooville",1]
 ]
} };

/* 6. MOVES IN 2017-18 AND 2018-19. Made up to fit the original rosters and box scores: date, type, what happened, players.
   Change a line here and it changes on the Transactions page and the player pages. */
var ABA_TXNS = {
  "2017": [
    ["2017-06-22", "trade", "Dogville trades Carmel and Hamster to Other Team for Fuzz Bear and Elephant", ["Carmel", "Hamster", "Fuzz Bear", "Elephant"]],
    ["2017-07-01", "fa", "Ruff re-signs with Other Team (2 years)", ["Ruff"]],
    ["2017-07-03", "fa", "Boopsy re-signs with Other Team (3 years)", ["Boopsy"]],
    ["2017-07-05", "fa", "Fuzz Bear re-signs with Dogville (4 years)", ["Fuzz Bear"]],
    ["2017-07-07", "fa", "Bear re-signs with Other Team (3 years)", ["Bear"]],
    ["2017-07-10", "fa", "Elephant re-signs with Dogville (1 year)", ["Elephant"]],
    ["2017-07-12", "fa", "Easter Bunny re-signs with Dogville (1 year)", ["Easter Bunny"]],
    ["2017-07-14", "fa", "Brown Doggey re-signs with Other Team (1 year)", ["Brown Doggey"]],
    ["2017-07-15", "fa", "Scratch is not re-signed by Other Team and becomes a free agent", ["Scratch"]],
    ["2017-07-18", "fa", "Doogey re-signs with Dogville (1 year)", ["Doogey"]],
    ["2017-07-20", "fa", "Hamster re-signs with Other Team (1 year)", ["Hamster"]],
    ["2017-07-22", "fa", "Nico re-signs with Dogville (1 year)", ["Nico"]],
    ["2017-07-25", "fa", "Gray Bear re-signs with Other Team (1 year)", ["Gray Bear"]],
    ["2017-07-27", "fa", "Monkey re-signs with Dogville (1 year)", ["Monkey"]],
    ["2017-08-09", "sign", "Dogville signs Scratch", ["Scratch"]],
    ["2017-09-05", "sign", "Other Team signs Sally from a team in Spain", ["Sally"]],
    ["2017-09-12", "sign", "Dogville signs Big Bear from a team in Japan", ["Big Bear"]],
    ["2017-09-20", "sign", "Other Team signs Little Bear from a team in China and waives Janchi", ["Little Bear", "Janchi"]],
    ["2017-10-26", "sign", "Other Team waives Carmel", ["Carmel"]],
    ["2017-11-28", "sign", "Other Team signs Hoot from the D-League", ["Hoot"]],
    ["2017-12-05", "sign", "Other Team waives Hoot", ["Hoot"]],
    ["2017-12-09", "sign", "Dogville signs Milky from the D-League", ["Milky"]],
    ["2017-12-24", "sign", "Dogville signs Otto from the D-League and waives Milky", ["Otto", "Milky"]],
    ["2017-12-25", "sign", "Other Team signs Cloudy from a team in Israel", ["Cloudy"]],
    ["2018-01-12", "sign", "Other Team signs Carmel from the D-League and waives Cloudy", ["Carmel", "Cloudy"]],
    ["2018-01-12", "sign", "Dogville signs Tommy from the D-League", ["Tommy"]],
    ["2018-01-20", "sign", "Other Team signs Norris from the D-League", ["Norris"]],
    ["2018-01-24", "sign", "Dogville signs Poo Poo from a team in Greece and waives Scratch", ["Poo Poo", "Scratch"]],
    ["2018-01-30", "trade", "Dogville trades Huckle to Other Team for Beep Bear and Gray Bear", ["Huckle", "Beep Bear", "Gray Bear"]],
    ["2018-01-31", "sign", "Other Team signs Dogmatix from a team in France", ["Dogmatix"]],
    ["2018-02-08", "sign", "Dogville signs Bubbles from a team in Israel to a 10-day contract", ["Bubbles"]],
    ["2018-02-10", "trade", "Dogville trades Yellow Doggey and Elephant to Other Team for Bear and Little Bear", ["Yellow Doggey", "Elephant", "Bear", "Little Bear"]],
    ["2018-02-15", "sign", "Other Team waives Norris", ["Norris"]],
    ["2018-02-18", "sign", "Bubbles's 10-day contract with Dogville is up", ["Bubbles"]],
    ["2018-02-18", "sign", "Dogville waives Tommy", ["Tommy"]],
    ["2018-02-18", "sign", "Dogville signs Maynard from the D-League to a 10-day contract", ["Maynard"]],
    ["2018-02-21", "trade", "Dogville trades Doogey to Other Team for Sally", ["Doogey", "Sally"]],
    ["2018-02-21", "sign", "Other Team signs Boing from the D-League and waives Carmel", ["Boing", "Carmel"]],
    ["2018-02-23", "sign", "Dogville waives Big Bear", ["Big Bear"]],
    ["2018-02-28", "sign", "Maynard's 10-day contract with Dogville is up", ["Maynard"]],
    ["2018-03-03", "sign", "Other Team signs Silly Monkey from the D-League and waives Doogey", ["Silly Monkey", "Doogey"]],
    ["2018-03-07", "sign", "Dogville signs Boots from the D-League", ["Boots"]],
    ["2018-03-08", "sign", "Dogville signs Doogey", ["Doogey"]],
    ["2018-03-13", "sign", "Other Team waives Boing", ["Boing"]],
    ["2018-03-15", "sign", "Dogville waives Little Bear", ["Little Bear"]],
    ["2018-03-17", "sign", "Other Team signs Dr. Bones from the D-League to a 10-day contract", ["Dr. Bones"]],
    ["2018-03-27", "sign", "Dr. Bones's 10-day contract with Other Team is up", ["Dr. Bones"]],
    ["2018-04-06", "sign", "Dogville signs Cloudy and waives Nico", ["Cloudy", "Nico"]],
    ["2018-04-16", "sign", "Other Team signs Milky", ["Milky"]],
    ["2018-04-16", "sign", "Other Team signs Husky from a team in Israel", ["Husky"]]
  ],
  "2018": [
    ["2018-07-01", "fa", "Mr. Dog re-signs with Dogville (3 years)", ["Mr. Dog"]],
    ["2018-07-02", "sign", "Dogville signs Sniffles from a team in Turkey", ["Sniffles"]],
    ["2018-07-02", "fa", "Beep Bear re-signs with Dogville (2 years)", ["Beep Bear"]],
    ["2018-07-04", "fa", "Lambey re-signs with Other Team (2 years)", ["Lambey"]],
    ["2018-07-05", "fa", "Huckle re-signs with Other Team (2 years)", ["Huckle"]],
    ["2018-07-06", "fa", "Kanga re-signs with Dogville (2 years)", ["Kanga"]],
    ["2018-07-08", "fa", "Sally re-signs with Dogville (2 years)", ["Sally"]],
    ["2018-07-09", "fa", "Brown Doggey re-signs with Other Team (2 years)", ["Brown Doggey"]],
    ["2018-07-11", "fa", "Elephant re-signs with Other Team (2 years)", ["Elephant"]],
    ["2018-07-12", "fa", "Dogmatix re-signs with Other Team (3 years)", ["Dogmatix"]],
    ["2018-07-13", "fa", "Easter Bunny re-signs with Dogville (1 year)", ["Easter Bunny"]],
    ["2018-07-14", "fa", "Cloudy is not re-signed by Dogville and becomes a free agent", ["Cloudy"]],
    ["2018-07-14", "fa", "Milky is not re-signed by Other Team and becomes a free agent", ["Milky"]],
    ["2018-07-16", "fa", "Gray Bear re-signs with Dogville (2 years)", ["Gray Bear"]],
    ["2018-07-17", "fa", "Hamster re-signs with Other Team (2 years)", ["Hamster"]],
    ["2018-07-18", "fa", "Poo Poo is not re-signed by Dogville and becomes a free agent", ["Poo Poo"]],
    ["2018-07-20", "fa", "Doogey re-signs with Dogville (1 year)", ["Doogey"]],
    ["2018-07-21", "fa", "Otto re-signs with Dogville (1 year)", ["Otto"]],
    ["2018-07-23", "fa", "Husky is not re-signed by Other Team and becomes a free agent", ["Husky"]],
    ["2018-07-24", "fa", "Silly Monkey re-signs with Other Team (1 year)", ["Silly Monkey"]],
    ["2018-07-25", "fa", "Monkey is not re-signed by Dogville and becomes a free agent", ["Monkey"]],
    ["2018-07-27", "fa", "Boots re-signs with Dogville (1 year)", ["Boots"]],
    ["2018-09-06", "sign", "Other Team signs Asterix from the D-League", ["Asterix"]],
    ["2018-09-19", "sign", "Dogville signs Janchi from a team in Hungary and waives Ponzoe", ["Janchi", "Ponzoe"]],
    ["2018-11-01", "dl", "Other Team sends Dogmatix to the D-League", ["Dogmatix"]],
    ["2018-11-01", "sign", "Other Team signs Hoot from the D-League", ["Hoot"]],
    ["2018-11-08", "sign", "Dogville signs Ponzoe from the D-League", ["Ponzoe"]],
    ["2018-11-08", "sign", "Dogville signs Nico from a team in Italy", ["Nico"]],
    ["2018-11-08", "sign", "Dogville signs Toots from the D-League", ["Toots"]],
    ["2018-11-08", "sign", "Other Team signs Husky from a team in Israel", ["Husky"]],
    ["2018-11-08", "sign", "Other Team signs Pedro from a team in Greece", ["Pedro"]],
    ["2018-11-09", "sign", "Other Team signs Scratch from a team in France and waives Hoot", ["Scratch", "Hoot"]],
    ["2018-11-09", "dl", "Dogville sends Janchi to the D-League", ["Janchi"]],
    ["2018-11-09", "dl", "Other Team sends Asterix to the D-League", ["Asterix"]],
    ["2018-11-11", "dl", "Dogville sends Nico to the D-League", ["Nico"]],
    ["2018-11-11", "dl", "Other Team sends Husky to the D-League", ["Husky"]],
    ["2018-11-11", "dl", "Other Team sends Pedro to the D-League", ["Pedro"]],
    ["2018-11-11", "dl", "Other Team calls Dogmatix up from the D-League", ["Dogmatix"]],
    ["2018-11-17", "sign", "Dogville signs Bruno from the D-League", ["Bruno"]],
    ["2018-11-17", "dl", "Dogville sends Boots to the D-League", ["Boots"]],
    ["2018-11-17", "dl", "Dogville sends Toots to the D-League", ["Toots"]],
    ["2018-11-21", "sign", "Dogville signs Little Bear from a team in China", ["Little Bear"]],
    ["2018-11-21", "sign", "Other Team signs Norris from the D-League", ["Norris"]],
    ["2018-11-22", "dl", "Dogville calls Nico up from the D-League", ["Nico"]],
    ["2018-11-22", "sign", "Dogville signs Poo Poo from a team in Greece", ["Poo Poo"]],
    ["2018-11-25", "dl", "Dogville sends Poo Poo to the D-League", ["Poo Poo"]],
    ["2018-11-25", "sign", "Other Team signs Hoot", ["Hoot"]],
    ["2018-11-28", "dl", "Dogville calls Toots up from the D-League", ["Toots"]],
    ["2018-11-28", "dl", "Other Team calls Husky up from the D-League", ["Husky"]],
    ["2018-12-02", "sign", "Other Team waives Norris and Hoot", ["Norris", "Hoot"]],
    ["2018-12-02", "dl", "Other Team sends Husky to the D-League", ["Husky"]],
    ["2018-12-02", "dl", "Other Team calls Pedro up from the D-League", ["Pedro"]],
    ["2018-12-02", "dl", "Dogville calls Poo Poo up from the D-League", ["Poo Poo"]],
    ["2018-12-05", "dl", "Dogville calls Boots up from the D-League", ["Boots"]],
    ["2018-12-07", "trade", "Dogville trades Little Bear to Other Team for cash", ["Little Bear"]],
    ["2018-12-08", "sign", "Dogville signs Bradley from a team in Spain", ["Bradley"]],
    ["2018-12-10", "sign", "Dogville waives Otto", ["Otto"]],
    ["2018-12-10", "dl", "Dogville sends Boots to the D-League", ["Boots"]],
    ["2018-12-10", "dl", "Dogville sends Poo Poo to the D-League", ["Poo Poo"]],
    ["2018-12-10", "dl", "Other Team sends Pedro to the D-League", ["Pedro"]],
    ["2018-12-10", "dl", "Other Team sends Little Bear to the D-League", ["Little Bear"]],
    ["2018-12-12", "dl", "Dogville calls Janchi up from the D-League", ["Janchi"]],
    ["2018-12-14", "sign", "Dogville signs Carmel from the D-League and waives Janchi", ["Carmel", "Janchi"]],
    ["2018-12-20", "sign", "Dogville waives Carmel", ["Carmel"]],
    ["2018-12-20", "dl", "Dogville calls Poo Poo up from the D-League", ["Poo Poo"]],
    ["2018-12-20", "sign", "Other Team signs Milky from the D-League", ["Milky"]],
    ["2018-12-20", "dl", "Other Team calls Asterix up from the D-League", ["Asterix"]],
    ["2018-12-26", "sign", "Dogville signs Monkey from the D-League", ["Monkey"]],
    ["2018-12-28", "sign", "Dogville waives Bradley and Nico", ["Bradley", "Nico"]],
    ["2018-12-28", "dl", "Dogville sends Monkey to the D-League", ["Monkey"]],
    ["2018-12-28", "dl", "Dogville calls Boots up from the D-League", ["Boots"]],
    ["2019-01-01", "dl", "Dogville sends Boots to the D-League", ["Boots"]],
    ["2019-01-04", "sign", "Dogville waives Toots", ["Toots"]],
    ["2019-01-04", "sign", "Other Team waives Milky", ["Milky"]],
    ["2019-01-06", "trade", "Dogville trades Easter Bunny and Doogey to Other Team for Elephant", ["Easter Bunny", "Doogey", "Elephant"]],
    ["2019-01-06", "sign", "Other Team waives Easter Bunny and Doogey", ["Easter Bunny", "Doogey"]],
    ["2019-01-06", "sign", "Dogville signs Maynard from a team in Germany", ["Maynard"]],
    ["2019-01-06", "sign", "Dogville signs Cloudy from a team in Israel to a 10-day contract", ["Cloudy"]],
    ["2019-01-06", "dl", "Other Team calls Husky up from the D-League", ["Husky"]],
    ["2019-01-06", "dl", "Other Team calls Little Bear up from the D-League", ["Little Bear"]],
    ["2019-01-09", "dl", "Other Team sends Husky to the D-League", ["Husky"]],
    ["2019-01-09", "dl", "Other Team sends Little Bear to the D-League", ["Little Bear"]],
    ["2019-01-09", "dl", "Dogville calls Boots up from the D-League", ["Boots"]],
    ["2019-01-16", "sign", "Cloudy's 10-day contract with Dogville is up", ["Cloudy"]],
    ["2019-01-16", "dl", "Dogville sends Boots to the D-League", ["Boots"]],
    ["2019-01-16", "sign", "Dogville signs Stinky from a team in China to a 10-day contract", ["Stinky"]],
    ["2019-01-16", "sign", "Other Team signs Big Bear from a team in Poland", ["Big Bear"]],
    ["2019-01-19", "sign", "Other Team waives Scratch and Silly Monkey", ["Scratch", "Silly Monkey"]],
    ["2019-01-19", "dl", "Other Team calls Husky up from the D-League", ["Husky"]],
    ["2019-01-19", "dl", "Other Team calls Little Bear up from the D-League", ["Little Bear"]],
    ["2019-01-19", "dl", "Dogville calls Monkey up from the D-League", ["Monkey"]],
    ["2019-01-23", "sign", "Other Team signs Hoot", ["Hoot"]],
    ["2019-01-25", "sign", "Other Team waives Asterix", ["Asterix"]],
    ["2019-01-26", "sign", "Stinky's 10-day contract with Dogville is up", ["Stinky"]],
    ["2019-01-27", "dl", "Other Team calls Pedro up from the D-League", ["Pedro"]],
    ["2019-02-02", "sign", "Other Team waives Big Bear", ["Big Bear"]],
    ["2019-02-05", "trade", "Dogville trades Bee Bear and Ponzoe to Other Team for Bunny and Hamster", ["Bee Bear", "Ponzoe", "Bunny", "Hamster"]],
    ["2019-02-09", "sign", "Other Team signs Piddles from a team in France to a 10-day contract", ["Piddles"]],
    ["2019-02-14", "dl", "Dogville sends Poo Poo to the D-League", ["Poo Poo"]],
    ["2019-02-19", "sign", "Piddles's 10-day contract with Other Team is up", ["Piddles"]],
    ["2019-02-21", "sign", "Other Team signs Piddles to a second 10-day contract", ["Piddles"]],
    ["2019-02-21", "dl", "Dogville calls Boots up from the D-League", ["Boots"]],
    ["2019-02-27", "dl", "Dogville calls Poo Poo up from the D-League", ["Poo Poo"]],
    ["2019-02-27", "sign", "Dogville waives Boots", ["Boots"]],
    ["2019-03-03", "sign", "Piddles's 10-day contract with Other Team is up", ["Piddles"]],
    ["2019-03-15", "sign", "Dogville signs Scratch to a 10-day contract", ["Scratch"]],
    ["2019-03-24", "dl", "Dogville sends Poo Poo to the D-League", ["Poo Poo"]],
    ["2019-03-25", "sign", "Scratch's 10-day contract with Dogville is up", ["Scratch"]],
    ["2019-03-29", "dl", "Other Team sends Husky to the D-League", ["Husky"]],
    ["2019-04-01", "sign", "Other Team signs Bubbles from a team in Israel", ["Bubbles"]],
    ["2019-04-03", "sign", "Other Team signs Roscoe from a team in Germany and waives Pedro", ["Roscoe", "Pedro"]],
    ["2019-04-12", "sign", "Dogville signs Nico", ["Nico"]],
    ["2019-06-30", "fa", "Nico is not re-signed by Dogville and becomes a free agent", ["Nico"]],
    ["2019-06-30", "fa", "Monkey is not re-signed by Dogville and becomes a free agent", ["Monkey"]],
    ["2019-06-30", "fa", "Bubbles is not re-signed by Other Team and becomes a free agent", ["Bubbles"]],
    ["2019-06-30", "fa", "Roscoe is not re-signed by Other Team and becomes a free agent", ["Roscoe"]]
  ]
};

/* 7. JERSEY NUMBERS. The number each player asks for. If a teammate already has it he takes another one,
   and now and then somebody switches over the summer. */
var ABA_NUMBERS = {
  "White Doggey": 3, "Sniffles": 13, "Bunny": 9, "Beep Bear": 8, "Mr. Dog": 44, "Bear": 5, "Bruno": 2, "Sally": 32, "Elephant": 50, "Fuzz Bear": 45, "Hamster": 30, "Gray Bear": 55,
  "Maynard": 40, "Poo Poo": 1, "Monkey": 42, "Piddles": 26, "Boots": 12, "Bubbles": 14, "Toots": 21, "Nico": "00", "Nibbles": 25, "Bradley": 24, "Janchi": 7, "Puffson": 54, "Carmel": 27,
  "Tommy": 18, "Otto": 28, "Kanga": 23, "Cloudy": 20, "Edgar": 7, "Silly Monkey": 16, "Scratch": 36, "Asterix": 29, "Easter Bunny": 17, "Ruff": 4, "Boopsy": 11, "Mad Bear": 33, "Bunny Hop": 22,
  "Buttons": 52, "Yellow Doggey": 0, "Brown Doggey": 19, "Bee Bear": 31, "Huckle": 10, "Dogmatix": 51, "Ponzoe": 15, "Little Bear": 43, "Husky": 41, "Hoot": 53, "Pedro": 49, "Milky": 37, "Leo": 39,
  "Stinky": 99, "Epimenio": 48, "Norris": 47, "Nounours": 46, "Flopsy": 34, "Boing": 6, "Twiggles": 61, "Dr. Bones": 91, "Jorge": 75, "Eduardo": 8, "Louis": 66, "Lambey": 35, "Doogey": 12,
  "Alfredo": 30, "Big Bear": 72, "Chester": 1, "Geathers": 33, "Hanley": 56, "Janchi Jr.": 77, "Jonathan": 24, "Knot Ear Bunny": 25, "Oswald": 11, "Otto the First": 28, "Parsnip": 57, "Parsons": 85,
  "Pebbles": 50, "Randolph": 32, "Rawls": 9, "Roscoe": 5, "Templeton": 14, "Trevor": 20, "Webster": 88, "Wilbur": 13, "Barry": 38
};

/* 8. HOTHEADS. How likely each player is to get a technical, from the real games (3 for anybody not listed). */
var ABA_TEMPER = { "Mr. Dog": 24, "Buttons": 18, "Bunny Hop": 15, "Doogey": 15, "Bee Bear": 14, "Mad Bear": 16, "Bear": 14, "Huckle": 12, "Kanga": 10, "Lambey": 10, "Boopsy": 10, "Ponzoe": 10, "Yellow Doggey": 10, "Sniffles": 8, "Bunny": 8, "White Doggey": 7, "Fuzz Bear": 8, "Ruff": 6, "Sally": 7, "Elephant": 5, "Beep Bear": 5, "Brown Doggey": 5, "Bruno": 4 };
