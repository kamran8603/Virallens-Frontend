# ViralLens frontend

Next.js App Router, React, and Tailwind CSS frontend for the ViralLens take-home assignment. It uses the existing Express API for cookie-based sign-in, a private PDF library, and retrieval-augmented chat with page citations.

The companion backend contains the full setup, architecture, vector index definition, API reference, data handling notes, verification results, and recording script. [ViralLens backend repository](https://github.com/kamran8603/Virallens-Backend).

## Local setup

1. Start the Express backend on port 3000 with a configured MongoDB Atlas database, Vector Search index, JWT secret, and Gemini API key.
2. In this directory, run `npm ci` and `npm run dev`. On PowerShell, use `npm.cmd` if the npm shim is blocked.
3. Open [http://localhost:3001](http://localhost:3001). Create an account, sign in, and upload a synthetic, text-based PDF smaller than 10 MiB.

To use the backend repository's one-command launcher, install dependencies and build both apps, then run `node scripts/start-local.mjs <frontend-directory>` from the backend checkout. Supply this frontend directory as the argument when it differs from the documented sibling layout.

## Environment and builds

The only setting is the optional server-side `BACKEND_URL`. It defaults to `http://localhost:3000`. Copy `.env.example` to `.env.local` to override it and enter the Express origin without a trailing `/api`. Build again after changing it for production. Keep backend credentials in the backend environment.

~~~sh
npm run typecheck
npm run build
npm start
~~~

## Integration notes

- Next.js forwards same-origin requests for signup, login, profile, logout, PDF listing/upload/replacement/deletion, and chat. Express sets the HTTP-only session cookie. Production cookie security requires HTTPS.
- The PDF library shows processing status and uses confirmation for deletion. A replacement keeps the document ID. Chat searches across all completed PDFs in the current user's library.
- Chat links numbered references to filenames and pages. History is kept on the current page. Each question is sent independently.
- New and replaced PDFs may take time to surface in Atlas Vector Search. Image-only scans need external OCR. Use synthetic material for evaluation because the backend sends document text and questions to Gemini. [Gemini API data-use terms](https://aistudio.google.com/docs/terms).
- The existing design was retained. An AI coding assistant helped integrate the frontend with the backend and helped verify the integration with live browser and HTTP tests.
