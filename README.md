# THE END

Your future called. It’s not impressed. A comedy life simulator with a second mode, God’s Eye.
Next.js, TypeScript, Framer Motion. No accounts, database or API keys.

## Run locally (Node 22)

    npm install
    npm run dev

## Push to GitHub

Create an empty repository on GitHub, then from this folder:

    npm install
    npm run build
    git init
    git add .
    git commit -m "Initial release"
    git branch -M main
    git remote add origin https://github.com/femiroland/the-end.git
    git push -u origin main

Commit the `package-lock.json` that `npm install` creates.

## Deploy on Vercel

1. On vercel.com choose Add New → Project and import the repository.
2. Keep the detected Next.js settings and press Deploy.
3. Optional: with a custom domain, set `NEXT_PUBLIC_SITE_URL=https://your-domain` and redeploy.

## After deploying, check

- Both modes from start to finish on a phone
- PNG download, native share, WhatsApp, X and copy
- The link preview image when you paste the URL into a chat
