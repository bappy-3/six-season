# Deploying to Vercel

The application is a standard Next.js project in the `frontend` folder. It needs **no environment variables, API
keys, database or external service**.

## Before you start

Merge the pull requests into `main` in order (1 to 9). Vercel deploys `main`.

## Option A: Vercel dashboard (recommended)

1. Sign in at <https://vercel.com> with an account that can access the GitHub repository.
2. **Add New → Project**, then import `softlligence/SixSeason`.
3. Set **Root Directory** to `frontend`, then keep the other detected settings:

   | Setting | Value |
   | ------- | ----- |
   | Framework preset | Next.js |
   | Root directory | `frontend` (must be changed from `./`) |
   | Build command | `next build` (default) |
   | Install command | `npm install` (default) |
   | Output directory | default |
   | Node.js version | 22.x or newer |
   | Environment variables | none |

4. **Deploy**. Every later push to `main` redeploys; every pull request gets a preview.

## Option B: Vercel CLI

Run these from the `frontend` folder, and leave the project's Root Directory setting empty
if you create the project this way.

```bash
cd frontend
npx vercel          # preview deployment; follow the prompts to link the project
npx vercel --prod   # production deployment
```

## Make the link public for the client

- Share the **production** address (for example `https://<project>.vercel.app`).
- Preview deployments may require a Vercel sign-in. If the client must open a preview,
  change **Project → Settings → Deployment Protection**.
- The site sends `noindex`, so search engines should not list the demonstration. To allow
  indexing later, change `robots` in `src/app/layout.tsx`.

## Check after deploying

- [ ] Homepage loads with photos
- [ ] `/products` filters work and a product page opens
- [ ] `/rfq` can be completed
- [ ] `/buyer`, `/supplier` and `/admin` open
- [ ] The link opens in a private window, without signing in
- [ ] The link preview image appears when the address is pasted into a chat

## Troubleshooting

| Symptom | Cause and fix |
| ------- | ------------- |
| Build cannot find `package.json` or Next.js | Root Directory is not set to `frontend`. |
| Build fails fetching the font | The font is downloaded at build time. Redeploy. |
| A reviewer sees old or odd data | Their browser holds earlier demo changes. Use **Reset demo data**. |
| Client is asked to sign in | Deployment protection is on. Share the production address. |
