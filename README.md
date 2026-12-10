# Madrid trip planner

[Open the live planner](https://bkyddlee.github.io/madrid-travel-planner/)

### Try both final project rounds

1. **Weekend cost comparison.** Set two travelers and two nights, then change to one traveler. Compare the room share and per-person total for the same city.
2. **Source-backed trip dashboard.** Choose Spain and open Check operator on a city card. Spanish destinations include archived PS5 itineraries. International cards link to flight and hotel searches.

Open **Plan around my classes**, enter when your last class ends and your return deadline in Madrid time, then choose **Use travel window**. The planner calculates the nights and prepares dated booking searches. Confirm travel times with the operator.

## Original PS5 workflow

Finds time between classes for a trip. You provide your current city, weekly class schedule, and group size. The program saves your travel preferences from the first run and calculates free windows for the next 28 days. The agent researches transport, stays, and activities and proposes a timed itinerary. You decide whether to take the trip, and the program saves your decision.

The program considers every gap between classes over the next 28 days, including midweek trips, and reserves 60 minutes before each class. Windows start at or after the current local time. Window labels use the departure city's local calendar time. The agent checks actual transport durations and destination time zones when researching a trip. It uses Madrid time for Madrid and the laptop's time zone for other cities, so set the laptop to your departure city's time zone before using another city.

## How to run

From the assignments repository, run `cd ps5` and `node planner.mjs start`. Enter classes like `Mon 09:00-10:30; Fri 14:00-16:00`, or enter `none` if you have none. Use Node.js 20 or later.

The program automatically starts Codex with live web search after collecting the trip details, follows `skills/plan-weekend/SKILL.md`, prints the researched plan, and saves `proposal.md` beside that run's input. Research can take several minutes. It sends the departure city, group size, saved preferences and available travel windows to your signed-in Codex service. The detailed class timetable stays local. This uses your Codex account's usage allowance.

Install Codex and sign in with `codex login` before the first online run. On this Mac, the program can use the CLI bundled with the ChatGPT app. On other machines, put `codex` on PATH or set `CODEX_BIN` to its executable path.

If research fails, the input is saved and the error prints a retry command. Run `node planner.mjs research RUN_DIR` to retry that run. An existing proposal is preserved if research fails or returns no web-backed sources. A successful retry replaces the proposal. Review the generated plan, then run `node planner.mjs save RUN_DIR PROPOSAL.md "your decision"`, substituting the run folder and proposal path.

Run `node --test planner.test.mjs research.test.mjs` to check scheduling, research validation, saved-output behavior and concurrent requests.

## Where its data lives

The program reads and writes the one-time preferences in `.local/profile.json`. Each run has a private `.local/runs/<id>/input.json` with the settings and calculated windows. Its `proposal.md` is the generated trip plan and `research.json` records when research finished and how many web searches completed. Its `output.json` records the agent's proposal and your decision. Git ignores these files. Put copies with identifying details removed in `examples/<id>/` before committing evidence.

## Website
Run `python3 scrape.py` and then `python3 -m http.server 8000`. Open http://localhost:8000. Run tests with `python3 -m unittest` and `node --test`.

### Weekend cost comparison
Set travelers, nights and personal budget, then choose Compare trips. Open Price breakdown to replace fictional costs with quotes. Edits last until reload.

### Source-backed trip dashboard
Spanish cities link to their operators and archived PS5 itineraries. The daily Pages build checks route pages for advertised euro minimums. Two general information links are link-only. Blocked, missing and script-rendered fares can be unavailable. A page minimum may concern a different departure or promotion. Verify dates and availability with the operator. No live hotel quotes are collected.
