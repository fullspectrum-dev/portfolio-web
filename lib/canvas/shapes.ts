// Five dot shapes for the Process section, each from its own formula.
// A shape is a flat list of x, y, z, size. It fits in a ball of about 1.2, y points up,
// and it must stay readable while it turns around the y axis.

export const STRIDE = 4;

type Point = [x: number, y: number, z: number, size: number];
type Shape = (count: number) => Point[];

const TAU = Math.PI * 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Even numbers between 0 and 1 that look random but are the same on each visit. */
function randomizer(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Splits `count` dots over parts by weight. The sum is always exact. */
function share(count: number, weights: number[]): number[] {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let passed = 0;
  let used = 0;
  return weights.map((weight) => {
    passed += weight;
    const next = Math.round((count * passed) / total) - used;
    used += next;
    return next;
  });
}

const line = (from: Point, to: Point, count: number): Point[] =>
  Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return from.map((value, axis) => mix(value, to[axis], t)) as Point;
  });

/** DNA: two thick strands and the steps between them. */
const helix: Shape = (count) => {
  const turns = 1.6;
  const radius = 0.52;
  const height = 1.12;
  const steps = 17;
  const [strandA, strandB, rungs] = share(count, [35, 35, 30]);

  const strand = (phase: number, dots: number) =>
    Array.from({ length: dots }, (_, i): Point => {
      const t = (i + 0.5) / dots;
      const angle = phase + t * turns * TAU;
      const around = i * 2.4;
      const out = radius + Math.cos(around) * 0.06;
      return [Math.cos(angle) * out, mix(-height, height, t) + Math.sin(around) * 0.06, Math.sin(angle) * out, 1.1];
    });

  const ladder = share(rungs, Array(steps).fill(1)).flatMap((dots, i) => {
    const t = (i + 0.5) / steps;
    const angle = t * turns * TAU;
    const x = Math.cos(angle) * (radius - 0.09);
    const z = Math.sin(angle) * (radius - 0.09);
    const y = mix(-height, height, t);
    return line([x, y, z, 0.8], [-x, y, -z, 0.8], dots);
  });

  return [...strand(0, strandA), ...strand(Math.PI, strandB), ...ladder];
};

/** Three square plates, one above the other, with a stronger border. */
const layers: Shape = (count) => {
  const half = 0.7;
  return share(count, [1, 1, 1]).flatMap((dots, floor) => {
    const y = (floor - 1) * 0.7;
    const [border, inside] = share(dots, [46, 54]);
    const corners: Point[] = [
      [-half, y, -half, 1.2],
      [half, y, -half, 1.2],
      [half, y, half, 1.2],
      [-half, y, half, 1.2],
    ];
    const edges = share(border, [1, 1, 1, 1]).flatMap((n, i) => line(corners[i], corners[(i + 1) % 4], n));

    const columns = Math.ceil(Math.sqrt(inside));
    const rows = share(inside, Array(columns).fill(1));
    const fill = rows.flatMap((n, row) => {
      const z = mix(-half, half, (row + 0.75) / (columns + 0.5));
      return line([-half * 0.96, y, z, 0.72], [half * 0.96, y, z, 0.72], n);
    });
    return [...edges, ...fill];
  });
};

/** A cube with strong edges and light faces. */
const cube: Shape = (count) => {
  const half = 0.65;
  const [edgeDots, faceDots] = share(count, [62, 38]);
  const sides = [-half, half];
  const place = (axis: number, along: number, a: number, b: number, size: number): Point => {
    const spot = [0, 0, 0];
    spot[axis] = along;
    spot[(axis + 1) % 3] = a;
    spot[(axis + 2) % 3] = b;
    return [spot[0], spot[1], spot[2], size];
  };

  const edges = [0, 1, 2].flatMap((axis) =>
    sides.flatMap((a) => sides.map((b) => [place(axis, -half, a, b, 1.25), place(axis, half, a, b, 1.25)] as const)),
  );
  const faces = [0, 1, 2].flatMap((axis) => sides.map((side) => ({ axis, side })));

  return [
    ...share(edgeDots, Array(12).fill(1)).flatMap((n, i) => line(...edges[i], n)),
    ...share(faceDots, Array(6).fill(1)).flatMap((n, i) => {
      const { axis, side } = faces[i];
      const columns = Math.ceil(Math.sqrt(n));
      return Array.from({ length: n }, (_, k) => {
        const a = mix(-half, half, ((k % columns) + 1) / (columns + 1));
        const b = mix(-half, half, (Math.floor(k / columns) + 1) / (columns + 1));
        return place(axis, side, a, b, 0.6);
      });
    }),
  ];
};

