---
name: api-client-react exports
description: The @workspace/api-client-react package requires explicit subpath exports in package.json for deep imports to work with Vite.
---

When a consumer imports from `@workspace/api-client-react/src/custom-fetch`, Vite (and Node ESM resolution) requires that subpath to be listed in the `exports` field of the package's `package.json`.

**The rule:** Always keep `package.json` exports in sync with what consumers import:
```json
"exports": {
  ".": "./src/index.ts",
  "./src/custom-fetch": "./src/custom-fetch.ts"
}
```

**Why:** ESM package exports are a strict allowlist. Deep path imports not listed in `exports` throw `Missing specifier` at build/runtime time, even when the file exists. This caused a blank-screen 500 error in dev.

**How to apply:** Any time a new module inside `lib/api-client-react/src/` needs to be imported from an artifact, add it to the `exports` field.
