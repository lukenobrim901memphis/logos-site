HOW TO ADD THIS TO YOUR SITE
1. Copy the whole afl folder into your logos-site folder, next to style.css and your aba folder.
2. Copy images/navigation/afl.svg into your images/navigation folder (or use your own icon).
3. index.html is your home page with an AFL card added after ABA. Replace yours with it, or if yours
   has changed since, copy just this card in after the ABA one:

            <a href="afl/index.html" class="portfolio-item afl-card">
                <div class="logo-image-wrapper">
                    <img src="images/navigation/afl.svg" alt="AFL Navigation Icon">
                </div>
                <div class="item-info">
                    <h2>AFL</h2>
                </div>
            </a>

4. Push to GitHub.

WHAT EACH FILE IS
afl-data.js        teams, colors, players, ratings, staff and season strengths. This is the one to edit.
afl-games.js       your real 2018, 2019 and 2020 games, play by play, plus the 2020 scores and statuses.
afl-schedules.js   the NFL schedules from 2012 to 2026.
afl-engine.js      plays one game.
afl-replay.js      reads your real games and turns plays into words.
afl-field.js       draws the plays on the field when you watch a game. It cannot change a score or a stat.
afl-league.js      seasons, rosters, injuries, practice squads, trades and playoffs.
afl.js, afl.css    how the page looks and works.
photos/            the player and staff photos.

TO CHANGE THINGS (afl-data.js)
Add a player: copy a line in AFL_PLAYERS, change the name, position, number, side (S 49ers, O Other Team,
F free agent) and first season, and put his photo in photos/ as his-name.webp (then add his-name to AFL_PHOTOS).
For somebody who joins in the middle of a season, add joined: "2026-12-30" to his line, like Barry.
Someone leaves for good: add last: 2026, after first.
Change how good somebody is: change the numbers after r.

Jersey numbers: AFL_NUMBERS has your 2019 and 2020 numbers. In other years a few players switch each summer.
num in AFL_PLAYERS is the number a new player asks for first.
Numbers by position (RANGE in afl-league.js): QB, K, P 1-19. RB 20-49. OL 50-79. WR 10-19 and 80-89. TE 40-49 and 80-89.
Seven players on your real 2019 and 2020 rosters were given new numbers to fit; their old ones are listed above AFL_NUMBERS.

Injuries: AFL_ANIMALS says what animal everybody is, AFL_BODIES says which kinds of injuries each animal can get, and
AFL_INJURIES is the list, with the fewest weeks, most weeks and how common it is. Add new players to AFL_ANIMALS too.

Changing a player or a rating changes the made-up seasons too, because the whole history is worked out again.
Your real games never change. The numbers in AFL_SALT are what make the made-up parts of 2018, 2019 and 2020 fit
your real results, so ask Claude to redo them after a big change.

WHEN IT UPDATES
Every day at midnight Pacific. Many days have no games, just like the NFL. The 49ers score stays hidden on game day until you watch.

NEW SCHEDULES
After 2026 the page reuses earlier NFL schedules until a new one is added to afl-schedules.js.

TO TEST A DATE
Add ?date=2026-12-27 to the address, before any #.

Ties in the standings follow the NFL's tiebreakers starting in 2026 (steps in afl-league.js). Net touchdowns are not known for other teams, so after net points it is a coin toss.
Seasons through 2025 keep the simpler rules they were played with.

RTG+ (Ratings on the Stats page and the player pages) is rateAll in afl.js. 100 is average, every 15 points is one standard deviation.

Overtime: from December 30, 2026 both teams get the ball, like the NFL (newOvertime in AFL_SETTINGS). Earlier games keep the results they were played with. In four of them (2014 week 2, 2021 week 1, 2022 week 10, 2025 week 6) the team that was behind gets a last drive that comes up empty.
Punters hold on field goals and extra points. If the punter is hurt or kicking, the backup quarterback holds.

Trick plays: very rarely a running back, receiver or tight end throws a pass (tricks in afl-engine.js, about once a season per team, and fewer than half are caught). They only change who threw it, never the score.
Fake punts are rare too. Either team can run or throw one, and about half of them work.
