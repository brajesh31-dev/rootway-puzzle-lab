# Exact root-network model

## Coordinate and port representation

A plate is sixteen row-major mask positions on a four-by-four grid. Zero-based indices 0 through 3 represent row 1, indices 4 through 7 row 2, and so on. User-facing labels instead use one-based row and column numbers. North, east, south and west are bits 1, 2, 4 and 8 respectively. The model accepts mask integers 0–15; zero denotes an immutable stone and nonzero denotes an intended node.

One intended nonzero tile is the fixed seed. It is drawn but not a movable button. A native button represents each of the other twelve intended tiles. A 90-degree clockwise rotation maps bit positions N→E→S→W→N. The runtime uses a bounded circular shift and the independent oracle derives rotated flags from a direction list. After four clockwise rotations any mask is restored. A full four-port mask is invariant under one rotation; the game treats activation as no-op, does not append history and does not add a turn. The model also rejects out-of-range index input, and no-ops a fixed seed, stone or winning state.

Adjacent lookup validates the index and direction, maps to row/column and tests both bounds. There is no row wrapping, diagonal connection or external neighbor. A mask pointing at the opposite border, stone, or nonreciprocal adjacent active tile yields one unmatched directed port.

## Graph receipt

For each active mask, inspect each set bit independently. An edge exists if and only if the adjacent position is in bounds and that position has the opposite bit set. The relation is symmetric. The runtime stores each neighbor for traversal but counts an undirected reciprocal pair only once by the lower index. A directed port without such a neighbor increments the dangling count and sets its bit in the open mask for that tile. This per-tile open mask controls the actual copper markers in the drawing.

Starting at the fixed seed, the breadth-first traversal visits only reciprocal edges. It builds a set of reached nodes and returns their sorted indices. This mask-derived graph is newly evaluated after each successful turn, Undo, Reset and level selection. A move can gain or lose reachable nodes because it may remove previous reciprocal edges.

The win condition is reached size equal to the active-node count AND dangling count equal to zero. These conditions are independent. A closed disconnected loop can have no dangling ports while remaining outside the seed component, so it fails the reach criterion. Conversely all nodes might be reachable but an additional port can point outside a boundary or stone, so it fails the dangling criterion. The independent oracle constructs the pairs by row/column traversal and repeatedly propagates the reached set across all pairs for sixteen rounds, not using the runtime queue.

## Level construction and constraints

Each level record contains a unique key, label, fixed root index, explicit stone indices, original intended undirected edges and per-tile clockwise scramble counts in 0–3. The original graph is constructed by setting both bits on each adjacent listed edge. Duplicate edges (including reversed duplicates), nonadjacent edges, invalid indices or edge endpoints on stones are rejected. Every resulting zero mask must correspond to exactly the provided stone set. The intended graph must itself satisfy the goal. The seed and stones cannot be scrambled. The initial rotated graph must not already be solved.

This means all three levels are solvable by reversing effective orientation changes on movable tiles. A rotation-invariant tile needs no action and a twofold-symmetric tile may have more than one equivalent orientation. The app makes no unique-solution, minimum-turn, generated-probability or optimal-hint claim.

## Constructed solutions

The following are zero-based tile-index sequences, each entry meaning a single clockwise activation. They were independently checked against the intended original edge lists in native tests. They are solve witnesses rather than optimal solutions.

- Grove Crossing (anchor0, stones3/8/12): 1,1,1,2,6,6,6,10,11,11,15. 11 meaningful turns, 13 reached, 12 reciprocal joins, zero dangling. Immediately before the last turn there are 12 reached, 11 reciprocal joins and two open ends.
- Tangle Ring (anchor12, stones0/3/10): 1,2,2,2,4,4,5,5,5,7,8,11,13,14,15,15. 16 meaningful turns, 13 reached, 14 joins, zero dangling.
- Canopy Loom (anchor5, stones0/13/15): 1,1,1,3,4,4,4,6,7,7,8,8,9,9,9,11,11,11,12,12,14. 21 meaningful turns, 13 reached, 15 joins, zero dangling. The index10 four-sided tile is a no-op.

The initial Grove mask at index1 is 13 (north, south, west). After one move it becomes 11 (north, east, west), after two 7 (north, east, south), and after three 14 (east, south, west). That single rotating tile initially reduces overall reach from seven to three, then two, then restores seven as the graph changes. Its neighboring tiles remain unchanged.

## History and drawing

Current state consists of the chosen level, current mask array, current-path moves and past mask snapshots. A successful turn constructs a copy, appends a previous snapshot and increments moves. The past array retains only the latest 128. Undo pops the latest mask snapshot and decrements moves; the original level data never changes. If the oldest moves have fallen beyond the 128-entry retention limit, Undo stops at the retained boundary and the current-path count may remain positive. Reset creates a fresh initial copy with no history or turns.

The native button elements are stable across turns, preserving keyboard focus; only their children and accessible label are updated. Each tile SVG contains the branch path for every active bit, a center node and copper dots for exactly the unmatched bits. Seed-component color expresses reach, and the receipt supplies exact numbers. Stone and seed are non-button role images with labeled identities. Winning disables all twelve movable buttons and directs focus to Undo. No rendering or focus action changes model state by itself.
