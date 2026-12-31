HOW TO ADD THIS TO YOUR SITE
1. Copy the whole aba folder into your logos-site folder, next to style.css.
2. Copy the two icons in images/navigation into your images/navigation folder.
3. index.html is your home page with two new cards, ABA and AFL, added at the end. It is the same one that comes
   with the AFL. Replace yours with it, or copy just those cards over if yours has changed.
4. Push to GitHub.

TO CHANGE THE TEAMS
Open aba-data.js. Each team has an "nba" code for the real team whose schedule it follows.
To show a logo on the scoreboard, add logo:"photos/your-file.png" to a team.
Changing teams or updating the engine changes the simulated history, so do it before you share the page.

TO CHANGE HOW OFTEN PLAYERS MOVE
At the top of aba-league.js, edit ABA_MOVES: stay (chance a player re-signs), tradeChance (per season)
and signings (free agent pickups per season).

TO CHANGE WHEN PLAYERS JOINED
For somebody who joins in the middle of a season, add him to ABA_JOINED too.
In aba-data.js, edit ABA_ARRIVED (first season) and ABA_EXTRA (players with no stats on file, like Knot Ear Bunny).

PHOTOS
Player photos are in photos/. Copy that whole folder too. To add one, save it there as
name.webp and add the name to the ABA_PHOTOS list in aba-data.js.

TO CHANGE HOW GOOD DOGVILLE IS
At the top of aba-league.js, edit ABA_BALANCE. A higher "dogville" number makes them win more
(-2.5 is a slightly above average team, 0 is a regular contender).

TO CHANGE WHERE PLAYERS GO WHEN THEY ARE NOT IN THE ABA
In aba-data.js, edit ABA_COUNTRIES and ABA_HOME. The most players a team uses in a season is
mostUsed in ABA_MOVES at the top of aba-league.js.

REAL SEASONS
2017-18 and 2018-19 are in ABA_REAL in aba-data.js, with a note on which columns are estimates.

POSITIONS AND STORYLINES
In aba-data.js, ABA_POS sets positions and ABA_STORY sets how each player's storyline affects their game.
The notes above ABA_STORY explain every setting.

MORE THINGS YOU CAN EDIT IN aba-data.js
ABA_COLORS (team colors), ABA_INJURIES (injuries and how long they last), ABA_COUNTRIES (overseas leagues),
ABA_OPENING (real opening night rosters).
In aba-league.js, ABA_MOVES sets trades, 10-day contracts and signings per season.
ABA_OVERSEAS (in aba-data.js) lists players who were overseas before their first ABA season, like Sniffles.
ABA_ARRIVED is when a player first showed up. Weaker players may take a year or more in the D-League or overseas to reach the ABA.
Fading players nobody signs can retire, at most 3 each summer.
aba-2018.js has every 2018-19 score and Dogville's 100 real box scores, copied from the handwritten pages.
roams: 1 (in ABA_STORY) makes a player come and go between the ABA and overseas or the D-League, like Scratch.
aba-2017.js has Dogville's 95 real 2017-18 box scores, copied from the handwritten pages.
The "made" line in it has imagined scores for the rest of the league that season, which fit the final standings.
aba-replay.js makes up plays for those 195 games so they can be watched. Every game ends on the original box score.
aba-court.js draws the plays on the court when you watch a game. It cannot change a score or a stat.
The moves for 2017-18 and 2018-19 are made up to fit the box scores. They are in ABA_TXNS at the end of aba-data.js.
Jersey numbers: ABA_NUMBERS in aba-data.js is the number each player asks for.
Technicals: ABA_TEMPER in aba-data.js is how likely each player is to get one. Technicals, flagrants and ejections never change a score.
What an advanced stat means when you point at it: ABOUT in aba.js. Poor, average and good are the bottom 30%, middle 40% and top 30% of the league.
BPM and WAR are rateTeam in aba.js. The BPM weights are Basketball Reference's.
