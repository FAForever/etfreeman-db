/*!
 * Floating UI positioning engine: @floating-ui/dom + @floating-ui/core + @floating-ui/utils, bundled from source.
 * https://github.com/floating-ui/floating-ui @ c3042f1 (12.11.2026)
 *
 * shortcut: vendored because the newest npm release (1.8.0) misplaces elements under CSS `zoom`
 * (fix PR #3492 is queued as 1.8.1 in PR #3495). Replace with `pnpm add @floating-ui/dom` once 1.8.1 is published.
 * Load lazily: `const { computePosition } = await import('@/vendor/floating-ui.dom.mjs')`.
 *
 * Rebuild with esbuild 0.28.2 outside this project (sparse-checkout packages/dom, packages/core, packages/utils first).
 * Entry: `export * from '<repo>/packages/dom/src/index.ts'`.
 * Flags: `--bundle --format=esm --target=es2022 --alias:@floating-ui/core=<repo>/packages/core/src/index.ts`
 * `--alias:@floating-ui/utils/dom=<repo>/packages/utils/src/dom.ts --alias:@floating-ui/utils=<repo>/packages/utils/src/index.ts`
 *
 * MIT License
 *
 * Copyright (c) 2021-present Floating UI contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
// @floating-ui/utils/src/index.ts
var sides = ["top", "right", "bottom", "left"];
var placements = sides.reduce(
  (acc, side) => acc.concat(side, `${side}-start`, `${side}-end`),
  []
);
var min = Math.min;
var max = Math.max;
var round = Math.round;
var floor = Math.floor;
var createCoords = (v) => ({ x: v, y: v });
var oppositeSideMap = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};
function clamp(start, value, end) {
  return max(start, min(value, end));
}
function evaluate(value, param) {
  return typeof value === "function" ? value(param) : value;
}
function getSide(placement) {
  return placement.split("-")[0];
}
function getAlignment(placement) {
  return placement.split("-")[1];
}
function getOppositeAxis(axis) {
  return axis === "x" ? "y" : "x";
}
function getAxisLength(axis) {
  return axis === "y" ? "height" : "width";
}
function getSideAxis(placement) {
  const firstChar = placement[0];
  return firstChar === "t" || firstChar === "b" ? "y" : "x";
}
function getAlignmentAxis(placement) {
  return getOppositeAxis(getSideAxis(placement));
}
function getAlignmentSides(placement, rects, rtl = false) {
  const alignment = getAlignment(placement);
  const alignmentAxis = getAlignmentAxis(placement);
  const length = getAxisLength(alignmentAxis);
  let mainAlignmentSide = alignmentAxis === "x" ? alignment === (rtl ? "end" : "start") ? "right" : "left" : alignment === "start" ? "bottom" : "top";
  if (rects.reference[length] > rects.floating[length]) {
    mainAlignmentSide = getOppositePlacement(mainAlignmentSide);
  }
  return [mainAlignmentSide, getOppositePlacement(mainAlignmentSide)];
}
function getExpandedPlacements(placement) {
  const oppositePlacement = getOppositePlacement(placement);
  return [
    getOppositeAlignmentPlacement(placement),
    oppositePlacement,
    getOppositeAlignmentPlacement(oppositePlacement)
  ];
}
function getOppositeAlignmentPlacement(placement) {
  return placement.includes("start") ? placement.replace("start", "end") : placement.replace("end", "start");
}
function getSideList(placement, isStart, rtl) {
  if (getSideAxis(placement) === "y") {
    return isStart !== !!rtl ? ["left", "right"] : ["right", "left"];
  }
  return isStart ? ["top", "bottom"] : ["bottom", "top"];
}
function getOppositeAxisPlacements(placement, flipAlignment, direction, rtl) {
  const alignment = getAlignment(placement);
  let list = getSideList(placement, direction === "start", rtl);
  if (alignment) {
    list = list.map((side) => `${side}-${alignment}`);
    if (flipAlignment) {
      list = list.concat(list.map(getOppositeAlignmentPlacement));
    }
  }
  return list;
}
function getOppositePlacement(placement) {
  const side = getSide(placement);
  return oppositeSideMap[side] + placement.slice(side.length);
}
function expandPaddingObject(padding) {
  return {
    top: padding.top ?? 0,
    right: padding.right ?? 0,
    bottom: padding.bottom ?? 0,
    left: padding.left ?? 0
  };
}
function getPaddingObject(padding) {
  return typeof padding !== "number" ? expandPaddingObject(padding) : { top: padding, right: padding, bottom: padding, left: padding };
}
function rectToClientRect(rect) {
  const { x, y, width, height } = rect;
  return {
    width,
    height,
    top: y,
    left: x,
    right: x + width,
    bottom: y + height,
    x,
    y
  };
}

// @floating-ui/core/src/computeCoordsFromPlacement.ts
function computeCoordsFromPlacement({ reference, floating }, placement, rtl) {
  const sideAxis = getSideAxis(placement);
  const alignmentAxis = getAlignmentAxis(placement);
  const sideLength = getAxisLength(sideAxis);
  const alignLength = getAxisLength(alignmentAxis);
  const side = getSide(placement);
  const alignment = getAlignment(placement);
  const commonAlign = reference[alignLength] / 2 - floating[alignLength] / 2;
  return {
    [sideAxis]: side === "top" || side === "left" ? reference[sideAxis] - floating[sideLength] : reference[sideAxis] + reference[sideLength],
    [alignmentAxis]: reference[alignmentAxis] + reference[alignLength] / 2 - floating[alignLength] / 2 + (alignment ? commonAlign * (alignment === "end" ? 1 : -1) * (rtl && sideAxis === "y" ? -1 : 1) : 0)
  };
}

// @floating-ui/core/src/detectOverflow.ts
async function detectOverflow(state, options = {}) {
  const { x, y, platform: platform2, rects, elements, strategy } = state;
  const {
    boundary = "clippingAncestors",
    rootBoundary = "viewport",
    elementContext = "floating",
    altBoundary = false,
    padding = 0
  } = evaluate(options, state);
  const paddingObject = getPaddingObject(padding);
  const altContext = elementContext === "floating" ? "reference" : "floating";
  const element = elements[altBoundary ? altContext : elementContext];
  const clippingClientRect = rectToClientRect(
    await platform2.getClippingRect({
      element: await platform2.isElement?.(element) ?? true ? element : element.contextElement || await platform2.getDocumentElement?.(elements.floating),
      boundary,
      rootBoundary,
      strategy
    })
  );
  const rect = elementContext === "floating" ? { x, y, width: rects.floating.width, height: rects.floating.height } : rects.reference;
  const offsetParent = await platform2.getOffsetParent?.(elements.floating);
  const elementClientRect = rectToClientRect(
    platform2.convertOffsetParentRelativeRectToViewportRelativeRect ? await platform2.convertOffsetParentRelativeRectToViewportRelativeRect({
      elements,
      rect,
      offsetParent,
      strategy
    }) : rect
  );
  const scaleX = rect.width ? elementClientRect.width / rect.width : 0;
  const scaleY = rect.height ? elementClientRect.height / rect.height : 0;
  const offsetScale = await platform2.isElement?.(offsetParent) && await platform2.getScale?.(offsetParent) || {
    x: scaleX || scaleY || 1,
    y: scaleY || scaleX || 1
  };
  return {
    top: (clippingClientRect.top - elementClientRect.top + paddingObject.top) / offsetScale.y,
    bottom: (elementClientRect.bottom - clippingClientRect.bottom + paddingObject.bottom) / offsetScale.y,
    left: (clippingClientRect.left - elementClientRect.left + paddingObject.left) / offsetScale.x,
    right: (elementClientRect.right - clippingClientRect.right + paddingObject.right) / offsetScale.x
  };
}

// @floating-ui/core/src/computePosition.ts
var MAX_RESET_COUNT = 50;
var computePosition = async (reference, floating, config) => {
  const {
    placement = "bottom",
    strategy = "absolute",
    middleware = [],
    platform: platform2
  } = config;
  const platformWithDetectOverflow = platform2.detectOverflow ? platform2 : { ...platform2, detectOverflow };
  const rtl = await platform2.isRTL?.(floating);
  let rects = await platform2.getElementRects({ reference, floating, strategy });
  let { x, y } = computeCoordsFromPlacement(rects, placement, rtl);
  let statefulPlacement = placement;
  let resetCount = 0;
  const middlewareData = {};
  for (let i = 0; i < middleware.length; i++) {
    const currentMiddleware = middleware[i];
    if (!currentMiddleware) {
      continue;
    }
    const { name, fn } = currentMiddleware;
    const {
      x: nextX,
      y: nextY,
      data,
      reset
    } = await fn({
      x,
      y,
      initialPlacement: placement,
      placement: statefulPlacement,
      strategy,
      middlewareData,
      rects,
      platform: platformWithDetectOverflow,
      elements: { reference, floating }
    });
    x = nextX ?? x;
    y = nextY ?? y;
    middlewareData[name] = {
      ...middlewareData[name],
      ...data
    };
    if (reset && resetCount < MAX_RESET_COUNT) {
      resetCount++;
      if (typeof reset === "object") {
        if (reset.placement) {
          statefulPlacement = reset.placement;
        }
        if (reset.rects) {
          rects = reset.rects === true ? await platform2.getElementRects({ reference, floating, strategy }) : reset.rects;
        }
        ({ x, y } = computeCoordsFromPlacement(rects, statefulPlacement, rtl));
      }
      i = -1;
    }
  }
  return {
    x,
    y,
    placement: statefulPlacement,
    strategy,
    middlewareData
  };
};

// @floating-ui/core/src/middleware/arrow.ts
var arrow = (options) => ({
  name: "arrow",
  options,
  async fn(state) {
    const { placement, rects, platform: platform2, elements, middlewareData } = state;
    const { element, padding = 0 } = evaluate(options, state) || {};
    if (element == null) {
      return {};
    }
    const paddingObject = getPaddingObject(padding);
    const axis = getAlignmentAxis(placement);
    const length = getAxisLength(axis);
    const arrowDimensions = await platform2.getDimensions(element);
    const isYAxis = axis === "y";
    const minProp = isYAxis ? "top" : "left";
    const maxProp = isYAxis ? "bottom" : "right";
    const clientProp = isYAxis ? "clientHeight" : "clientWidth";
    const endDiff = rects.reference[length] + rects.reference[axis] - state[axis] - rects.floating[length];
    const startDiff = state[axis] - rects.reference[axis];
    const arrowOffsetParent = await platform2.getOffsetParent?.(element);
    let clientSize = arrowOffsetParent ? arrowOffsetParent[clientProp] : 0;
    if (!clientSize || !await platform2.isElement?.(arrowOffsetParent)) {
      clientSize = elements.floating[clientProp] || rects.floating[length];
    }
    const centerToReference = endDiff / 2 - startDiff / 2;
    const largestPossiblePadding = clientSize / 2 - arrowDimensions[length] / 2 - 1;
    const minPadding = min(paddingObject[minProp], largestPossiblePadding);
    const maxPadding = min(paddingObject[maxProp], largestPossiblePadding);
    const max2 = clientSize - arrowDimensions[length] - maxPadding;
    const center = clientSize / 2 - arrowDimensions[length] / 2 + centerToReference;
    const offset3 = clamp(minPadding, center, max2);
    const shouldAddOffset = !middlewareData.arrow && getAlignment(placement) != null && center !== offset3 && rects.reference[length] / 2 - (center < minPadding ? minPadding : maxPadding) - arrowDimensions[length] / 2 < 0;
    const alignmentOffset = shouldAddOffset ? center < minPadding ? center - minPadding : center - max2 : 0;
    return {
      [axis]: state[axis] + alignmentOffset,
      data: {
        [axis]: offset3,
        centerOffset: center - offset3 - alignmentOffset,
        ...shouldAddOffset && { alignmentOffset }
      },
      reset: shouldAddOffset
    };
  }
});

// @floating-ui/core/src/middleware/autoPlacement.ts
function getPlacementList(alignment, autoAlignment, allowedPlacements) {
  return alignment ? [
    ...allowedPlacements.filter(
      (placement) => getAlignment(placement) === alignment
    ),
    ...autoAlignment ? allowedPlacements.filter(
      (placement) => getAlignment(placement) === getOppositeAlignmentPlacement(alignment)
    ) : []
  ] : allowedPlacements.filter((placement) => getSide(placement) === placement);
}
var autoPlacement = (options = {}) => ({
  name: "autoPlacement",
  options,
  async fn(state) {
    const { rects, middlewareData, placement, platform: platform2, elements } = state;
    const {
      crossAxis = false,
      alignment,
      allowedPlacements = placements,
      autoAlignment = true,
      ...detectOverflowOptions
    } = evaluate(options, state);
    const placements2 = alignment !== void 0 || allowedPlacements === placements ? getPlacementList(alignment || null, autoAlignment, allowedPlacements) : allowedPlacements;
    const currentIndex = middlewareData.autoPlacement?.index || 0;
    const currentPlacement = placements2[currentIndex];
    if (currentPlacement == null) {
      return {};
    }
    if (placement !== currentPlacement) {
      return {
        reset: {
          placement: placements2[0]
        }
      };
    }
    const overflow = await platform2.detectOverflow(
      state,
      detectOverflowOptions
    );
    const alignmentSides = getAlignmentSides(
      currentPlacement,
      rects,
      await platform2.isRTL?.(elements.floating)
    );
    const currentOverflows = [
      overflow[getSide(currentPlacement)],
      overflow[alignmentSides[0]],
      overflow[alignmentSides[1]]
    ];
    const allOverflows = [
      ...middlewareData.autoPlacement?.overflows || [],
      { placement: currentPlacement, overflows: currentOverflows }
    ];
    const nextPlacement = placements2[currentIndex + 1];
    let resetPlacement = nextPlacement;
    if (!nextPlacement) {
      const getSpace = ({
        placement: placement2,
        overflows
      }) => getAlignment(placement2) && crossAxis ? overflows[0] + overflows[1] : overflows[0];
      const placementsSortedByMostSpace = [...allOverflows].sort(
        (a, b) => getSpace(a) - getSpace(b)
      );
      resetPlacement = (placementsSortedByMostSpace.find(
        (d) => d.overflows.slice(0, getAlignment(d.placement) ? 2 : 3).every((v) => v <= 0)
      ) || placementsSortedByMostSpace[0]).placement;
    }
    if (nextPlacement || resetPlacement !== placement) {
      return {
        data: {
          index: currentIndex + 1,
          overflows: allOverflows
        },
        reset: {
          placement: resetPlacement
        }
      };
    }
    return {};
  }
});

// @floating-ui/core/src/middleware/flip.ts
var flip = (options = {}) => ({
  name: "flip",
  options,
  async fn(state) {
    const {
      placement,
      middlewareData,
      rects,
      initialPlacement,
      platform: platform2,
      elements
    } = state;
    const {
      mainAxis: checkMainAxis = true,
      crossAxis: checkCrossAxis = true,
      fallbackPlacements: specifiedFallbackPlacements,
      fallbackStrategy = "bestFit",
      fallbackAxisSideDirection = "none",
      flipAlignment = true,
      ...detectOverflowOptions
    } = evaluate(options, state);
    if (middlewareData.arrow?.alignmentOffset) {
      return {};
    }
    const side = getSide(placement);
    const initialSideAxis = getSideAxis(initialPlacement);
    const isBasePlacement = getSide(initialPlacement) === initialPlacement;
    const rtl = await platform2.isRTL?.(elements.floating);
    const fallbackPlacements = specifiedFallbackPlacements || (isBasePlacement || !flipAlignment ? [getOppositePlacement(initialPlacement)] : getExpandedPlacements(initialPlacement));
    const hasFallbackAxisSideDirection = fallbackAxisSideDirection !== "none";
    if (!specifiedFallbackPlacements && hasFallbackAxisSideDirection) {
      fallbackPlacements.push(
        ...getOppositeAxisPlacements(
          initialPlacement,
          flipAlignment,
          fallbackAxisSideDirection,
          rtl
        )
      );
    }
    const placements2 = [initialPlacement, ...fallbackPlacements];
    const overflow = await platform2.detectOverflow(
      state,
      detectOverflowOptions
    );
    const overflows = [];
    let overflowsData = middlewareData.flip?.overflows || [];
    if (checkMainAxis) {
      overflows.push(overflow[side]);
    }
    if (checkCrossAxis) {
      const sides2 = getAlignmentSides(placement, rects, rtl);
      overflows.push(overflow[sides2[0]], overflow[sides2[1]]);
    }
    overflowsData = [...overflowsData, { placement, overflows }];
    if (!overflows.every((side2) => side2 <= 0)) {
      const nextIndex = (middlewareData.flip?.index || 0) + 1;
      const nextPlacement = placements2[nextIndex];
      if (nextPlacement) {
        const ignoreCrossAxisOverflow = checkCrossAxis === "alignment" ? initialSideAxis !== getSideAxis(nextPlacement) : false;
        if (!ignoreCrossAxisOverflow || // We leave the current main axis only if every placement on that axis
        // overflows the main axis.
        overflowsData.every(
          (d) => getSideAxis(d.placement) === initialSideAxis ? d.overflows[0] > 0 : true
        )) {
          return {
            data: {
              index: nextIndex,
              overflows: overflowsData
            },
            reset: {
              placement: nextPlacement
            }
          };
        }
      }
      let resetPlacement = overflowsData.filter((d) => d.overflows[0] <= 0).sort((a, b) => a.overflows[1] - b.overflows[1])[0]?.placement;
      if (!resetPlacement) {
        if (fallbackStrategy === "bestFit") {
          resetPlacement = overflowsData.filter((d) => {
            const currentSideAxis = getSideAxis(d.placement);
            return !hasFallbackAxisSideDirection || currentSideAxis === initialSideAxis || // Create a bias to the `y` side axis due to horizontal
            // reading directions favoring greater width.
            currentSideAxis === "y";
          }).map(
            (d) => [
              d.placement,
              d.overflows.reduce(
                (acc, overflow2) => acc + (overflow2 > 0 ? overflow2 : 0),
                0
              )
            ]
          ).sort((a, b) => a[1] - b[1])[0]?.[0];
        } else if (fallbackStrategy === "initialPlacement") {
          resetPlacement = initialPlacement;
        }
      }
      if (placement !== resetPlacement) {
        return {
          reset: {
            placement: resetPlacement
          }
        };
      }
    }
    return {};
  }
});

// @floating-ui/core/src/middleware/hide.ts
function getSideOffsets(overflow, rect) {
  return {
    top: overflow.top - rect.height,
    right: overflow.right - rect.width,
    bottom: overflow.bottom - rect.height,
    left: overflow.left - rect.width
  };
}
function isAnySideFullyClipped(overflow) {
  return sides.some((side) => overflow[side] >= 0);
}
var hide = (options = {}) => ({
  name: "hide",
  options,
  async fn(state) {
    const { rects, platform: platform2 } = state;
    const { strategy = "referenceHidden", ...detectOverflowOptions } = evaluate(
      options,
      state
    );
    const escaped = strategy === "escaped";
    const overflow = await platform2.detectOverflow(state, {
      ...detectOverflowOptions,
      ...escaped ? { altBoundary: true } : { elementContext: "reference" }
    });
    const offsets = getSideOffsets(
      overflow,
      escaped ? rects.floating : rects.reference
    );
    return {
      data: {
        [`${strategy}Offsets`]: offsets,
        [strategy]: isAnySideFullyClipped(offsets)
      }
    };
  }
});

// @floating-ui/core/src/middleware/inline.ts
function getClientRect(left, top, right, bottom) {
  return rectToClientRect({
    x: left,
    y: top,
    width: right - left,
    height: bottom - top
  });
}
function getBoundingRect(rects) {
  return getClientRect(
    min(...rects.map((rect) => rect.left)),
    min(...rects.map((rect) => rect.top)),
    max(...rects.map((rect) => rect.right)),
    max(...rects.map((rect) => rect.bottom))
  );
}
function getRectsByLine(rects) {
  const sortedRects = rects.slice().sort((a, b) => a.y - b.y);
  const groups = [];
  let prevRect = null;
  for (let i = 0; i < sortedRects.length; i++) {
    const rect = sortedRects[i];
    if (!prevRect || rect.y - prevRect.y > prevRect.height / 2) {
      groups.push([rect]);
    } else {
      groups[groups.length - 1].push(rect);
    }
    prevRect = rect;
  }
  return groups.map(getBoundingRect);
}
var inline = (options = {}) => ({
  name: "inline",
  options,
  async fn(state) {
    const { placement, elements, rects, platform: platform2, strategy } = state;
    const { padding = 2, x, y } = evaluate(options, state);
    const nativeClientRects = Array.from(
      await platform2.getClientRects?.(elements.reference) || []
    );
    if (!nativeClientRects.length) {
      return {};
    }
    const clientRects = getRectsByLine(nativeClientRects);
    const fallback = getBoundingRect(nativeClientRects);
    const paddingObject = getPaddingObject(padding);
    function getBoundingClientRect2() {
      if (clientRects.length === 2 && (clientRects[0].left > clientRects[1].right || clientRects[1].left > clientRects[0].right) && x != null && y != null) {
        return clientRects.find(
          (rect) => x > rect.left - paddingObject.left && x < rect.right + paddingObject.right && y > rect.top - paddingObject.top && y < rect.bottom + paddingObject.bottom
        ) || fallback;
      }
      if (clientRects.length >= 2) {
        if (getSideAxis(placement) === "y") {
          const firstRect = clientRects[0];
          const lastRect = clientRects[clientRects.length - 1];
          const { left, right } = getSide(placement) === "top" ? firstRect : lastRect;
          return getClientRect(left, firstRect.top, right, lastRect.bottom);
        }
        const isLeftSide = getSide(placement) === "left";
        const maxRight = max(...clientRects.map((rect) => rect.right));
        const minLeft = min(...clientRects.map((rect) => rect.left));
        const measureRects = clientRects.filter(
          (rect) => isLeftSide ? rect.left === minLeft : rect.right === maxRight
        );
        return getClientRect(
          minLeft,
          measureRects[0].top,
          maxRight,
          measureRects[measureRects.length - 1].bottom
        );
      }
      return fallback;
    }
    const resetRects = await platform2.getElementRects({
      reference: { getBoundingClientRect: getBoundingClientRect2 },
      floating: elements.floating,
      strategy
    });
    if (rects.reference.x !== resetRects.reference.x || rects.reference.y !== resetRects.reference.y || rects.reference.width !== resetRects.reference.width || rects.reference.height !== resetRects.reference.height) {
      return {
        reset: {
          rects: resetRects
        }
      };
    }
    return {};
  }
});

// @floating-ui/core/src/constants.ts
var originSides = /* @__PURE__ */ new Set(["left", "top"]);

