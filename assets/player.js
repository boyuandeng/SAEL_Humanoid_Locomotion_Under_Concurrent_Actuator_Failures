const $ = (s) => document.getElementById(s),
  teal = "#007670",
  gray = "#587286",
  ink = "#1e384a",
  line = "#d9e3e6",
  colors = ["#007670", "#566ba4", "#ba7937"],
  f = $("film"),
  off = 7.59,
  stop = 25.542;
const txt = (x, y, t, c = gray, a = "middle", s = 12) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" fill="' +
    c +
    '" text-anchor="' +
    a +
    '" font-size="' +
    s +
    '">' +
    t +
    "</text>",
  ln = (x, y, u, v, c = line, w = 1) =>
    '<path d="M' +
    x +
    " " +
    y +
    "L" +
    u +
    " " +
    v +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '"/>',
  path = (v, c, w) =>
    '<polyline fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" points="' +
    v.join(" ") +
    '"/>',
  dot = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
const list = (arr) =>
  arr.length
    ? arr
        .map(
          ([j, k]) =>
            '<div class="item ' +
            (k == 2 ? "lk" : "pl") +
            '"><span>' +
            j +
            '</span><b class="' +
            (k == 2 ? "lk" : "pl") +
            '">' +
            (k == 2 ? "Position locking" : "Power loss") +
            "</b></div>",
        )
        .join("")
    : "<small>All leg actuators active</small>";
const cmd = [
    [-off, "Forward"],
    [D.faults[0].t, "Hold"],
    ...D.commands.map(([t, v], i) => [
      t,
      ["Forward", "Leftward", "Rotation", "Combined", "Stand"][i],
      v,
    ]),
  ],
  faults = [[-off, "Healthy", []], ...D.faults.map((e) => [e.t, e.id, e.labels])];
function lane(id, a) {
  a.forEach(([t, name], i) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.style.flex = (i === a.length - 1 ? stop - off : a[i + 1][0]) - t + " 1 0%";
    b.title = "Experiment time " + t.toFixed(2) + " s";
    b.onclick = () => jump(t + off + 0.055);
    $(id).appendChild(b);
  });
}
lane("cmd", cmd);
lane("faults", faults);
// Preserve the logged samples and use the same pixels per metre on both axes.
const X = (x) => 222 + x * 542, Y = (y) => 78 - y * 542;
const pair = (p) => X(p[1]).toFixed(2) + "," + Y(p[2]).toFixed(2);
let grid = "";
for (let j = -3; j <= 1; j++) {
  const x = X(j / 10);
  grid += ln(x, 13, x, 189, j === 0 ? "#9eb3be" : line) + txt(x, 205, (j / 10).toFixed(1));
}
for (let j = -2; j <= 1; j++) {
  const y = Y(j / 10);
  grid += ln(42, y, 322, y, j === 0 ? "#9eb3be" : line) +
    txt(36, y + 4, (j / 10).toFixed(1), gray, "end");
}
grid += txt(339, 82, "X") + txt(232, 15, "Y");
const ux = (t) => 42 + 15.35 * t, uy = (y) => 146 - y * 0.735;
const yawPoint = (p) => ux(p[0]).toFixed(2) + "," + uy(p[3]).toFixed(2);
let yawGrid = "";
for (let x = 0; x <= 20; x += 4)
  yawGrid += ln(ux(x), 14, ux(x), 170) + txt(ux(x), 191, x + " s");
for (let y of [-30, 0, 60, 120, 180])
  yawGrid += ln(42, uy(y), 349, uy(y), y === 0 ? "#97adb9" : line) +
    txt(36, uy(y) + 4, y + "°", gray, "end");
