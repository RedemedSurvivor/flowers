/* Original vector block-print, drawn with paths and repeated ink marks. No fonts or assets are fetched. */
(() => {
  "use strict";
  const ink = "#273d35",
    shade = "#224139",
    cream = "#ffe9b7",
    T = Math.PI * 2,
    f = (n) => Number(n.toFixed(2));
  let seed = 76301;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    between = (a, b) => a + (b - a) * rnd();
  const path = (d, fill, stroke = "none", w = 1, extra = "") =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const ell = (x, y, rx, ry, color, extra = "") =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" ${extra}/>`;
  const G = (t, children, extra = "") => `<g transform="${t}" ${extra}>${children}</g>`;
  const use = (id, t, extra = "") => `<use href="#${id}" transform="${t}" ${extra}/>`;
  const seq = (n, cb) => Array.from({ length: n }, (_, i) => cb(i)).join("");
  const rot = (a, content) => G(`rotate(${f(a)})`, content);
  const loc = (x, y, scale = 1, rot = 0) =>
    `translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(scale)})`;
  const pstyle = (d, c, h) => path(d, c, h, 1.4);
  const shell = (id, s) => `<g id="${id}">${s}</g>`;
  function leaf(len, w, c, h) {
    return (
      path(`M0 0Q${-w} ${-len * 0.56} 1 ${-len}Q${w} ${-len * 0.53} 0 0Z`, c, h, 1) +
      path(`M0 -2Q-2 ${-len * 0.45} 1 ${-len * 0.91}`, "none", h, 0.9) +
      seq(4, (i) =>
        path(
          `M0 ${-len * (0.23 + i * 0.125)}l${-w * (0.5 - i * 0.06)} ${-len * 0.14}m${w * (0.5 - i * 0.06)} ${len * 0.14}l${w * (0.5 - i * 0.06)} ${-len * 0.14}`,
          "none",
          h,
          0.65,
        ),
      )
    );
  }
  const petal = (d, c, h, n = 4, reach = 34) =>
    path(d, c, h, 1.35) +
    seq(n, (i) => {
      let x = (i - (n - 1) / 2) * 4;
      return path(
        `M${f(x * 0.16)} -3Q${f(x * 0.8)} -15 ${f(x)} ${f(-reach + Math.abs(x) * 0.55)}`,
        "none",
        h,
        0.65,
        'opacity=".65"',
      );
    });
  function pollen(r, base = "#d6a84b", dots = "#594630") {
    return (
      ell(0, 0, r, r * 0.85, base, `stroke="${dots}" stroke-width="1.3"`) +
      seq(Math.round(r * 3), (i) => {
        const angle = i * 2.39996,
          d = Math.sqrt(i / (r * 3)) * r * 0.83;
        return ell(f(Math.cos(angle) * d), f(Math.sin(angle) * d * 0.81), 0.8, 1, dots);
      })
    );
  }
  function poppy() {
    const c = ["#e15d42", "#ec7650", "#ed885c", "#df5a3e", "#ee8962"];
    return (
      seq(5, (i) =>
        rot(
          i * 72 + 9,
          petal(
            "M-3 4Q-17 4-26-9Q-40-23-34-37Q-29-46-21-42Q-13-51-5-45Q3-52 11-44Q27-40 25-26Q23-9 3 4Z",
            c[i],
            "#963c32",
            7,
            43,
          ),
        ),
      ) +
      seq(23, (i) =>
        rot(
          (i * 360) / 23,
          path("M0 -5Q0 -11 2 -13", "none", ink, 1.4) + ell(2, -13, 1.4, 1.8, "#33483a"),
        ),
      ) +
      pollen(7, "#69826b", "#364b40")
    );
  }
  function daisy() {
    return (
      seq(17, (i) =>
        rot(
          (i * 360) / 17,
          petal(
            "M0 0Q-8-10-7-25Q-8-37-2-39Q6-40 5-29Q7-15 0 0Z",
            i % 3 ? "#fbebc0" : "#e8d7a9",
            "#b29e72",
            2,
            31,
          ),
        ),
      ) + pollen(10, "#dcad44", "#8c681f")
    );
  }
  function cosmos() {
    return (
      seq(8, (i) =>
        rot(
          i * 45 + 8,
          petal(
            "M0 0Q-12-5-17-19Q-19-26-15-33L-11-30L-6-37L-2-33L3-37L7-31L12-33Q18-22 11-10Z",
            i % 2 ? "#e6929e" : "#d8788d",
            "#9c5366",
            5,
            31,
          ),
        ),
      ) + pollen(7, "#e4ae52", "#86542e")
    );
  }
  function cornflower() {
    return (
      seq(15, (i) =>
        rot(
          i * 24,
          petal(
            "M0 -3L-5-15L-9-24L-7-31L-3-27L-2-36L1-30L5-37L7-30L9-32L8-23L3-13Z",
            i % 3 ? "#819fbd" : "#a8c0cf",
            "#526e94",
            2,
            28,
          ),
        ),
      ) +
      seq(15, (i) =>
        rot(i * 24 + 8, path("M0 0L-4-12L-1-17L1-12L3-16L5-11Z", "#536c98", "#394f77", 0.9)),
      ) +
      pollen(4, "#655677", "#453d60")
    );
  }
  function lily() {
    return (
      seq(6, (i) =>
        rot(
          i * 60 + 8,
          petal(
            "M0 1Q-13-9-16-25Q-20-42-12-51Q-6-54-2-49Q-10-50-9-44Q10-39 10-24Q10-13 0 1Z",
            i % 2 ? "#f6bc88" : "#f5d5ac",
            "#b27461",
            4,
            37,
          ) + seq(9, (j) => ell(-6 + (j % 3) * 3, -10 - Math.floor(j / 3) * 3, 1, 0.67, "#a55243")),
        ),
      ) +
      seq(6, (i) =>
        rot(
          i * 60 + 14,
          path("M0 0Q2-11 5-19", "none", "#a68b57", 1.3) + ell(5, -19, 2.2, 3.2, "#713e35"),
        ),
      )
    );
  }
  function rose() {
    let o = "";
    for (let k = 0; k < 3; k++) {
      const n = [7, 7, 5][k],
        sc = [1, 0.7, 0.43][k];
      o += seq(n, (i) =>
        G(
          `rotate(${(i * 360) / n + k * 22}) scale(${sc})`,
          petal(
            "M-4 6Q-26 2-31-17Q-37-35-24-34Q-18-37-12-34Q-7-41 4-34Q14-37 23-26Q18-10 8-5Z",
            ["#c56170", "#db7a80", "#ed9694"][k],
            "#854a56",
            5,
            29,
          ),
        ),
      );
    }
    return o + path("M-6-3q12-12 15 0q-2 8-11 7q-9-3-1-7q5-4 6 0", "none", "#914551", 2);
  }
  function mum() {
    return (
      seq(3, (k) =>
        seq(18, (i) =>
          G(
            `rotate(${i * 20 + k * 9}) scale(${1 - k * 0.23})`,
            petal(
              "M0 1Q-10-12-9-30Q-9-40-4-42Q0-42 1-39Q-3-41-4-36Q-5-23 1-9Z",
              ["#dca74f", "#f3c269", "#f5d991"][k],
              "#ad7735",
              1,
              33,
            ),
          ),
        ),
      ) + pollen(4, "#a87a32", "#80542e")
    );
  }
  function peony() {
    return (
      seq(3, (k) =>
        seq(8, (i) =>
          G(
            `rotate(${i * 45 + k * 17}) scale(${1 - k * 0.22})`,
            petal(
              "M0 2Q-16 2-24-12Q-36-28-23-36Q-19-39-15-32Q-9-42-3-34Q5-40 9-32Q18-33 21-22Q17-8 0 2Z",
              ["#d78b92", "#eba4a7", "#f4bdaf"][k],
              "#a86770",
              4,
              32,
            ),
          ),
        ),
      ) + pollen(4, "#db9c65", "#986153")
    );
  }
  const types = ["poppy", "daisy", "cornflower", "cosmos", "lily", "rose", "mum", "peony"];
  const defs = () => `<defs>
<linearGradient id="sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#f2bf9e"/><stop offset=".65" stop-color="#f7d7ab"/><stop offset="1" stop-color="#f1d5a7"/></linearGradient>
<pattern id="grain" width="74" height="67" patternUnits="userSpaceOnUse">${seq(83, () => ell(f(rnd() * 74), f(rnd() * 67), f(between(0.25, 0.85)), f(between(0.2, 0.7)), rnd() > 0.4 ? "#382d27" : "#fff6ce", 'opacity=".25"'))}</pattern>
<pattern id="hay" width="25" height="19" patternUnits="userSpaceOnUse">${path("M3 16l4-5m3 1l3-6m5 7l2-4", "none", "#cdcd96", 0.7, 'opacity=".35"')}</pattern>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse">${path("M0 6L6 0", "none", "#527363", 0.65, 'opacity=".48"')}</pattern>
<pattern id="sundots" width="6" height="6" patternUnits="userSpaceOnUse">${path("M0 5h6", "none", "#deac69", 0.6)}</pattern>
${shell("b-poppy", poppy())}${shell("b-daisy", daisy())}${shell("b-cosmos", cosmos())}${shell("b-cornflower", cornflower())}${shell("b-lily", lily())}${shell("b-rose", rose())}${shell("b-mum", mum())}${shell("b-peony", peony())}
${shell("l-green", leaf(55, 15, "#617e56", "#355b46"))}${shell("l-light", leaf(53, 12, "#97a87b", "#486c57"))}${shell("l-dark", leaf(58, 15, "#395c4d", "#223f37"))}
</defs>`;
  function stalk(x, y, bx, by, scale, type, lean = 0, live = false, index = 0) {
    const dx = bx - x,
      dy = by - y,
      L = Math.sqrt(dx * dx + dy * dy),
      vx = dx / L,
      vy = dy / L;
    let s =
      path(
        `M0 0Q${f(dx * 0.44 + lean)} ${f(dy * 0.57)} ${f(dx)} ${f(dy)}`,
        "none",
        "#273e36",
        Math.max(1.8, 4.1 * scale),
        'class="stem-line" pathLength="1"',
      ) +
      path(
        `M1 0Q${f(dx * 0.44 + lean + 1)} ${f(dy * 0.57)} ${f(dx + 1)} ${f(dy)}`,
        "none",
        "#819578",
        Math.max(0.65, 1.35 * scale),
        'class="stem-line" pathLength="1"',
      );
    s += seq(4, (i) => {
      let t = 0.23 + i * 0.15,
        sign = i % 2 === 0 ? 1 : -1,
        cx = f(2 * (1 - t) * t * (dx * 0.44 + lean) + t * t * dx),
        cy = f(2 * (1 - t) * t * dy * 0.57 + t * t * dy),
        sz = scale * (0.83 - i * 0.08);
      return G(
        loc(cx, cy, 1),
        `<g class="leaf-grow">${use(i % 2 ? "l-green" : "l-light", `rotate(${sign * (45 + 8 * i) + vx * 26}) scale(${f(sz)})`)}</g>`,
      );
    });
    let h = G(
      loc(dx, dy, scale, lean * 0.8),
      `<g class="flower-head">${use("b-" + type, "scale(1)")}</g>${live ? '<g class="bud-shell"><path class="bud-left" d="M0 3Q-15-4-11-18Q-11-26-4-30Q1-23 1-8Z" fill="#84986c" stroke="#425d49" stroke-width="1.4"/><path class="bud-right" d="M0 3Q12-4 11-18Q10-25 5-30Q-3-24-2-10Z" fill="#a7ad79" stroke="#506951" stroke-width="1.3"/></g>' : ""}`,
    );
    return G(
      loc(x, y),
      s + h,
      live
        ? `class="growing flower-hit" data-flower="${type}" style="--i:${index}"`
        : `class="peripheral" data-plant="${type}"`,
    );
  }
  function pine(x, y, k, c) {
    return G(
      loc(x, y, k),
      path("M-2 0L-2-8L-11-7L-6-15L-10-14L-4-23L-7-22L0-33L7-22L4-23L10-14L6-15L11-7L2-8L2 0Z", c),
    );
  }
  function land() {
    let s = path("M-60-70H1110V875H-60Z", "url(#sky)");
    // cloud wisps and engraved solar disk
    s += seq(35, (i) => {
      let x = between(5, 1030),
        y = between(45, 360),
        n = between(12, 60);
      return path(
        `M${f(x)} ${f(y)}q${f(n * 0.45)} -1 ${f(n)} -.5`,
        "none",
        "#d39e86",
        0.8,
        'opacity=".56"',
      );
    });
    s += G(
      "translate(668 204)",
      seq(58, (i) => {
        let a = (i * T) / 58,
          r = 83 + (i % 3) * 2,
          k = r + 6 + (i % 4) * 2;
        return path(
          `M${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}L${f(Math.cos(a) * k)} ${f(Math.sin(a) * k)}`,
          "none",
          "#d0986c",
          0.9,
          'opacity=".7"',
        );
      }) +
        ell(0, 0, 74, 74, "#f9e5ac", 'stroke="#dba76f" stroke-width="1.25"') +
        ell(0, 0, 71, 71, "url(#sundots)"),
    );
    const layers = [
      [
        "M-15 373Q98 342 169 364Q233 384 315 339Q405 282 476 311Q554 350 640 328Q741 309 795 322Q899 362 1060 300L1060 850H-15Z",
        "#9daca0",
      ],
      [
        "M-15 359Q166 334 286 386Q360 412 459 370Q593 302 705 350Q848 409 1060 333V860H-15Z",
        "#849c94",
      ],
      ["M-15 397Q116 342 248 380T513 398Q661 350 804 397Q915 410 1060 364V860H-15Z", "#678b80"],
      [
        "M-10 424Q123 375 249 412Q366 453 516 420Q654 382 794 408Q931 442 1060 390V865H-10Z",
        "#75987c",
      ],
      ["M-15 452Q149 395 332 459Q477 496 675 437Q882 381 1060 441V875H-15Z", "#527b65"],
      ["M-15 484Q167 446 314 476Q477 511 653 473Q859 427 1060 472V885H-15Z", "#3f6957"],
      ["M-15 543Q140 486 328 525Q521 572 701 504Q910 463 1060 511V880H-15Z", "#2c594c"],
    ];
    layers.forEach(([d, c], i) => {
      s += path(d, c);
      if (i === 2 || i === 4) s += path(d, "url(#hatch)");
      if (i === 3)
        s += seq(61, (j) => {
          let x = j * 18,
            y = 397 + 12 * Math.sin(j * 0.21);
          return pine(x, y, between(0.28, 0.6), "#6a8875");
        });
    });
    s += path("M-15 543Q140 486 328 525Q521 572 701 504Q910 463 1060 511V880H-15Z", "url(#hay)");
    // furrows, distant flower drifts, airborne birds and small paper-cut clouds
    s += seq(22, (i) => {
      let y = 428 + i * 5;
      return path(
        `M${f(20 + (i % 5) * 23)} ${y}q96 -23 201 3t199 0m125 -8q116 -29 255 -14`,
        "none",
        i % 3 ? "#bdc19a" : "#ede0b6",
        0.8,
        'opacity=".30"',
      );
    });
    s += seq(535, (i) => {
      let x = between(-5, 1045),
        y = between(424, 875),
        p = (y - 420) / 450;
      return path(
        `M${f(x)} ${f(y)}l${f(1 + p * 2.5)} ${f(-0.45 - p * 3.8)}`,
        "none",
        ["#ecd1a0", "#dd9c81", "#b2b893", "#89a692"][i % 4],
        0.7 + p * 1.4,
        'opacity=".8"',
      );
    });
    s += seq(5, (i) => {
      const x = 385 + i * 23,
        y = 260 - Math.sin(i * 0.7) * 12;
      return G(loc(x, y, 1 - i * 0.08), path("M0 0q4-3 8 1q4-6 9-5", "none", "#5a6a60", 1.55));
    });
    return s;
  }
  function sprigs() {
    let s = "";
    const clumps = [
      [55, 848, 1.3],
      [137, 717, 0.95],
      [232, 683, 0.73],
      [735, 687, 0.85],
      [858, 668, 0.95],
      [968, 738, 1.1],
      [421, 860, 0.84],
      [699, 888, 1.05],
      [70, 599, 0.46],
      [950, 569, 0.38],
    ];
    clumps.forEach(([x, y, z], ci) => {
      for (let i = 0; i < 8; i++) {
        const xx = x + between(-55, 55) * z,
          hh = between(65, 175) * z,
          dx = between(-40, 40) * z;
        s += path(
          `M${f(xx)} ${y}q${f(dx * 0.75)} ${f(-hh * 0.5)} ${f(dx)} ${f(-hh)}`,
          "none",
          i % 2 ? "#90a180" : "#6d8c72",
          Math.max(0.7, z * 1.6),
        );
        for (let j = 0; j < 5; j++) {
          const yy = y - hh * (0.43 + j * 0.11),
            sx = xx + dx * (0.5 + j * 0.11);
          s += use(
            "l-" + (ci % 2 ? "light" : "green"),
            loc(sx, yy, z * (0.38 - j * 0.035), (j % 2 ? 1 : -1) * 48 + dx * 0.2),
          );
        }
      }
    });
    return s;
  }
  function backgroundFlowers() {
    let s = "";
    const rows = [
      [40, 766, 4, 1.05],
      [140, 735, 4, 0.88],
      [227, 697, 5, 0.85],
      [332, 714, 3, 0.58],
      [694, 704, 3, 0.66],
      [786, 713, 6, 0.91],
      [938, 718, 5, 1.1],
      [1030, 774, 4, 1.14],
      [26, 866, 4, 1.22],
      [288, 891, 5, 1.05],
      [704, 897, 5, 1.19],
      [977, 871, 5, 1.15],
    ];
    const favorites = ["poppy", "daisy", "cosmos", "cornflower", "mum", "poppy", "daisy", "lily"];
    rows.forEach(([x, y, n, z], j) => {
      for (let i = 0; i < n; i++) {
        const xx = x + between(-33, 33) * z,
          dx = between(-51, 51) * z,
          h = between(115, 205) * z,
          scale = between(0.44, 0.85) * z,
          typ = favorites[(j * 3 + i) % favorites.length];
        s += stalk(xx, y, xx + dx, y - h, scale, typ, between(-14, 14));
      }
    });
    return s;
  }
  function ascii() {
    let s = "";
    for (let row = 0; row < 5; row++) {
      const N = 13 + row * 4;
      for (let n = 0; n < N; n++) {
        let x = ((n + 0.35 + between(-0.18, 0.18)) * 1060) / N,
          y = 431 + row * 28 + Math.sin(x / 131) * 8 + between(-7, 7);
        s += G(
          loc(x, y, 1),
          `<text fill="${["#f2cf9f", "#e5c3a6", "#b7c4a1", "#d89583"][n % 4]}" font-family="monospace" font-size="${6 + row * 2}" text-anchor="middle" opacity=".85"><tspan x="0"> ${["*", "+", "o", "@"][n % 4]} </tspan><tspan x="0" dy=".76em">\\|/</tspan></text>`,
        );
      }
    }
    return s;
  }
  function farmer() {
    const rows = [
      "       cccccc       ",
      "      ccyyyccc      ",
      "      cyyyyycc      ",
      "   cccccccccccccc   ",
      "  cyyyyyyyyyyyyycc  ",
      "       hhhhhs       ",
      "       sshsks       ",
      "       ssssss    p  ",
      "        sss    ssp  ",
      "      rrrrss rrs    ",
      "     rgrrgrrrrs     ",
      "     rgggggrr       ",
      "     sggggg         ",
      "      ggggg         ",
      "      gg gg         ",
      "      gg gg         ",
      "     bbb bbb        ",
    ];
    let out = "";
    const colors = {
      c: "#795634",
      y: "#deb667",
      h: "#6a4c41",
      s: "#e5a887",
      k: "#263b36",
      r: "#b6604e",
      g: "#466b65",
      b: "#493c34",
      p: "#dd817b",
    };
    rows.forEach((r, y) => {
      [...r].forEach((c, x) => {
        if (colors[c])
          out += `<rect x="${x * 3}" y="${y * 3}" width="3.1" height="3.1" fill="${colors[c]}"/>`;
      });
    });
    out += G(
      "translate(50 32)",
      path("M0 1h10v9H0zm10 3l9-6 1 2-9 8z", "#99afa0", ink, 1.3) +
        path("M0 4q-7-7 0-6", "none", "#b3c7af", 2),
    );
    return out;
  }
  function garden() {
    seed = 76301;
    let d = defs(),
      base = land(),
      as = ascii(),
      plants = sprigs() + backgroundFlowers();
    return (
      d +
      `<g id="terrain">${base}<g id="ascii-bed">${as}</g>${plants}</g>
<g id="field-drifts"></g><g id="picks"></g>
<g id="sprout" transform="translate(518 625)">${ell(0, 1, 23, 4, "#193b34", 'opacity=".52"')}${path("M0 0Q0-15-3-30", "none", "#b8c397", 3)}${use("l-light", "translate(-2 -18) rotate(-62) scale(.42)")}${use("l-green", "translate(-2 -23) rotate(52) scale(.33)")}</g>
<g id="gardener" transform="translate(395 550) scale(1.36)">${ell(26, 53, 27, 4, "#1e4138", 'opacity=".65"')}<g class="walk"><g class="person">${farmer()}</g></g><g class="hoverheart">${path("M38 -2l-4-4q-4-6 1-7q3 0 4 3q2-4 5-2q4 3 0 6Z", "#c57770", ink, 1)}</g><g class="drops" opacity="0">${seq(5, (i) => ell(70 + i * 5, 37 + i * 3.7, 1.4, 2.9, "#c9ede0", `transform="rotate(-28 ${70 + i * 5} ${37 + i * 3.7})"`))}</g></g>
<g id="growth"></g><path d="M-25-25h1110v960H-25z" fill="url(#grain)" pointer-events="none"/><g id="typefield" style="display:none"></g>`
    );
  }
  function bouquet(type) {
    let s = "";
    const stems = [
      [-143, -158, 0.57, "daisy"],
      [107, -177, 0.62, "cornflower"],
      [-104, -220, 0.68, "cosmos"],
      [125, -244, 0.63, "poppy"],
      [-71, -269, 0.74, "lily"],
      [39, -282, 0.73, "cornflower"],
      [95, -211, 0.83, "mum"],
      [-150, -206, 0.52, "daisy"],
      [-36, -205, 0.85, "rose"],
      [25, -235, 0.95, "peony"],
      [65, -163, 0.82, "cosmos"],
      [-88, -150, 0.7, "daisy"],
      [-10, -148, 0.95, "poppy"],
    ];
    stems.forEach(([dx, dy, z, t], i) => {
      let v = type || t;
      let x = 518 + ((i % 3) - 1) * 3;
      s += stalk(x, 624, 518 + dx, 624 + dy, z, v, dx * 0.085, true, i);
    });
    return s;
  }
  /* Native SVG is scalable, so at phone resolution a lily still has actual recurved tepals and stamens. */
  window.GardenArt = { garden, bouquet, types };
})();