/** A rocket: pointed nose, round body with windows, four swept fins, nozzle and flame. */
const rocket: Shape = (count) => {
  const random = randomizer(71);
  const top = 1.2;
  const shoulder = 0.36;
  const base = -0.52;
  const wide = 0.33;
  const width = (y: number) =>
    y > shoulder
      ? wide * (1 - ((y - shoulder) / (top - shoulder)) ** 1.6)
      : mix(0.25, wide, Math.min(1, (y - base) / 0.5) ** 0.6);

  const [bodyDots, windowDots, bandDots, finDots, nozzleDots, flameDots] = share(count, [44, 9, 7, 25, 4, 11]);
  const windowY = 0.14;
  const windowSize = 0.115;

  // Rings of dots. The number in each ring follows its size, so the skin looks even.
  const levels = Array.from({ length: 27 }, (_, i) => mix(base, top - 0.015, i / 26));
  const body = share(bodyDots, levels.map((y) => width(y) + 0.02)).flatMap((n, ring) =>
    Array.from({ length: n }, (_, i): Point => {
      const y = levels[ring];
      const angle = ((i + (ring % 2) / 2) / n) * TAU;
      return [Math.cos(angle) * width(y), y, Math.sin(angle) * width(y), 0.8];
    }),
  );

  // Four windows, so one always looks at the visitor. Skin dots inside a window move to its rim.
  const windows = [0, 1, 2, 3].map((i) => (i / 4) * TAU + TAU / 8);
  const onSkin = (middle: number, sideways: number, y: number, size: number): Point => {
    const angle = middle + sideways / wide;
    const out = width(y) + 0.012;
    return [Math.cos(angle) * out, y, Math.sin(angle) * out, size];
  };
  const rims = share(windowDots, [1, 1, 1, 1]).flatMap((n, w) =>
    Array.from({ length: n }, (_, i) => {
      const turn = (i / n) * TAU;
      return onSkin(windows[w], Math.cos(turn) * windowSize, windowY + Math.sin(turn) * windowSize, 1.15);
    }),
  );
  const skin = body.map((point): Point => {
    const angle = Math.atan2(point[2], point[0]);
    for (const middle of windows) {
      const sideways = Math.atan2(Math.sin(angle - middle), Math.cos(angle - middle)) * wide;
      const up = point[1] - windowY;
      const distance = Math.hypot(sideways, up);
      if (distance < windowSize) {
        const push = windowSize / Math.max(distance, 0.001);
        return onSkin(middle, sideways * push, windowY + up * push, 1.05);
      }
    }
    return point;
  });

  const bands = share(bandDots, [1, 1]).flatMap((n, i) =>
    Array.from({ length: n }, (_, k): Point => {
      const y = i ? base : shoulder + 0.06;
      const angle = (k / n) * TAU;
      return [Math.cos(angle) * (width(y) + 0.01), y, Math.sin(angle) * (width(y) + 0.01), 1.15];
    }),
  );

  // Each fin is a flat plate: a strong outline and a light filling.
  const fins = share(finDots, [1, 1, 1, 1]).flatMap((n, f) => {
    const angle = (f / 4) * TAU;
    const at = (out: number, y: number, size: number): Point => [Math.cos(angle) * out, y, Math.sin(angle) * out, size];
    const [upper, outer, lower, inside] = share(n, [34, 18, 22, 26]);
    return [
      ...line(at(0.31, -0.08, 1.15), at(0.74, -0.62, 1.15), upper),
      ...line(at(0.74, -0.62, 1.15), at(0.74, -0.94, 1.15), outer),
      ...line(at(0.74, -0.94, 1.15), at(0.27, -0.6, 1.15), lower),
      ...Array.from({ length: inside }, () => {
        const out = random();
        const upperY = mix(-0.12, -0.62, out);
        const lowerY = mix(-0.56, -0.9, out);
        return at(mix(0.3, 0.72, out), mix(upperY, lowerY, random()), 0.7);
      }),
    ];
  });

  const nozzle = Array.from({ length: nozzleDots }, (_, i): Point => {
    const y = i % 2 ? -0.6 : -0.67;
    const out = i % 2 ? 0.17 : 0.21;
    const angle = (i / nozzleDots) * TAU;
    return [Math.cos(angle) * out, y, Math.sin(angle) * out, 1];
  });

  const flame = Array.from({ length: flameDots }, (_, i): Point => {
    const t = ((i + 0.5) / flameDots) ** 0.8;
    const out = 0.19 * Math.sin(Math.PI * mix(0.3, 1, t)) * Math.sqrt(random());
    const angle = random() * TAU;
    return [Math.cos(angle) * out, mix(-0.72, -1.26, t), Math.sin(angle) * out, mix(1.5, 0.9, t)];
  });

  return [...skin, ...rims, ...bands, ...fins, ...nozzle, ...flame];
};