yawGrid += path(D.xy.map(yawPoint), "#b7cbd2", 2);
const points = D.xy.map(pair);
let yawView = true, prev = "";
function update(v) {
  let t = v - off,
    ci = cmd.findLastIndex((a) => a[0] <= t + 0.00001),
    fi = faults.findLastIndex((a) => a[0] <= t + 0.00001);
  $("clock").textContent = v.toFixed(2) + " / 25.54 s";
  $("time").textContent = t < 0 ? "Pre-run" : "t = " + t.toFixed(2) + " s";
  $("seek").value = v;
  if (prev !== ci + "-" + fi) {
    $("current").textContent = [
      "Nominal walking",
      "Stationary hold",
      "Forward",
      "Leftward",
      "Rotation",
      "Forward + rotation",
      "Stand",
    ][ci];
    $("policy").textContent = !fi ? "Nominal policy" : "Proposed policy";
    $("vec").textContent = ci > 0 ? "(" + (cmd[ci][2] || [0, 0, 0]).join(", ") + ")" : "";
    $("case").textContent = faults[fi][1] + "  ·  N = " + faults[fi][2].length;
    $("faultlist").innerHTML = list(faults[fi][2]);
    for (let [id, n] of [
      ["cmd", ci],
      ["faults", fi],
    ])
      [...$(id).children].forEach((b, i) => b.classList.toggle("on", i == n));
    prev = ci + "-" + fi;
  }
  if (t < D.xy[0][0]) {
    $("map").innerHTML = yawView ? yawGrid : grid;
    $("readout").textContent = "Live values start after the hold";
    return;
  }
  const k = D.xy.findIndex((p) => p[0] > t);
  const a = D.xy[k - 1], b = D.xy[k];
  const q = a.map((x, j) => x + ((b[j] - x) * (t - a[0])) / (b[0] - a[0]));
  if (yawView) {
    $("map").innerHTML = yawGrid +
      path([...D.xy.slice(0, k), q].map(yawPoint), teal, 2.6) +
      ln(ux(t), 14, ux(t), 170, ink, 1.2) +
      dot(ux(t), uy(q[3]), 5.4, "white") + dot(ux(t), uy(q[3]), 3.8, teal);
  } else {
    const j = D.xy.findIndex((p) => p[0] >= t - 2);
    $("map").innerHTML = grid +
      path(points.slice(0, j + 1), "#b6c8d0", 1.2) +
      path([...points.slice(j, k), pair(q)], teal, 2.5) +
      dot(X(0), Y(0), 4, ink) + dot(X(0), Y(0), 2, "white") +
      '<g transform="translate(' + X(q[1]) + ' ' + Y(q[2]) + ') rotate(' + (-q[3]) +
      ')"><path d="M13 0L-7 -7L-4 0L-7 7Z" fill="#006e6b" stroke="white" stroke-width="1.6"/></g>';
  }
  $("readout").innerHTML =
    "<span>X <b>" +
    q[1].toFixed(3) +
    " m</b></span><span>Y <b>" +
    q[2].toFixed(3) +
    " m</b></span><span>Δ yaw <b>" +
    q[3].toFixed(1) +
    "°</b></span>";
}
let manual = false,
  timer,
  manualT = 0;
function viewYaw(on) {
  yawView = on;
  $("hdBtn").setAttribute("aria-pressed", String(on));
  $("xyBtn").setAttribute("aria-pressed", String(!on));
  $("map").setAttribute("aria-label", on ? "Relative yaw over time" : "Onboard XY position and heading");
  $("xyBtn").classList.toggle("on", !on);
  $("hdBtn").classList.toggle("on", on);
  update(manual ? manualT : f.currentTime);
}
$("xyBtn").onclick = () => viewYaw(false);
$("hdBtn").onclick = () => viewYaw(true);
// Leave the full comparison off the network until a play or seek action.
function loadFilm() {
  if (f.querySelector("source[src]")) return;
  for (const source of f.querySelectorAll("source")) source.src = source.dataset.src;
  f.preload = "auto";
  f.load();
}
function jump(t) {
  manualT = t;
  if (!manual) {
    loadFilm();
    f.currentTime = t;
  }
  update(t);
}
function advance() {
  stopPair();
  if (manual) {
    if (timer) {
      clearInterval(timer);
      timer = null;
      $("play").textContent = "⏵︎";
    } else {
      if (manualT >= stop) manualT = 0;
      $("play").textContent = "Ⅱ";
      timer = setInterval(() => {
        jump(Math.min(stop, manualT + 0.04 * f.playbackRate));
        if (manualT >= stop) advance();
      }, 40);
    }
  } else if (f.paused) {
    loadFilm();
    f.play().catch((e) => {
      if (e.name === "NotSupportedError") fallback();
    });
  } else f.pause();
}
$("play").onclick = f.onclick = advance;
$("speed").onclick = () => {
  f.playbackRate = f.playbackRate === 1 ? 0.5 : f.playbackRate === 0.5 ? 2 : 1;
  $("speed").textContent = f.playbackRate + "×";
};
$("seek").oninput = (e) => jump(+e.target.value);
f.onplay = () => {
  $("play").textContent = "Ⅱ";
  function loop() {
    if (!f.paused) {
      update(f.currentTime);
      requestAnimationFrame(loop);
    }
  }
  loop();
};
f.onpause = () => {
  $("play").textContent = "⏵︎";
  update(f.currentTime);
};
f.onseeked = () => update(f.currentTime);
function fallback() {
  manual = true;
  $("i").querySelector(".caption").textContent =
    "This browser cannot decode the video. The controls replay the log only.";
  update(manualT);
}
f.querySelector("source:last-child").addEventListener("error", fallback);
f.onerror = fallback;
f.onloadedmetadata = () => {
  if (manualT > 0 && Math.abs(f.currentTime - manualT) > 0.02) f.currentTime = manualT;
};
if (f.error) fallback();
update(0);
// Video II. One experiment clock drives the visible command and the yaw cursor.
// During video playback the masked hardware track is the reference clock.
const sim = $("sim"),
  real = $("hardware"),
  tracks = [sim, real];
