---
title: "The math behind zooming to your cursor"
description: "Keep a point on a node canvas pinned under the cursor while zooming. Convert between screen and world coordinates and adjust pan to hold the point steady."
datetime: "2026-12-09"
---

Hover over a port on a node and zoom in. If the port slides away from your cursor, you have to pan back to the thing you were already pointing at. Do that a few times on a large workflow and you start working around the canvas instead of working in it.

The fix comes from asking a precise question: which point in the diagram is under my cursor, and where should that point appear after the zoom?

## Start with one coordinate convention

Give nodes positions in **world coordinates**. Keep pan and zoom in a separate camera object. For a camera whose pan is measured in viewport pixels, the mapping is:

```text
viewport = world × scale + pan
world    = (viewport − pan) ÷ scale
```

Here, viewport coordinates are relative to the top-left of the canvas viewport. If the viewport is an untransformed, borderless wrapper, subtract its bounding rectangle's left and top from the event's `clientX` and `clientY`. Measure the wrapper around the scene. Measuring the zoomed scene itself feeds the current transform back into the pointer calculation. [MDN's coordinate systems guide](https://developer.mozilla.org/en-US/docs/Web/API/CSSOM_view_API/Coordinate_systems)

For a DOM scene, this convention matches `transform: translate(x, y) scale(s)` with `transform-origin: 0 0`. The scale acts on the scene coordinates, then the translation offsets the result. [MDN's transform reference](https://developer.mozilla.org/en-US/docs/Web/CSS/transform)

## Keep the world point fixed

Suppose the cursor is at x = 200, the camera is panned 40 pixels right, and the scale is 1. The cursor is over world x = 160. At scale 2, that world point would land at x = 320 before pan. Set pan to −120 and it lands back at x = 200. The other axis works the same way.

```ts
type Point = { x: number; y: number };
type Camera = { pan: Point; scale: number };

function zoomAt(camera: Camera, anchor: Point, requestedScale: number): Camera {
  const scale = Math.min(4, Math.max(0.25, requestedScale));
  if (scale === camera.scale) return camera;

  const world = {
    x: (anchor.x - camera.pan.x) / camera.scale,
    y: (anchor.y - camera.pan.y) / camera.scale,
  };

  return {
    scale,
    pan: {
      x: anchor.x - world.x * scale,
      y: anchor.y - world.y * scale,
    },
  };
}
```

Use the **clamped** scale for the pan calculation. Otherwise the scene drifts when the user keeps trying to zoom past a limit. Update the scale and pan together, and keep the node positions in world coordinates throughout.

## Reuse the calculation across inputs

The anchor can come from anywhere. For zoom buttons or keyboard controls, use the viewport center. For a pinch that also pans, find the world point under the **previous** midpoint and place it under the **new** midpoint after scaling. The translation from the moving midpoint is part of the gesture.

For wheel input, decide when the canvas owns the gesture so the surrounding page remains scrollable. Wheel deltas can be expressed in pixels, lines, or pages. Read `deltaMode` before treating a delta as distance. For a zoom gesture the editor handles, an exponential multiplier such as `Math.exp(-pixelDelta * sensitivity)` makes an equal and opposite delta undo the scale change until a limit is reached. [MDN's wheel delta reference](https://developer.mozilla.org/en-US/docs/Web/API/WheelEvent/deltaMode)

The test I’d write first projects the original world point through the new camera and checks that it lands back on the anchor within floating-point tolerance. Run it with nonzero pan and at both scale limits. Then try it on a scrolled page. A failure only after scrolling is a good reason to inspect the coordinate origins before changing the zoom formula.
