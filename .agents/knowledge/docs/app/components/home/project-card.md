# ProjectCard (`src/app/components/home/project-card.ts`)

This file provides static utility methods for formatting and styling project data displayed in lists, specifically handling relative time calculation, color generation based on ID, and name abbreviation.

## Look here to
- how to generate a consistent color hue for a project given its ID
- how to convert an ISO date string into a relative time string (e.g., "5 min ago")
- how to create a two-letter initials abbreviation from a project name
- what the `ProjectCard` class is responsible for in the home view

## Not here
- The definition of the `scoped` function used for internationalization ([i18n/i18n.md](/i18n/i18n.md)).
- The structure or rendering logic of the project card component itself.

## How it works
### Calculating relative time
1. Input `iso` string is checked for existence. If null/undefined, returns "".
2. `new Date(iso)` is created and checked if it results in an invalid date (`isNaN`). If so, returns "".
3. Time difference `s` (in seconds) is calculated between `now` and `then`.
4. If `s < 60`, returns localized string for "just now" via `tr("status.relative_time_just_now")`.
5. If less than 60 minutes, calculates minutes (`m`) and returns localized string via `tr("status.relative_time_minutes_ago", { m: m })`.
6. If less than 24 hours, calculates hours (`h`) and returns localized string via `tr("status.relative_time_hours_ago", { h: h })`.
7. If exactly 1 day, returns the literal string "yesterday".
8. If less than 30 days, calculates days (`d`) and returns localized string via `tr("status.relative_time_days_ago", { d: d })`.
9. Otherwise (30+ days), returns the date formatted as Year/Month/Day using `toLocaleDateString`.

### Generating project hue
1. Initializes hue `h` to 0.
2. Iterates over each character of the input `id`.
3. Updates `h` using the formula `(h * 31 + id.charCodeAt(i)) >>> 0`.
4. Returns the final value modulo 360.

### Generating project initials
1. Trims the input `name` and splits it by whitespace, underscores, hyphens, or dots, filtering out empty strings.
2. If no words exist, returns "?".
3. If only one word exists, returns the first two uppercase letters of that word.
4. If multiple words exist, returns the first letter of the first word concatenated with the first letter of the second word, both uppercased.

## Changing it
### Adjusting time threshold for "yesterday"
1. Modify the condition `if (d === 1)` within `relativeTime` to change the day count considered "yesterday".
2. If the logic needs to change how days are calculated, review the division factors (60, 60, 24) in `relativeTime`.

### Changing the color generation algorithm
1. Modify the loop logic inside `hue` to use a different hashing or modulo function to generate the hue from the project ID.

## Contracts & pitfalls
- The `relativeTime` function relies on the `tr` function from `scoped("app.home.home_utils")` to resolve localized strings for time statuses.
- The `hue` function produces a deterministic, non-cryptographic hash based on character codes; changes to the algorithm will alter color consistency.
- The `initials` function assumes standard word separation (space, underscore, hyphen, dot) for abbreviation; unusual separators may lead to unexpected results.

## Configuration
No configuration.
