# Gaurav.OS

The portfolio of Gaurav Singh. I turn research into products you can try.

Live site: https://gaurav-product.github.io/portfolio/

## What you can do there

Open eight products and prototypes with no sign-up. Read how I decided, what I built and what isn't proven yet. Check any claim: each one has a label and, where it exists, a link to the proof.

## What is in this repository

- `app/` is the site.
- `site/` turns my 90 case studies into data for it.
- `docs/plans/` holds the plan for each change.
- `guide-api/` is an optional AI service for the guide, and it's switched off.

The case studies live in [their own repository](https://github.com/gaurav-product/product-management-case-studies), and nothing here changes them.

## Run it

```bash
cd app
npm ci
npm run dev
```

## Checks

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The build stops if a text breaks a writing rule or a claim has no proof entry.

## How it goes live

Nothing goes live by itself. I start the GitHub Pages workflow by hand, after the tests pass.

## Licence

The text and case studies are © Gaurav Kumar Singh. The code is MIT.
