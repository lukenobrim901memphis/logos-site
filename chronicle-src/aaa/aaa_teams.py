"""
Triple-A team names for the Chronicle.

CITY   - what the box score titles, linescores and standings show
SHORT  - nicknames, used when a box score title gets too long (like TEAM_SHORT in the MLB app)
ABBR   - three-letter codes for the leaders lists

A team that isn't listed (a new team or a renamed one) still works: the page falls
back to its full name, so just add it here when it shows up.
"""

SPORT_ID = 11                       # Triple-A in the MLB Stats API
LEAGUES = {117: "IL", 112: "PCL"}   # International League, Pacific Coast League
LEAGUE_NAMES = {"IL": "International League", "PCL": "Pacific Coast League"}
LEAGUE_LETTERS = {"IL": "IL", "PCL": "PCL"}

CITY = {
    # International League
    "Buffalo Bisons":                   "Buffalo",
    "Charlotte Knights":                "Charlotte",
    "Columbus Clippers":                "Columbus",
    "Durham Bulls":                     "Durham",
    "Gwinnett Stripers":                "Gwinnett",
    "Indianapolis Indians":             "Indianapolis",
    "Iowa Cubs":                        "Iowa",
    "Jacksonville Jumbo Shrimp":        "Jacksonville",
    "Lehigh Valley IronPigs":           "Lehigh Valley",
    "Louisville Bats":                  "Louisville",
    "Memphis Redbirds":                 "Memphis",
    "Nashville Sounds":                 "Nashville",
    "Norfolk Tides":                    "Norfolk",
    "Omaha Storm Chasers":              "Omaha",
    "Rochester Red Wings":              "Rochester",
    "Scranton/Wilkes-Barre RailRiders": "Scranton/WB",
    "St. Paul Saints":                  "St. Paul",
    "Syracuse Mets":                    "Syracuse",
    "Toledo Mud Hens":                  "Toledo",
    "Worcester Red Sox":                "Worcester",
    # Pacific Coast League
    "Albuquerque Isotopes":             "Albuquerque",
    "El Paso Chihuahuas":               "El Paso",
    "Las Vegas Aviators":               "Las Vegas",
    "Oklahoma City Comets":             "Oklahoma City",
    "Oklahoma City Baseball Club":      "Oklahoma City",
    "Reno Aces":                        "Reno",
    "Round Rock Express":               "Round Rock",
    "Sacramento River Cats":            "Sacramento",
    "Salt Lake Bees":                   "Salt Lake",
    "Sugar Land Space Cowboys":         "Sugar Land",
    "Tacoma Rainiers":                  "Tacoma",
}

SHORT = {
    "Buffalo": "Bisons", "Charlotte": "Knights", "Columbus": "Clippers", "Durham": "Bulls",
    "Gwinnett": "Stripers", "Indianapolis": "Indians", "Iowa": "I-Cubs", "Jacksonville": "Shrimp",
    "Lehigh Valley": "IronPigs", "Louisville": "Bats", "Memphis": "Redbirds", "Nashville": "Sounds",
    "Norfolk": "Tides", "Omaha": "Chasers", "Rochester": "Wings", "Scranton/WB": "RailRiders",
    "St. Paul": "Saints", "Syracuse": "Mets", "Toledo": "Mud Hens", "Worcester": "WooSox",
    "Albuquerque": "Isotopes", "El Paso": "Chihuahuas", "Las Vegas": "Aviators",
    "Oklahoma City": "Comets", "Reno": "Aces", "Round Rock": "Express", "Sacramento": "River Cats",
    "Salt Lake": "Bees", "Sugar Land": "Cowboys", "Tacoma": "Rainiers",
}

ABBR = {
    "Buffalo": "Buf", "Charlotte": "Clt", "Columbus": "Col", "Durham": "Dur", "Gwinnett": "Gwn",
    "Indianapolis": "Ind", "Iowa": "Iow", "Jacksonville": "Jax", "Lehigh Valley": "LV",
    "Louisville": "Lou", "Memphis": "Mem", "Nashville": "Nas", "Norfolk": "Nor", "Omaha": "Oma",
    "Rochester": "Roc", "Scranton/WB": "SWB", "St. Paul": "StP", "Syracuse": "Syr",
    "Toledo": "Tol", "Worcester": "Wor",
    "Albuquerque": "Abq", "El Paso": "ElP", "Las Vegas": "LVg", "Oklahoma City": "OKC",
    "Reno": "Ren", "Round Rock": "RR", "Sacramento": "Sac", "Salt Lake": "SL",
    "Sugar Land": "SgL", "Tacoma": "Tac",
}


def city(full_name):
    return CITY.get(full_name, full_name)


def short(city_name):
    return SHORT.get(city_name, city_name)


def abbr(full_name):
    c = city(full_name)
    return ABBR.get(c, c[:3])
