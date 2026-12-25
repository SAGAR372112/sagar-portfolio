# Sagar Nanera — Software & AI Developer

A single-page portfolio with build-time HTML, responsive presentation and progressive 3D effects. Copy comes from Sagar's supplied résumé. The 3D profile is a generated illustration. It does not depict Sagar.

## Run the Next.js application

Use Node.js 24 and npm. Extract the ZIP, open the project folder and run the following.

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. In Windows PowerShell, use `Copy-Item .env.example .env.local` for the copy step. Set the optional public environment variables before restarting the server.

```sh
node scripts/test.mjs
node scripts/interaction-test.mjs
npm run check
npm run build:next
npm run preview
```

The production build writes a Next.js static export to `out/`. The preview command serves it locally. Commit the lockfile produced by your first successful install. The general build command uses the Next.js build whenever installed. The explicit build:next command always requires Next.js.

### Vercel

Import the project root into Vercel. The included vercel.json runs the explicit Next.js build and serves out. Add your Formspree ID, optional Spline URL and final domain under Project Settings → Environment Variables. Redeploy after changing public variables. Do not put service secrets in a NEXT_PUBLIC variable.

### Portable preview without npm packages

For the fastest preview, open offline/Portfolio.html from the ZIP directly in a browser. Regenerate it with `node scripts/offline.mjs` using the bundled artwork. The offline file always uses the email draft fallback. Both portable versions load GSAP 3.13.0 and ScrollTrigger from cdnjs when available. The 3D scene also runs with native animation if those requests fail. The Next.js build imports GSAP from npm.

On Node 24, run `node scripts/portable.mjs` to generate the standalone preview or run `npm run dev` before installing dependencies to serve it. This build uses the same section templates, CSS, content, shaders and interaction code. The browser supplies native smooth scroll, CSS transforms and sticky positioning, Web Audio, canvas and WebGL. The enhanced Next build uses Motion, GSAP, Lenis and a shared React Three Fiber renderer. Spline is available in the enhanced build. The portable build reads the Formspree ID from the shell environment.

## Folder and component guide

| Path | Purpose |
| --- | --- |
| app/layout.tsx | Metadata, fonts, Open Graph and Tailwind entry point |
| app/page.tsx | Server page and client runtime boundary |
| app/globals.css, app/tailwind.css | Palette, responsive layouts, typography, focus and motion preferences |
| components/Portfolio.ts | Composes the trusted static section markup shared with the portable renderer |
| components/Hero.ts | Navigation, hero, audio control, loader, cursor and goo filter |
| components/Sections.ts | About, Pipeline, Stack, Work, Lab, Experience, certifications, Contact and Footer |
| components/ui/primitives.ts | SVG icons, socials, carousel controls, magnetic button shell, headings and tags |
| components/Runtime.tsx | Motion preference changes, magnetic hover and dynamic scene loading |
| components/MotionProvider.tsx | GSAP ticker, Lenis, ScrollTrigger pinning, stack and text animations |
| components/scenes/Scenes.tsx | Spline loader, neural cloud, portrait, chip layers and shared renderer |
| lib/data.ts | Contact links, project records, skill groups and optional photo |
| lib/effects.ts | GLSL liquid distortion and dither, ASCII torus, loader, sampling, particle fallbacks |
| lib/pipeline.ts | Parametric trefoil mesh, GLSL, camera control, delivery stages and low-power fallback |
| lib/choreography.ts | Shared GSAP timelines for model orientation, stack expansion and artwork reveals |
| lib/stack.ts | Shared responsive layer positions, scroll expansion, touch and keyboard selection |
| lib/interaction.ts | Navigation, audio, keyboard and pointer interactions, modal accordion, lab, form and IST time |
| public/ | Hero illustration, monogram, Inter font and OFL license |
| scripts/ | Start, build, portable renderer and structural smoke checks |

## Replace content

