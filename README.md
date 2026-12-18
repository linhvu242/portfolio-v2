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