let playing = false,
  speed = 1,
  frame = 0,
  hasPair = false,
  playhead = 0,
  previous = 0,
  generation = 0,
  waiting = false;
const protocol = ["Stand", "Forward", "Rotation", "Combined"];
function paint(t) {
  playhead = Math.min(12, Math.max(t, 0));
  $("seek2").value = playhead;
  $("clock2").textContent = playhead.toFixed(2) + " / 12.00 s";
  const step = Math.min(3, Math.floor(playhead / 3));
  [...$("protocol").children].forEach((b, i) => b.classList.toggle("on", i === step));
  [...$("details").children].forEach((b, i) => b.classList.toggle("active", i === step));
  const x = 42 + 26 * playhead;
  $("cursor").innerHTML =
    ln(x, 10, x, 157, ink, 1.4) +
    D.f[fc].trials
      .map((a, i) => {
        if (tr >= 0 && i !== tr) return "";
        const k = Math.min(299, Math.floor(playhead * 25)),
          v = a[k] + (a[k + 1] - a[k]) * (playhead * 25 - k);
        return dot(x, 136 - v * 0.685, 5, "white") + dot(x, 136 - v * 0.685, 3.6, colors[i]);
      })
      .join("");
}
function stopPair() {
  generation++;
  playing = waiting = false;
  cancelAnimationFrame(frame);
  tracks.forEach((v) => v.pause());
  $("play2").textContent = "⏵︎";
}
function seekPair(t) {
  if (hasPair) {
    loadPair();
    if (playing) {
      waiting = true;
      generation++;
      tracks.forEach((v) => v.pause());
    }
    for (const video of tracks) {
      if (video.readyState === 0) video.preload = "auto";
      if (Math.abs(video.currentTime - t) > 0.001) video.currentTime = t;
    }
  }
  previous = performance.now();
  paint(t);
}
function unavailable() {
  if (!hasPair) return;
  stopPair();
  hasPair = false;
  $("fmedia").classList.add("absent");
  $("missing").textContent = "Video unavailable · Controller logs only";
  $("clip").textContent = $("state").textContent = "Log replay";
}
function runMedia() {
  const token = ++generation;
  tracks.forEach((v) => (v.playbackRate = speed));
  Promise.all(tracks.map((v) => v.play())).catch((e) => {
    if (token !== generation) return;
    if (e.name === "NotAllowedError") {
      stopPair();
      $("state").textContent = "Tap play to resume";
    } else unavailable();
  });
}
function tick(now) {
  if (!playing) return;
  if (hasPair) {
    if (real.ended || sim.ended || real.currentTime >= 11.995 || playhead >= 12) {
      stopPair();
      paint(12);
      return;
    }
    if (tracks.some((v) => v.seeking || v.readyState < 3)) {
      if (!waiting && tracks.some((v) => v.readyState < 3 && !v.seeking && v.currentTime > 0)) {
        waiting = true;
        generation++;
        tracks.forEach((v) => v.pause());
      }
    } else if (waiting) {
      waiting = false;
      runMedia();
    } else {
      const drift = real.currentTime - sim.currentTime;
      if (Math.abs(drift) > 0.085) seekPair(real.currentTime);
      else sim.playbackRate = speed * (Math.abs(drift) < 0.018 ? 1 : 1 + drift * 1.15);
      paint(real.currentTime);
    }
  } else {
    paint(playhead + (Math.max(0, now - previous) * speed) / 1000);
    if (playhead >= 12) {
      stopPair();
      return;
    }
  }
  previous = now;
  frame = requestAnimationFrame(tick);
}
function playPair() {
  if (playing) {
    stopPair();
    return;
  }
  if (!f.paused) f.pause();
  if (timer) advance();
  if (playhead >= 11.995) seekPair(0);
  playing = true;
  $("play2").textContent = "Ⅱ";
  previous = performance.now();
  if (hasPair) {
    loadPair();
    runMedia();
  }
  frame = requestAnimationFrame(tick);
}
let lastCase = "", pairLoaded = false;
let observer;
function loadPair() {
  if (!hasPair || pairLoaded) return;
  pairLoaded = true;
  observer?.disconnect();
  const files = media[fc];
  const names = [files.sim, files.real[Math.max(0, tr)]];
  tracks.forEach((v, i) => {
    const name = "media/" + names[i];
    const src = name + (v.canPlayType('video/mp4; codecs="avc1.640028"') ? ".mp4" : ".webm");
    if (v.error || v.getAttribute("src") !== src) {
      if (v === sim && files.poster) v.poster = name + ".jpg";
      else v.removeAttribute("poster");
      v.onerror = unavailable;
      v.preload = playhead > 0 ? "auto" : "metadata";
      v.src = src;
    }
    if (Math.abs(v.currentTime - playhead) > 0.001) v.currentTime = playhead;
  });
}
function choosePair(initial) {
  const t = lastCase === fc && playhead < 11.99 ? playhead : 0;
  lastCase = fc;
  stopPair();
  const trial = Math.max(0, tr),
    files = media[fc];
  const target = files?.real[trial];
  hasPair = Boolean(target && files.sim);
  $("fmedia").classList.toggle("absent", !hasPair);
  $("missing").textContent = "Controller logs only · No footage for this selection";
  $("clip").textContent = hasPair ? "Video · Trial " + (trial + 1) : "Log replay";
  $("state").textContent = hasPair ? "N = " + D.f[fc].labels.length + " · Trial " + (trial + 1) : "Log replay";
  pairLoaded = false;
  paint(t);
  if (!hasPair) {
    tracks.forEach((v) => {
      v.onerror = null;
      v.removeAttribute("src");
      v.removeAttribute("poster");
      v.load();
    });
  } else if (!initial || !("IntersectionObserver" in window)) {
    loadPair();
  } else {
    observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) loadPair();
    });
    observer.observe($("fmedia"));
  }
}
$("play2").onclick = sim.onclick = real.onclick = playPair;
$("seek2").oninput = (e) => seekPair(+e.target.value);
$("speed2").onclick = () => {
  speed = speed === 1 ? 0.5 : speed === 0.5 ? 2 : 1;
  tracks.forEach((v) => (v.playbackRate = speed));
  $("speed2").textContent = speed + "×";
};
protocol.forEach((label, i) =>
  tab("protocol", "<span>" + i * 3 + "–" + (i * 3 + 3) + " s</span>" + label, () =>
    seekPair(i * 3),
  ),
);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopPair();
    f.pause();
    if (timer) advance();
  }
});

