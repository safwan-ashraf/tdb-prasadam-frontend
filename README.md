# Prasadam pre-order

A small app for a temple board. Devotees pre-order prasadam (temple food offerings) and collect it at a temple counter on a chosen date. Counter staff look up the orders.

Built with React, TypeScript (strict), Vite, Tailwind CSS and React Router. Tested with Vitest and React Testing Library.

## Run the app

Needs Node.js 22.22.2 or newer (24.15 or newer on Node 24).

```
npm install
npm run dev
```

Open http://localhost:5173.

## Check the code

```
npm test
npm run build
```

`npm run build` also checks the types.

## Mock API

There is no backend. `src/api/mockApi.ts` keeps its data in memory, takes 200 to 1000 ms per call and fails 10% of the time. To change the failure rate, create `.env.local` and restart the app:

```
VITE_API_FAILURE_RATE=0.5
```

## Pages

- `/`: choose a temple, search its prasadam and fill the cart
- `/checkout`: check the cart and enter the collection details
- `/confirmation`: the order number, counter and total
- `/orders`: counter staff look up and cancel orders

## Folders

- `src/api`: types, seed data and the mock API
- `src/components`: shared and feature components
- `src/hooks`: loading data, running actions, the cart and URL filters
- `src/pages`: one file per page
- `src/utils`: formatting, validation, storage and focus

Tests sit beside the files they test.

## Pull requests

1. Items list: [#6](https://github.com/safwan-ashraf/tdb-prasadam-frontend/pull/6)
2. Cart and order form: [#7](https://github.com/safwan-ashraf/tdb-prasadam-frontend/pull/7)
3. Order confirmation: [#8](https://github.com/safwan-ashraf/tdb-prasadam-frontend/pull/8)
4. Orders list: [#9](https://github.com/safwan-ashraf/tdb-prasadam-frontend/pull/9)
5. Mobile and accessibility: [#10](https://github.com/safwan-ashraf/tdb-prasadam-frontend/pull/10)
