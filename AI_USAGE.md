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

## The waiting list backend, Bonus 2 (27 December 2026 — Ibrahim)

I told Claude Code that the professor had approved our proposal. It suggested building the backend part while the page layout was still in progress, and we discussed the design before any code was written. It compared the proposal with the supplied backend and found three cases the proposal didn't cover.

- **What does "2nd in line" count?** Either only the people ahead whose dates overlap, or everyone waiting for the item. We count only overlapping dates, because someone waiting for January doesn't affect a place in December.
- **Someone got the offer and sent a request, but the provider hasn't answered. What does the next person see?** Either they keep waiting, or they are told the item is available too. They keep waiting, so two people aren't told the same item is theirs. The downside we accepted is that a slow provider holds up the queue.
- **A confirmed rental is cancelled later. What happens to the entry?** Either it closes, or it goes back to its old place. It closes, so nobody who cancelled jumps back ahead of others, and they can join again.

Claude Code recommended the first option each time and I agreed with all three.

It then wrote the storage changes, the queue calculation, the endpoints, the Swagger description and 14 tests, including the example with Aylin, Murad and Leyla from the proposal. All 32 supplied tests still pass unchanged. One of them expects exactly 28 endpoints in `/openapi.json`, so our new endpoints are shown on the Swagger page but not in that file.

## The API client (16 December 2026 — Ibrahim)

Following the plan, I started with the API layer, since every page depends on it. On the `feature/api-client` branch, Claude Code wrote the functions that talk to the backend (`src/api/`), including the part that sends the selected user's ID with each request and turns backend errors into readable messages. It also wrote the `useApi` hook for loading and error states, and helpers for money (qəpik to AZN) and rental dates (inclusive day counting in Baku time). It also ran its own automated checks against the backend.

After this first version I asked Claude Code to change how we work: first we discuss a feature, then it writes the code, and then we record the decisions here. We started by going back over three choices in the API client.

- **Error messages.** The code put all validation errors into one combined message. The other option was to return them field by field, so a form can show each message under its own input. I chose field by field, and Claude Code changed the code (`fieldErrors()`).
- **Loading the next page.** We could keep the old results on screen or clear them and show a spinner. I kept the old results, so lists don't flash empty.
- **Items that cost 0.** We could show "Free" or "0.00 AZN". I chose "Free", which also fits free lending (CS01).

I also asked whether the project requires code comments. Claude Code said it doesn't, but that short comments on the tricky parts help. I told it to remove the big comment blocks and only leave a few short ones that sound natural.

I read through `client.js` and `useApi.js` until I could explain how they work, ran the linter and a build, and checked the rental calculations against the examples in the instructions: 10 AZN a day for 3 days and 2 units gives 60 AZN, and a same-day rental counts as one day. I also stopped the backend to confirm the app shows a clear "cannot reach the server" message instead of breaking. The pull request is reviewed by a teammate before it is merged.

## The Bonus 2 proposal (23 December 2026 — Ibrahim)

I asked Claude Code to explain the three bonus tasks. It recommended finishing the mandatory part first and then doing Bonus 1, because that reuses the request form. I decided to go for Bonus 2 instead. From the ideas in the instructions, such as rental extensions and damage management, it recommended waiting lists, which let students join a queue when an item is fully booked.

It wrote the first version of the proposal with its own recommendations for three main questions, and then asked me to confirm or change them. I agreed with all three. The waiting list is saved in the backend rather than in the browser. When a unit becomes free, the next person sees "Available now" and sends a normal request, so nothing is reserved for them. If the first person needs more units than are free, the offer goes to the next person whose request fits.

Claude Code then read the backend's availability and transaction code and wrote the full proposal document (P01–P11), including the business rules, the endpoint plan and a suggested work split. No code for this bonus has been written yet, because it needs the instructor's approval first.
## User switcher (feature/user-selection)

I worked with AI to build the user switcher feature in React so users can select a demo user, see their name and roles, and keep the selection across page refreshes. I decided to leave no user selected on initial load, show only the user's name in the dropdown, and show the active user's roles as badges.

The AI wrote the code for `userContext.js`, `UserProvider.jsx`, `useUser.js`, `UserSwitcher.jsx`, and the updates to `main.jsx`, `App.jsx`, and `index.css`. After PR #1 was merged into `main`, I merged `origin/main` into `feature/user-selection` and applied the review feedback.

I checked the feature by running the backend and frontend locally, switching users in the browser, testing page refresh persistence, testing a missing `localStorage` user ID (`usr-999`), and testing error recovery with the **Try again** button after stopping and restarting the backend.