let fc = "F4",
  tr = -1;
function tab(id, label, fn) {
  const b = document.createElement("button");
  b.innerHTML = label;
  b.onclick = fn;
  $(id).appendChild(b);
}
for (let [c, d] of Object.entries(D.f))
  tab("cases", "N = " + d.labels.length, () => {
    fc = c;
    select();
  });
["All trials", "Trial 1", "Trial 2", "Trial 3"].forEach((v, i) =>
  tab("runs", v, () => {
    tr = i - 1;
    select();
  }),
);
function select(initial = false) {
  const d = D.f[fc];
  function highlight(id, index) {
    [...$(id).children].forEach((button, i) => {
      button.classList.toggle("on", i === index);
      button.setAttribute("aria-pressed", String(i === index));
    });
  }
  highlight("cases", Object.keys(D.f).indexOf(fc));
  highlight("runs", tr + 1);
  $("fn").textContent = "N = " + d.labels.length;
  $("flist").innerHTML = list(d.labels);
  let s = "",
    xx = (x) => 42 + x * 26,
    yy = (y) => 136 - y * 0.685;
  for (let y of [-30, 0, 60, 120, 180])
    s +=
      ln(42, yy(y), 354, yy(y), y === 0 ? "#97adb9" : line) +
      txt(36, yy(y) + 4, y + "°", gray, "end");
  for (let x of [0, 3, 6, 9, 12]) s += ln(xx(x), 12, xx(x), 157) + txt(xx(x), 178, x + " s");
  d.trials.forEach((a, i) => {
    if (tr < 0 || tr === i)
      s += path(
        a.map((v, j) => xx(j / 25).toFixed(1) + "," + yy(v).toFixed(2)),
        colors[i],
        2.2,
      );
  });
  $("yaw").innerHTML = s + '<g id="cursor"></g>';
  [...$("runs").children].forEach((b, i) => {
    if (i) b.style.setProperty("--trial", colors[i - 1]);
  });
  $("agg").textContent = tr < 0 ? "Mean ± SD · n = 3" : "Trial " + (tr + 1);
  $("details").innerHTML = ["Stand", "Forward", "Rotation", "Combined"]
    .map((s, j) => {
      const a = d.trials.map((u) => u[75 * (j + 1)] - u[j * 75]),
        m = a.reduce((v, i) => v + i, 0) / 3,
        sd = Math.sqrt(a.reduce((v, i) => v + (i - m) ** 2, 0) / 2);
      return (
        '<div class="row result"><span>' +
        s +
        "</span><strong>" +
        (tr < 0 ? m.toFixed(1) + "° ± " + sd.toFixed(1) : a[tr].toFixed(1)) +
        "°</strong></div>"
      );
    })
    .join("");
  $("bighead").textContent = "Failed leg actuators · N = " + d.labels.length;
  let big = "";
  ["Left", "Right"].forEach((side, i) => {
    let x = 110 + i * 189;
    big += txt(x + 60, 20, side, "white", "middle", 17);
    ["hip roll", "hip yaw", "hip pitch", "knee pitch", "ankle pitch", "ankle roll"].forEach(
      (key, k) => {
        let y = 54 + k * 35,
          m = d.labels.find((e) => e[0] === side + " " + key)?.[1];
        if (!i) big += txt(2, y + 5, key, "#c4d7dc", "start", 15);
        big +=
          '<rect x="' +
          x +
          '" y="' +
          (y - 14) +
          '" width="120" height="27" rx="4" fill="' +
          (m === 2 ? "#94353e" : m ? "#126544" : "#2a4858") +
          '"/>' +
          txt(
            x + 60,
            y + 5,
            m === 2 ? "Locked" : m ? "Power loss" : "–",
            m ? "white" : "#90acb9",
            "middle",
            14,
          );
      },
    );
  });
  $("big").innerHTML = big;
  choosePair(initial);
}
select(true);
let svg = "",
  xs = (i) => 80 + i * 178,
  ys = (v) => 279 - v * 2.48;