// @floating-ui/core/src/middleware/offset.ts
async function convertValueToCoords(state, options) {
  const { placement, platform: platform2, elements } = state;
  const rtl = await platform2.isRTL?.(elements.floating);
  const side = getSide(placement);
  const alignment = getAlignment(placement);
  const isVertical = getSideAxis(placement) === "y";
  const mainAxisMulti = originSides.has(side) ? -1 : 1;
  const crossAxisMulti = rtl && isVertical ? -1 : 1;
  const rawValue = evaluate(options, state);
  let mainAxis;
  let crossAxis = 0;
  let alignmentAxis;
  if (typeof rawValue === "number") {
    mainAxis = rawValue;
  } else {
    mainAxis = rawValue.mainAxis || 0;
    crossAxis = rawValue.crossAxis || 0;
    alignmentAxis = rawValue.alignmentAxis;
  }
  if (alignment && typeof alignmentAxis === "number") {
    crossAxis = alignment === "end" ? alignmentAxis * -1 : alignmentAxis;
  }
  return isVertical ? { x: crossAxis * crossAxisMulti, y: mainAxis * mainAxisMulti } : { x: mainAxis * mainAxisMulti, y: crossAxis * crossAxisMulti };
}
var offset = (options = 0) => ({
  name: "offset",
  options,
  async fn(state) {
    const { x, y, placement, middlewareData } = state;
    const diffCoords = await convertValueToCoords(state, options);
    if (placement === middlewareData.offset?.placement && middlewareData.arrow?.alignmentOffset) {
      return {};
    }
    return {
      x: x + diffCoords.x,
      y: y + diffCoords.y,
      data: {
        ...diffCoords,
        placement
      }
    };
  }
});

