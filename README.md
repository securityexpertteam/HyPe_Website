
1. Install dependencies:
   `npm install`
2. For local waitlist testing, create an untracked `.env` from [.env.example](.env.example) and set `MONGODB_URI`.
3. Run the app and Netlify Function locally:
   `npm run dev`

## Netlify Deployment

Connect this repository to Netlify with the default build settings from [netlify.toml](netlify.toml): `npm run build`, publish directory `dist`, and functions directory `netlify/functions`.

In Netlify site settings, add `MONGODB_URI` and optionally `MONGODB_DB_NAME=HyPe` under environment variables, then deploy. Do not put MongoDB credentials in `VITE_` variables or committed files.

The CLI equivalent is `npm run deploy:netlify` after `netlify login` and linking the site.

## Waitlist API

The waitlist form posts required `fullName`, `email`, `phone`, and `consent` fields plus optional `premiumInterest` to the Netlify Function at `/.netlify/functions/join-waitlist`. The stored MongoDB field is `wantsPremium`.

Configure these Netlify environment variables before deploying: `MONGODB_URI` and optional `MONGODB_DB_NAME` (defaults to `HyPe`). They are read only by `netlify/functions/join-waitlist.cjs`, never by browser code. For local Netlify Dev, place the same variables in an untracked `.env` file. The function validates the fields, saves to the `Waitlist` MongoDB collection, and enforces a unique normalized email. MongoDB creates the database and collection on the first successful insert.

The existing production API at `https://api.hypegenieai.com/health` remains separate. It can later own authentication and payments without exposing MongoDB credentials to the website.

