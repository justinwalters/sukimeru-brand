# Contributing to Sukimeru brand

Start with the [brand guide](docs/guide.md) and [channel guidance](docs/channel-guidance.md). Update the canonical guidance and any affected assets, tokens or proofs together. Use `production/logo/` and `production/icons/` for active artwork and `assets/tokens/` for matching token files. Keep the DecisionInvitation archive available for historical reference.

From the repository root, use the package scripts for the work you changed.

```sh
npm run build
npm run validate
npm test
npm run release
```

Build the derived material first. Check validation and tests before packaging. Review changed artwork at its intended sizes, including light and dark contexts and the smallest icon. For copy or layout, check accessible names, keyboard access, responsive layout and whether statements match the evidence. Update the change log and include the current version and affected files in the handoff.

The release command prepares local brand artifacts. Coordinate authorization separately for publishing or applying the brand to live product surfaces. Keep asset rights and source attribution with distributions.
