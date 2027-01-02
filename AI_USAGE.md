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

The first was what "2nd in line" should mean. Counting everyone who waits for the item is simpler, but then a person could be 5th in line while nobody else wants their dates. Claude Code suggested counting only the people ahead whose dates overlap, because someone waiting for January doesn't affect a place in December. We chose that, so the number really tells people something.

The second was what happens while a provider is still deciding. Say Murad gets the offer and sends a request. Should Leyla, who is next, already see "Available now"? Showing it to her would be faster, but two people would think the same camera is theirs and one of them would probably be rejected. Letting her wait is clearer, but a slow provider then holds up the queue. We accepted that downside and let the next person wait. This still doesn't reserve anything, so someone outside the queue can request the item, as the proposal says.

The third was a confirmed rental that is cancelled later. Putting the person back in their old place would be kinder when the provider cancelled. But someone who cancelled themselves would also jump back ahead of the others. We decided to close the entry in both cases, and the person can join again if they still need the item.

We also settled some smaller points. The status is calculated every time instead of being saved, so it can't get out of date. Leaving the list closes the entry but doesn't withdraw a request that was already sent.

Claude Code brought most of the options and arguments into this discussion and said which one it preferred each time. The choices we ended up with are the ones it preferred.

It then wrote the storage changes, the queue calculation, the endpoints, the Swagger description and 14 tests, including the example with Aylin, Murad and Leyla from the proposal. All 32 supplied tests still pass unchanged. One of them expects exactly 28 endpoints in `/openapi.json`, so our new endpoints are shown on the Swagger page but not in that file.

## The API client (16 December 2026 — Ibrahim)

Following the plan, I started with the API layer, since every page depends on it. On the `feature/api-client` branch, Claude Code wrote the functions that talk to the backend (`src/api/`), including the part that sends the selected user's ID with each request and turns backend errors into readable messages. It also wrote the `useApi` hook for loading and error states, and helpers for money (qəpik to AZN) and rental dates (inclusive day counting in Baku time). It also ran its own automated checks against the backend.

After this first version I asked Claude Code to change how we work: first we discuss a feature, then it writes the code, and then we record the decisions here. We started by going back over three choices in the API client.

The first was about error messages. The code joined all validation errors into one message, like "Invalid value. (name: Invalid value.)". Claude Code pointed out that separate messages would work better in the listing and request forms, because each one can be shown under its own input. I chose to change it, so errors are now returned field by field (`fieldErrors()`).

The second was what to show while the next page loads. If we clear the list and show a spinner, the list flashes empty every time someone changes a page or filter. I chose to keep the old results on screen until the new ones arrive.

The third was how to show items that cost 0. The options were "Free" and "0.00 AZN". The project asks us to support free lending (CS01), so I chose "Free".

In all three cases this was also what Claude Code recommended, even though the first one meant changing its own code.

I also asked whether the project requires code comments. Claude Code said it doesn't, but that short comments on the tricky parts help. I told it to remove the big comment blocks and only leave a few short ones that sound natural.

I read through `client.js` and `useApi.js` until I could explain how they work, ran the linter and a build, and checked the rental calculations against the examples in the instructions: 10 AZN a day for 3 days and 2 units gives 60 AZN, and a same-day rental counts as one day. I also stopped the backend to confirm the app shows a clear "cannot reach the server" message instead of breaking. The pull request is reviewed by a teammate before it is merged.

## The listing form (27 December 2026 — Ibrahim)

The layout wasn't ready yet, so I asked Claude Code to work on something else. It suggested the create and edit listing form, and we discussed how it should work before it wrote any code.

The first question was how a provider sets the price. One price box where 0 means free is simpler, but it's less obvious, and someone could leave it at 0 by mistake. We chose to ask "Free" or "Paid" first and show the price box only for "Paid". Nobody lends something for free by accident, and it's clear that we support both (CS01).

Then we discussed when error messages should appear. Showing them only after pressing Save is simpler, but people find out about their mistakes late. Showing them while someone is still typing would be annoying. We chose the middle way: a message appears after leaving a field, and pressing Save shows all of them.

