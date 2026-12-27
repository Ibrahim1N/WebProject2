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

## The listing form (27 December 2026 — Ibrahim)

The layout wasn't ready yet, so I asked Claude Code to work on something else. It suggested the create and edit listing form, and we discussed how it should work before it wrote any code.

The first question was how a provider sets the price. One price box where 0 means free is simpler, but it's less obvious, and someone could leave it at 0 by mistake. We chose to ask "Free" or "Paid" first and show the price box only for "Paid". Nobody lends something for free by accident, and it's clear that we support both (CS01).

Then we discussed when error messages should appear. Showing them only after pressing Save is simpler, but people find out about their mistakes late. Showing them while someone is still typing would be annoying. We chose the middle way: a message appears after leaving a field, and pressing Save shows all of them.

The last question was where to go after saving a new listing. We could go back to "My listings", but the backend needs the listing to exist before dates can be added, and nobody can request an item without dates. A provider could easily forget that step. We chose to open the edit page with a reminder to add the dates.

We also decided to use one form for both creating and editing, and to fill in the collection location from the provider's profile. The backend has no photo upload, so new listings use the sample picture.

Claude Code brought most of the options and arguments into this discussion and said which one it preferred each time. The choices we ended up with are the ones it preferred.

Claude Code wrote the validation, the form and the page, and tested creating, editing, wrong input, other people's listings and the backend being off. The testing found three bugs in its own code, which it fixed: the new listing page crashed when it opened, very fast clicks on Save created the listing more than once, and the "Changes saved" message could stay on screen for a different listing.

## The Bonus 2 proposal (23 December 2026 — Ibrahim)

I asked Claude Code to go through the three bonus tasks with me, and we decided to go for Bonus 2. It suggested several ideas from the instructions and recommended waiting lists, which let students join a queue when an item is fully booked.

It laid out options for the main design questions with its own recommendation for each, and I agreed with all three recommendations. The waiting list is saved in the backend rather than in the browser. When a unit becomes free, the next person sees "Available now" and sends a normal request, so nothing is reserved for them. If the first person needs more units than are free, the offer goes to the next person whose request fits.

Claude Code then read the backend's availability and transaction code and wrote the full proposal document (P01–P11), including the business rules, the endpoint plan and a suggested work split. No code for this bonus has been written yet, because it needs the instructor's approval first.
## User switcher (feature/user-selection)

I worked with AI to build the user switcher feature in React so users can select a demo user, see their name and roles, and keep the selection across page refreshes. I decided to leave no user selected on initial load, show only the user's name in the dropdown, and show the active user's roles as badges.

The AI wrote the code for `userContext.js`, `UserProvider.jsx`, `useUser.js`, `UserSwitcher.jsx`, and the updates to `main.jsx`, `App.jsx`, and `index.css`. After PR #1 was merged into `main`, I merged `origin/main` into `feature/user-selection` and applied the review feedback.

I checked the feature by running the backend and frontend locally, switching users in the browser, testing page refresh persistence, testing a missing `localStorage` user ID (`usr-999`), and testing error recovery with the **Try again** button after stopping and restarting the backend.