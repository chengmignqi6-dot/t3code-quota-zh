# Native module shims

These are our MIT-licensed ports of the upstream UI modules that the compiled telemetry components import
(`@source/cards`, `@source/metrics`, ...). They do not import any native T3 chunk; only `react`,
`react/jsx-runtime`, `~/lib/utils` and `@base-ui/react` from the pinned build dependencies.

They are tracked so a fresh clone can reproduce `npm run build` without hidden build outputs.

Reference: `work/source-port/preview/provenance.json` and `SOURCE-INVENTORY.json`.
