(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    art = $("art"),
    print = $("print"),
    button = $("next"),
    r = matchMedia("(prefers-reduced-motion: reduce)");
  art.insertAdjacentHTML("beforeend", GardenArt.garden());
  const g = $("growth"),
    picks = $("picks");
  const data = {
    poppy: ["Poppy", "#e87552", "I saw this one leaning toward the light and thought of you."],
    daisy: ["Daisy", "#f2db95", "For the ordinary Tuesdays I’d still choose to spend with you."],
    cornflower: [
      "Cornflower",
      "#809ec0",
      "A little piece of sky, in case the day forgot to bring you one.",
    ],
    cosmos: ["Cosmos", "#e6a0aa", "I like the world a little better after hearing about your day."],
    lily: ["Lily", "#ecbe8d", "If I could fold the distance between us, I’d hand you this one."],
    rose: ["Rose", "#bf6d7e", "This one took its time opening. I’m glad I waited."],
    mum: [
      "Chrysanthemum",
      "#e7b659",
      "So many petals, and somehow I still have more things to tell you.",
    ],
    peony: ["Peony", "#e7a7a8", "I saved the softest one for you. Of course I did."],
  };
  const steps = [
    [
      "A FLOWER LETTER",
      "So I grew <br><em>you some.</em>",
      "For the days you need flowers and I'm not there to bring them.",
      "Water the seed",
      "The waiting garden",
      "The waiting garden: a sprout, a little gardener with a watering can, and bright wildflowers beneath a low sun.",
    ],
    [
      "ONE STEM AT A TIME",
      "A little <br><em>bouquet.</em>",
      "I picked a little of everything. Tap a flower and you’ll find the note I tucked inside.",
      "Open the meadow",
      "A bouquet for you",
      "A bouquet of eight species in violet, ivory, rose and warm red. Tap a flower or its name to read a note.",
    ],
    [
      "BEYOND THE GARDEN",
      "A whole <br><em>meadow.</em>",
      "I meant to grow you a handful. Then I kept thinking of you.",
      "Gather a bouquet",
      "Where the flowers go on",
      "A broad sunlit field. Rows of little ASCII flowers lead to eight illustrated flower patches, each with its own note.",
    ],
  ];
  const views = [
    [150, 56, 740, 620],
    [214, 222, 610, 511.08],
    [0, 0, 1040, 871.35],
  ];
  let stage = 0,
    busy = false,
    anim = 0,
    cam = [...views[0]],
    chosen = "",
    sound = false,
    audio = null,
    timers = [];
  const setcam = (v) => {
    cam = v;
    art.setAttribute("viewBox", v.map((n) => n.toFixed(2)).join(" "));
  };
  setcam(views[0]);
  const icon = (str) => {
    const a = $("actionicon");
    a.innerHTML = str;
  };
  const sounds = {
    seed: [246.94, 329.63],
    bouquet: [329.63, 392, 493.88],
    field: [293.66, 369.99, 440],
    pick: [392, 493.88],
  };
  function chord(id) {
    if (!sound || !audio) return;
    const now = audio.currentTime;
    sounds[id].forEach((n, i) => {
      const o = audio.createOscillator(),
        gain = audio.createGain();
      o.type = "sine";
      o.frequency.value = n;
      gain.gain.setValueAtTime(0.001, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.042, now + i * 0.1 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.68);
      o.connect(gain);
      gain.connect(audio.destination);
      o.start(now + i * 0.1);
      o.stop(now + i * 0.1 + 0.7);
    });
  }
  $("sound").addEventListener("click", () => {
    try {
      if (!sound) {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) {
          $("live").textContent = "Audio unavailable in this browser.";
          return;
        }
        audio = audio || new A();
        audio.resume();
      }
      sound = !sound;
      $("sound").setAttribute("aria-pressed", String(sound));
      $("sound").querySelector("span").textContent = sound ? "Sound on" : "Sound off";
      if (sound) chord("seed");
    } catch {
      sound = false;
      $("live").textContent = "Audio unavailable in this browser.";
    }
  });
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function clear() {
    timers.forEach(clearTimeout);
    timers = [];
    cancelAnimationFrame(anim);
  }
  function move(to, ms, done) {
    cancelAnimationFrame(anim);
    const from = [...cam],
      begin = performance.now();
    if (r.matches) {
      setcam(to);
      done?.();
      return;
    }
    const frame = (now) => {
      let k = Math.min(1, (now - begin) / ms),
        v = k * k * (3 - 2 * k);
      const coordinates = from.map((f, i) => f + (to[i] - f) * v);
      if (stage === 2 || to === views[2]) coordinates[1] -= 33 * Math.sin(Math.PI * v);
      setcam(coordinates);
      if (k < 1) anim = requestAnimationFrame(frame);
      else done?.();
    };
    anim = requestAnimationFrame(frame);
  }
  Object.entries(data).forEach(([id, [name, c]]) => {
    let b = document.createElement("button");
    b.type = "button";
    b.className = "pick";
    b.style.setProperty("--petal", c);
    b.textContent = name;
    b.dataset.pick = id;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => choose(id));
    $("choices").appendChild(b);
  });
  const patches = [
    [91, 628, 1],
    [167, 816, 1.18],
    [279, 535, 0.5],
    [409, 760, 0.91],
    [605, 737, 0.8],
    [694, 532, 0.52],
    [850, 706, 0.93],
    [978, 819, 1.13],
  ];
  patches.forEach(([x, y, k], i) => {
    let t = GardenArt.types[i];
    const link = document.createElementNS("http://www.w3.org/2000/svg", "g");
    link.dataset.flower = t;
    link.setAttribute("class", "flower-hit");
    link.setAttribute("transform", `translate(${x} ${y}) scale(${k})`);
    let h = "";
    for (let j = 0; j < 3; j++) {
      let bx = -20 + j * 17,
        by = -42 - Math.sin(j * 2 + i) * 10;
      h += `<path d="M0 0Q${bx * 1.15} -21 ${bx} ${by}" fill="none" stroke="#a4b28e" stroke-width="2"/><use href="#b-${t}" transform="translate(${bx} ${by}) scale(.34)"/>`;
    }
    link.innerHTML = h + '<ellipse cx="0" cy="-30" rx="43" ry="38" fill="transparent"/>';
    picks.appendChild(link);
  });
  let typed = false;
  const typeLayer = $("typefield"),
    inkToggle = $("ink"),
    drifts = $("field-drifts");
  function driftArt() {
    let out = "";
    for (let row = 0; row < 5; row++) {
      const n = [24, 24, 20, 15, 9][row];
      for (let j = 0; j < n; j++) {
        let x = ((j + 0.35 + (row % 2) * 0.43) * 1080) / n,
          y = 454 + row * 35 + Math.sin(x / 123 + row * 0.25) * (8 + row * 1.5),
          t = GardenArt.types[(j * 3 + row * 5) % 8],
          k = 0.11 + row * 0.029 + (j % 3) * 0.021;
        out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 1q-2 -9 0 -18m0 10q5 -4 7 -3" stroke="#91a581" stroke-width="1.4" fill="none"/><use href="#b-${t}" transform="translate(0 -18) scale(${k.toFixed(2)})"/></g>`;
      }
    }
    drifts.innerHTML = out;
  }
  function typeset() {
    const cols = window.innerWidth <= 700 ? 58 : 90,
      rows = Math.round(cols * 0.67),
      dx = 1040 / cols,
      dy = 871.35 / rows,
      font = dx * 1.52;
    let out = '<rect x="-15" y="-15" width="1080" height="920" fill="#203d38"/>';
    const colors = [
      "#e5bc8e",
      "#ddbe88",
      "#90aea0",
      "#9aaf89",
      "#b3bb8c",
      "#83ae95",
      "#e59c85",
      "#e7d9a9",
      "#a6b8d3",
      "#e2a6b4",
    ];
    const esc = (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : c);
    for (let j = 0; j < rows; j++) {
      let runs = "",
        prev = "",
        buf = "";
      const flush = () => {
        if (buf) runs += '<tspan fill="' + prev + '">' + buf + "</tspan>";
        buf = "";
      };
      for (let i = 0; i < cols; i++) {
        let x = (i + 0.5) * dx,
          y = (j + 0.38) * dy,
          r = Math.hypot(x - 668, y - 204),
          h = 343 + 31 * Math.sin(0.009 * x - 0.2) + 12 * Math.sin(x * 0.018),
          n = (i * 37 + j * 29 + ((i * j) % 31)) % 37,
          c = " ",
          color = colors[0];
        if (y < h) {
          if (r < 64) {
            c = r < 51 ? "#" : "o";
            color = "#efcf8b";
          } else if (Math.abs(r - 76) < dy * 0.44) {
            c = ".";
            color = "#dcb37b";
          } else if (n === 2 && j > 1) {
            c = "·";
            color = "#a4b5a1";
          }
        } else if (y < h + 45) {
          c = "~";
          color = colors[2];
        } else if (y < h + 92) {
          c = n % 3 ? "~" : "-";
          color = colors[3];
        } else {
          const v = Math.sin(x * 0.012 + y * 0.044);
          c =
            y < 525
              ? v > 0.4
                ? "·"
                : "-"
              : n < 3
                ? "*"
                : n < 9
                  ? "/"
                  : n < 14
                    ? "|"
                    : n < 20
                      ? "·"
                      : " ";
          color = n < 3 ? colors[6 + (n % 4)] : colors[3 + (n % 3)];
        }
        if (color !== prev) {
          flush();
          prev = color;
        }
        buf += esc(c);
      }
      flush();
      out +=
        '<text xml:space="preserve" x="0" y="' +
        ((j + 1) * dy).toFixed(1) +
        '" font-family="monospace" font-size="' +
        font.toFixed(1) +
        '" textLength="1040" lengthAdjust="spacingAndGlyphs">' +
        runs +
        "</text>";
    }
    patches.forEach(([x, y, k], i) => {
      const t = GardenArt.types[i],
        col = data[t][1],
        scale = k * (cols === 58 ? 1.1 : 1);
      out += `<g transform="translate(${x} ${y}) scale(${scale})" class="flower-hit" data-flower="${t}"><rect x="-43" y="-77" width="86" height="83" fill="transparent"/><text text-anchor="middle" font-family="monospace" font-weight="bold" font-size="15" fill="${col}"><tspan x="0" y="-53">. : .</tspan><tspan x="0" dy="12">: ${["@", "o", "+", "*", "x", "@", "#", "o"][i]} :</tspan><tspan x="0" dy="13">' : '</tspan><tspan x="0" dy="14" fill="#a9be91">\\|/</tspan><tspan x="0" dy="13" fill="#a9be91">|</tspan></text></g>`;
    });
    typeLayer.innerHTML = out;
  }
  function setType(value) {
    typed = value;
    print.classList.toggle("is-ascii", value);
    typeLayer.style.display = value ? "" : "none";
    inkToggle.setAttribute("aria-pressed", String(value));
    inkToggle.textContent = value ? "View illustrated field" : "View ASCII field";
    if (value) {
      typeset();
      $("art-desc").textContent =
        "An entire meadow drawn in coloured type. Its sun, hills, and eight flower patches are made from characters.";
    } else if (stage === 2) {
      $("art-desc").textContent = steps[2][5];
    }
  }
  inkToggle.addEventListener("click", () => {
    setType(!typed);
    read(
      typed
        ? "ASCII meadow. Choose a flower patch or a name to gather a bouquet."
        : "Illustrated meadow.",
    );
  });
  driftArt();

  function setStage(n) {
    stage = n;
    $("enter-film").hidden = n !== 0;
    setType(false);
    inkToggle.hidden = n !== 2;
    const a = steps[n];
    document.body.dataset.phase = ["seed", "bouquet", "field"][n];
    $("chapter").textContent = a[0];
    $("number").textContent = "0" + (n + 1);
    $("title").innerHTML = a[1];
    $("copy").textContent = a[2];
    $("nextlabel").textContent = a[3];
    $("artname").textContent = a[4];
    $("art-desc").textContent = a[5];
    $("fig").textContent = "FIG. 0" + (n + 1);
    $("serial").textContent = "0" + (n + 1) + " / 03";
    $("scene-label").textContent = "PLATE " + ["I", "II", "III"][n];
    $("notes").hidden = n === 0;
    $("back").hidden = n === 0;
    $("back").textContent = n === 2 ? "← Back to seed" : "← Start again";
    $("hotstart").hidden = n !== 0;
    $("tofield").hidden = n !== 1;
    $("gardener").style.opacity = n === 0 ? "1" : ".38";
    $("sprout").style.opacity = n === 0 ? "1" : "0";
    $("ascii-bed").style.opacity = n === 2 ? "1" : ".60";
    picks.style.opacity = n === 2 ? "1" : "0";
    picks.style.pointerEvents = n === 2 ? "auto" : "none";
    print.dataset.scene = String(n);
    document.querySelectorAll("[data-step]").forEach((el, i) => {
      el.classList.toggle("current", i === n);
      if (i === n) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    icon(
      n === 0
        ? '<path d="M12 2C10 6 5.5 10.5 5.5 15a6.5 6.5 0 0 0 13 0C18.5 10.5 14 6 12 2Z"/><path d="M9 15q0 3 3 3"/>'
        : n === 1
          ? '<path d="M2 19q6-9 12-4q4 3 8-2M2 16q4-7 9-5M15 9a3 3 0 1 0 0-.01Z"/>'
          : '<path d="M12 21V9m0 8q-6-1-6-5q6 0 6 5m0-3q0-5 6-6q1 5-6 6M12 10q-7 1-7-3q0-3 4-2q-1-4 3-4q4 0 3 4q4-1 4 2q0 4-7 3Z"/>',
    );
    document
      .querySelectorAll("[data-pick]")
      .forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.pick === chosen)));
  }
  function setBusy(b) {
    busy = b;
    button.disabled = b;
    $("tofield").disabled = b;
    $("hotstart").disabled = b;
    $("progress").hidden = !b;
    $("choices")
      .querySelectorAll("button")
      .forEach((x) => (x.disabled = b));
  }
  const read = (msg) => {
    $("live").textContent = msg;
  };
  const progress = (msg) => {
    $("progresscopy").textContent = msg;
    read(msg);
  };
  function grow() {
    if (busy) return;
    clear();
    chosen = "";
    setBusy(true);
    $("hotstart").hidden = true;
    print.classList.add("watering");
    chord("seed");
    progress("01 · A little water");
    const k = r.matches ? 0 : 1;
    later(() => {
      progress("02 · Stems reach up");
      g.innerHTML = GardenArt.bouquet();
      print.classList.add("germinating");
      move(views[1], 1850);
    }, 850 * k);
    later(() => {
      progress("03 · Petals unfold");
    }, 2350 * k);
    later(() => {
      print.classList.remove("watering", "germinating");
      setStage(1);
      setBusy(false);
      chord("bouquet");
      read("Your bouquet has bloomed. Choose a flower to read its note.");
    }, 4380 * k);
  }
  function reset() {
    clear();
    chosen = "";
    g.innerHTML = "";
    print.classList.remove("watering", "germinating");
    $("artname").textContent = steps[0][4];
    setStage(0);
    setBusy(false);
    setcam(views[0]);
    read("A fresh seed, ready for water.");
  }
  function field() {
    if (busy) return;
    clear();
    chosen = "";
    setStage(2);
    setBusy(true);
    progress("Opening the meadow…");
    chord("field");
    move(views[2], 1500, () => {
      setBusy(false);
      if (window.Afterglow) showCinema();
      else read("The meadow is open. Choose a flower patch or flower name.");
    });
  }
  function gather(id = "") {
    if (busy) return;
    clear();
    chosen = id;
    g.innerHTML = GardenArt.bouquet(id);
    setStage(1);
    setBusy(true);
    progress("Gathering your flowers…");
    chord("bouquet");
    move(views[1], 1000, () => {
      setBusy(false);
      if (id) note(id);
      else read("A fresh bouquet for you.");
    });
  }
  function note(id) {
    const [name, , msg] = data[id];
    chosen = id;
    $("copy").textContent = msg;
    $("artname").textContent = name + " · a note for you";
    $("copy").classList.remove("flash-notes");
    void $("copy").offsetWidth;
    $("copy").classList.add("flash-notes");
    for (const el of $("choices").children)
      el.setAttribute("aria-pressed", String(el.dataset.pick === id));
    read(name + ". " + msg);
  }
  function choose(id) {
    if (busy || !data[id]) return;
    if (stage === 2) {
      gather(id);
      return;
    }
    if (stage === 1) {
      note(id);
      chord("pick");
    }
  }
  button.addEventListener("click", () => (stage === 0 ? grow() : stage === 1 ? field() : gather()));
  $("back").addEventListener("click", reset);
  $("hotstart").addEventListener("click", grow);
  $("tofield").addEventListener("click", field);
  art.addEventListener("click", (e) => {
    if (busy) return;
    const hit =
      e.target.closest("[data-flower]") || (stage === 2 && e.target.closest("[data-plant]"));
    if (hit && stage !== 0) choose(hit.dataset.flower || hit.dataset.plant);
    else if (stage === 0) grow();
    else if (stage === 1) field();
  });
  document.addEventListener("keydown", (e) => {
    if (window.Afterglow?.isOpen()) return;
    if (
      e.repeat ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.target.matches("input,textarea,select,[contenteditable]")
    )
      return;
    if (e.key.toLowerCase() === "w" && !busy) {
      if (stage === 0) grow();
      else reset();
    }
    if (e.key.toLowerCase() === "s") $("sound").click();
    if (e.key === "Escape" && stage !== 0) reset();
  });
  function showCinema() {
    if (!window.Afterglow) return;
    const entranceStage = stage;
    window.Afterglow.open(mode => {
      if (mode === "map") {
        clear(); setStage(2); setcam(views[2]); setBusy(false); setType(true);
        read("The ASCII field is open. Choose a flower to gather a bouquet.");
      } else if (entranceStage === 2) gather();
      else reset();
    }, entranceStage === 2 ? "Back to bouquet" : "Grow a bouquet");
  }
  $("enter-film").addEventListener("click", showCinema);
  setStage(0);
  if (!["#seed", "#letter"].includes(location.hash)) showCinema();
})();
