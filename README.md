# Lingg Vu Portfolio

Responsive portfolio built with React, Vite and Three.js. The Process section includes a draggable WebGL chrome ring with a static fallback.

## Development

Run `npm install`, then `npm run dev`.

## Production

Run `npm run build` to create the production site in `dist`. Use `npm run preview` to preview the build.

## Vercel

Import this GitHub repository into Vercel. Select the Vite preset, build command `npm run build` and output directory `dist`. Connect the production branch to `main` for automatic deployments.

## Figma layout

The four sections use individual Figma-exported vector outlines and cropped image assets. Each section is uniformly scaled to fit the viewport while preserving its original proportions. On screens with a different aspect ratio, the section is centered against the original near-black background. The chrome image is the default view and dragging opens the Three.js interaction.

## Tailwind CSS

Tailwind CSS 3 is configured in `tailwind.config.js` and processed through `postcss.config.cjs`. The theme includes the Figma background, text, and border colors. Preflight is disabled to preserve the measured Figma layout.

## Selectable Hero text

Hero Selection uses real HTML text, CSS and Tailwind. Google Sans Flex is bundled through Fontsource. Neue Haas is used locally when installed, with Arimo as the fallback. Other sections still use the existing Figma outlines.

## Smooth scrolling

Lenis is initialized in `src/usePortfolioScroll.js` with anchor navigation and proximity section snapping through `lenis/snap`. Reduced-motion preferences are respected. Dialogs retain native scrolling.
