# AI OS — Universal Interaction Prototype

AI OS demonstrates one interaction layer for apps, services, agents, and connected devices. The public welcome screen creates a session-only guest Citizen profile; no sign-in is required. Use the Integration Playground to teach the cross-app flow: invoke, share permitted context, discover a capability, check permissions, confirm, simulate execution, and verify the result.

This project was built with [Lovable](https://lovable.dev). Civic services remain one example domain within the broader AI OS prototype.

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/050f5660-d9be-4b68-b6bc-10d97af0af15).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

The root route opens the public welcome page. Continue as a guest to `/home`, open `/assistant` for the universal assistant preview, or visit `/integrations` for the simulated app-to-app flow. The optional FastAPI prototype is documented in [`backend/README.md`](backend/README.md).

See the [Master Backend PRD prototype map](docs/MASTER-BACKEND-PRD-PROTOTYPE.md) for each documented mock API and the parts that remain intentionally simulated.

## Deploy the frontend and API

The frontend is a TanStack Start app deployed to Vercel; the API is a separate FastAPI Docker web service deployed to Render. `vercel.json` declares the TanStack Start framework and `render.yaml` defines the backend service. In Vercel, import the repository with the project root as the Root Directory, keep the detected TanStack Start framework, and set `NITRO_PRESET=vercel` and `VITE_API_BASE_URL` to the Render service origin (for example, `https://ai-os-api.onrender.com`). This URL is public configuration, not a secret. Vercel builds with Node 24 as declared in `package.json`.

Create the Render Blueprint from `render.yaml`. Set `FRONTEND_ORIGINS` to the exact HTTPS production Vercel domain (add a custom production domain comma-separated if used). Keep `MOCK_MODE=true` and `MODEL_PROVIDER=mock` for the public prototype. The API has no authentication, persistent database, or cross-instance rate limiter, so do not expose a paid Gemini key on this public demo deployment. Configure Vercel's `VITE_API_BASE_URL` in Production and Preview separately if previews should call a backend; redeploy after setting it.

For local container use and the complete Render environment setup, follow [the backend deployment guide](backend/README.md#deploy-on-render-with-docker).
