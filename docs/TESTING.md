# Verification and deployment

Run npm test using Node 20 or later. Eight native suites cover 64 mask/orientation combinations, all 64 board-direction boundary lookups, 5,760 adjacent two-mask edge cases, 4,096 complete deterministic bounded arrangements, a closed disconnected loop with zero dangling ports, explicit boundary/stone mismatch, original intended-edge graph reconstruction and all three solve witnesses, unchanged fixed and symmetric tiles, win-lock model, bounded undo, keyboard focus navigation, invalid levels and exact static canonical/CSP/version references.

The independent graph oracle uses row/column coordinate offsets and a separate edge-pair list. Instead of runtime breadth-first queue traversal it repeatedly propagates the reachable set across all reciprocal pairs for sixteen rounds. It calculates directed unmatched counts independently. The solved-mask oracle reconstructs each port by membership in a set of sorted intended edge endpoint pairs, independent of the model's builder. Every constructed solve witness is checked for one changed tile per meaningful move, exact intermediate oracle agreement and full final reach with zero unmatched ends.

The native browser fixture needs an already available Chrome-family executable and pinned test-only Playwright 1.62.1. Set CHROMIUM_PATH to the existing executable in the approved environment. Do not invoke browser installers. It serves the static folder via an ephemeral loopback server under the project path, with only explicitly known filenames and an original 404 response for unknown paths.

The eight journeys use widths 1280, 768, 390 and 320 CSS pixels with both standard and reduced-motion setting. They verify actual 16 tile positions, 12 native movable buttons, three stones, fixed seed, exact opening reached/join/dangling/turn receipt, actual SVG port names from tile masks and open-end marker counts. Keyboard moves focus only, right boundary stays, Home and global endpoints reach actual tiles, Space and Enter update one root's orientation and intermediate receipt. All three levels are fully solved using known authored native button sequences (touch on narrow Grove contexts); the actual win status and native disabled control lock prevent extra turns. Undo restores the previous non-winning state, Reset restores the initial plate and clears history, and Canopy's four-sided node is a genuine no-op. A separate malformed local catalogue request fixture verifies Retry shows valid gameplay, and actual local HTTP 404 is tested. Browser tests also assert no document overflow, no external requests and no uncaught page errors.

Content-version identifiers use the first twelve hex digits of SHA-256 on the local source files: recompute leaf model and catalogue references in app.mjs, then app hash in index.html. CSS and original artwork hashes must remain consistent with their references in main HTML and the custom 404. This supports freshness, not authentication. Verify all JS with node --check. Local exact-byte HTTP checking is limited to the local fixture; broad public deployed byte/custom404 checks remain deferred under the existing environment access boundary. A prepared hosted fixture is not an actual browser run until the hosted workflow succeeds.

The pinned Pages workflow runs model and browser verification before uploading only site. It uses an existing hosted Chrome binary, a test-only package installed without lifecycle scripts, and a separate deploy job with necessary Pages and identity-token permissions. The independent CodeQL workflow scans source and Actions with full SHA action pins. No package, release, external account, sound or distribution license operation is configured.


## Initial hosted and independent visible evidence

The first complete snapshot was b58875d9e7aa5cc0319a7cdfad4e44691c4a3255 with all 28 source files independently verified against exact Git blob IDs. [Pages run 52413813989](https://github.com/brajesh31-dev/rootway-puzzle-lab/actions/runs/52413813989) passed its native model and actual browser verification gates plus deployment. [CodeQL run 52413814034](https://github.com/brajesh31-dev/rootway-puzzle-lab/actions/runs/52413814034) passed. The four independently inspected alert lists reported zero open alerts at that point. Main was the only branch, open issues and pull requests were zero, and the repository website/About, sixteen topics, Discussions and branch cleanup were verified.

An independent browser check of the visible public game completed the constructed Grove Crossing sequence Row 1 Column 2 ×3, Row 1 Column 3, Row 2 Column 3 ×3, Row 3 Column 3, Row 3 Column 4 ×2, Row 4 Column 4. Each intermediate observation below is reached nodes, reciprocal joins, open ends and current-path turns.

| Action | Reached | Joins | Open | Turns |
| --- | ---: | ---: | ---: | ---: |
| Grove default | 7/13 | 8 | 8 | 0 |
| First R1C2 | 3/13 | 7 | 10 | 1 |
| Second R1C2 | 2/13 | 7 | 10 | 2 |
| Third R1C2 | 7/13 | 8 | 8 | 3 |
| Penultimate | 12/13 | 11 | 2 | 10 |
| Final R4C4 | 13/13 | 12 | 0 | 11 |
| Undo | 12/13 | 11 | 2 | 10 |
| Reset | 7/13 | 8 | 8 | 0 |
| Select Tangle Ring | 3/13 | 3 | 22 | 0 |

At winning Grove the twelve actual native movable buttons became disabled and Undo received focus. These observed software interactions are distinct from the model's independent graph oracle and the hosted fixture's complete three-board play-throughs. The eleven-turn witness establishes an actual solution, not a proved minimum or unique solution. No external system or player record was involved.

The local HTTP exact-byte audit covered ten static file paths, local root alias and custom 404, and five unique content-version references. The hosted fixture has its own actual HTTP malformed-catalogue/Retry/404 checks. The separate broad direct public HTTP byte and deployed custom-404 audit remains explicitly deferred due to the environment access boundary. No success for that deferred inspection is asserted. This evidence-only follow-up does not alter runtime, artwork, tests or workflows and its new hosted results must be separately observed. No rights grant, package or release is implied.
