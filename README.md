# Rootway Puzzle Lab

![Original symbolic woodcut root plate](site/root-plate.svg)

**A quiet original rotation puzzle about connected roots.** Turn the little wooden plates so every intended node belongs to the fixed seed and every branch meets another reciprocal branch. Three original four-by-four levels, exact graph receipts, native keyboard controls, Undo and Reset, with no timer, sound, reward economy or remote service.

## Contents

- [Play locally](#play-locally)
- [How to play](#how-to-play)
- [Three original plates](#three-original-plates)
- [What the receipt means](#what-the-receipt-means)
- [Model and authored solutions](#model-and-authored-solutions)
- [Concept and provenance](#concept-and-provenance)
- [Project guides](#project-guides)

## Play locally

Node 20 or later runs the native tests with no dependency installation. Serve the static folder over HTTP:

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. File URLs do not support the local catalogue fetch. The game loads its own bundled level data and does not use an outside API, external art, account, audio, persistent browser storage or backend. Refresh returns to the first level.

## How to play

1. Select Grove Crossing, Tangle Ring or Canopy Loom. Each plate contains sixteen cells: thirteen intended root nodes (including a fixed seed), and three explicit nonrotating stone cells.
2. Activate a movable root tile to rotate its actual ports clockwise by 90 degrees. North becomes east, east south, south west, west north. No neighboring tile rotates. A four-sided tile is unchanged by rotation, so activating it does not count as a turn.
3. Each reciprocal edge joins two adjacent nodes only if both ports point toward one another. Facing a closed side, stone or outside boundary produces an open end. The actual SVG branch path reaches the edge of the tile; a copper marker identifies a dangling port.
4. A pale green wooden tile means it can be reached from the fixed seed through reciprocal joins. The independent root reach calculation checks the entire graph after each turn, not just the edited neighborhood.
5. Win when every one of thirteen nodes is seed-reached and no open ends remain. A closed cycle disconnected from the seed is not a win. The solved plate locks its native movable buttons and exposes Undo as the next focused action.
6. Undo restores the previous orientation snapshot and reduces the exact current-path turn count. The latest 128 meaningful turns are retained. Reset restores the original selected plate, clears history and sets turns to zero. Choosing another plate similarly restores that plate's initial arrangement.

Keyboard focus moves with arrows without rotating. It skips fixed seed and stone cells along the chosen direction and stops at the boundary if there is no next movable tile. Home/End reach the first/last movable tile in the current row; Ctrl+Home/End reach the board's first/last movable tile. Space and Enter activate the native selected button. Tab moves normally between the board and other controls. Touch and pointer activation are equivalent single quarter-turn actions.

## Three original plates

| Plate | Intended nodes | Initial reached / joins / open ends | Constructed final joins |
| --- | ---: | --- | ---: |
| Grove Crossing | 13 | 7 / 8 / 8 | 12 |
| Tangle Ring | 13 | 3 / 3 / 22 | 14 |
| Canopy Loom | 13 | 5 / 7 / 16 | 15 |

Grove is a hand-authored branching graph; Tangle and Canopy have additional loops. Each level is constructed from original explicit edge lists, and these intended graphs are validated as fully connected and free of dangling ends before their initial orientation turns are applied. The boards use different anchors and placements of stones and root junctions. The solution is a witness of solvability, not a claim that only one solution exists.

## What the receipt means

- **Nodes reached:** the number of intended nodes in the reciprocal connected component containing the seed, including the fixed seed itself, divided by the total intended node count.
- **Reciprocal joins:** the number of distinct matched adjacent pairs over the entire plate, even if a pair is not connected to the seed. Each matched pair counts once.
- **Open ends:** the number of individual directed ports with no reciprocal opposite port. A port leading out of the board, into a stone, or toward the closed side of a tile counts once. Two facing open ports match rather than count twice.
- **Turns:** the number of meaningful quarter-turn actions in the current path, not lifetime attempts, score or optimal solution length. Undo decreases the number and no-op symmetric activation does not increase it.

At Grove's opening state, move row 1 column 2 once. Its mask changes from north/south/west (13) to north/east/west (11), with 3 reached nodes, 7 joins and 10 open ends. A second turn makes 2 reached, 7 joins and 10 open; the third makes 7 reached, 8 joins and 8 open again even though the actual orientation changed. This demonstrates why local turns can make graph connectivity worse temporarily. There is no prediction or automated solver in the interface.

## Model and authored solutions

The four port flags use N=1, E=2, S=4, W=8. A stone is zero; active tiles are nonzero masks. A clockwise rotation is a circular shift of the four bits. Orthogonal neighbor lookup checks both row and column bounds. The model creates undirected edges from reciprocal directed ports, counts unmatched ends, and uses breadth-first search from the fixed anchor.

```text
 original solved edge graph
      |
 validate + rotate selected initial masks
      |
 native tile turn -> reciprocal edge / open end pass
      |                              |
  current board                  root reach BFS
      |                              |
 SVG port drawing + exact receipt + win lock
      |
 bounded snapshot Undo / Reset
```

The native oracle independently reconstructs expected graph edges from the authored lists, verifies all four rotations for every port mask, adjacent two-mask cases and complete bounded graph arrangements. The three constructed play-throughs use 11, 16 and 21 clockwise actions respectively; these are actual known solutions, not proved minima or hints. See [MODEL.md](docs/MODEL.md) for exact semantics and reproducible solve witnesses in zero-based tile indices.

## Concept and provenance

The official [Global Game Jam history](https://globalgamejam.org/history) lists Roots as the 2023 theme. Rootway uses only that broad word/theme as conceptual inspiration and general graph mathematics. It is independently authored, not a participant submission, entrant adaptation, award, affiliation or official event project. No participant pages, code, levels, recordings, screenshots or assets were used.

The woodcut-style root plate SVG is original. The small root drawings are generated from the actual model ports through native SVG, and the hardwood-like texture is original CSS. No music or audio is generated or played. This is a symbolic fictional game, not a real-world physical network, root biology model or operational system.

## Verified hosted preview

The initial exact 28-path source snapshot ([b58875d9e7aa5cc0319a7cdfad4e44691c4a3255](https://github.com/brajesh31-dev/rootway-puzzle-lab/commit/b58875d9e7aa5cc0319a7cdfad4e44691c4a3255)) passed [Pages verification and deployment](https://github.com/brajesh31-dev/rootway-puzzle-lab/actions/runs/52413813989) and [CodeQL](https://github.com/brajesh31-dev/rootway-puzzle-lab/actions/runs/52413814034). [Play the hosted preview](https://brajesh31-dev.github.io/rootway-puzzle-lab/).

Independent live browser testing opened Grove Crossing with 7/13 reached, 8 joins, 8 open ends and 0 turns. The known clockwise sequence (one-based coordinates) Row 1 Column 2 three times, Row 1 Column 3, Row 2 Column 3 three times, Row 3 Column 3, Row 3 Column 4 twice, and Row 4 Column 4 completed the board in 11 turns. The final receipt was 13/13 reached, 12 joins and zero open ends. All twelve movable buttons became disabled and focus moved to Undo. Undo restored 12/13 reached, 11 joins, 2 open ends and 10 turns. Reset restored the initial 7/13, 8, 8 and 0 receipt. Tangle Ring then loaded with 3/13 reached, 3 joins, 22 open ends and 0 turns. This is an observed constructed solution, not a proof of minimum turns or unique solution.

The four independently inspected security alert lists had zero open alerts at that check. This evidence is a software snapshot, not a guarantee of future operation. The separate broad direct public exact-byte audit and deployed custom-404 audit were deferred due to the environment access boundary; the local exact-byte and hosted browser fixture evidence remain distinct.

## Project guides

- [Port model, graph and authored solution witnesses](docs/MODEL.md)
- [Accessibility and controls](docs/ACCESSIBILITY.md)
- [Original level/art and theme provenance](docs/PROVENANCE.md)
- [Verification and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

Source preview only. No separate distribution license, registry package or release is included.
