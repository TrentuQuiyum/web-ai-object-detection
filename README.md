# Object Lens

Object Lens is a browser-based AI object detection app. It uses TensorFlow.js,
COCO-SSD object detection, and MobileNet image classification to label objects
from a live camera feed or an uploaded image.

## Features

- Live camera object detection with bounding boxes.
- Image upload analysis for PNG, JPEG, and WebP files.
- Adjustable confidence threshold and maximum object count.
- Optional specific classifier guesses for finer labels.
- Runs locally in the browser; no backend or API key is required.
- TypeScript structure with linting, build checks, and unit tests.

## Accuracy Note

The app reports the most confident labels available from the loaded models. It
cannot guarantee perfect identification for every possible item. COCO-SSD
detects a fixed set of common object classes, while MobileNet adds broader image
classification guesses. For exact product names, rare objects, or custom
categories, train or connect a model built for that dataset.

## Tech Stack

- React 19
- TypeScript
- Vite
- TensorFlow.js
- `@tensorflow-models/coco-ssd`
- `@tensorflow-models/mobilenet`
- Oxlint
- Vitest

## Getting Started

```bash
npm install
npm run dev
```

Open the local Vite URL in a browser. Camera access works on `localhost` during
development and requires HTTPS when deployed.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run test
npm run preview
```

## Project Structure

```text
src/
  components/       React UI components
  hooks/            Camera and layout hooks
  lib/              Formatting and error helpers
  services/         TensorFlow model loading and result analysis
  types/            Shared TypeScript contracts
  utils/            Canvas drawing utilities
```

## Deployment

Build the static site and deploy the `dist` folder to GitHub Pages, Netlify,
Vercel, Cloudflare Pages, or any static hosting provider.
