# Cratepath

**Move the collection. Keep the connections.**

[Open Cratepath](https://cratepath.vercel.app)

Cratepath rewrites local M3U playlist paths for a new playlist folder inside the same copied library tree. A per-line receipt shows every changed, unchanged or blocked entry before export.

- Rebase absolute and relative references with an explicit original library root.
- Select Windows drive paths with case folding, or case-sensitive POSIX paths.
- Keep entry order, deliberate repeats, blank lines and supported metadata.
- Review 50 entries at a time; every export includes the complete result.
- Block playlist export when any local reference is unsupported or outside the root.
- Download UTF-8 M3U8, change CSV, a full JSON receipt or a portable project.
- Process text locally, without accounts, media uploads, scanning or browser storage.

## Actual example output

![Actual generated receipt diagram for the synthetic example](examples/path-map.svg)

This is a generated output diagram, not an application screenshot. [Original playlist](examples/original.m3u8), [rewritten playlist](examples/portable.m3u8), [change CSV](examples/changes.csv) and [full receipt](examples/receipt.json) are included.

## Use it

1. Back up the playlist and media collection.
2. Set the **original absolute library root**, for example `D:/Music`.
3. Set the old and new playlist folders **relative to that root**, for example `Playlists` and `Lists/Travel`. Use `.` for the root.
4. Paste or open a UTF-8 M3U file, choose output line endings, then review.
5. Resolve blocked rows yourself. Download the playlist only once all entries pass.
6. Copy the library without changing its internal layout, and place the new playlist in the folder you selected. Test it in your actual player before replacing anything.

With the example settings:

| Original entry | Rewritten entry |
| --- | --- |
| `D:\Music\Album A\Dawn.mp3` | `../../Album A/Dawn.mp3` |
| `../Album A/Dawn.mp3` | `../../Album A/Dawn.mp3` |
| `../Album B/Night.flac` | `../../Album B/Night.flac` |

The first two references intentionally point to the same logical target. Both remain. No deduplication, sorting, guessing or fuzzy matching occurs.

Edits lock previous exports until you review again. Blocked entries still allow diagnostic receipts and project saving; M3U export stays locked. Keep receipts private if their original paths or metadata are sensitive.

## Setup

Node.js 22 or 24:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run example
npm run build
npm run dev
```

Open the local address printed by the server, normally `http://127.0.0.1:4226`. The server reads `dist/`. Only JSDOM is needed for tests; production has no package dependencies.

## Manual Vercel setup

Import the repository, select **Other**, leave the root directory empty, use `npm run build`, output directory `dist` and Node.js 24. Leave the install command empty: the static build uses Node's standard library. These build settings and restrictive response headers are in `vercel.json`. No backend, API key or environment variable is required.

## What is checked

For each entry, Cratepath resolves the original lexical target under the configured root, computes a path relative to the destination playlist folder, and resolves that output again. The audit checks that targets match, entry count stays the same and non-entry lines retain their content and position.

`npm test` runs 27 checks, including 2,000 generated relocations compared with independent Node Windows/POSIX path functions, root-boundary and traversal rejection, line endings and BOM handling, metadata preservation, duplicates, blocked partial results, tampered audit output, complete 101-entry exports, UTF-8 imports, stale results, import races, literal markup, pagination and actual local Blob payloads. CI runs tests and builds on Windows and Linux with Node 22 and 24.

These are lexical and simulated-DOM checks. They do not verify native browser layout, accessibility technology, operating-system downloads, file existence or media-player playback.

## Supported subset and limits

- One local library root, unchanged internal tree. No files are read except text files you explicitly open.
- Windows absolute paths require a drive. POSIX absolute paths begin with `/`. UNC/network shares, URLs, file URIs, drive-relative paths and ambiguous Windows rooted paths are unsupported.
- Both slash styles are separators. A literal backslash in a POSIX filename cannot be represented. Dot segments normalize lexically; escaping the configured library is blocked.
- Windows comparison uses JavaScript lowercase, not a complete filesystem case model. Symlinks, filesystem aliases and platform-specific filename restrictions are not resolved or validated.
- Percent escapes are literal: `a%20b.mp3` is not changed into `a b.mp3`.
- Supported extended directives: `#EXTM3U`, `#EXTINF:`, `#EXTENC:UTF-8`. Other extended directives and HLS are rejected. Other `#` lines remain comments. Metadata is preserved as text, not validated or relinked.
- Empty lines are preserved. Surrounding entry whitespace, control characters and directory references are unsupported. A filename beginning with `#` must be referenced as `./#name`; generated paths use that protection.
- UTF-8 only, 200,000 source bytes and 10,000 lines; projects up to 1,400,000 UTF-8 bytes. A leading BOM is removed; output has no BOM and uses selected LF/CRLF line endings.
- CSV cells beginning with `=`, `+`, `-` or `@` get an apostrophe for spreadsheet review. This changes only the CSV representation.
- No automatic saving, media copying, repair, discovery or playback. Your player's encoding and relative-path behavior still need testing.

MIT licensed.