- **[TODO] Portrait.** Put a square, high-contrast photograph in public/sagar.webp and set profile.photo to `/sagar.webp` in lib/data.ts. A same-origin file allows pixel sampling. The default reuses the abstract neural profile. The desktop renderer samples up to 32,000 points. Touch devices and users who request reduced motion see the image.
- **[TODO] Spline.** Set NEXT_PUBLIC_SPLINE_SCENE to your public .splinecode URL. Use a transparent scene with a pointer interaction configured in Spline. Leave it empty to keep the native neural artwork. The app retains a static image on small screens. Built-in geometric scenes use no external GLTF files, so they need no model decoders.
- **[TODO] Project media.** Place three screenshots per case in public/work/ and set each project's shots to a three-element list of paths, in the same order as steps. For example, use `["/work/input.webp","/work/review.webp","/work/results.webp"]`. Original illustrations explain the workflows until these are supplied. The lab controls use synthetic examples and do not process applicant data.
- **[TODO] Links.** Fill live on each project and github for India Daily Brief if public. Empty links are omitted. Edit projects in lib/data.ts. Keep the three featured entries for the three-column desktop layout. Use trusted editorial strings only and escape HTML characters. Never interpolate user or CMS content directly into the templates.
- **[TODO] Contact.** Create and verify a Formspree form for sagarnanera372@gmail.com, then set NEXT_PUBLIC_FORMSPREE_ID to just the final ID of the /f/ endpoint. Submit a test and verify receipt. Without it, validation still runs and opens a draft in the visitor’s email application. No delivery is claimed.
- **[TODO] Social preview.** Set NEXT_PUBLIC_SITE_URL to the final HTTPS origin. The hero artwork is the default social image.
- The education and employment details use the supplied résumé. The counters show internship months, the number of portfolio entries and the number of distinct stack items. Missing endorsements are omitted in favor of certifications. The site does not publish a personal phone number.

## Interaction and accessibility checks

The 3D delivery loop illustrates the email pipeline from the Techify internship. Select Queue, Deliver or Retry to change the explanation and rotate the model. Drag horizontally or use the left and right arrow keys. The pause button stops automatic rotation. Reduced motion starts the model paused. When WebGL is unavailable, a CSS loop preserves the stage controls.

The skill diagram expands on scroll on touch and desktop screens. Select a skill by tapping either the row or the matching part of the diagram. Arrow keys, Home and End select adjacent or boundary layers. The manual control collapses and expands the stack. Reduced motion switches those states instantly. In the project gallery, the buttons cycle the content of aligned cards on desktop and advance a horizontal strip on mobile. Selecting a card opens its own case study even after rotating the list.

The contact button opens your email application until Formspree is configured. Copy message provides an alternative, with text selection when clipboard permission is unavailable.

Tab through the menu, calls to action, gallery buttons and form. Use the arrow keys on the new pipeline model to rotate it and on the score slider to change its input. Enter opens a case study and Escape closes it. Test the image accordion by keyboard, touch or hover. Check the news filter, sound toggle, certificate strip and back-to-top link. Under reduced motion, heavy rendering, smoothing and pinning are disabled. Check 320, 390, 768, 1440 and 3840 px widths, then run Lighthouse on the served production export. Verify performance and behavior with your final scene, images and contact endpoint.

## Design references and validation limits

Local components implement the documented Watermelon UI button and card patterns and Skiper UI ExpandOnHover interaction with custom keyboard and touch support. Credit to [Watermelon UI](https://ui.watermelon.sh/components/button) and [Skiper UI](https://www.skiper-ui.com/v1/skiper52). Upstream registry code is not bundled. Network restrictions prevented dependency installation and registry imports in the build workspace. The portable artifact was generated and structurally checked. Unit tests exercise the loop mesh, layer geometry, lab artwork bounds and carousel positions at 17 sizes, plus simulated controller events and GSAP bindings. The loop shaders were compiled and rendered with OpenGL ES separately. The managed preview service was unavailable, so these are not rendered browser tests. Next.js compilation, the enhanced renderer, actual Formspree delivery, performance and Lighthouse scores still need verification.