The last question was where to go after saving a new listing. We could go back to "My listings", but the backend needs the listing to exist before dates can be added, and nobody can request an item without dates. A provider could easily forget that step. We chose to open the edit page with a reminder to add the dates.

We also decided to use one form for both creating and editing, and to fill in the collection location from the provider's profile. The backend has no photo upload, so new listings use the sample picture.

Claude Code brought most of the options and arguments into this discussion and said which one it preferred each time. The choices we ended up with are the ones it preferred.

Claude Code wrote the validation, the form and the page, and tested creating, editing, wrong input, other people's listings and the backend being off. The testing found three bugs in its own code, which it fixed: the new listing page crashed when it opened, very fast clicks on Save created the listing more than once, and the "Changes saved" message could stay on screen for a different listing.

## The My Listings page (2 January 2027 — Ibrahim)

Claude Code started by asking me three questions about this page. This time I asked it to explain them again, because I didn't understand what we were deciding. It described the page with an example of someone who lends a camera, a tent and a calculator, listed the options, and asked for my choice without saying which one it preferred.

The first question was how the items should be arranged: everything in one list, a separate tab for each status, or active and paused items together with the archived ones behind a button. I chose to show active and paused together.

The second was what should happen when someone clicks "Archive". It could archive the item straight away, which is faster, or ask first. I said that asking for confirmation is safer. I also asked why an item can't be un-archived. Claude Code read the backend code and found that the backend refuses every change to an archived listing, even from its owner, and has no action to restore one. So we can't offer it in the frontend. Because of my question, it made the confirmation box explain what archiving means and suggest pausing the item instead if it's only for a while.

The last question was what to show for each item. I chose the picture, name, price, status and how many I have.

Claude Code wrote the page, the rows and the confirmation box. It tested pausing, activating and archiving, fast double clicks, switching users, a user who isn't a provider, a phone-sized screen and the backend being off. It also tried to archive an item with an open rental. The backend refuses that, and the page explains why.

## The Transactions pages (2 January 2027 — Ibrahim)

Claude Code described this part with an example: someone wants to rent my tent, I accept or reject the request, and later I mark the tent as collected and returned. It asked me three questions and again didn't say which options it preferred.

The first question was how to arrange things when someone both lends and rents. Everything could be in one list with labels, or there could be separate lists. I said that requests for my items and my own rentals should be separate.

The second was what should happen when a provider clicks "Reject". It could happen straight away, ask first, or also let the provider write a reason. I chose to ask if they are sure. Claude Code used the same box for withdrawing a request and cancelling a rental, because those can't be undone either.

The last question was where to show the full details of a rental. They could open inside the list or on a separate page. I chose a separate page.

Before building it, Claude Code read the backend's rules, and two of them changed the design. An item can only be marked as collected on its rental dates, so on other days that button is disabled and the page says why. Accepting a request can also fail if another request took the last units first, because pending requests don't reserve anything. The page then says how many were requested and how many are still free.

Claude Code wrote the pages and tested a full rental from request to return, rejecting, withdrawing and cancelling. It also tested two requests for the same units, an overdue item, a rental the other person had already changed, a user who isn't part of the rental, a phone-sized screen and failed requests to the backend.

## The Dashboard (2 January 2027 — Ibrahim)

Claude Code explained the dashboard as the page I would open first to see what's going on, and asked me three questions about it without saying which options it preferred.

The first question was whether the things I need to do or the numbers should be at the top. I said that urgent requests need to be on top. So the page starts with "Needs your attention", which shows requests waiting for my answer and overdue rentals.

The second was which numbers to show. Claude Code suggested six: items lent, items borrowed, money earned, money spent, upcoming returns and overdue items. I thought they were fine, so we used all of them.

The last question was when money should count as earned: as soon as the provider accepts the request, or only when the item has been returned. I said it's better when it is returned. Claude Code agreed, because a rental can still be cancelled after it was accepted. It used the same rule for money spent, and the page says so under the numbers.

Claude Code wrote the page, including the filters and sorting for past rentals. The backend sends at most 100 transactions at a time, so the page loads all of them before it calculates anything. To test it, Claude Code calculated the numbers for three users separately and compared them with the page. It also tested the filters, the sorting, a phone-sized screen and failed requests to the backend.

