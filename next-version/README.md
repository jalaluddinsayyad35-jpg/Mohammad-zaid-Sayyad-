# Chimney AI // Next.js & React Deployment Bundle

Welcome to the exported, production-ready bundle of **Chimney AI**. This bundle includes pre-configured deployment adapters for **Vercel** and **Netlify**, alongside a fully ported **Next.js App Router** equivalent designed with proper server-side rendering boundaries to secure browser audio engines and web configurations.

---

## 📂 Project Architecture

This export contains two ready-to-run implementations:

1. **Vite SPA (React)**: Located in the root of your original repository. High performance, light build size, and extremely fast compilation.
2. **Next.js (App Router)**: Located in `next-version/`. Includes a production-ready SSR setup using standard dynamic imports to seamlessly decouple raw web media APIs from static pre-rendering tasks.

---

## 🔌 Setup Environment Variable Key

Both versions require a **Gemini API Key** to establish live websocket links with the Google Generative Language streaming servers.

1. Obtain an API Key from [Google AI Studio](https://aistudio.google.com/).
2. Create a `.env` file in either execution runtime.
3. Set your key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```

---

## 🚀 Vite SPA Deployments: Vercel & Netlify

We have created prebuilt deployment manifests in the root directory that adapt Vite's client-side Router behavior to correct multi-page fallbacks.

### 1. Vercel SPA Deploy (Standard Vite)
Our custom `vercel.json` handles Single Page App wildcard rewrites automatically:
* Simply import your root repository to Vercel.
* **Build Command**: `npm run build`
* **Output Directory**: `dist`
* **Environment Variables**: Add `GEMINI_API_KEY` in the Environment Variables section.

### 2. Netlify SPA Deploy (Standard Vite)
Our `netlify.toml` file declares routing behavior instantly:
* Import your repository to Netlify.
* **Build Command**: `npm run build`
* **Publish Directory**: `dist`
* **Environment Variables**: Add `GEMINI_API_KEY` in your site configuration dashboard.

---

## ⚡ Next.js Implementation (`/next-version`)

We ported Chimney AI to **Next.js 15 (React 19)**, wrapping all native audio capture features securely inside dynamic boundaries.

### Local Execution
1. Navigate to the next version:
   ```bash
   cd next-version
   ```
2. Install the production-grade dependency chain:
   ```bash
   npm install
   ```
3. Boot up the local Next development engine:
   ```bash
   npm run dev
   ```
4. Access the interface locally at `http://localhost:3000`.

### Deploying the Next.js version to Vercel
1. Upload the files inside `next-version` as the primary repository root (or configure Vercel's root directory setting as `/next-version`).
2. Add your `GEMINI_API_KEY` environment variable.
3. Vercel automatically detects Next.js, builds, and deploys.

### Deploying the Next.js version to Netlify
1. Select the `next-version` directory.
2. Netlify's Next.js runtime plugin will auto-detect and configure serverless function loops.
3. Configure your build setting's environment variables.

---

## 🔮 Core Architecture Decisions (Next.js Port)

* **SSR Decoupling**: In Next.js, standard component generation operates server-side. However, elements like Web Audio Contexts (`AudioContext`), stream buffers, and `localStorage` properties do not exist in Node.js processes. To avoid hydration errors or bundle crashes, we dynamically import the outer visualizer layout (`NeuralInterface`) inside `src/app/page.tsx` using `{ ssr: false }`.
* **Flexible Environment Injection**: In `next.config.ts`, we mapped `process.env.GEMINI_API_KEY` into Next's environment injector. This translates secret server keys safely down into standard client-side secure streaming pathways.

Have fun deploying your sassy virtual companion, Chimney! 🌸
