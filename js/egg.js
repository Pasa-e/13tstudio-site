// Easter egg: click the logo 13 times (or type the Konami code) to open a hidden snake game
// played inside a pixel map of Türkiye. Self-contained, no libraries.
(function () {
  var MAP = ["0111100000000000111100000000000000000000000", "0111100000000111111111100000000000000000000", "0111111100001111111111110000000001111100000", "1110000111111111111111111111111111111110000", "0000000011111111111111111111111111111110000", "0111111111111111111111111111111111111111000", "1111111111111111111111111111111111111111100", "1111111111111111111111111111111111111111100", "0011111111111111111111111111111111111111000", "0011111111111111111111111111111111111111000", "0111111111111111111111111111111111111111100", "0011111111111111111111111111111111111111100", "0001111111111111111111111111111111111111100", "0001111111111111111111111111111111111111100", "0001111111111111111111111111111110000000000", "0000001111001111111011111000010000000000000", "0000000111000011110000110000000000000000000", "0000000000000000000000100000000000000000000", "0000000000000000000000000000000000000000000"];
  var ROWS = MAP.length, COLS = MAP[0].length;
  function land(x, y) { return y >= 0 && y < ROWS && x >= 0 && x < COLS && MAP[y].charAt(x) === "1"; }

  // ---- Triggers ----
  var clicks = 0, clickTimer = null;
  document.querySelectorAll(".logo").forEach(function (el) {
    el.addEventListener("click", function () {
      clicks++;
      clearTimeout(clickTimer);
      clickTimer = setTimeout(function () { clicks = 0; }, 3000);
      if (clicks >= 13) { clicks = 0; open(); }
    });
  });
  var KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"], kpos = 0;
  document.addEventListener("keydown", function (e) {
    if (overlay && !overlay.hidden) return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kpos = (k === KONAMI[kpos]) ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; open(); }
  });

  // ---- UI ----
  var overlay, canvas, ctx, scoreEl, bestEl, msgEl, cell = 14;
  function build() {
    overlay = document.createElement("div");
    overlay.className = "egg";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Hidden game");
    overlay.innerHTML =
      '<div class="egg-box">' +
        '<div class="egg-head"><div><p class="eyebrow">You found it</p><h2>Snake across Türkiye</h2></div>' +
        '<button class="egg-close" type="button" aria-label="Close game">×</button></div>' +
        '<div class="egg-stats"><span>Score <b id="egg-score">0</b></span><span>Best <b id="egg-best">0</b></span></div>' +
        '<div class="egg-stage"><canvas id="egg-canvas"></canvas><p class="egg-msg" id="egg-msg"></p></div>' +
        '<div class="egg-pad" aria-label="Controls">' +
          '<button type="button" data-d="up" aria-label="Up">▲</button>' +
          '<button type="button" data-d="left" aria-label="Left">◀</button>' +
          '<button type="button" data-d="down" aria-label="Down">▼</button>' +
          '<button type="button" data-d="right" aria-label="Right">▶</button>' +
        '</div>' +
        '<p class="egg-help">Arrow keys or WASD to steer. Stay inside the borders. Space to restart, Esc to close.</p>' +
      '</div>';
    document.body.appendChild(overlay);
    canvas = overlay.querySelector("#egg-canvas");
    ctx = canvas.getContext("2d");
    scoreEl = overlay.querySelector("#egg-score");
    bestEl = overlay.querySelector("#egg-best");
    msgEl = overlay.querySelector("#egg-msg");
    overlay.querySelector(".egg-close").addEventListener("click", close);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    overlay.querySelectorAll(".egg-pad button").forEach(function (b) {
      b.addEventListener("click", function () { steer(b.getAttribute("data-d")); });
    });
    var sx = 0, sy = 0;
    canvas.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    canvas.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) { if (dead) reset(); return; }
      steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    });
    canvas.addEventListener("click", function () { if (dead) reset(); });
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", size);
  }

  // ---- Game ----
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var snake, dir, queue, food, score, best = 0, dead, timer, speed;
  try { best = parseInt(localStorage.getItem("egg-best-2017") || "0", 10) || 0; } catch (e) {}

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function size() {
    var w = overlay.querySelector(".egg-stage").clientWidth;
    cell = Math.max(6, Math.floor(w / COLS));
    var dpr = window.devicePixelRatio || 1;
    canvas.width = COLS * cell * dpr; canvas.height = ROWS * cell * dpr;
    canvas.style.width = COLS * cell + "px"; canvas.style.height = ROWS * cell + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function placeFood() {
    var free = [];
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++)
      if (land(x, y) && !snake.some(function (s) { return s[0] === x && s[1] === y; })) free.push([x, y]);
    food = free[Math.floor(Math.random() * free.length)];
  }
  function reset() {
    snake = [[20, 8], [19, 8], [18, 8]];
    dir = "right"; queue = []; score = 0; dead = false; speed = 140;
    placeFood(); msgEl.textContent = ""; msgEl.hidden = true;
    scoreEl.textContent = 0; bestEl.textContent = best;
    clearInterval(timer); timer = setInterval(tick, speed);
    draw();
  }
  function steer(d) {
    if (dead) return;
    var last = queue.length ? queue[queue.length - 1] : dir;
    var a = DIRS[d], b = DIRS[last];
    if (a[0] === -b[0] && a[1] === -b[1]) return;
    if (d !== last && queue.length < 3) queue.push(d);
  }
  function tick() {
    if (queue.length) dir = queue.shift();
    var h = snake[0], d = DIRS[dir], nx = h[0] + d[0], ny = h[1] + d[1];
    var hitSelf = snake.slice(0, -1).some(function (s) { return s[0] === nx && s[1] === ny; });
    if (!land(nx, ny) || hitSelf) return over();
    snake.unshift([nx, ny]);
    if (food && nx === food[0] && ny === food[1]) {
      score++; scoreEl.textContent = score;
      if (score > best) { best = score; bestEl.textContent = best; try { localStorage.setItem("egg-best-2017", best); } catch (e) {} }
      placeFood();
      if (speed > 70) { speed -= 4; clearInterval(timer); timer = setInterval(tick, speed); }
    } else snake.pop();
    draw();
  }
  function over() {
    dead = true; clearInterval(timer);
    msgEl.textContent = (score === 13 ? "13! Lucky number. " : "") + "Game over · " + score + " points. Tap or press Space to play again.";
    msgEl.hidden = false;
    draw();
  }
  function draw() {
    if (!ctx || !snake) return;
    var W = COLS * cell, H = ROWS * cell;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = css("--egg-land");
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++)
      if (land(x, y)) ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
    if (food) {
      ctx.fillStyle = css("--accent");
      ctx.beginPath(); ctx.arc(food[0] * cell + cell / 2 - .5, food[1] * cell + cell / 2 - .5, cell * .38, 0, Math.PI * 2); ctx.fill();
    }
    snake.forEach(function (s, i) {
      ctx.fillStyle = i === 0 ? css("--egg-head") : "#E30A17";
      ctx.fillRect(s[0] * cell, s[1] * cell, cell - 1, cell - 1);
    });
  }
  function onKey(e) {
    if (!overlay || overlay.hidden) return;
    var map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
    if (e.key === "Escape") { close(); return; }
    if (e.key === " " ) { e.preventDefault(); if (dead) reset(); return; }
    if (map[e.key]) { e.preventDefault(); steer(map[e.key]); }
  }
  var lastFocus;
  function open() {
    if (!overlay) build();
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.documentElement.classList.add("egg-open");
    size(); reset();
    overlay.querySelector(".egg-close").focus();
  }
  function close() {
    overlay.hidden = true; clearInterval(timer);
    document.documentElement.classList.remove("egg-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.open2017 = open; // handy for testing from the console
})();