// @floating-ui/core/src/middleware/shift.ts
var shift = (options = {}) => ({
  name: "shift",
  options,
  async fn(state) {
    const { x, y, placement, platform: platform2 } = state;
    const {
      mainAxis: checkMainAxis = true,
      crossAxis: checkCrossAxis = false,
      limiter = { fn: ({ x: x2, y: y2 }) => ({ x: x2, y: y2 }) },
      ...detectOverflowOptions
    } = evaluate(options, state);
    const overflow = await platform2.detectOverflow(
      state,
      detectOverflowOptions
    );
    const crossAxis = getSideAxis(placement);
    const mainAxis = getOppositeAxis(crossAxis);
    let mainAxisCoord = state[mainAxis];
    let crossAxisCoord = state[crossAxis];
    const clampCoord = (axis, coord) => clamp(
      coord + overflow[axis === "y" ? "top" : "left"],
      coord,
      coord - overflow[axis === "y" ? "bottom" : "right"]
    );
    if (checkMainAxis) {
      mainAxisCoord = clampCoord(mainAxis, mainAxisCoord);
    }
    if (checkCrossAxis) {
      crossAxisCoord = clampCoord(crossAxis, crossAxisCoord);
    }
    const limitedCoords = limiter.fn({
      ...state,
      [mainAxis]: mainAxisCoord,
      [crossAxis]: crossAxisCoord
    });
    return {
      ...limitedCoords,
      data: {
        x: limitedCoords.x - x,
        y: limitedCoords.y - y,
        enabled: {
          [mainAxis]: checkMainAxis,
          [crossAxis]: checkCrossAxis
        }
      }
    };
  }
});
var limitShift = (options = {}) => ({
  options,
  fn(state) {
    const { placement, rects, middlewareData } = state;
    const {
      offset: offset3 = 0,
      mainAxis: checkMainAxis = true,
      crossAxis: checkCrossAxis = true
    } = evaluate(options, state);
    const crossAxis = getSideAxis(placement);
    const mainAxis = getOppositeAxis(crossAxis);
    let mainAxisCoord = state[mainAxis];
    let crossAxisCoord = state[crossAxis];
    const rawOffset = evaluate(offset3, state);
    const { mainAxis: mainAxisOffset = 0, crossAxis: crossAxisOffset = 0 } = typeof rawOffset === "number" ? { mainAxis: rawOffset } : rawOffset;
    if (checkMainAxis) {
      const len = mainAxis === "y" ? "height" : "width";
      const limitMin = rects.reference[mainAxis] - rects.floating[len] + mainAxisOffset;
      const limitMax = rects.reference[mainAxis] + rects.reference[len] - mainAxisOffset;
      if (mainAxisCoord < limitMin) {
        mainAxisCoord = limitMin;
      } else if (mainAxisCoord > limitMax) {
        mainAxisCoord = limitMax;
      }
    }
    if (checkCrossAxis) {
      const len = mainAxis === "y" ? "width" : "height";
      const isOriginSide = originSides.has(getSide(placement));
      const offsetData = middlewareData.offset?.[crossAxis] || 0;
      const limitMin = rects.reference[crossAxis] - rects.floating[len] + (isOriginSide ? offsetData : crossAxisOffset);
      const limitMax = rects.reference[crossAxis] + rects.reference[len] + (isOriginSide ? -crossAxisOffset : offsetData);
      if (crossAxisCoord < limitMin) {
        crossAxisCoord = limitMin;
      } else if (crossAxisCoord > limitMax) {
        crossAxisCoord = limitMax;
      }
    }
    return {
      [mainAxis]: mainAxisCoord,
      [crossAxis]: crossAxisCoord
    };
  }
});

