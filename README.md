# Planzy

Planzy suggests places and possible pairs of stops after an existing activity.

## Run locally

Install dependencies with `npm install`, configure `VITE_GEOAPIFY_API_KEY` in your local Vite environment, and run `npm run dev`. Do not commit environment files. Vite exposes `VITE_` variables to the browser: restrict the Geoapify key to your allowed origins.

Run `npm run build` for a production build and `node --test src/services/placeService.test.js` for the focused service tests.

## How suggestions work

- Nominatim resolves the starting location; Geoapify searches inside an approximate walking-distance radius. The radius assumes 5 km/h in a straight line, not an actual route or guaranteed travel time.
- The planner's date and time represent when the activity **ends**, in the destination's local time. Simple weekly opening-hours data can exclude places closed at that time. Missing or unsupported hours remain unverified; check every stop before visiting. Suggestions are not guaranteed to be open later in a multi-stop outing.
- Activity and end time influence the ordering of suggestions. The starting venue is excluded when identifiable. Category-based vibes are estimates; selecting multiple vibes requires every selected vibe to match.
- Budgets and prices are category-based estimates, not actual prices. Pairs are built from nearby live places and use the sum of estimated upper prices where a budget is selected. They are suggestions, not timed or routed itineraries.
- Live places and sample plans can be saved in browser local storage. Previously saved sample-plan IDs are retained. Live details can be reopened after refresh when saved; an unsaved live detail link requires its original navigation state.
- Place photos are not reliably available from the places provider. Live suggestions use a labelled illustrative image rather than presenting an unrelated photo as the actual venue.

The sample plans on the homepage are examples only; live search results do not use them. The Cloudflare worker's optional banner endpoint separately requires `UNSPLASH_ACCESS_KEY` on the worker; it is not used for place search.