for (let y of [0, 25, 50, 75, 100])
  svg += ln(68, ys(y), 1000, ys(y)) + txt(56, ys(y) + 5, y + "%", gray, "end", 15);
for (let j = 0; j < 6; j++) svg += txt(xs(j), 310, "N = " + (j + 1), ink, "middle", 16);
[
  [
    [99.44, 93.29, 76.37, 51.86, 27.85, 11.02],
    [0.2, 0.51, 0.95, 0.65, 0.08, 0.31],
  ],
  [
    [98.74, 89.88, 71.71, 47.41, 24.94, 9.84],
    [0.2, 0.36, 1.87, 3.15, 3.23, 2.21],
  ],
  [
    [83.81, 58.06, 31.13, 12.62, 7.68, 3.56],
    [7.21, 7.51, 3.78, 1.75, 1.13, 0.66],
  ],
].forEach(([v, e], i) => {
  let c = ["#00736e", "#61769c", "#ba7937"][i];
  svg += path(
    v.map((y, j) => xs(j) + "," + ys(y)),
    c,
    i ? 2.5 : 4,
  );
  v.forEach((y, j) => {
    const x = xs(j),
      u = ys(y + e[j]),
      l = ys(y - e[j]);
    svg +=
      ln(x, u, x, l, c, 2) +
      ln(x - 5, u, x + 5, u, c, 2) +
      ln(x - 5, l, x + 5, l, c, 2) +
      dot(x, ys(y), i ? 3.7 : 5, c);
    if (!i) svg += txt(x, ys(y) - 14, y.toFixed(2) + "%", teal, "middle", 15);
  });
});
$("scores").innerHTML = svg;

// Keep the lower-page figure out of the initial transfer, reserving its space.
const diagram = document.querySelector(".figure[data-src]");
if (diagram) {
  const reveal = () => {
    diagram.src = diagram.dataset.src;
    diagram.removeAttribute("data-src");
  };
  if ("IntersectionObserver" in window) {
    const nearMethod = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        nearMethod.disconnect();
        reveal();
      }
    }, { rootMargin: "320px" });
    nearMethod.observe(diagram);
  } else reveal();
}
