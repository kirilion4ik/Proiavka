# Проявка

Portfolio piece: a photo studio. The studio, its address and prices are made up.

Live: https://proiavka-photo.kirilion4ik0608.workers.dev

Vue 3, GSAP, Cloudflare Worker, D1. Ukrainian and English.

- The home page is lit like a darkroom. The pointer is a lamp: photos come out where it shines, and a switch in the header turns the normal light on.
- An endless wall of prints can be dragged any way. Every photo opens large, with its author.
- A visitor books a free hour. One shoot at a time is guarded in the database.
- The customer follows the order by a private link, where the print develops along with its status. `/uk/admin` changes bookings, prices and lengths.

## Run

```
npm install
cp .dev.vars.example .dev.vars
npm run dev:api
npm run dev:web      # http://localhost:5184
npm test
```

`npm run deploy` builds and publishes; the first one creates the database. Then set the password: `npx wrangler secret put ADMIN_PASSWORD`.

Animations are on for everyone at first, the switch is in the footer (`?motion=off` works too). Photo sources: `docs/photo-sources.md`.
