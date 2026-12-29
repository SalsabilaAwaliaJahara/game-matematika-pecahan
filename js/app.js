/* =========================================================
   Petualangan Pecahan — Main Game Controller
   ========================================================= */

const App = (() => {
  const STAGES = [
    {
      id: "konsep",
      num: "Pulau 1",
      name: "Konsep Dasar",
      desc: "Warnai pizza, baca gambar & soal cerita pecahan",
      icon: "🍕",
      bg: "#ffedd5",
      count: 6,
      timePerQ: 30,
    },
    {
      id: "senilai",
      num: "Pulau 2",
      name: "Pecahan Senilai",
      desc: "Lengkapi pecahan kembar, pasang kartu & sederhanakan",
      icon: "🧩",
      bg: "#ccfbf1",
      count: 6,
      timePerQ: 32,
    },
    {
      id: "banding",
      num: "Pulau 3",
      name: "Banding & Urutkan",
      desc: "Timbangan < = > dan batu lompat urut pecahan",
      icon: "⚖️",
      bg: "#dbeafe",
      count: 6,
      timePerQ: 32,
    },
    {
      id: "operasi",
      num: "Pulau 4",
      name: "Tambah & Kurang",
      desc: "Ramuan penyebut sama & beda (KPK)",
      icon: "🧪",
      bg: "#f3e8ff",
      count: 6,
      timePerQ: 38,
    },
    {
      id: "boss",
      num: "Pulau 5",
      name: "Kastil Bos Pecahan",
      desc: "Tantangan akhir gabungan semua materi!",
      icon: "🐉",
      bg: "#ffe4e6",
      count: 8,
      timePerQ: 35,
      isBoss: true,
    },
  ];

  const GUIDE_CONTENT = {
    konsep: `
      <div class="guide-box">
        <h3>Apa itu Pecahan?</h3>
        <p>Pecahan menunjukkan bagian dari suatu keseluruhan yang dibagi <strong>sama besar</strong>. Ditulis sebagai ${Visuals.fracHTML("a", "b")}:</p>
        <ul>
          <li><strong>a (Pembilang)</strong>: angka di atas → jumlah bagian yang dipilih/diwarnai.</li>
          <li><strong>b (Penyebut)</strong>: angka di bawah → jumlah seluruh bagian sama besar.</li>
        </ul>
      </div>
      <div class="guide-box" style="text-align:center;">
        <h3>Contoh Visual</h3>
        ${Visuals.pieSVG(3, 8, { size: 120, pizza: true })}
        <p>3 potong dari 8 potong pizza = ${Visuals.fracHTML(3, 8, "frac-lg")}</p>
      </div>`,
    senilai: `
      <div class="guide-box">
        <h3>Pecahan Senilai</h3>
        <p>Pecahan berbeda yang bernilai <strong>sama besar</strong>. Cara mencarinya: kalikan atau bagi pembilang dan penyebut dengan angka yang sama!</p>
        <p style="text-align:center; font-size:1.1rem;">${Visuals.fracHTML(1, 2)} = ${Visuals.fracHTML(2, 4)} = ${Visuals.fracHTML(3, 6)}</p>
      </div>
      <div class="guide-box">
        ${Visuals.compareBarsHTML(1, 2, 2, 4)}
        <p style="text-align:center; margin-bottom:0;">Panjang bagian yang berwarna tepat sama!</p>
      </div>`,
    banding: `
      <div class="guide-box">
        <h3>Membandingkan Pecahan (&lt;, =, &gt;)</h3>
        <ul>
          <li>Penyebut sama? Lihat langsung pembilangnya (${Visuals.fracHTML(3, 5)} &gt; ${Visuals.fracHTML(2, 5)}).</li>
          <li>Penyebut beda? Gunakan <strong>Kali Silang</strong>! Contoh ${Visuals.fracHTML(2, 3)} vs ${Visuals.fracHTML(3, 5)}: hitung 2×5 = <strong>10</strong> dan 3×3 = <strong>9</strong>. Karena 10 &gt; 9 maka ${Visuals.fracHTML(2, 3)} &gt; ${Visuals.fracHTML(3, 5)}.</li>
        </ul>
      </div>
      <div class="guide-box">
        <h3>Mengurutkan Pecahan</h3>
        <p>Samakan penyebutnya menggunakan KPK, lalu urutkan dari pembilang terkecil atau terbesar!</p>
      </div>`,
    operasi: `
      <div class="guide-box">
        <h3>Penyebut Sama</h3>
        <p>Jumlahkan atau kurangkan pembilangnya saja, penyebut tetap!</p>
        <p style="text-align:center;">${Visuals.fracHTML(2, 6)} + ${Visuals.fracHTML(3, 6)} = ${Visuals.fracHTML(5, 6)}</p>
      </div>
      <div class="guide-box">
        <h3>Penyebut Berbeda (Gunakan KPK)</h3>
        <p>Contoh: ${Visuals.fracHTML(1, 2)} + ${Visuals.fracHTML(1, 4)} → KPK(2,4) = 4 → ${Visuals.fracHTML(2, 4)} + ${Visuals.fracHTML(1, 4)} = ${Visuals.fracHTML(3, 4)}.</p>
        <p>Jangan lupa sederhanakan hasil akhirnya jika masih bisa dibagi!</p>
      </div>`,
  };

  // UI Selection state
  let selectedGender = "girl";
  let selectedColor = "teal";
  let lbGenderFilter = "all";
  let lbModeFilter = "total";
  let lastScreenBeforeLB = "welcome";

  // Active gameplay state
  let session = null;
  let timerInterval = null;

  const $ = (id) => document.getElementById(id);

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.add("hidden"), 2500);
  }

  function showScreen(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(`screen-${name}`).classList.add("active");
    const hud = $("hud");
    if (name === "welcome") {
      hud.classList.add("hidden");
    } else {
      hud.classList.remove("hidden");
      refreshHUD();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function refreshHUD() {
    const p = Storage.getActivePlayer();
    if (!p) return;
    $("hud-avatar").innerHTML = Avatars.render(p.gender, p.color, "happy");
    $("hud-player-name").textContent = p.name;
    const stars = Storage.getTotalStars(p);
    $("hud-player-title").textContent = Storage.getTitle(stars);
    $("hud-score").textContent = p.totalScore.toLocaleString("id-ID");
    $("hud-stars").textContent = `${stars}/${STAGES.length * 3}`;
    $("hud-coins").textContent = p.coins;
    $("btn-sound").textContent = SoundFX.isEnabled() ? "🔊" : "🔇";
  }

  /* ---------- WELCOME & CHARACTER SELECT ---------- */
  function renderCharacterPreviews() {
    $("preview-girl").innerHTML = Avatars.render("girl", selectedColor, "happy");
    $("preview-boy").innerHTML = Avatars.render("boy", selectedColor, "happy");
  }

  function renderExistingProfiles() {
    const players = Storage.getAllPlayers();
    const wrap = $("existing-profiles");
    const chips = $("profile-chips");
    if (!players.length) {
      wrap.classList.add("hidden");
      return;
    }
    wrap.classList.remove("hidden");
    chips.innerHTML = players
      .slice(-5)
      .reverse()
      .map(
        (p) => `
        <button type="button" class="profile-chip" data-pid="${p.id}">
          <span class="profile-chip-mini">${Avatars.render(p.gender, p.color, "happy")}</span>
          <span>${escapeHTML(p.name)}</span>
        </button>`
      )
      .join("");

    chips.querySelectorAll(".profile-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        Storage.selectPlayerById(btn.dataset.pid);
        openMap();
      });
    });
  }

  /* ---------- WORLD MAP ---------- */
  function openMap() {
    stopTimer();
    const p = Storage.getActivePlayer();
    if (!p) {
      showScreen("welcome");
      return;
    }

    $("map-character-token").innerHTML = Avatars.render(p.gender, p.color, "cheer");

    const grid = $("island-grid");
    grid.innerHTML = STAGES.map((st, idx) => {
      const stars = p.stageStars[st.id] || 0;
      const isBoss = Boolean(st.isBoss);
      const starStr = "⭐".repeat(stars) + "☆".repeat(3 - stars);
      // All islands unlocked or soft-locked? Keep Boss unlocked once 2 islands done OR playable directly?
      // Friendly game UX: keep all 4 core islands open, Boss unlocks after 2 stars OR let them see progress cleanly
      const totalStars = Storage.getTotalStars(p);
      const locked = isBoss && totalStars < 2;
      const completed = stars > 0;

      return `
        <button type="button" class="island-card ${isBoss ? "boss" : ""} ${completed ? "completed" : ""} ${locked ? "locked" : ""}" data-stage="${st.id}" ${locked ? "data-locked='1'" : ""}>
          <span class="island-number">${st.num}</span>
          <div class="island-emoji" style="background:${st.bg}">${st.icon}</div>
          <h3 class="island-name">${st.name}</h3>
          <p class="island-desc">${st.desc}</p>
          <div class="island-stars" aria-label="${stars} bintang">${locked ? "🔒" : starStr}</div>
          <span class="island-cta">${locked ? "Kumpulkan 2⭐" : completed ? "Main Ulang" : isBoss ? "Tantang Bos!" : "Mulai"}</span>
        </button>
      `;
    }).join("");

    grid.querySelectorAll(".island-card").forEach((card) => {
      card.addEventListener("click", () => {
        if (card.dataset.locked) {
          SoundFX.wrong();
          showToast("Raih minimal 2⭐ di pulau lain untuk membuka Kastil Bos!");
          return;
        }
        SoundFX.click();
        startStage(card.dataset.stage, "adventure");
      });
    });

    renderMiniLeaderboard();
    showScreen("map");
  }

  function renderMiniLeaderboard() {
    const top = Storage.recordLeaderboard("all", "total").slice(0, 5);
    const medals = ["🥇", "🥈", "🥉", "#4", "#5"];
    $("mini-rank-list").innerHTML = top
      .map(
        (item, idx) => `
        <div class="mini-rank-item ${item.isMe ? "is-me" : ""}">
          <span class="mini-pos">${medals[idx]}</span>
          <div class="mini-av">${Avatars.render(item.gender, item.color, idx === 0 ? "cheer" : "happy")}</div>
          <div class="mini-info">
            <strong>${escapeHTML(item.name)}${item.isMe ? " (Kamu)" : ""}</strong>
            <small>${item.totalScore.toLocaleString("id-ID")} poin · ${item.stars}⭐</small>
          </div>
        </div>`
      )
      .join("");
  }

  /* ---------- GAMEPLAY START & LOOP ---------- */
  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startStage(stageId, mode = "adventure") {
    stopTimer();
    const p = Storage.getActivePlayer();
    if (!p) return showScreen("welcome");

    const meta = STAGES.find((s) => s.id === stageId) || {
      id: stageId,
      name: mode === "blitz" ? "Tantangan Kilat 60d" : `Latihan: ${stageId}`,
      icon: mode === "blitz" ? "⚡" : "🎯",
      count: mode === "blitz" ? 999 : 8,
      timePerQ: 32,
      isBoss: false,
    };

    const isBoss = mode === "adventure" && Boolean(meta.isBoss);
    const questions =
      mode === "blitz"
        ? [QuestionEngine.generateBlitzQuestion(0)]
        : mode === "practice"
        ? QuestionEngine.generatePractice(stageId, 8)
        : QuestionEngine.generateStage(stageId, meta.count);

    session = {
      mode,
      stageId,
      meta,
      isBoss,
      questions,
      index: 0,
      score: 0,
      correct: 0,
      answered: 0,
      streak: 0,
      bestStreak: 0,
      coinsEarned: 0,
      hearts: mode === "practice" ? 99 : isBoss ? 4 : 3,
      maxHearts: mode === "practice" ? 99 : isBoss ? 4 : 3,
      hintsLeft: mode === "blitz" ? 1 : 3,
      bossHp: 100,
      bossMaxHp: 100,
      timeLeft: mode === "blitz" ? 60 : meta.timePerQ,
      maxTime: mode === "blitz" ? 60 : meta.timePerQ,
      locked: false,
      startTime: Date.now(),
    };

    $("play-stage-icon").textContent = meta.icon;
    $("play-stage-name").textContent = meta.name;
    $("boss-arena").classList.toggle("hidden", !isBoss);
    if (isBoss) {
      $("battle-player-avatar").innerHTML = Avatars.render(p.gender, p.color, "happy");
      $("battle-player-name").textContent = p.name;
      $("battle-boss-avatar").innerHTML = Avatars.renderBoss(false);
      updateBossUI("Tunjukkan kehebatan pecahanmu!");
    }

    showScreen("play");
    renderQuestion();

    if (mode === "blitz") {
      startTimer();
    }
  }

  function updateBossUI(tauntText = "") {
    const pct = Math.max(0, Math.round((session.bossHp / session.bossMaxHp) * 100));
    $("boss-hp-fill").style.width = `${pct}%`;
    $("boss-hp-text").textContent = `${Math.max(0, Math.round(session.bossHp))} / ${session.bossMaxHp} HP`;
    if (tauntText) $("boss-taunt").textContent = `"${tauntText}"`;
  }

  function updatePlayHUD() {
    if (!session) return;
    const totalLabel = session.mode === "blitz" ? `Soal #${session.answered + 1}` : `${session.index + 1} / ${session.questions.length}`;
    $("play-progress-text").textContent = totalLabel;

    if (session.mode === "practice") {
      $("play-hearts").textContent = "∞ Santai";
    } else {
      $("play-hearts").textContent =
        "❤️".repeat(Math.max(0, session.hearts)) + "🤍".repeat(Math.max(0, session.maxHearts - session.hearts));
    }

    const streakEl = $("play-streak");
    if (session.streak >= 2) {
      streakEl.classList.remove("hidden");
      streakEl.querySelector("span").textContent = `${session.streak}×`;
    } else {
      streakEl.classList.add("hidden");
    }

    $("hint-count-badge").textContent = session.hintsLeft;
    $("session-score").textContent = session.score;
    $("session-correct").textContent = session.correct;
    $("session-best-streak").textContent = session.bestStreak;
  }

  function startTimer() {
    stopTimer();
    if (session.mode === "practice") {
      $("timer-track").classList.add("hidden");
      return;
    }
    $("timer-track").classList.remove("hidden");
    updateTimerBar();
    timerInterval = setInterval(() => {
      if (!session || (session.locked && session.mode !== "blitz")) return;
      session.timeLeft -= 0.25;
      if (session.timeLeft <= 0) {
        session.timeLeft = 0;
        updateTimerBar();
        if (session.mode === "blitz") {
          stopTimer();
          finishSession();
        } else {
          stopTimer();
          handleAnswerResult(false, "Waktu habis!");
        }
      } else {
        updateTimerBar();
      }
    }, 250);
  }

  function updateTimerBar() {
    const pct = Math.max(0, Math.min(100, (session.timeLeft / session.maxTime) * 100));
    const fill = $("timer-fill");
    fill.style.width = `${pct}%`;
    fill.classList.toggle("danger", pct < 28);
    $("timer-text").textContent = `${Math.ceil(session.timeLeft)}d`;
  }

  /* ---------- RENDER QUESTION WIDGETS ---------- */
  function currentQuestion() {
    return session.questions[session.index];
  }

  function renderQuestion() {
    const q = currentQuestion();
    session.locked = false;
    updatePlayHUD();

    if (session.mode !== "blitz") {
      session.timeLeft = session.meta.timePerQ;
      session.maxTime = session.meta.timePerQ;
      startTimer();
    }

    $("q-type-badge").textContent = q.topicLabel;
    $("q-points-badge").textContent = `+${q.points} Poin`;
    $("q-difficulty-badge").textContent = q.difficulty;
    $("q-prompt").innerHTML = q.prompt;
    $("q-visual").innerHTML = q.visualHTML || "";
    $("hint-box").classList.add("hidden");
    $("feedback-box").classList.add("hidden");
    $("powerup-row").classList.remove("hidden");

    const p = Storage.getActivePlayer();
    $("btn-power-5050").disabled = q.type !== "mcq" || (p?.coins || 0) < 15;
    $("btn-power-heal").disabled = session.mode === "practice" || session.hearts >= session.maxHearts || (p?.coins || 0) < 25;
    $("btn-power-hint").disabled = session.hintsLeft <= 0 && (p?.coins || 0) < 10;

    const area = $("q-interaction");
    area.innerHTML = "";

    if (q.type === "mcq") renderMCQ(q, area);
    else if (q.type === "shade") renderShadeWidget(q, area);
    else if (q.type === "compare") renderCompareWidget(q, area);
    else if (q.type === "order") renderOrderWidget(q, area);
    else if (q.type === "missing-number") renderMissingWidget(q, area);
    else if (q.type === "frac-input") renderFracInputWidget(q, area);
    else if (q.type === "match") renderMatchWidget(q, area);
  }

  function renderMCQ(q, area) {
    const keys = ["A", "B", "C", "D"];
    area.innerHTML = `<div class="options-grid">
      ${q.options
        .map(
          (opt, i) => `
        <button type="button" class="option-btn" data-val="${opt.value}" data-key="${keys[i]}">
          <span class="option-key">${keys[i]}</span>
          <span class="option-content">${opt.label}</span>
        </button>`
        )
        .join("")}
    </div>`;

    area.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (session.locked) return;
        const val = btn.dataset.val;
        const ok = val === q.answer;
        area.querySelectorAll(".option-btn").forEach((b) => {
          b.disabled = true;
          if (b.dataset.val === q.answer) b.classList.add("correct");
          else if (b === btn && !ok) b.classList.add("wrong");
        });
        handleAnswerResult(ok);
      });
    });
  }

  function renderShadeWidget(q, area) {
    const chosen = new Set();
    const visualEl = $("q-visual");

    function redraw() {
      const count = chosen.size;
      const svgHTML =
        q.shape === "pizza"
          ? makeInteractivePie(q.targetDen, chosen)
          : makeInteractiveBar(q.targetDen, chosen);
      visualEl.innerHTML = `<div class="visual-card">${svgHTML}<span class="shade-counter">Terpilih: ${count} / ${q.targetDen}</span></div>`;

      visualEl.querySelectorAll(".clickable-slice").forEach((el) => {
        el.addEventListener("click", () => {
          if (session.locked) return;
          SoundFX.click();
          const i = Number(el.dataset.slice);
          if (chosen.has(i)) chosen.delete(i);
          else chosen.add(i);
          redraw();
        });
      });
    }

    redraw();
    area.innerHTML = `
      <div class="action-center">
        <button type="button" id="btn-reset-shade" class="btn btn-ghost btn-sm">Ulangi</button>
        <button type="button" id="btn-submit-shade" class="btn btn-primary">✅ Cek Jawaban</button>
      </div>`;

    $("btn-reset-shade").addEventListener("click", () => {
      if (session.locked) return;
      chosen.clear();
      redraw();
    });
    $("btn-submit-shade").addEventListener("click", () => {
      if (session.locked) return;
      const ok = chosen.size === q.targetNum;
      handleAnswerResult(ok, ok ? "" : `Kamu mewarnai ${chosen.size} bagian, seharusnya ${q.targetNum} bagian.`);
    });
  }

  function makeInteractivePie(den, chosenSet) {
    const size = 190;
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 10;
    let paths = "";
    for (let i = 0; i < den; i++) {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / den;
      const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
      const x1 = cx + r * Math.cos(a0);
      const y1 = cy + r * Math.sin(a0);
      const x2 = cx + r * Math.cos(a1);
      const y2 = cy + r * Math.sin(a1);
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const active = chosenSet.has(i);
      paths += `<path class="clickable-slice" data-slice="${i}" d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${active ? "#f97316" : "#fef3c7"}" stroke="#78350f" stroke-width="2.8"/>`;
      if (active) {
        const mid = (a0 + a1) / 2;
        paths += `<circle cx="${cx + r * 0.56 * Math.cos(mid)}" cy="${cy + r * 0.56 * Math.sin(mid)}" r="5" fill="#dc2626" pointer-events="none"/>`;
      }
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${paths}</svg>`;
  }

  function makeInteractiveBar(den, chosenSet) {
    const w = 310;
    const h = 68;
    const segW = (w - 8) / den;
    let rects = "";
    for (let i = 0; i < den; i++) {
      const active = chosenSet.has(i);
      rects += `<rect class="clickable-slice" data-slice="${i}" x="${4 + i * segW}" y="4" width="${segW}" height="${h - 8}" rx="4" fill="${active ? "#0d9488" : "#f1f5f9"}" stroke="#0f172a" stroke-width="2.5"/>`;
    }
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${rects}</svg>`;
  }

  function renderCompareWidget(q, area) {
    area.innerHTML = `<div class="compare-choices">
      <button type="button" class="compare-btn" data-val="<">&lt;</button>
      <button type="button" class="compare-btn" data-val="=">=</button>
      <button type="button" class="compare-btn" data-val=">">&gt;</button>
    </div>`;

    area.querySelectorAll(".compare-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (session.locked) return;
        const ok = btn.dataset.val === q.answer;
        area.querySelectorAll(".compare-btn").forEach((b) => {
          b.disabled = true;
          if (b.dataset.val === q.answer) b.classList.add("correct");
          else if (b === btn && !ok) b.classList.add("wrong");
        });
        // Tilt the balance scale dramatically!
        $("q-visual").innerHTML = `<div class="visual-card">${Visuals.balanceScaleSVG(`${q.leftFrac.n}/${q.leftFrac.d}`, `${q.rightFrac.n}/${q.rightFrac.d}`, q.tilt)}</div>`;
        handleAnswerResult(ok);
      });
    });
  }

  function renderOrderWidget(q, area) {
    let picked = [];
    function draw() {
      const slotsHTML = q.items
        .map((_, i) => {
          const item = picked[i];
          const arrow = i < q.items.length - 1 ? `<span class="order-arrow">→</span>` : "";
          return `<button type="button" class="order-slot ${item ? "" : "empty"}" data-slot="${i}">${item ? item.label : i + 1}</button>${arrow}`;
        })
        .join("");

      const poolHTML = q.items
        .map((item) => {
          const used = picked.some((p) => p.key === item.key);
          return `<button type="button" class="stone-btn" data-key="${item.key}" ${used ? "disabled" : ""}>${item.label}</button>`;
        })
        .join("");

      area.innerHTML = `
        <div class="order-instruction">Ketuk batu untuk menyusunnya (${q.ascending ? "Terkecil ke Terbesar" : "Terbesar ke Terkecil"})</div>
        <div class="order-slots">${slotsHTML}</div>
        <div class="order-pool">${poolHTML}</div>
        <div class="action-center">
          <button type="button" id="btn-order-clear" class="btn btn-ghost btn-sm">Kosongkan</button>
          <button type="button" id="btn-order-check" class="btn btn-primary" ${picked.length < q.items.length ? "disabled" : ""}>✅ Cek Urutan</button>
        </div>
      `;

      area.querySelectorAll(".stone-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (session.locked) return;
          SoundFX.click();
          const item = q.items.find((it) => it.key === btn.dataset.key);
          if (item && picked.length < q.items.length) {
            picked.push(item);
            draw();
          }
        });
      });

      area.querySelectorAll(".order-slot").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (session.locked) return;
          const idx = Number(btn.dataset.slot);
          if (picked[idx]) {
            picked.splice(idx, 1);
            draw();
          }
        });
      });

      $("btn-order-clear").addEventListener("click", () => {
        if (session.locked) return;
        picked = [];
        draw();
      });

      $("btn-order-check").addEventListener("click", () => {
        if (session.locked || picked.length < q.items.length) return;
        const userAns = picked.map((it) => it.key).join(",");
        handleAnswerResult(userAns === q.answer);
      });
    }
    draw();
  }

  function renderMissingWidget(q, area) {
    const rightSide = q.askTop
      ? `<div class="frac-input-stack"><input id="eq-input" class="num-input-box" type="number" min="1" max="99" placeholder="?" /><span class="frac-input-line"></span><span class="frac-xl" style="font-family:var(--font-display)">${q.rightD}</span></div>`
      : `<div class="frac-input-stack"><span class="frac-xl" style="font-family:var(--font-display)">${q.rightN}</span><span class="frac-input-line"></span><input id="eq-input" class="num-input-box" type="number" min="1" max="99" placeholder="?" /></div>`;

    area.innerHTML = `
      <div class="eq-builder">
        ${Visuals.fracHTML(q.leftN, q.leftD, "frac-xl")}
        <span class="math-op-sign" style="color:var(--ink);">=</span>
        ${rightSide}
      </div>
      <div class="action-center">
        <button type="button" id="btn-submit-eq" class="btn btn-primary">✅ Cek Jawaban</button>
      </div>
    `;

    const input = $("eq-input");
    input.focus();
    const submit = () => {
      if (session.locked) return;
      const val = input.value.trim();
      if (!val) return showToast("Isi angkanya dulu ya!");
      handleAnswerResult(Number(val) === Number(q.answer));
    };
    $("btn-submit-eq").addEventListener("click", submit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
  }

  function renderFracInputWidget(q, area) {
    area.innerHTML = `
      <div class="eq-builder">
        <div class="frac-input-stack">
          <input id="fi-num" class="num-input-box" type="number" min="0" max="99" placeholder="atas" aria-label="Pembilang" />
          <span class="frac-input-line"></span>
          <input id="fi-den" class="num-input-box" type="number" min="1" max="99" placeholder="bawah" aria-label="Penyebut" />
        </div>
      </div>
      <div class="action-center">
        <button type="button" id="btn-submit-fi" class="btn btn-primary">✅ Cek Hasil</button>
      </div>
    `;
    const numEl = $("fi-num");
    const denEl = $("fi-den");
    numEl.focus();
    const submit = () => {
      if (session.locked) return;
      const n = Number(numEl.value);
      const d = Number(denEl.value);
      if (!denEl.value || d <= 0) return showToast("Isi pembilang dan penyebut yang valid!");
      // Accept equivalent fraction too (bonus encouragement if simplified!)
      const ok = QuestionEngine.sameValue(n, d, q.answerNum, q.answerDen);
      handleAnswerResult(ok);
    };
    $("btn-submit-fi").addEventListener("click", submit);
    numEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        if (!denEl.value) denEl.focus();
        else submit();
      }
    });
    denEl.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
  }

  function renderMatchWidget(q, area) {
    let selectedTile = null;
    let matchedPairs = 0;

    area.innerHTML = `<div class="match-grid">
      ${q.tiles
        .map(
          (t) => `<button type="button" class="match-tile" data-id="${t.id}" data-pair="${t.pairId}">${t.label}</button>`
        )
        .join("")}
    </div>`;

    area.querySelectorAll(".match-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (session.locked || btn.classList.contains("matched")) return;
        SoundFX.click();
        if (!selectedTile) {
          selectedTile = btn;
          btn.classList.add("selected");
          return;
        }
        if (selectedTile === btn) {
          btn.classList.remove("selected");
          selectedTile = null;
          return;
        }

        const isMatch = selectedTile.dataset.pair === btn.dataset.pair;
        if (isMatch) {
          SoundFX.coin();
          selectedTile.classList.remove("selected");
          selectedTile.classList.add("matched");
          btn.classList.add("matched");
          selectedTile.disabled = true;
          btn.disabled = true;
          selectedTile = null;
          matchedPairs++;
          if (matchedPairs === q.pairsCount) {
            handleAnswerResult(true);
          }
        } else {
          SoundFX.wrong();
          const prev = selectedTile;
          selectedTile = null;
          prev.classList.remove("selected");
          prev.classList.add("bad");
          btn.classList.add("bad");
          setTimeout(() => {
            prev.classList.remove("bad");
            btn.classList.remove("bad");
          }, 420);
        }
      });
    });
  }

  /* ---------- ANSWER EVALUATION & FEEDBACK ---------- */
  function handleAnswerResult(isCorrect, customMsg = "") {
    if (session.locked) return;
    session.locked = true;
    if (session.mode !== "blitz") stopTimer();

    const q = currentQuestion();
    session.answered += 1;

    let pointsEarned = 0;
    let coinsEarned = 0;

    if (isCorrect) {
      session.correct += 1;
      session.streak += 1;
      session.bestStreak = Math.max(session.bestStreak, session.streak);

      const mult = session.streak >= 5 ? 2 : session.streak >= 3 ? 1.5 : 1;
      const speedBonus = session.mode === "blitz" ? 20 : Math.round((session.timeLeft / session.maxTime) * 40);
      pointsEarned = Math.round((q.points + speedBonus) * mult);
      coinsEarned = 8 + (session.streak >= 3 ? 6 : 0);

      session.score += pointsEarned;
      session.coinsEarned += coinsEarned;

      if (session.mode === "blitz" && session.streak % 3 === 0) {
        session.timeLeft = Math.min(60, session.timeLeft + 4);
        showToast("⚡ Kombo 3! Bonus +4 detik!");
      }

      if (session.isBoss) {
        const dmg = Math.ceil(session.bossMaxHp / session.questions.length) + (session.streak >= 3 ? 5 : 0);
        session.bossHp = Math.max(0, session.bossHp - dmg);
        SoundFX.bossHit();
        $("battle-boss-avatar").innerHTML = Avatars.renderBoss(true);
        $("battle-boss-avatar").classList.add("hit-shake");
        setTimeout(() => {
          $("battle-boss-avatar").classList.remove("hit-shake");
          $("battle-boss-avatar").innerHTML = Avatars.renderBoss(false);
        }, 420);
        updateBossUI(session.bossHp <= 0 ? "Arggh! Aku kalah!" : "Aduh! Hitunganmu tajam sekali!");
      } else {
        SoundFX.correct(session.streak);
      }

      // Immediately credit coins so power-ups can be used mid-stage
      Storage.updatePlayer((p) => { p.coins += coinsEarned; });
    } else {
      session.streak = 0;
      if (session.mode !== "practice") {
        session.hearts = Math.max(0, session.hearts - 1);
      }
      SoundFX.wrong();
      if (session.isBoss) {
        $("battle-player-avatar").classList.add("hit-shake");
        setTimeout(() => $("battle-player-avatar").classList.remove("hit-shake"), 400);
        updateBossUI("Hahaha! Ayo coba hitung lagi!");
      }
    }

    refreshHUD();
    updatePlayHUD();

    // Blitz mode auto-advances fast so 60s feels exciting!
    if (session.mode === "blitz") {
      showToast(isCorrect ? `✅ +${pointsEarned} poin!` : "❌ Kurang tepat!");
      if (session.hearts <= 0) {
        stopTimer();
        setTimeout(() => finishSession(), 450);
        return;
      }
      setTimeout(() => {
        if (!session || session.timeLeft <= 0) return;
        session.index += 1;
        session.questions.push(QuestionEngine.generateBlitzQuestion(session.index));
        renderQuestion();
      }, 380);
      return;
    }

    // Show educational feedback drawer
    $("powerup-row").classList.add("hidden");
    const fb = $("feedback-box");
    fb.classList.remove("hidden", "ok", "bad");
    fb.classList.add(isCorrect ? "ok" : "bad");
    $("feedback-emoji").textContent = isCorrect ? (session.streak >= 3 ? "🔥" : "🎉") : "💡";
    $("feedback-title").textContent = isCorrect
      ? session.streak >= 3 ? `Luar Biasa! Kombo ${session.streak}×` : "Benar Sekali!"
      : customMsg || "Belum Tepat, Yuk Belajar!";
    $("feedback-subtitle").textContent = isCorrect
      ? `+${pointsEarned} Poin · +${coinsEarned}🪙`
      : session.hearts <= 0
      ? "Nyawa habis — lihat pembahasan lalu coba lagi ya!"
      : "Tidak apa-apa, pelajari caranya di bawah ini!";
    $("feedback-visual").innerHTML = q.feedbackVisualHTML || "";
    $("feedback-explain").innerHTML = q.explain;

    const isLast =
      session.index >= session.questions.length - 1 ||
      (session.mode !== "practice" && session.hearts <= 0) ||
      (session.isBoss && session.bossHp <= 0);
    $("btn-next-question").textContent = isLast ? "Lihat Hasil 🏆" : "Soal Berikutnya →";
  }

  function advanceQuestion() {
    SoundFX.click();
    const ended =
      session.index >= session.questions.length - 1 ||
      (session.mode !== "practice" && session.hearts <= 0) ||
      (session.isBoss && session.bossHp <= 0);

    if (ended) {
      finishSession();
    } else {
      session.index += 1;
      renderQuestion();
    }
  }

  /* ---------- POWER-UPS ---------- */
  function useHint() {
    if (session.locked) return;
    const q = currentQuestion();
    if (session.hintsLeft > 0) {
      session.hintsLeft -= 1;
    } else {
      const p = Storage.getActivePlayer();
      if (!p || p.coins < 10) return showToast("Koin tidak cukup (butuh 10🪙)!");
      Storage.updatePlayer((pl) => { pl.coins -= 10; });
    }
    SoundFX.hint();
    const box = $("hint-box");
    box.innerHTML = `💡 <strong>Petunjuk:</strong> ${q.hint}`;
    box.classList.remove("hidden");
    refreshHUD();
    updatePlayHUD();
    $("btn-power-hint").disabled = true;
  }

  function use5050() {
    if (session.locked) return;
    const q = currentQuestion();
    if (q.type !== "mcq") return;
    const p = Storage.getActivePlayer();
    if (!p || p.coins < 15) return showToast("Koin tidak cukup (butuh 15🪙)!");
    Storage.updatePlayer((pl) => { pl.coins -= 15; });
    const wrongs = Array.from(document.querySelectorAll(".option-btn")).filter((b) => b.dataset.val !== q.answer);
    wrongs.slice(0, 2).forEach((b) => {
      b.classList.add("eliminated");
      b.disabled = true;
    });
    SoundFX.coin();
    refreshHUD();
    $("btn-power-5050").disabled = true;
    showToast("✂️ 2 pilihan salah dihapus!");
  }

  function useHeal() {
    if (session.locked || session.mode === "practice" || session.hearts >= session.maxHearts) return;
    const p = Storage.getActivePlayer();
    if (!p || p.coins < 25) return showToast("Koin tidak cukup (butuh 25🪙)!");
    Storage.updatePlayer((pl) => { pl.coins -= 25; });
    session.hearts += 1;
    SoundFX.coin();
    refreshHUD();
    updatePlayHUD();
    showToast("❤️ +1 Nyawa dipulihkan!");
  }

  /* ---------- FINISH SESSION & SAVE RANKING ---------- */
  function finishSession() {
    stopTimer();
    const accuracy = session.answered ? Math.round((session.correct / session.answered) * 100) : 0;
    const won = session.mode === "blitz" ? session.score >= 200 : session.hearts > 0 || (session.isBoss && session.bossHp <= 0);
    const stars =
      session.mode === "practice"
        ? accuracy >= 80 ? 3 : accuracy >= 50 ? 2 : 1
        : !won
        ? 0
        : accuracy >= 85 && session.hearts >= 2
        ? 3
        : accuracy >= 60
        ? 2
        : 1;

    const newBadges = [];
    Storage.updatePlayer((p) => {
      p.totalCorrect += session.correct;
      p.totalAnswered += session.answered;
      p.bestStreak = Math.max(p.bestStreak || 0, session.bestStreak);

      if (session.mode === "adventure") {
        const prevBest = p.stageBestScore[session.stageId] || 0;
        if (session.score > prevBest) {
          p.totalScore += session.score - prevBest;
          p.stageBestScore[session.stageId] = session.score;
        }
        p.stageStars[session.stageId] = Math.max(p.stageStars[session.stageId] || 0, stars);
      } else if (session.mode === "blitz") {
        const prevBlitz = p.blitzBest || 0;
        if (session.score > prevBlitz) {
          p.totalScore += Math.round((session.score - prevBlitz) * 0.5);
          p.blitzBest = session.score;
        }
      } else {
        // Practice grants gentle bonus score capped
        p.totalScore += Math.min(80, Math.round(session.score * 0.1));
      }

      const grant = (id) => {
        if (!p.badges.includes(id)) {
          p.badges.push(id);
          const meta = Storage.BADGES.find((b) => b.id === id);
          if (meta) newBadges.push(meta);
        }
      };

      if (session.mode === "adventure" && won) grant("first_win");
      if (session.stageId === "konsep" && stars === 3) grant("pizza_master");
      if (session.stageId === "senilai" && stars === 3) grant("twin_hunter");
      if (session.stageId === "banding" && stars === 3) grant("scale_master");
      if (session.stageId === "operasi" && stars === 3) grant("potion_wiz");
      if (session.stageId === "boss" && won) grant("boss_slayer");
      if (session.bestStreak >= 5) grant("combo_king");
      if (session.mode === "blitz" && session.score >= 600) grant("blitz_hero");
    });

    const p = Storage.getActivePlayer();
    const ranking = Storage.recordLeaderboard("all", session.mode === "blitz" ? "blitz" : "total");
    const myRank = ranking.findIndex((r) => r.isMe) + 1;

    $("result-avatar").innerHTML = Avatars.render(p.gender, p.color, won ? "cheer" : "sad");
    $("result-title").textContent =
      session.mode === "blitz"
        ? "Waktu Habis! Skor Hebat!"
        : session.isBoss && won
        ? "Bos Naga Dikalahkan! 👑"
        : won
        ? "Pulau Selesai!"
        : "Jangan Menyerah!";
    $("result-subtitle").textContent = won
      ? `Mantap sekali, ${p.name}! Kamu berhasil menaklukkan ${session.meta.name}.`
      : `Ayo coba lagi ${p.name}, kamu pasti bisa!`;
    $("result-stars").textContent = session.mode === "blitz" ? "⚡⚡⚡" : "⭐".repeat(stars) + "☆".repeat(3 - stars);

    $("res-score").textContent = session.score.toLocaleString("id-ID");
    $("res-accuracy").textContent = `${accuracy}%`;
    $("res-streak").textContent = `${session.bestStreak}×`;
    $("res-coins").textContent = `+${session.coinsEarned}`;
    $("result-rank-banner").textContent =
      myRank > 0
        ? `🏆 Posisi kamu saat ini: Peringkat #${myRank} dari ${ranking.length} petualang!`
        : "🏆 Ayo kumpulkan skor lebih tinggi untuk naik peringkat!";

    const badgeBox = $("result-new-badges");
    if (newBadges.length) {
      badgeBox.classList.remove("hidden");
      badgeBox.innerHTML = `🎉 Lencana Baru Terbuka: ${newBadges.map((b) => `${b.icon} <strong>${b.name}</strong>`).join(" · ")}`;
    } else {
      badgeBox.classList.add("hidden");
    }

    const nextIdx = STAGES.findIndex((s) => s.id === session.stageId) + 1;
    const nextBtn = $("btn-result-next");
    if (session.mode === "adventure" && nextIdx > 0 && nextIdx < STAGES.length && won) {
      nextBtn.textContent = `${STAGES[nextIdx].icon} Ke ${STAGES[nextIdx].name} →`;
      nextBtn.dataset.nextStage = STAGES[nextIdx].id;
    } else {
      nextBtn.textContent = "🗺️ Kembali ke Peta";
      delete nextBtn.dataset.nextStage;
    }

    if (won) {
      SoundFX.fanfare();
      Confetti.launch(90);
    }

    refreshHUD();
    showScreen("result");
  }

  /* ---------- LEADERBOARD SCREEN ---------- */
  function openLeaderboard(from = "map") {
    lastScreenBeforeLB = from;
    renderLeaderboard();
    showScreen("leaderboard");
  }

  function renderLeaderboard() {
    const list = Storage.recordLeaderboard(lbGenderFilter, lbModeFilter);
    const podium = $("lb-podium");
    const top3 = list.slice(0, 3);
    const medalIcons = ["🥇", "🥈", "🥉"];

    podium.innerHTML = top3
      .map((item, i) => {
        const val = lbModeFilter === "blitz" ? item.blitzBest : item.totalScore;
        return `
        <div class="podium-slot podium-${i + 1}">
          <span class="podium-medal">${medalIcons[i]}</span>
          <div class="podium-av">${Avatars.render(item.gender, item.color, i === 0 ? "cheer" : "happy")}</div>
          <div class="podium-name">${escapeHTML(item.name)}${item.isMe ? " ★" : ""}</div>
          <div class="podium-score">${val.toLocaleString("id-ID")}</div>
          <div class="podium-tag">${item.gender === "girl" ? "👧 Cewek" : "👦 Cowo"} ${item.isNPC ? "· Rival" : ""}</div>
        </div>`;
      })
      .join("");

    $("lb-tbody").innerHTML = list
      .map((item, i) => {
        const val = lbModeFilter === "blitz" ? item.blitzBest : item.totalScore;
        const pos = i < 3 ? medalIcons[i] : `#${i + 1}`;
        return `
        <tr class="${item.isMe ? "is-me" : ""}">
          <td><strong>${pos}</strong></td>
          <td>
            <div class="lb-player-cell">
              <div class="lb-av">${Avatars.render(item.gender, item.color, "happy")}</div>
              <div>
                ${escapeHTML(item.name)}
                ${item.isMe ? '<span class="me-pill">Kamu</span>' : ""}
                ${item.isNPC ? '<span class="npc-pill">Rival</span>' : ""}
                <div style="font-size:0.74rem; color:var(--ink-muted)">${item.gender === "girl" ? "👧 Cewek" : "👦 Cowo"}</div>
              </div>
            </div>
          </td>
          <td>${Storage.getTitle(item.stars)}</td>
          <td>${item.stars}⭐</td>
          <td>${item.accuracy}%</td>
          <td class="num">${val.toLocaleString("id-ID")}</td>
        </tr>`;
      })
      .join("");
  }

  /* ---------- MODALS (GUIDE & BADGES) ---------- */
  function openModal(id) {
    $(id).classList.remove("hidden");
  }
  function closeModal(id) {
    $(id).classList.add("hidden");
  }

  function renderGuide(tab = "konsep") {
    document.querySelectorAll(".guide-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    $("guide-content").innerHTML = GUIDE_CONTENT[tab] || GUIDE_CONTENT.konsep;
  }

  function renderBadges() {
    const p = Storage.getActivePlayer();
    const unlocked = new Set(p?.badges || []);
    $("badges-grid").innerHTML = Storage.BADGES.map(
      (b) => `
      <div class="badge-card ${unlocked.has(b.id) ? "unlocked" : "locked"}">
        <span class="badge-icon">${b.icon}</span>
        <strong>${b.name}</strong>
        <small>${b.desc}</small>
      </div>`
    ).join("");
  }

  /* ---------- INIT & EVENT WIRING ---------- */
  function init() {
    const savedState = Storage.load();
    SoundFX.setEnabled(savedState.soundOn);

    renderCharacterPreviews();
    renderExistingProfiles();

    // Gender cards
    document.querySelectorAll(".gender-card").forEach((card) => {
      card.addEventListener("click", () => {
        SoundFX.click();
        selectedGender = card.dataset.gender;
        document.querySelectorAll(".gender-card").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        card.querySelector("input").checked = true;
      });
    });

    // Color theme dots
    document.querySelectorAll(".color-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        SoundFX.click();
        selectedColor = dot.dataset.color;
        document.querySelectorAll(".color-dot").forEach((d) => d.classList.remove("active"));
        dot.classList.add("active");
        renderCharacterPreviews();
      });
    });

    // Start game form
    $("profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      SoundFX.fanfare();
      const name = $("input-player-name").value;
      Storage.createOrSelectPlayer(name, selectedGender, selectedColor);
      openMap();
    });

    $("btn-welcome-ranking").addEventListener("click", () => {
      SoundFX.click();
      openLeaderboard("welcome");
    });

    // HUD buttons
    $("btn-home-map").addEventListener("click", () => { SoundFX.click(); openMap(); });
    $("btn-switch-player").addEventListener("click", () => {
      SoundFX.click();
      renderExistingProfiles();
      showScreen("welcome");
    });
    $("btn-open-blitz").addEventListener("click", () => { SoundFX.click(); startStage("blitz", "blitz"); });
    $("btn-start-blitz").addEventListener("click", () => { SoundFX.click(); startStage("blitz", "blitz"); });
    $("btn-start-practice").addEventListener("click", () => {
      SoundFX.click();
      const topic = $("practice-topic-select").value;
      startStage(topic, "practice");
    });
    $("btn-map-full-ranking").addEventListener("click", () => { SoundFX.click(); openLeaderboard("map"); });
    $("btn-leaderboard").addEventListener("click", () => { SoundFX.click(); openLeaderboard("map"); });
    $("btn-guide").addEventListener("click", () => {
      SoundFX.click();
      renderGuide("konsep");
      openModal("modal-guide");
    });
    $("btn-badges").addEventListener("click", () => {
      SoundFX.click();
      renderBadges();
      openModal("modal-badges");
    });
    $("btn-sound").addEventListener("click", () => {
      const on = SoundFX.toggle();
      const st = Storage.load();
      st.soundOn = on;
      Storage.save(st);
      $("btn-sound").textContent = on ? "🔊" : "🔇";
    });

    // Gameplay controls
    $("btn-exit-play").addEventListener("click", () => { SoundFX.click(); openMap(); });
    $("btn-next-question").addEventListener("click", advanceQuestion);
    $("btn-power-hint").addEventListener("click", useHint);
    $("btn-power-5050").addEventListener("click", use5050);
    $("btn-power-heal").addEventListener("click", useHeal);

    // Result buttons
    $("btn-result-retry").addEventListener("click", () => { SoundFX.click(); startStage(session.stageId, session.mode); });
    $("btn-result-ranking").addEventListener("click", () => { SoundFX.click(); openLeaderboard("map"); });
    $("btn-result-next").addEventListener("click", () => {
      SoundFX.click();
      const next = $("btn-result-next").dataset.nextStage;
      if (next) startStage(next, "adventure");
      else openMap();
    });

    // Leaderboard controls
    $("btn-lb-back").addEventListener("click", () => {
      SoundFX.click();
      if (lastScreenBeforeLB === "welcome" || !Storage.getActivePlayer()) showScreen("welcome");
      else openMap();
    });
    $("lb-gender-filter").querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        lbGenderFilter = btn.dataset.filter;
        $("lb-gender-filter").querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderLeaderboard();
      });
    });
    $("lb-mode-filter").querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.click();
        lbModeFilter = btn.dataset.mode;
        $("lb-mode-filter").querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderLeaderboard();
      });
    });
    $("btn-reset-lb").addEventListener("click", () => {
      if (confirm("Hapus semua skor dan profil pemain tersimpan di perangkat ini?")) {
        Storage.resetPlayers();
        $("hud").classList.add("hidden");
        renderExistingProfiles();
        renderLeaderboard();
        showToast("Skor pemain berhasil direset.");
      }
    });

    // Guide tabs & modal close
    document.querySelectorAll(".guide-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        SoundFX.click();
        renderGuide(tab.dataset.tab);
      });
    });
    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => closeModal(el.dataset.closeModal));
    });

    // Keyboard shortcut A/B/C/D for MCQ & Enter for next
    window.addEventListener("keydown", (e) => {
      if (!$("screen-play").classList.contains("active") || !session) return;
      if (e.key === "Enter" && session.locked && !$("feedback-box").classList.contains("hidden")) {
        advanceQuestion();
        return;
      }
      if (!session.locked && ["a", "b", "c", "d"].includes(e.key.toLowerCase())) {
        const btn = document.querySelector(`.option-btn[data-key="${e.key.toUpperCase()}"]`);
        if (btn && !btn.disabled) btn.click();
      }
    });
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", App.init);