/** A trefoil knot made of a tube of dots. */
const knot: Shape = (count) => {
  const tube = 0.12;
  const lean = 0.95;
  const path = (t: number) => {
    const a = t * TAU;
    return [
      (Math.sin(a) + 2 * Math.sin(2 * a)) * 0.31,
      (Math.cos(a) - 2 * Math.cos(2 * a)) * 0.31,
      -Math.sin(3 * a) * 0.46,
    ];
  };

  return Array.from({ length: count }, (_, i): Point => {
    const t = i / count;
    const here = path(t);
    const next = path(t + 0.0005);
    const along = next.map((value, axis) => value - here[axis]);
    const size = Math.hypot(...along);
    const [dx, dy, dz] = along.map((value) => value / size);
    // Two directions across the tube.
    const flat = Math.hypot(dx, dy) || 1;
    const side = [-dy / flat, dx / flat, 0];
    const up = [dy * side[2] - dz * side[1], dz * side[0] - dx * side[2], dx * side[1] - dy * side[0]];
    const around = i * 2.399963;
    const [x, y, z] = here.map(
      (value, axis) => value + tube * (Math.cos(around) * side[axis] + Math.sin(around) * up[axis]),
    );
    // Lean back, so it never looks like a flat stripe while it turns.
    return [x, y * Math.cos(lean) - z * Math.sin(lean), y * Math.sin(lean) + z * Math.cos(lean), 1];
  });
};

const SHAPES: Record<string, Shape> = { helix, layers, cube, rocket, knot };

/**
 * The dots of a shape. They are sorted from bottom to top with a little disorder,
 * so in a change most dots travel sideways and the shape turns over like a wave.
 */
export function shapePoints(name: string, count: number): Float32Array {
  const random = randomizer(count + 7);
  const points = (SHAPES[name] ?? cube)(count)
    .map((point) => ({ point, order: point[1] + (random() - 0.5) * 0.7 }))
    .sort((a, b) => a.order - b.order)
    .flatMap(({ point }) => point);
  return new Float32Array(points);
}

/** Places far around the stage, in every direction. */
export function scatterPoints(count: number): Float32Array {
  const random = randomizer(count + 19);
  const points = Array.from({ length: count }, () => {
    const angle = random() * TAU;
    const up = random() * 2 - 1;
    const flat = Math.sqrt(1 - up * up);
    const far = mix(1.9, 3.1, random());
    return [Math.cos(angle) * flat * far, up * far, Math.sin(angle) * flat * far * 0.6, 0.8];
  });
  return new Float32Array(points.flat());
}