// @floating-ui/core/src/middleware/size.ts
var size = (options = {}) => ({
  name: "size",
  options,
  async fn(state) {
    const { placement, rects, platform: platform2, elements } = state;
    const { apply = () => {
    }, ...detectOverflowOptions } = evaluate(
      options,
      state
    );
    const overflow = await platform2.detectOverflow(
      state,
      detectOverflowOptions
    );
    const side = getSide(placement);
    const alignment = getAlignment(placement);
    const isYAxis = getSideAxis(placement) === "y";
    const { width, height } = rects.floating;
    let heightSide;
    let widthSide;
    if (isYAxis) {
      heightSide = side;
      widthSide = alignment === (await platform2.isRTL?.(elements.floating) ? "start" : "end") ? "left" : "right";
    } else {
      widthSide = side;
      heightSide = alignment === "end" ? "top" : "bottom";
    }
    const maximumClippingHeight = height - overflow.top - overflow.bottom;
    const maximumClippingWidth = width - overflow.left - overflow.right;
    const overflowAvailableHeight = min(
      height - overflow[heightSide],
      maximumClippingHeight
    );
    const overflowAvailableWidth = min(
      width - overflow[widthSide],
      maximumClippingWidth
    );
    const shiftData = state.middlewareData.shift;
    const noShift = !shiftData;
    let availableHeight = overflowAvailableHeight;
    let availableWidth = overflowAvailableWidth;
    if (shiftData?.enabled.x) {
      availableWidth = maximumClippingWidth;
    }
    if (shiftData?.enabled.y) {
      availableHeight = maximumClippingHeight;
    }
    if (noShift && !alignment) {
      if (isYAxis) {
        availableWidth = width - 2 * max(overflow.left, overflow.right);
      } else {
        availableHeight = height - 2 * max(overflow.top, overflow.bottom);
      }
    }
    await apply({ ...state, availableWidth, availableHeight });
    const nextDimensions = await platform2.getDimensions(elements.floating);
    if (width !== nextDimensions.width || height !== nextDimensions.height) {
      return {
        reset: {
          rects: true
        }
      };
    }
    return {};
  }
});

