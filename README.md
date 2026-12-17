# Custom Canopy Tent Configurator

This app lets someone pick a canopy tent size, change its colors, add custom text or a logo, see the live price, send the details to a Shopify cart payload, and download a PDF summary.

It is built with **React**, **TypeScript**, **Vite**, **Three.js**, and **jsPDF**.

## What It Can Do

- **Pick a tent size:** Switch between `5x5`, `6.5x6.5`, and `8x8` 3D tent models and drag around the 3D view to inspect it.
- **Change colors:** Pick colors for the canopy, trim, and frame/legs and see them update right away.
- **Add text and a logo:** Type custom text, pick its color, adjust how high or low it sits, and upload a logo image to see it on the canopy.
- **See live pricing & cart data:** The price updates as options change, and clicking **Add to Cart (Shopify)** logs the item details and custom options to the browser console.
- **Download a PDF sheet:** Clicking **Download Production PDF** saves a PDF with the chosen settings, price breakdown, and a snapshot of the 3D tent.

## Where Things Live

- `public/glb/` — The 3D tent files (`Tent_5_5.glb`, `Tent 6.5_6.5.glb`, `Tent_8_8.glb`)
- `src/types.ts` — The shape of the tent settings, file paths, and starting values
- `src/components/TentViewer.tsx` — The 3D scene, model loader, color/texture updates, and camera controls
- `src/services/pricing.ts` — Price math and the Shopify cart data builder
- `src/services/pdfExport.ts` — Creates and downloads the PDF summary
- `src/App.tsx` — The side panel controls and main page layout

## How to Run It

Install packages and start the local server:

```bash
npm install
npm run dev