# The Enchanted Library 

This project keeps the supplied Three.js + PDF.js library implementation and separates the large vendor libraries, original application logic, styling, and new TypeScript enhancements into files. The original 3D scene and reader scripts are preserved rather than replaced with a static redesign.

## What's included

- Original Three.js 3D library, book interactions, shelves, decorations and camera behaviour.
- Original PDF upload and reader flow, including its existing reader controls.
- IndexedDB-backed local book/PDF storage from the supplied source.
- Vite + TypeScript project structure.
- Display settings panel with automatic / high / balanced / battery-saver profiles and a reduced-motion option.
- PWA manifest and service worker shell caching.
- Optional FastAPI health-check starter in `backend/`.
- An optional GLSL firefly glow shader for future custom particle work.

<img width="955" height="898" alt="Screenshot 2026-12-18 145346" src="https://github.com/user-attachments/assets/f4e5350c-4728-4b2e-ac63-a9ccff1f20cf" />

<img width="878" height="836" alt="Screenshot 2026-12-18 145409" src="https://github.com/user-attachments/assets/f7105487-2e06-48d8-b9e3-3a8b6ff32a5b" />

<img width="952" height="908" alt="Screenshot 2026-12-18 145605" src="https://github.com/user-attachments/assets/f2745f89-b5cc-4a7e-838e-3f9ed103f3ed" />


## Run on Windows (PowerShell)

1. Install Node.js LTS from https://nodejs.org/.
2. Extract this ZIP and open the extracted `enchanted-library-upgrade` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

   ```powershell
   npm install
   npm run dev
   ```

5. Open the local URL Vite prints (usually http://localhost:5173).

## Production build

```powershell
npm run build
npm run preview
```

Vite creates the deployable site in `dist/`.

## Deploy to Vercel

- Push this folder to a new GitHub repository.
- In Vercel, import that repository.
- Framework preset: **Vite** (or Other if Vite is not detected).
- Build command: `npm run build`.
- Output directory: `dist`.
- Deploy.

## Optional Python API

The frontend does not need Python to run. To start the optional API:

```powershell
cd backend
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API health endpoint: http://localhost:8000/health

## Important storage note

Books and PDFs remain in the browser's local IndexedDB, as in the supplied original app. They do not automatically sync between a phone and laptop, and deploying to Vercel does not upload a user's PDFs. Clearing browser/app data or uninstalling the PWA can remove local files. Export/backup and cloud sync are separate future features; this project does not pretend they are already implemented.

## Source layout

```text
public/vendor/       bundled Three.js and PDF.js distributions from source
public/              PWA manifest and service worker
src/library-core.js  original application logic
src/library-scene-v2.js original 3D scene upgrade logic
src/main.ts          TypeScript experience settings and PWA registration
src/styles/          original and new styles
src/shaders/         optional GLSL shader source
backend/             optional FastAPI starter
index.html           app document and script wiring
```

The original HTML contained bundled Three.js and PDF.js distributions. Their license notices are preserved at the top of the extracted vendor files.


## Latest visual and reading updates
- The 3D scene is tuned around the supplied reference: a circular timber library, huge central tree canopy, luminous pool, overgrown floor, birds and a small crashed aircraft detail. The plane propeller now rotates as part of the ambient scene.
- Reader themes cycle through Light, Sepia and Dark. The selected theme is saved in this browser and restored on the next visit. Click the half-moon/sun control in the reader toolbar; press **D** while reading to switch between Dark and Light.
- Dark mode applies a dark reading surface and light text for reflowed text, and a high-contrast inversion for rendered PDF pages. Image-heavy PDF pages may also be inverted by this PDF dark-mode technique.

## Production deployment fix
The classic application scripts and base stylesheet are also copied into `public/` and referenced from `/app/` and `/styles/`. This ensures Vite copies them into `dist/` during production builds. Deploy this corrected package to Vercel using `npm run build` and output directory `dist`.
