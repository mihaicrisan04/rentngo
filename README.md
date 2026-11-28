# rentngo

![rentngo](rngo-wallpaper.jpeg)

car rental platform for romania. book cars, airport transfers, done.

## run it

```bash
bun add -g 2password   # secrets come from 1password, see .env.tpl
cp .env.example .env.local
bun install
mise dev
```

frontend + backend both start. `mise tasks` lists the rest (deploys, convex, checks).

## stack

- next.js 16 (app router)
- convex (backend, db, realtime)
- clerk (auth)
- tailwind + shadcn
- mapbox (transfers routing)

## features

- vehicle browsing w/ filters
- tiered pricing (longer rental = cheaper)
- seasonal price multipliers
- airport transfers
- admin dashboard
- i18n (ro/en)

---

built in cluj. works on my machine.
