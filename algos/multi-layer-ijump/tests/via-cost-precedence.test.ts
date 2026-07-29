import { expect, test } from "bun:test"
import { MultilayerIjump } from "../MultilayerIjump"

/**
 * `computeG` charges VIA_COST when a neighbor sits on a different layer.
 *
 * The comparison was written as `neighbor.l ?? -1 !== current.l ?? -1`, which
 * JavaScript parses as `neighbor.l ?? (-1 !== current.l) ?? -1` because `!==`
 * binds tighter than `??`. That inverted the check: moving within a single
 * layer was charged for a via, and moving from layer 0 to layer 1 was free.
 */
const makeRouter = () =>
  new MultilayerIjump({
    input: {
      layerCount: 2,
      minTraceWidth: 0.1,
      obstacles: [],
      connections: [
        {
          name: "c",
          pointsToConnect: [
            { x: 0, y: 0, layer: "top" },
            { x: 5, y: 0, layer: "top" },
          ],
        },
      ],
      bounds: { minX: -10, maxX: 10, minY: -10, maxY: 10 },
    } as any,
    VIA_COST: 100,
  })

const node = (x: number, y: number, l: number) =>
  ({ x, y, l, g: 0, f: 0, h: 0 }) as any

test("staying on the same layer is not charged a via", () => {
  const router = makeRouter()
  for (const layer of [0, 1]) {
    expect(router.computeG(node(0, 0, layer), node(1, 0, layer))).toBeLessThan(
      100,
    )
  }
})

test("changing layer is charged a via in both directions", () => {
  const router = makeRouter()
  expect(router.computeG(node(0, 0, 0), node(0, 0, 1))).toBeGreaterThanOrEqual(
    100,
  )
  expect(router.computeG(node(0, 0, 1), node(0, 0, 0))).toBeGreaterThanOrEqual(
    100,
  )
})
