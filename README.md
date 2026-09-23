
1. Install dependencies:
   `npm install`
2. For local waitlist testing, create an untracked `.env` from [.env.example](.env.example) and set `MONGODB_URI`.
3. Run the app and Netlify Function locally:
   `npm run dev`

`npm run dev` serves the Vite site at `http://localhost:3000`. Use `npm run dev:netlify` when you need to test the waitlist Function locally at `/.netlify/functions/join-waitlist`.

## Netlify Deployment

Connect this repository to Netlify with the default build settings from [netlify.toml](netlify.toml): `npm run build`, publish directory `dist`, and functions directory `netlify/functions`.

In Netlify site settings, add `MONGODB_URI`, optionally `MONGODB_DB_NAME=HyPe`, and `VITE_APP_DOWNLOAD_URL` under environment variables, then deploy. `VITE_APP_DOWNLOAD_URL` can be a direct APK URL or a Google Drive share URL. Do not put MongoDB credentials in `VITE_` variables or committed files.

The CLI equivalent is `npm run deploy:netlify` after `netlify login` and linking the site. Do not upload only the `dist` folder manually; that omits the waitlist Function.

## Waitlist API

The waitlist form validates `fullName`, `email`, an international `countryCode`, a 6-14 digit phone number, and `consent` before enabling submit. It also posts optional `premiumInterest` to `/.netlify/functions/join-waitlist`; the stored MongoDB fields include `countryCode`, `phone`, and `wantsPremium`.

Configure these Netlify environment variables before deploying: `MONGODB_URI` and optional `MONGODB_DB_NAME` (defaults to `HyPe`). They are read only by `netlify/functions/join-waitlist.cjs`, never by browser code. For local Netlify Dev, place the same variables in an untracked `.env` file. The function validates the fields, saves to the `Waitlist` MongoDB collection, and enforces a unique normalized email. MongoDB creates the database and collection on the first successful insert.

The existing production API at `https://api.hypegenieai.com/health` remains separate. It can later own authentication and payments without exposing MongoDB credentials to the website.

