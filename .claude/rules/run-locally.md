# Running the project locally

Setup (once per machine): run `npm install` in each of `gateway/`, `user/`, `astrologer/` and `platform-admin/`.

Run everything: `npm run dev` in `gateway/`. Open `http://localhost:5170/login`.

- The gateway (port 5170) is the single front door. It proxies `/user` to 5173, `/astrologer` to 5174 and `/admin` to 5175, so the demo session in localStorage is shared on one origin.
- Ports 5170 to 5175 must be free. Stop any old dev or preview servers first.
- `npm run dev:only` in `gateway/` starts just the gateway.

Deployment (Vercel): the root `vercel.json` builds gateway, user, astrologer and platform-admin into one site (`/login`, `/user`, `/astrologer`, `/admin`). Only `main` is deployed (Ignored Build Step set in the Vercel project).
