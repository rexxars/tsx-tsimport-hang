# tsx `tsImport()` hang reproduction

`tsImport()` stops settling after ~5 registrations when the imported module
fails to load. In this reproduction, `bad.ts` re-exports from a file that does
not exist (a deleted file or a typo'd path), so every call should reject with
`ERR_MODULE_NOT_FOUND`. Any failing relative import triggers it, e.g. importing
an extension Node cannot load (`.svg`, `.css`) fails the same way with
`ERR_UNKNOWN_FILE_EXTENSION`.

Regression in tsx `4.22.0` (works in `4.21.0`), on Node versions where tsx uses
the async `module.register()` API: anything below `24.11.1` / `25.1.0`, i.e.
all of Node 18/20/22/23 and most of 24.x. Node versions at or above the
`module.registerHooks()` feature gate are unaffected.

## Run

```sh
npm install
node repro.mjs
```

Use any affected Node version, e.g. Node 22.

## Expected

All 6 calls reject with `ERR_MODULE_NOT_FOUND` and `DONE` is printed.
This is the behavior on tsx `4.21.0`, and on `4.22.x` with Node >= `24.11.1`.

## Actual

```
call 1: rejected (ERR_MODULE_NOT_FOUND)
call 2: rejected (ERR_MODULE_NOT_FOUND)
call 3: rejected (ERR_MODULE_NOT_FOUND)
call 4: rejected (ERR_MODULE_NOT_FOUND)
call 5: rejected (ERR_MODULE_NOT_FOUND)
```

The 6th call never settles and the process hangs forever.

## CI

The [Reproduce workflow](../../actions) runs the script on a matrix of
Node 20/22 against tsx `4.21.0` (passes) and `4.22.3` (hangs, killed by
`timeout` after 60s).