// @floating-ui/utils/src/dom.ts
function hasWindow() {
  return typeof window !== "undefined";
}
function getNodeName(node) {
  if (isNode(node)) {
    return (node.nodeName || "").toLowerCase();
  }
  return "#document";
}
function getWindow(node) {
  return node?.ownerDocument?.defaultView || window;
}
function getDocumentElement(node) {
  return ((isNode(node) ? node.ownerDocument : node.document) || window.document)?.documentElement;
}
function isNode(value) {
  if (!hasWindow()) {
    return false;
  }
  return value instanceof Node || value instanceof getWindow(value).Node;
}
function isElement(value) {
  if (!hasWindow()) {
    return false;
  }
  return value instanceof Element || value instanceof getWindow(value).Element;
}
function isHTMLElement(value) {
  if (!hasWindow()) {
    return false;
  }
  return value instanceof HTMLElement || value instanceof getWindow(value).HTMLElement;
}
function isShadowRoot(value) {
  if (!hasWindow() || typeof ShadowRoot === "undefined") {
    return false;
  }
  return value instanceof ShadowRoot || value instanceof getWindow(value).ShadowRoot;
}
function isOverflowElement(element) {
  const { overflow, overflowX, overflowY, display } = getComputedStyle(element);
  return /auto|scroll|overlay|hidden|clip/.test(overflow + overflowY + overflowX) && display !== "inline" && display !== "contents";
}
function isTableElement(element) {
  return /^(table|td|th)$/.test(getNodeName(element));
}
var topLayerSelectors = [":popover-open", ":modal"];
function isTopLayer(element) {
  if (typeof element.matches !== "function") {
    return false;
  }
  for (let i = 0; i < topLayerSelectors.length; ) {
    try {
      if (element.matches(topLayerSelectors[i])) {
        return true;
      }
      i++;
    } catch (_e) {
      topLayerSelectors.splice(i, 1);
    }
  }
  return false;
}
var willChangeRe = /transform|translate|scale|rotate|perspective|filter/;
var containRe = /paint|layout|strict|content/;
var isNotNone = (value) => !!value && value !== "none";
var isWebKitValue;
function isContainingBlock(elementOrCss) {
  const css = isElement(elementOrCss) ? getComputedStyle(elementOrCss) : elementOrCss;
  return isNotNone(css.transform) || isNotNone(css.translate) || isNotNone(css.scale) || isNotNone(css.rotate) || isNotNone(css.perspective) || !isWebKit() && (isNotNone(css.backdropFilter) || isNotNone(css.filter)) || willChangeRe.test(css.willChange || "") || containRe.test(css.contain || "");
}
function getContainingBlock(element) {
  let currentNode = getParentNode(element);
  while (isHTMLElement(currentNode) && !isLastTraversableNode(currentNode)) {
    if (isContainingBlock(currentNode)) {
      return currentNode;
    } else if (isTopLayer(currentNode)) {
      return null;
    }
    currentNode = getParentNode(currentNode);
  }
  return null;
}
function isWebKit() {
  if (isWebKitValue == null) {
    isWebKitValue = typeof CSS !== "undefined" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
  }
  return isWebKitValue;
}
function isLastTraversableNode(node) {
  return /^(html|body|#document)$/.test(getNodeName(node));
}
function getComputedStyle(element) {
  return getWindow(element).getComputedStyle(element);
}
function getNodeScroll(element) {
  if (isElement(element)) {
    return {
      scrollLeft: element.scrollLeft,
      scrollTop: element.scrollTop
    };
  }
  return {
    scrollLeft: element.scrollX,
    scrollTop: element.scrollY
  };
}
function getParentNode(node) {
  if (getNodeName(node) === "html") {
    return node;
  }
  const result = (
    // Step into the shadow DOM of the parent of a slotted node.
    node.assignedSlot || // DOM Element detected.
    node.parentNode || // ShadowRoot detected.
    isShadowRoot(node) && node.host || // Fallback.
    getDocumentElement(node)
  );
  return isShadowRoot(result) ? result.host : result;
}
function getNearestOverflowAncestor(node) {
  const parentNode = getParentNode(node);
  if (isLastTraversableNode(parentNode)) {
    return (node.ownerDocument || node).body || getDocumentElement(node);
  }
  if (isHTMLElement(parentNode) && isOverflowElement(parentNode)) {
    return parentNode;
  }
  return getNearestOverflowAncestor(parentNode);
}
function getOverflowAncestors(node, list = [], traverseIframes = true) {
  const scrollableAncestor = getNearestOverflowAncestor(node);
  const isBody = scrollableAncestor === node.ownerDocument?.body || scrollableAncestor === getDocumentElement(node);
  const win = getWindow(scrollableAncestor);
  if (isBody) {
    const frameElement = getFrameElement(win);
    return list.concat(
      win,
      win.visualViewport || [],
      isOverflowElement(scrollableAncestor) ? scrollableAncestor : [],
      frameElement && traverseIframes ? getOverflowAncestors(frameElement) : []
    );
  } else {
    return list.concat(
      scrollableAncestor,
      getOverflowAncestors(scrollableAncestor, [], traverseIframes)
    );
  }
}
function getFrameElement(win) {
  return win.parent && Object.getPrototypeOf(win.parent) ? win.frameElement : null;
}

// @floating-ui/dom/src/utils/getCssDimensions.ts
function getCssDimensions(element) {
  const css = getComputedStyle(element);
  let width = parseFloat(css.width) || 0;
  let height = parseFloat(css.height) || 0;
  const hasOffset = isHTMLElement(element);
  const offsetWidth = hasOffset ? element.offsetWidth : width;
  const offsetHeight = hasOffset ? element.offsetHeight : height;
  const shouldFallback = round(width) !== offsetWidth || round(height) !== offsetHeight;
  if (shouldFallback) {
    width = offsetWidth;
    height = offsetHeight;
  }
  return {
    width,
    height,
    $: shouldFallback
  };
}

// @floating-ui/dom/src/utils/unwrapElement.ts
function unwrapElement(element) {
  return !isElement(element) ? element.contextElement : element;
}

// @floating-ui/dom/src/platform/getScale.ts
function getScale(element) {
  const domElement = unwrapElement(element);
  if (!isHTMLElement(domElement)) {
    return createCoords(1);
  }
  const rect = domElement.getBoundingClientRect();
  const { width, height, $ } = getCssDimensions(domElement);
  const x = ($ ? round(rect.width) : rect.width) / width;
  const y = ($ ? round(rect.height) : rect.height) / height;
  return {
    x: x && Number.isFinite(x) ? x : 1,
    y: y && Number.isFinite(y) ? y : 1
  };
}

// @floating-ui/dom/src/utils/getVisualOffsets.ts
var noOffsets = createCoords(0);
function getVisualOffsets(element) {
  const win = getWindow(element);
  if (!isWebKit() || !win.visualViewport) {
    return noOffsets;
  }
  return {
    x: win.visualViewport.offsetLeft,
    y: win.visualViewport.offsetTop
  };
}
function shouldAddVisualOffsets(element, isFixed = false, floatingOffsetParent) {
  return !!floatingOffsetParent && isFixed && floatingOffsetParent === getWindow(element);
}

// @floating-ui/dom/src/utils/getBoundingClientRect.ts
function getBoundingClientRect(element, includeScale = false, isFixedStrategy = false, offsetParent) {
  const clientRect = element.getBoundingClientRect();
  const domElement = unwrapElement(element);
  const scale = includeScale && (!offsetParent || isElement(offsetParent)) ? getScale(offsetParent || element) : createCoords(1);
  const visualOffsets = shouldAddVisualOffsets(
    domElement,
    isFixedStrategy,
    offsetParent
  ) ? getVisualOffsets(domElement) : createCoords(0);
  let x = (clientRect.left + visualOffsets.x) / scale.x;
  let y = (clientRect.top + visualOffsets.y) / scale.y;
  let width = clientRect.width / scale.x;
  let height = clientRect.height / scale.y;
  if (domElement && offsetParent) {
    const win = getWindow(domElement);
    const offsetWin = isElement(offsetParent) ? getWindow(offsetParent) : offsetParent;
    let currentWin = win;
    let currentIFrame = getFrameElement(currentWin);
    while (currentIFrame && offsetWin !== currentWin) {
      const iframeScale = getScale(currentIFrame);
      const iframeRect = currentIFrame.getBoundingClientRect();
      const css = getComputedStyle(currentIFrame);
      const left = iframeRect.left + (currentIFrame.clientLeft + parseFloat(css.paddingLeft)) * iframeScale.x;
      const top = iframeRect.top + (currentIFrame.clientTop + parseFloat(css.paddingTop)) * iframeScale.y;
      x *= iframeScale.x;
      y *= iframeScale.y;
      width *= iframeScale.x;
      height *= iframeScale.y;
      x += left;
      y += top;
      currentWin = getWindow(currentIFrame);
      currentIFrame = getFrameElement(currentWin);
    }
  }
  return rectToClientRect({ width, height, x, y });
}

// @floating-ui/dom/src/utils/getCurrentCSSZoom.ts
function getCurrentCSSZoom(element) {
  return element.currentCSSZoom || 1;
}

// @floating-ui/dom/src/utils/getWindowScrollBarX.ts
function getWindowScrollBarX(html, rect = html.getBoundingClientRect()) {
  return rect.left + html.scrollLeft;
}

// @floating-ui/dom/src/utils/getHTMLOffset.ts
function getHTMLOffset(documentElement, scroll) {
  const htmlRect = documentElement.getBoundingClientRect();
  const x = htmlRect.left + scroll.scrollLeft - getWindowScrollBarX(documentElement, htmlRect);
  const y = htmlRect.top + scroll.scrollTop;
  return {
    x,
    y
  };
}

// @floating-ui/dom/src/platform/convertOffsetParentRelativeRectToViewportRelativeRect.ts
function convertOffsetParentRelativeRectToViewportRelativeRect({
  elements,
  rect,
  offsetParent,
  strategy
}) {
  const isFixed = strategy === "fixed";
  const documentElement = getDocumentElement(offsetParent);
  if (offsetParent === documentElement) {
    return rect;
  }
  let scroll = { scrollLeft: 0, scrollTop: 0 };
  let scale = createCoords(1);
  let offsetX = 0;
  let offsetY = 0;
  const isOffsetParentAnHTMLElement = isHTMLElement(offsetParent);
  if (isOffsetParentAnHTMLElement || !isFixed) {
    if (getNodeName(offsetParent) !== "body" || isOverflowElement(documentElement)) {
      scroll = getNodeScroll(offsetParent);
    }
    if (isOffsetParentAnHTMLElement) {
      const offsetRect = getBoundingClientRect(offsetParent);
      scale = getScale(offsetParent);
      offsetX = offsetRect.x + offsetParent.clientLeft * scale.x;
      offsetY = offsetRect.y + offsetParent.clientTop * scale.y;
    }
  }
  const htmlOffset = !isOffsetParentAnHTMLElement && !isFixed ? getHTMLOffset(documentElement, scroll) : createCoords(0);
  if (!isElement(offsetParent) && elements) {
    scale = createCoords(getCurrentCSSZoom(elements.floating));
  }
  return {
    width: rect.width * scale.x,
    height: rect.height * scale.y,
    x: rect.x * scale.x - scroll.scrollLeft * (isOffsetParentAnHTMLElement ? scale.x : 1) + offsetX + htmlOffset.x,
    y: rect.y * scale.y - scroll.scrollTop * (isOffsetParentAnHTMLElement ? scale.y : 1) + offsetY + htmlOffset.y
  };
}

// @floating-ui/dom/src/platform/getClientRects.ts
function getClientRects(element) {
  return element.getClientRects ? Array.from(element.getClientRects()) : [];
}

// @floating-ui/dom/src/utils/getDocumentRect.ts
function getDocumentRect(html) {
  const scroll = getNodeScroll(html);
  const body = html.ownerDocument.body || html;
  const width = max(
    html.scrollWidth,
    html.clientWidth,
    body.scrollWidth,
    body.clientWidth
  );
  const height = max(
    html.scrollHeight,
    html.clientHeight,
    body.scrollHeight,
    body.clientHeight
  );
  let x = -scroll.scrollLeft + getWindowScrollBarX(html);
  const y = -scroll.scrollTop;
  if (getComputedStyle(body).direction === "rtl") {
    x += max(html.clientWidth, body.clientWidth) - width;
  }
  return {
    width,
    height,
    x,
    y
  };
}

// @floating-ui/dom/src/utils/getViewportRect.ts
var SCROLLBAR_MAX = 25;
function getViewportRect(element, strategy, rootBoundary = "viewport") {
  const isLayoutViewport = rootBoundary === "layoutViewport";
  const win = getWindow(element);
  const html = getDocumentElement(element);
  const visualViewport = win.visualViewport;
  let width = html.clientWidth;
  let height = html.clientHeight;
  let x = 0;
  let y = 0;
  if (visualViewport) {
    const layoutRelativeClientCoords = !isWebKit() || strategy === "fixed";
    if (isLayoutViewport) {
      if (!layoutRelativeClientCoords) {
        x = -visualViewport.offsetLeft;
        y = -visualViewport.offsetTop;
      }
    } else {
      width = visualViewport.width;
      height = visualViewport.height;
      if (layoutRelativeClientCoords) {
        x = visualViewport.offsetLeft;
        y = visualViewport.offsetTop;
      }
    }
  }
  const htmlRect = html.getBoundingClientRect();
  const windowScrollbarX = getWindowScrollBarX(html, htmlRect);
  const reservedWidth = win.document.compatMode === "BackCompat" ? width - html.clientWidth : html.clientWidth - html.offsetWidth * getCurrentCSSZoom(html);
  if (windowScrollbarX <= 0 && reservedWidth > 0 && reservedWidth / getCurrentCSSZoom(html.ownerDocument.body || html) <= SCROLLBAR_MAX) {
    const scrollbarGutter = getComputedStyle(html).scrollbarGutter;
    if (scrollbarGutter && scrollbarGutter !== "auto") {
      width -= reservedWidth;
    }
  }
  return {
    width,
    height,
    x,
    y
  };
}

// @floating-ui/dom/src/platform/getClippingRect.ts
function getInnerBoundingClientRect(element, strategy) {
  const clientRect = getBoundingClientRect(element, true, strategy === "fixed");
  const top = clientRect.top + element.clientTop;
  const left = clientRect.left + element.clientLeft;
  const scale = getScale(element);
  const width = element.clientWidth * scale.x;
  const height = element.clientHeight * scale.y;
  const x = left * scale.x;
  const y = top * scale.y;
  return {
    width,
    height,
    x,
    y
  };
}
function getClientRectFromClippingAncestor(element, clippingAncestor, strategy) {
  let rect;
  if (clippingAncestor === "viewport" || clippingAncestor === "layoutViewport") {
    rect = getViewportRect(element, strategy, clippingAncestor);
  } else if (clippingAncestor === "document") {
    rect = getDocumentRect(getDocumentElement(element));
  } else if (isElement(clippingAncestor)) {
    rect = getInnerBoundingClientRect(clippingAncestor, strategy);
  } else {
    const visualOffsets = getVisualOffsets(element);
    rect = {
      x: clippingAncestor.x - visualOffsets.x,
      y: clippingAncestor.y - visualOffsets.y,
      width: clippingAncestor.width,
      height: clippingAncestor.height
    };
  }
  return rectToClientRect(rect);
}
function getClippingElementAncestors(element, cache) {
  const cachedResult = cache.get(element);
  if (cachedResult) {
    return cachedResult;
  }
  let result = getOverflowAncestors(element, [], false).filter(
    (el) => isElement(el) && getNodeName(el) !== "body"
  );
  let lastKeptComputedStyle = null;
  const elementIsFixed = getComputedStyle(element).position === "fixed";
  let currentNode = elementIsFixed ? getParentNode(element) : element;
  while (isElement(currentNode) && !isLastTraversableNode(currentNode)) {
    const computedStyle = getComputedStyle(currentNode);
    const currentNodeIsContaining = isContainingBlock(currentNode);
    const lastPosition = lastKeptComputedStyle ? lastKeptComputedStyle.position : elementIsFixed ? "fixed" : "";
    const shouldDropCurrentNode = !currentNodeIsContaining && (lastPosition === "fixed" || lastPosition === "absolute" && computedStyle.position === "static");
    if (shouldDropCurrentNode) {
      result = result.filter((ancestor) => ancestor !== currentNode);
    } else {
      lastKeptComputedStyle = computedStyle;
    }
    if (isTopLayer(currentNode)) {
      const externalAncestors = getOverflowAncestors(currentNode, [], false);
      result = result.filter(
        (ancestor) => !externalAncestors.includes(ancestor)
      );
      break;
    }
    currentNode = getParentNode(currentNode);
  }
  cache.set(element, result);
  return result;
}
function getClippingRect({
  element,
  boundary,
  rootBoundary,
  strategy
}) {
  const elementClippingAncestors = boundary === "clippingAncestors" ? isTopLayer(element) ? [] : getClippingElementAncestors(element, this._c) : [].concat(boundary);
  const clippingAncestors = [...elementClippingAncestors, rootBoundary];
  const firstRect = getClientRectFromClippingAncestor(
    element,
    clippingAncestors[0],
    strategy
  );
  let top = firstRect.top;
  let right = firstRect.right;
  let bottom = firstRect.bottom;
  let left = firstRect.left;
  for (let i = 1; i < clippingAncestors.length; i++) {
    const rect = getClientRectFromClippingAncestor(
      element,
      clippingAncestors[i],
      strategy
    );
    top = max(rect.top, top);
    right = min(rect.right, right);
    bottom = min(rect.bottom, bottom);
    left = max(rect.left, left);
  }
  return {
    width: right - left,
    height: bottom - top,
    x: left,
    y: top
  };
}

// @floating-ui/dom/src/platform/getDimensions.ts
function getDimensions(element) {
  const { width, height } = getCssDimensions(element);
  return { width, height };
}

// @floating-ui/dom/src/utils/getRectRelativeToOffsetParent.ts
function getRectRelativeToOffsetParent(element, offsetParent, strategy, floating) {
  const isOffsetParentAnHTMLElement = isHTMLElement(offsetParent);
  const documentElement = getDocumentElement(offsetParent);
  const isFixed = strategy === "fixed";
  const rect = getBoundingClientRect(element, true, isFixed, offsetParent);
  let scroll = { scrollLeft: 0, scrollTop: 0 };
  let offsetX = 0;
  let offsetY = 0;
  if (isOffsetParentAnHTMLElement || !isFixed) {
    if (getNodeName(offsetParent) !== "body" || isOverflowElement(documentElement)) {
      scroll = getNodeScroll(offsetParent);
    }
    if (isOffsetParentAnHTMLElement) {
      const offsetRect = getBoundingClientRect(
        offsetParent,
        true,
        isFixed,
        offsetParent
      );
      offsetX = offsetRect.x + offsetParent.clientLeft;
      offsetY = offsetRect.y + offsetParent.clientTop;
    }
  }
  if (!isOffsetParentAnHTMLElement) {
    offsetX = getWindowScrollBarX(documentElement);
  }
  const htmlOffset = !isOffsetParentAnHTMLElement && !isFixed ? getHTMLOffset(documentElement, scroll) : createCoords(0);
  const zoom = isElement(offsetParent) ? 1 : getCurrentCSSZoom(floating);
  return {
    x: (rect.left + scroll.scrollLeft - offsetX - htmlOffset.x) / zoom,
    y: (rect.top + scroll.scrollTop - offsetY - htmlOffset.y) / zoom,
    width: rect.width / zoom,
    height: rect.height / zoom
  };
}

// @floating-ui/dom/src/utils/isStaticPositioned.ts
function isStaticPositioned(element) {
  return getComputedStyle(element).position === "static";
}

// @floating-ui/dom/src/platform/getOffsetParent.ts
function getTrueOffsetParent(element, polyfill) {
  if (!isHTMLElement(element) || getComputedStyle(element).position === "fixed") {
    return null;
  }
  if (polyfill) {
    return polyfill(element);
  }
  let rawOffsetParent = element.offsetParent;
  if (getDocumentElement(element) === rawOffsetParent) {
    rawOffsetParent = rawOffsetParent.ownerDocument.body;
  }
  return rawOffsetParent;
}
function getOffsetParent(element, polyfill) {
  const win = getWindow(element);
  if (isTopLayer(element)) {
    return win;
  }
  if (!isHTMLElement(element)) {
    let svgOffsetParent = getParentNode(element);
    while (svgOffsetParent && !isLastTraversableNode(svgOffsetParent)) {
      if (isElement(svgOffsetParent) && !isStaticPositioned(svgOffsetParent)) {
        return svgOffsetParent;
      }
      svgOffsetParent = getParentNode(svgOffsetParent);
    }
    return win;
  }
  let offsetParent = getTrueOffsetParent(element, polyfill);
  while (offsetParent && isTableElement(offsetParent) && isStaticPositioned(offsetParent)) {
    offsetParent = getTrueOffsetParent(offsetParent, polyfill);
  }
  if (offsetParent && isLastTraversableNode(offsetParent) && isStaticPositioned(offsetParent) && !isContainingBlock(offsetParent)) {
    return win;
  }
  return offsetParent || getContainingBlock(element) || win;
}

// @floating-ui/dom/src/platform/getElementRects.ts
var getElementRects = async function(data) {
  const getOffsetParentFn = this.getOffsetParent || getOffsetParent;
  const getDimensionsFn = this.getDimensions;
  const floatingDimensions = await getDimensionsFn(data.floating);
  return {
    reference: getRectRelativeToOffsetParent(
      data.reference,
      await getOffsetParentFn(data.floating),
      data.strategy,
      data.floating
    ),
    floating: {
      x: 0,
      y: 0,
      width: floatingDimensions.width,
      height: floatingDimensions.height
    }
  };
};

// @floating-ui/dom/src/platform/isRTL.ts
function isRTL(element) {
  return getComputedStyle(element).direction === "rtl";
}

// @floating-ui/dom/src/platform.ts
var platform = {
  convertOffsetParentRelativeRectToViewportRelativeRect,
  getDocumentElement,
  getClippingRect,
  getOffsetParent,
  getElementRects,
  getClientRects,
  getDimensions,
  getScale,
  isElement,
  isRTL
};

// @floating-ui/dom/src/utils/rectsAreEqual.ts
function rectsAreEqual(a, b) {
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}

// @floating-ui/dom/src/autoUpdate.ts
function observeMove(element, onMove, ancestorResize) {
  let io = null;
  let timeoutId;
  const root = getDocumentElement(element);
  function cleanup() {
    clearTimeout(timeoutId);
    io?.disconnect();
    io = null;
  }
  function refresh(skip = false, threshold = 1) {
    cleanup();
    const elementRectForRootMargin = element.getBoundingClientRect();
    const { left, top, width, height } = elementRectForRootMargin;
    if (!skip) {
      onMove();
    }
    if (!width || !height) {
      return;
    }
    const insetTop = floor(top);
    const insetRight = floor(root.clientWidth - (left + width));
    const insetBottom = floor(root.clientHeight - (top + height));
    const insetLeft = floor(left);
    const rootMargin = `${-insetTop}px ${-insetRight}px ${-insetBottom}px ${-insetLeft}px`;
    const options = {
      rootMargin,
      threshold: clamp(0, threshold, 1) || 1
    };
    let isFirstUpdate = true;
    function handleObserve(entries) {
      const ratio = entries[0].intersectionRatio;
      if (!rectsAreEqual(
        elementRectForRootMargin,
        element.getBoundingClientRect()
      )) {
        return refresh();
      }
      if (ratio !== threshold) {
        if (!isFirstUpdate) {
          return refresh();
        }
        if (!ratio) {
          timeoutId = setTimeout(() => {
            refresh(false, 1e-7);
          }, 1e3);
        } else {
          refresh(false, ratio);
        }
      }
      isFirstUpdate = false;
    }
    try {
      io = new IntersectionObserver(handleObserve, {
        ...options,
        // Handle <iframe>s
        root: root.ownerDocument
      });
    } catch (_e) {
      io = new IntersectionObserver(handleObserve, options);
    }
    io.observe(element);
  }
  const win = getWindow(element);
  const handleResize = () => refresh(ancestorResize);
  win.addEventListener("resize", handleResize);
  refresh(true);
  return () => {
    win.removeEventListener("resize", handleResize);
    cleanup();
  };
}
function autoUpdate(reference, floating, update, options = {}) {
  const {
    ancestorScroll = true,
    ancestorResize = true,
    elementResize = typeof ResizeObserver === "function",
    layoutShift = typeof IntersectionObserver === "function",
    animationFrame = false
  } = options;
  const referenceEl = unwrapElement(reference);
  const ancestors = ancestorScroll || ancestorResize ? [
    ...referenceEl ? getOverflowAncestors(referenceEl) : [],
    ...floating ? getOverflowAncestors(floating) : []
  ] : [];
  ancestors.forEach((ancestor) => {
    ancestorScroll && ancestor.addEventListener("scroll", update);
    ancestorResize && ancestor.addEventListener("resize", update);
  });
  const cleanupIo = referenceEl && layoutShift ? observeMove(referenceEl, update, ancestorResize) : null;
  let reobserveFrame = -1;
  let resizeObserver = null;
  let floatingWidth = -1;
  let floatingHeight = -1;
  let reobserveAfterReferenceResize = false;
  if (elementResize) {
    resizeObserver = new ResizeObserver((entries) => {
      let changed = false;
      let referenceResized = false;
      entries.forEach(({ target, contentRect }) => {
        if (target !== floating) {
          changed = true;
          referenceResized = true;
          return;
        }
        if (reobserveAfterReferenceResize) {
          reobserveAfterReferenceResize = false;
          changed = true;
        }
        const { width, height } = contentRect;
        if (width !== floatingWidth || height !== floatingHeight) {
          changed = true;
        }
        floatingWidth = width;
        floatingHeight = height;
      });
      if (!changed) {
        return;
      }
      if (resizeObserver && floating) {
        resizeObserver.unobserve(floating);
        cancelAnimationFrame(reobserveFrame);
        reobserveFrame = requestAnimationFrame(() => {
          resizeObserver?.observe(floating);
        });
        reobserveAfterReferenceResize = referenceResized;
      }
      update();
    });
    if (referenceEl && !animationFrame) {
      resizeObserver.observe(referenceEl);
    }
    if (floating) {
      resizeObserver.observe(floating);
    }
  }
  let frameId;
  let prevRefRect = null;
  if (animationFrame) {
    frameLoop();
  }
  function frameLoop() {
    const nextRefRect = getBoundingClientRect(reference);
    if (prevRefRect && !rectsAreEqual(prevRefRect, nextRefRect)) {
      update();
    }
    prevRefRect = nextRefRect;
    frameId = requestAnimationFrame(frameLoop);
  }
  update();
  return () => {
    ancestors.forEach((ancestor) => {
      ancestorScroll && ancestor.removeEventListener("scroll", update);
      ancestorResize && ancestor.removeEventListener("resize", update);
    });
    cleanupIo?.();
    resizeObserver?.disconnect();
    resizeObserver = null;
    if (animationFrame) {
      cancelAnimationFrame(frameId);
    }
  };
}

// @floating-ui/dom/src/middleware.ts
var detectOverflow2 = detectOverflow;
var offset2 = offset;
var autoPlacement2 = autoPlacement;
var shift2 = shift;
var flip2 = flip;
var size2 = size;
var hide2 = hide;
var arrow2 = arrow;
var inline2 = inline;
var limitShift2 = limitShift;

// @floating-ui/dom/src/index.ts
var computePosition2 = (reference, floating, options) => {
  const cache = /* @__PURE__ */ new Map();
  const mergedOptions = options ?? {};
  const platformWithCache = {
    ...platform,
    ...mergedOptions.platform,
    _c: cache
  };
  return computePosition(reference, floating, {
    ...mergedOptions,
    platform: platformWithCache
  });
};
export {
  arrow2 as arrow,
  autoPlacement2 as autoPlacement,
  autoUpdate,
  computePosition2 as computePosition,
  detectOverflow2 as detectOverflow,
  flip2 as flip,
  getOverflowAncestors,
  hide2 as hide,
  inline2 as inline,
  limitShift2 as limitShift,
  offset2 as offset,
  platform,
  shift2 as shift,
  size2 as size
};