## The Bonus 2 proposal (23 December 2026 — Ibrahim)

I asked Claude Code to explain the three bonus tasks. It recommended finishing the mandatory part first and then doing Bonus 1, because that reuses the request form. I decided to go for Bonus 2 instead. From the ideas in the instructions, such as rental extensions and damage management, it recommended waiting lists, which let students join a queue when an item is fully booked.

It wrote the first version of the proposal with its own answers to three main questions, and then asked me to confirm or change them.

- **Where should the queue be saved?** The queue is shared between users, so saving it only in one person's browser wouldn't work. I agreed that it belongs in the backend.
- **Should a free unit be held for the next person?** In this project even a normal pending request doesn't reserve anything. I agreed to follow the same rule, so the next person sees "Available now" and sends a normal request.
- **What if the first person needs more units than are free?** I agreed that the offer should go to the next person whose request fits, while the first person keeps their place.

Claude Code then read the backend's availability and transaction code and wrote the full proposal document (P01–P11), including the business rules, the endpoint plan and a suggested work split. No code for this bonus has been written yet, because it needs the instructor's approval first.

## User switcher (feature/user-selection)

I worked with AI to build the user switcher feature in React so users can select a demo user, see their name and roles, and keep the selection across page refreshes. I decided to leave no user selected on initial load, show only the user's name in the dropdown, and show the active user's roles as badges.

The AI wrote the code for `userContext.js`, `UserProvider.jsx`, `useUser.js`, `UserSwitcher.jsx`, and the updates to `main.jsx`, `App.jsx`, and `index.css`. After PR #1 was merged into `main`, I merged `origin/main` into `feature/user-selection` and applied the review feedback.

I checked the feature by running the backend and frontend locally, switching users in the browser, testing page refresh persistence, testing a missing `localStorage` user ID (`usr-999`), and testing error recovery with the **Try again** button after stopping and restarting the backend.

## Routing (28 December 2026 — Araz)

On the `feature/layout` branch I asked Claude Code how to add React Router: a route for each menu item, real links instead of buttons, and a "not found" page. It first explained the steps and then wrote the code.

Claude Code wrapped the app in `BrowserRouter` in `main.jsx`, defined the routes in `App.jsx` with `Layout` as the parent route, and replaced `children` in `Layout.jsx` with `<Outlet />` so the header stays on every page. It turned the header buttons into `NavLink`s that use the paths from `config/navigation.js`, and added a small style for the active link. It also created `NotFoundPage.jsx` for unknown addresses and empty placeholder pages for My Listings, Favourites, Transactions, Dashboard and Profile.

Claude Code ran the linter and a production build, and both passed.

## The Discover page (27 December 2026 — Ibrahim)

Before writing any code, Claude Code checked which filters the backend supports, and we discussed how the page should behave.

We started with when the filters should apply. An "Apply" button is simpler to build, but people would have to press it after every change. Applying them immediately feels faster, but the search box could then send a request for every letter. We chose immediately, with a short pause after typing to solve that problem.

Then we looked at where to keep the filters. Keeping them only in React state is easier, but a refresh or going back from a listing would lose everything. We chose to keep them in the page address, like `/?search=camera&page=2`, so refreshing, the back button and shared links all keep the search.

The last question was about items that aren't available. We could hide them, but then nobody could save them as a favourite or later join the waiting list we plan for Bonus 2. We chose to show them with an "Unavailable" label and added an "Available only" checkbox for people who don't want to see them.

We also talked about which filters to include. Condition and rental dates are our two filters specific to CampusShare (M02.03). We left out the maximum rental days, because every active listing in the demo data has the same limit of 7 days, so the filter would do nothing.

Claude Code brought most of the options and arguments into this discussion and said which one it preferred each time. The choices we ended up with are the ones it preferred.

Claude Code wrote the `useListingSearch` hook, the filter form, the debounced input, the pagination, the listing card and the page. It tested them against the backend and found and fixed a bug where two price fields changing at the same moment could overwrite each other. It also told me about one limit: once dates are chosen, the backend only returns items that are free on those dates, so unavailable ones are not shown.
