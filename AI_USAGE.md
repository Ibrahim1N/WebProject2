# AI Usage

The project instructions ask us to be open about where AI helped us, so this file describes it. We used AI as a working assistant, not as a replacement for understanding the code. Each entry says what I asked for and decided, what the AI produced, and how I checked the result. Small autocomplete suggestions are not included.

## Understanding the project (16 December 2026 — Ibrahim)

Before writing any code, I wanted to understand what we were actually working with. I explained to Claude Code what we were going to build, shared the supplied backend and explained the requirements.

After comparing the three options, we chose CampusShare as our scenario. To make sure the explanation matched reality, I ran the backend's own tests (all 32 passed), went through the endpoints in Swagger, and checked the requirement summary against the instruction PDF.

## Planning the three weeks (16 December 2026 — Ibrahim)

Next I asked Claude Code to help turn the requirements into a three-week plan. It drafted an outline of the architecture, the pages and routes, and a list of feature branches with the requirement IDs each one covers. I set the pace at about fifteen meaningful commits per week, and we decided to keep the plan as an internal team document rather than putting it in the repository.

I checked the planned search filters and sort options against the listing parameters in Swagger so the plan would only rely on things the backend really supports.

## Initial setup (16 December 2026 — Ibrahim)

For the setup, I asked Claude Code to create the React project with Vite and React Router, the folder structure, the `.gitignore`, and the README. 

To check the setup, I followed the README as a new user would, starting the backend and frontend and opening the app in the browser. I also ran a production build and used `git status` to confirm that `node_modules`, the `.env` files and the backend's runtime data are not tracked.

## The API client (16 December 2026 — Ibrahim)

Following the plan, I started with the API layer, since every page depends on it. On the `feature/api-client` branch, Claude Code wrote the functions that talk to the backend (`src/api/`), including the part that sends the selected user's ID with each request and turns backend errors into readable messages. It also wrote the `useApi` hook for loading and error states, and helpers for money (qəpik to AZN) and rental dates (inclusive day counting in Baku time). It also ran its own automated checks against the backend.

We then went through three design decisions in the code, and I chose how each should work. First, validation errors are returned field by field (`fieldErrors()`), so forms can show each message under its own input instead of one combined message. Second, `useApi` keeps the previous results visible while the next page or filter loads, so lists don't flash empty. Third, a price of 0 is shown as "Free" by default, to support free lending (CS01). Claude Code then updated the code to match.

I read through `client.js` and `useApi.js` until I could explain how they work, ran the linter and a build, and checked the rental calculations against the examples in the instructions: 10 AZN a day for 3 days and 2 units gives 60 AZN, and a same-day rental counts as one day. I also stopped the backend to confirm the app shows a clear "cannot reach the server" message instead of breaking. The pull request is reviewed by a teammate before it is merged.

## The Bonus 2 proposal (23 December 2026 — Ibrahim)

I asked Claude Code to go through the three bonus tasks with me, and we decided to go for Bonus 2. It suggested several ideas from the instructions and recommended waiting lists, which let students join a queue when an item is fully booked.

It laid out options for the main design questions with its own recommendation for each, and I agreed with all three recommendations. The waiting list is saved in the backend rather than in the browser. When a unit becomes free, the next person sees "Available now" and sends a normal request, so nothing is reserved for them. If the first person needs more units than are free, the offer goes to the next person whose request fits.

Claude Code then read the backend's availability and transaction code and wrote the full proposal document (P01–P11), including the business rules, the endpoint plan and a suggested work split. No code for this bonus has been written yet, because it needs the instructor's approval first.

## User switcher (feature/user-selection)

I worked with AI to build the user switcher feature in React so users can select a demo user, see their name and roles, and keep the selection across page refreshes. I decided to leave no user selected on initial load, show only the user's name in the dropdown, and show the active user's roles as badges.

The AI wrote the code for `userContext.js`, `UserProvider.jsx`, `useUser.js`, `UserSwitcher.jsx`, and the updates to `main.jsx`, `App.jsx`, and `index.css`. After PR #1 was merged into `main`, I merged `origin/main` into `feature/user-selection` and applied the review feedback.

I checked the feature by running the backend and frontend locally, switching users in the browser, testing page refresh persistence, testing a missing `localStorage` user ID (`usr-999`), and testing error recovery with the **Try again** button after stopping and restarting the backend.

## The Discover page (27 December 2026 — Ibrahim)

Before writing any code, Claude Code checked which filters the backend supports, and we discussed how the page should behave.

We started with when the filters should apply. An "Apply" button is simpler to build, but people would have to press it after every change. Applying them immediately feels faster, but the search box could then send a request for every letter. We chose immediately, with a short pause after typing to solve that problem.

Then we looked at where to keep the filters. Keeping them only in React state is easier, but a refresh or going back from a listing would lose everything. We chose to keep them in the page address, like `/?search=camera&page=2`, so refreshing, the back button and shared links all keep the search.

The last question was about items that aren't available. We could hide them, but then nobody could save them as a favourite or later join the waiting list we plan for Bonus 2. We chose to show them with an "Unavailable" label and added an "Available only" checkbox for people who don't want to see them.

We also talked about which filters to include. Condition and rental dates are our two filters specific to CampusShare (M02.03). We left out the maximum rental days, because every active listing in the demo data has the same limit of 7 days, so the filter would do nothing.

Claude Code brought most of the options and arguments into this discussion and said which one it preferred each time. The choices we ended up with are the ones it preferred.

Claude Code wrote the `useListingSearch` hook, the filter form, the debounced input, the pagination, the listing card and the page. It tested them against the backend and found and fixed a bug where two price fields changing at the same moment could overwrite each other. It also told me about one limit: once dates are chosen, the backend only returns items that are free on those dates, so unavailable ones are not shown.
