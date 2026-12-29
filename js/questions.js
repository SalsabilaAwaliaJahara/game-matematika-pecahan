/* =========================================================
   Procedural & Curated Fraction Question Generator
   Covers:
   1. Konsep Dasar Pecahan
   2. Pecahan Senilai
   3. Membandingkan & Mengurutkan Pecahan
   4. Penjumlahan & Pengurangan Pecahan
   5. Kastil Bos (All mixed!) & Tantangan Kilat
   ========================================================= */

const QuestionEngine = (() => {
  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function simplify(n, d) {
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function sameValue(n1, d1, n2, d2) {
    return n1 * d2 === n2 * d1;
  }

  function buildFracOptions(n, d, poolDens = null) {
    const ans = simplify(n, d);
    const key = `${ans.n}/${ans.d}`;
    const used = new Set([key]);
    const options = [{ label: Visuals.fracHTML(ans.n, ans.d, "frac-lg"), value: key, n: ans.n, d: ans.d }];

    const candidates = [
      { n: ans.n + 1, d: ans.d },
      { n: Math.max(1, ans.n - 1), d: ans.d },
      { n: ans.n, d: ans.d + 1 },
      { n: ans.n, d: Math.max(2, ans.d - 1) },
      { n: ans.d, d: Math.max(2, ans.n + 1) },
      { n: ans.n + 2, d: ans.d + 2 },
      { n: ans.n + 1, d: ans.d + 2 },
    ];
    if (poolDens) {
      poolDens.forEach((pd) => {
        candidates.push({ n: Math.max(1, Math.min(pd - 1, ans.n)), d: pd });
      });
    }

    for (const c of shuffle(candidates)) {
      if (options.length >= 4) break;
      if (c.n <= 0 || c.d <= 1) continue;
      if (sameValue(c.n, c.d, ans.n, ans.d)) continue;
      const sc = simplify(c.n, c.d);
      const ck = `${sc.n}/${sc.d}`;
      if (used.has(ck)) continue;
      used.add(ck);
      options.push({ label: Visuals.fracHTML(sc.n, sc.d, "frac-lg"), value: ck, n: sc.n, d: sc.d });
    }

    // Fallback safety
    let guard = 1;
    while (options.length < 4) {
      const fn = guard++;
      const fd = ans.d + 3;
      const ck = `${fn}/${fd}`;
      if (!used.has(ck) && !sameValue(fn, fd, ans.n, ans.d)) {
        used.add(ck);
        options.push({ label: Visuals.fracHTML(fn, fd, "frac-lg"), value: ck, n: fn, d: fd });
      }
    }

    return shuffle(options);
  }

  // Exact (non-simplified) fraction options for visual reading ("3/8 not 1/2" when needed)
  function buildExactFracOptions(n, d) {
    const key = `${n}/${d}`;
    const used = new Set([key]);
    const options = [{ label: Visuals.fracHTML(n, d, "frac-lg"), value: key, n, d }];
    const candidates = [
      { n: d - n, d },
      { n: Math.max(1, n - 1), d },
      { n: Math.min(d, n + 1), d },
      { n, d: d + 1 },
      { n, d: Math.max(2, d - 1) },
      { n: d, d: Math.max(2, n) },
    ];
    for (const c of shuffle(candidates)) {
      if (options.length >= 4) break;
      if (c.n <= 0 || c.d <= 1) continue;
      const ck = `${c.n}/${c.d}`;
      if (used.has(ck)) continue;
      used.add(ck);
      options.push({ label: Visuals.fracHTML(c.n, c.d, "frac-lg"), value: ck, n: c.n, d: c.d });
    }
    return shuffle(options);
  }

  /* ---------- TOPIC 1: KONSEP DASAR PECAHAN ---------- */
  function genKonsep(mode = "adventure", idx = 0) {
    const pickType =
      mode === "blitz"
        ? "read-visual"
        : idx % 3 === 0
        ? "shade"
        : idx % 3 === 1
        ? "read-visual"
        : "story";

    if (pickType === "shade") {
      const den = pick([3, 4, 5, 6, 8]);
      const num = 1 + Math.floor(Math.random() * (den - 1));
      const shape = Math.random() < 0.55 ? "pizza" : "bar";
      return {
        topic: "konsep",
        topicLabel: "Konsep Dasar",
        difficulty: den <= 4 ? "Mudah" : "Sedang",
        type: "shade",
        shape,
        targetNum: num,
        targetDen: den,
        prompt: `Ketuk bagian ${shape === "pizza" ? "pizza" : "cokelat"} untuk mewarnai pecahan ${Visuals.fracHTML(num, den, "frac-lg")}!`,
        hint: `Angka bawah (${den}) adalah total semua bagian. Warnai sebanyak angka atas (${num}) bagian!`,
        explain: `Pecahan ${Visuals.fracHTML(num, den)} artinya ${num} bagian yang diwarnai dari seluruh ${den} bagian yang sama besar.`,
        answer: `${num}/${den}`,
        points: 120,
      };
    }

    if (pickType === "read-visual") {
      const den = pick([3, 4, 5, 6, 8]);
      const num = 1 + Math.floor(Math.random() * (den - 1));
      const shape = Math.random() < 0.5 ? "pizza" : "bar";
      const visualHTML =
        shape === "pizza"
          ? `<div class="visual-card">${Visuals.pieSVG(num, den, { size: 150, pizza: true })}<span class="visual-caption">Berapa bagian pizza yang berwarna?</span></div>`
          : `<div class="visual-card">${Visuals.barSVG(num, den, { width: 260, height: 50, fill: "#0d9488" })}<span class="visual-caption">Berapa bagian batang yang diarsir?</span></div>`;

      return {
        topic: "konsep",
        topicLabel: "Konsep Dasar",
        difficulty: den <= 5 ? "Mudah" : "Sedang",
        type: "mcq",
        prompt: `Pecahan manakah yang menunjukkan bagian berwarna pada gambar?`,
        visualHTML,
        options: buildExactFracOptions(num, den),
        answer: `${num}/${den}`,
        hint: `Hitung kotak/potongan yang berwarna sebagai pembilang (atas), lalu hitung seluruh potongan sebagai penyebut (bawah).`,
        explain: `Ada <strong>${num}</strong> bagian berwarna dari total <strong>${den}</strong> bagian sama besar, sehingga pecahannya adalah ${Visuals.fracHTML(num, den)}.`,
        points: 100,
      };
    }

    // Story problem (identifying numerator/denominator or equal share)
    const scenarios = [
      () => {
        const d = pick([4, 6, 8]);
        const n = pick([1, 2, 3].filter((v) => v < d));
        return {
          prompt: `Ibu memotong kue bolu menjadi <strong>${d} bagian</strong> sama besar. Adik memakan <strong>${n} potong</strong>. Bagian kue yang dimakan adik adalah...`,
          n, d,
          visualHTML: `<div class="visual-card">${Visuals.pieSVG(n, d, { size: 132, fill: "#ec4899" })}<span class="visual-caption">${n} dari ${d} potong dimakan</span></div>`,
        };
      },
      () => {
        const d = pick([5, 6, 8]);
        const eaten = pick([1, 2, 3]);
        const left = d - eaten;
        return {
          prompt: `Raka punya sebatang cokelat berisi <strong>${d} kotak</strong>. Ia memberi <strong>${eaten} kotak</strong> ke temannya. Pecahan cokelat yang <strong>tersisa</strong> milik Raka adalah...`,
          n: left, d,
          visualHTML: `<div class="visual-card">${Visuals.barSVG(left, d, { width: 250, height: 46, fill: "#f59e0b" })}<span class="visual-caption">Yang ditanya: sisa cokelat!</span></div>`,
        };
      },
    ];
    const s = pick(scenarios)();
    return {
      topic: "konsep",
      topicLabel: "Konsep Dasar",
      difficulty: "Sedang",
      type: "mcq",
      prompt: s.prompt,
      visualHTML: s.visualHTML,
      options: buildExactFracOptions(s.n, s.d),
      answer: `${s.n}/${s.d}`,
      hint: `Perhatikan baik-baik apa yang ditanyakan soal (dimakan atau tersisa), lalu jadikan pembilang di atas total ${s.d}.`,
      explain: `Bagian yang ditanyakan berjumlah <strong>${s.n}</strong> dari total <strong>${s.d}</strong> bagian, ditulis ${Visuals.fracHTML(s.n, s.d)}.`,
      points: 110,
    };
  }

  /* ---------- TOPIC 2: PECAHAN SENILAI ---------- */
  function genSenilai(mode = "adventure", idx = 0) {
    const pickType =
      mode === "blitz"
        ? "missing-mcq"
        : idx === 2
        ? "match-pairs"
        : idx % 2 === 0
        ? "missing-input"
        : "simplify-mcq";

    if (pickType === "match-pairs") {
      const basePool = shuffle([
        { n: 1, d: 2 },
        { n: 1, d: 3 },
        { n: 2, d: 3 },
        { n: 1, d: 4 },
        { n: 3, d: 4 },
        { n: 2, d: 5 },
      ]).slice(0, 4);

      const tiles = [];
      basePool.forEach((f, i) => {
        const mult = pick([2, 3, 4]);
        tiles.push({ id: `a-${i}`, pairId: i, n: f.n, d: f.d, label: Visuals.fracHTML(f.n, f.d, "frac-lg") });
        tiles.push({ id: `b-${i}`, pairId: i, n: f.n * mult, d: f.d * mult, label: Visuals.fracHTML(f.n * mult, f.d * mult, "frac-lg") });
      });

      return {
        topic: "senilai",
        topicLabel: "Pecahan Senilai",
        difficulty: "Seru",
        type: "match",
        prompt: "Pasangkan 4 pasang <strong>pecahan yang senilai</strong>!",
        tiles: shuffle(tiles),
        pairsCount: 4,
        hint: "Kalikan atau bagi pembilang dan penyebut dengan angka yang sama (misal ×2 atau ×3).",
        explain: "Hebat! Dua pecahan disebut senilai jika pembilang dan penyebutnya dikalikan atau dibagi bilangan yang sama.",
        points: 160,
      };
    }

    if (pickType === "missing-input") {
      const base = pick([
        { n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 },
        { n: 1, d: 4 }, { n: 3, d: 4 }, { n: 2, d: 5 }, { n: 3, d: 5 },
      ]);
      const mult = pick([2, 3, 4]);
      const askTop = Math.random() < 0.55;
      const rightN = base.n * mult;
      const rightD = base.d * mult;
      const targetVal = askTop ? rightN : rightD;

      return {
        topic: "senilai",
        topicLabel: "Pecahan Senilai",
        difficulty: mult <= 2 ? "Mudah" : "Sedang",
        type: "missing-number",
        leftN: base.n,
        leftD: base.d,
        rightN,
        rightD,
        askTop,
        answer: String(targetVal),
        prompt: `Lengkapi angka yang hilang agar kedua pecahan <strong>senilai</strong>!`,
        visualHTML: `<div class="visual-card">${Visuals.barSVG(base.n, base.d, { width: 220, height: 34, fill: "#0d9488" })}<span class="visual-caption">Lihat bagaimana bagian yang sama bisa dipotong lebih kecil</span></div>`,
        hint: askTop
          ? `Lihat penyebut: ${base.d} × ${mult} = ${rightD}. Maka kalikan pembilang ${base.n} dengan ${mult}!`
          : `Lihat pembilang: ${base.n} × ${mult} = ${rightN}. Maka kalikan penyebut ${base.d} dengan ${mult}!`,
        explain: `${Visuals.fracHTML(base.n, base.d)} × ${Visuals.fracHTML(mult, mult)} = ${Visuals.fracHTML(rightN, rightD)}. Jadi angka yang hilang adalah <strong>${targetVal}</strong>.`,
        feedbackVisualHTML: Visuals.compareBarsHTML(base.n, base.d, rightN, rightD),
        points: 120,
      };
    }

    if (pickType === "simplify-mcq") {
      const base = pick([
        { n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 },
        { n: 1, d: 4 }, { n: 3, d: 4 }, { n: 2, d: 5 }, { n: 3, d: 5 },
      ]);
      const mult = pick([2, 3, 4]);
      const bigN = base.n * mult;
      const bigD = base.d * mult;
      return {
        topic: "senilai",
        topicLabel: "Pecahan Senilai",
        difficulty: "Sedang",
        type: "mcq",
        prompt: `Bentuk paling <strong>sederhana</strong> dari ${Visuals.fracHTML(bigN, bigD, "frac-xl")} adalah...`,
        visualHTML: `<div class="visual-card">${Visuals.barSVG(bigN, bigD, { width: 230, height: 36, fill: "#8b5cf6" })}</div>`,
        options: buildFracOptions(base.n, base.d),
        answer: `${base.n}/${base.d}`,
        hint: `Bagi pembilang dan penyebut dengan FPB-nya, yaitu <strong>${mult}</strong>!`,
        explain: `Bagi atas dan bawah dengan ${mult}: ${bigN}÷${mult} = ${base.n} dan ${bigD}÷${mult} = ${base.d}. Hasilnya ${Visuals.fracHTML(base.n, base.d)}.`,
        feedbackVisualHTML: Visuals.compareBarsHTML(bigN, bigD, base.n, base.d),
        points: 110,
      };
    }

    // Blitz MCQ equivalent
    const base = pick([{ n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 }, { n: 3, d: 4 }, { n: 2, d: 5 }]);
    const mult = pick([2, 3, 4]);
    const eqN = base.n * mult;
    const eqD = base.d * mult;
    const key = `${eqN}/${eqD}`;
    const opts = shuffle([
      { label: Visuals.fracHTML(eqN, eqD, "frac-lg"), value: key },
      { label: Visuals.fracHTML(eqN + 1, eqD, "frac-lg"), value: `${eqN + 1}/${eqD}` },
      { label: Visuals.fracHTML(base.n + 1, base.d + 1, "frac-lg"), value: `${base.n + 1}/${base.d + 1}` },
      { label: Visuals.fracHTML(Math.max(1, eqN - 1), eqD + 1, "frac-lg"), value: `${Math.max(1, eqN - 1)}/${eqD + 1}` },
    ]);
    return {
      topic: "senilai",
      topicLabel: "Pecahan Senilai",
      difficulty: "Mudah",
      type: "mcq",
      prompt: `Manakah pecahan yang <strong>senilai</strong> dengan ${Visuals.fracHTML(base.n, base.d, "frac-xl")}?`,
      options: opts,
      answer: key,
      hint: `Coba kalikan pembilang dan penyebut ${base.n}/${base.d} dengan angka ${mult}!`,
      explain: `${Visuals.fracHTML(base.n, base.d)} senilai dengan ${Visuals.fracHTML(eqN, eqD)} karena keduanya dikalikan ${mult}.`,
      points: 100,
    };
  }

  /* ---------- TOPIC 3: MEMBANDINGKAN & MENGURUTKAN ---------- */
  function genBanding(mode = "adventure", idx = 0) {
    const pickType =
      mode === "blitz"
        ? "compare"
        : idx % 3 === 2
        ? "order"
        : "compare";

    if (pickType === "compare") {
      const equalChance = Math.random() < 0.2;
      let a, b;
      if (equalChance) {
        const base = pick([{ n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 }, { n: 1, d: 4 }]);
        const mult = pick([2, 3]);
        a = { n: base.n, d: base.d };
        b = { n: base.n * mult, d: base.d * mult };
      } else {
        const pool = [
          { n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 },
          { n: 1, d: 4 }, { n: 3, d: 4 }, { n: 2, d: 5 },
          { n: 3, d: 5 }, { n: 4, d: 5 }, { n: 5, d: 6 },
          { n: 3, d: 8 }, { n: 5, d: 8 }, { n: 7, d: 8 },
        ];
        a = pick(pool);
        b = pick(pool);
        while (sameValue(a.n, a.d, b.n, b.d) && !equalChance) {
          b = pick(pool);
        }
      }
      const lhs = a.n * b.d;
      const rhs = b.n * a.d;
      const ans = lhs < rhs ? "<" : lhs > rhs ? ">" : "=";
      const tilt = lhs > rhs ? -1 : lhs < rhs ? 1 : 0;

      return {
        topic: "banding",
        topicLabel: "Banding & Urut",
        difficulty: a.d === b.d ? "Mudah" : "Sedang",
        type: "compare",
        leftFrac: a,
        rightFrac: b,
        tilt,
        answer: ans,
        prompt: `Bandingkan pecahan berikut: ${Visuals.fracHTML(a.n, a.d, "frac-xl")} &nbsp; ❓ &nbsp; ${Visuals.fracHTML(b.n, b.d, "frac-xl")}`,
        visualHTML: `<div class="visual-card">${Visuals.balanceScaleSVG(`${a.n}/${a.d}`, `${b.n}/${b.d}`, 0)}</div>`,
        hint: `Gunakan kali silang! Hitung ${a.n} × ${b.d} = ${lhs} (kiri) dan ${b.n} × ${a.d} = ${rhs} (kanan).`,
        explain: `Dengan kali silang: ${a.n}×${b.d} = <strong>${lhs}</strong> dan ${b.n}×${a.d} = <strong>${rhs}</strong>. Jadi ${Visuals.fracHTML(a.n, a.d)} <strong>${ans}</strong> ${Visuals.fracHTML(b.n, b.d)}.`,
        feedbackVisualHTML: Visuals.compareBarsHTML(a.n, a.d, b.n, b.d),
        points: 110,
      };
    }

    // Order 3 or 4 fractions
    const asc = Math.random() < 0.65;
    const bank = [
      { n: 1, d: 4 }, { n: 1, d: 3 }, { n: 1, d: 2 },
      { n: 2, d: 3 }, { n: 3, d: 4 }, { n: 5, d: 6 },
      { n: 1, d: 5 }, { n: 2, d: 5 }, { n: 3, d: 5 }, { n: 4, d: 5 },
    ];
    const picked = [];
    const seenVals = new Set();
    for (const f of shuffle(bank)) {
      const val = Math.round((f.n / f.d) * 10000);
      if (seenVals.has(val)) continue;
      seenVals.add(val);
      picked.push(f);
      if (picked.length >= 4) break;
    }

    const sorted = picked.slice().sort((x, y) => {
      const diff = x.n * y.d - y.n * x.d;
      return asc ? diff : -diff;
    });

    const answerKeys = sorted.map((f) => `${f.n}/${f.d}`);
    const commonDen = picked.reduce((acc, f) => lcm(acc, f.d), 1);

    return {
      topic: "banding",
      topicLabel: "Banding & Urut",
      difficulty: "Tantangan",
      type: "order",
      ascending: asc,
      items: shuffle(picked).map((f) => ({ n: f.n, d: f.d, key: `${f.n}/${f.d}`, label: Visuals.fracHTML(f.n, f.d, "frac-lg") })),
      answer: answerKeys.join(","),
      prompt: `Urutkan batu pecahan berikut dari yang <strong>${asc ? "TERKECIL → TERBESAR" : "TERBESAR → TERKECIL"}</strong>!`,
      hint: `Ubah ke penyebut sama (KPK = ${commonDen}) atau bandingkan nilai desimalnya.`,
      explain: `Urutan yang benar (${asc ? "kecil → besar" : "besar → kecil"}): ${sorted.map((f) => Visuals.fracHTML(f.n, f.d)).join(" , ")}.`,
      points: 150,
    };
  }

  /* ---------- TOPIC 4: PENJUMLAHAN & PENGURANGAN ---------- */
  function genOperasi(mode = "adventure", idx = 0) {
    const isHard = mode === "boss" || idx >= 3;
    const isAdd = Math.random() < 0.55;

    let a, b;
    if (!isHard || mode === "blitz") {
      // Same denominator (friendly)
      const d = pick([4, 5, 6, 8]);
      if (isAdd) {
        const n1 = 1 + Math.floor(Math.random() * Math.max(1, d - 2));
        const maxN2 = Math.max(1, d - n1);
        const n2 = 1 + Math.floor(Math.random() * maxN2);
        a = { n: n1, d };
        b = { n: n2, d };
      } else {
        const n1 = 2 + Math.floor(Math.random() * (d - 1));
        const n2 = 1 + Math.floor(Math.random() * (n1 - 1));
        a = { n: n1, d };
        b = { n: n2, d };
      }
    } else {
      // Unlike denominators (KPK!)
      const pairDens = pick([
        [2, 4], [2, 6], [3, 6], [2, 3], [3, 4], [4, 8], [2, 5], [3, 5],
      ]);
      const d1 = pairDens[0];
      const d2 = pairDens[1];
      if (isAdd) {
        a = { n: 1 + Math.floor(Math.random() * (d1 - 1)), d: d1 };
        b = { n: 1 + Math.floor(Math.random() * (d2 - 1)), d: d2 };
      } else {
        a = { n: Math.max(1, d1 - 1), d: d1 };
        b = { n: 1, d: d2 };
        if (a.n * b.d <= b.n * a.d) {
          const tmp = a; a = b; b = tmp;
        }
      }
    }

    const common = lcm(a.d, b.d);
    const na = a.n * (common / a.d);
    const nb = b.n * (common / b.d);
    const rawN = isAdd ? na + nb : na - nb;
    const simp = simplify(rawN, common);
    const op = isAdd ? "+" : "−";

    // Build visual jars when same den & <= 1
    const visualHTML = `
      <div class="visual-row">
        <div class="visual-card">
          ${Visuals.potionJarSVG(Math.min(a.n, a.d), a.d, "#3b82f6")}
          <span class="visual-caption">${Visuals.fracHTML(a.n, a.d)}</span>
        </div>
        <span class="math-op-sign">${op}</span>
        <div class="visual-card">
          ${Visuals.potionJarSVG(Math.min(b.n, b.d), b.d, "#ec4899")}
          <span class="visual-caption">${Visuals.fracHTML(b.n, b.d)}</span>
        </div>
        <span class="math-op-sign">=</span>
        <div class="visual-card" style="min-width:86px; min-height:118px; justify-content:center;">
          <span style="font-family:var(--font-display); font-size:2.4rem; color:var(--amber-dark);">?</span>
        </div>
      </div>
    `;

    const useInput = mode !== "blitz" && idx % 3 === 1 && simp.d <= 12 && simp.n > 0;
    const hint =
      a.d === b.d
        ? `Penyebutnya sudah sama (${a.d})! Cukup ${isAdd ? "jumlahkan" : "kurangkan"} pembilangnya: ${a.n} ${op} ${b.n}.`
        : `Samakan penyebut dengan KPK(${a.d}, ${b.d}) = <strong>${common}</strong> → ${na}/${common} ${op} ${nb}/${common}.`;

    const explain =
      a.d === b.d
        ? `${Visuals.fracHTML(a.n, a.d)} ${op} ${Visuals.fracHTML(b.n, b.d)} = ${Visuals.fracHTML(rawN, common)}` +
          (simp.d !== common ? ` = <strong>${Visuals.fracHTML(simp.n, simp.d)}</strong> (disederhanakan).` : ".")
        : `KPK(${a.d}, ${b.d}) = ${common}. Jadi ${Visuals.fracHTML(na, common)} ${op} ${Visuals.fracHTML(nb, common)} = ${Visuals.fracHTML(rawN, common)}` +
          (simp.d !== common ? ` = <strong>${Visuals.fracHTML(simp.n, simp.d)}</strong>.` : ".");

    if (useInput) {
      return {
        topic: "operasi",
        topicLabel: "Tambah & Kurang",
        difficulty: a.d === b.d ? "Mudah" : "Sedang",
        type: "frac-input",
        prompt: `Hitung hasil ramuan pecahan ini (isi pembilang & penyebut):`,
        visualHTML,
        answerNum: simp.n,
        answerDen: simp.d,
        answer: `${simp.n}/${simp.d}`,
        hint,
        explain,
        points: a.d === b.d ? 120 : 150,
      };
    }

    return {
      topic: "operasi",
      topicLabel: "Tambah & Kurang",
      difficulty: a.d === b.d ? "Mudah" : "Tantangan",
      type: "mcq",
      prompt: `Berapa hasil ${Visuals.fracHTML(a.n, a.d, "frac-xl")} &nbsp;${op}&nbsp; ${Visuals.fracHTML(b.n, b.d, "frac-xl")} ?`,
      visualHTML,
      options: buildFracOptions(simp.n, simp.d, [a.d, b.d, common]),
      answer: `${simp.n}/${simp.d}`,
      hint,
      explain,
      points: a.d === b.d ? 110 : 140,
    };
  }

  /* ---------- STAGE DECK BUILDERS ---------- */
  function generateStage(stageId, count = 7) {
    const qs = [];
    for (let i = 0; i < count; i++) {
      if (stageId === "konsep") qs.push(genKonsep("adventure", i));
      else if (stageId === "senilai") qs.push(genSenilai("adventure", i));
      else if (stageId === "banding") qs.push(genBanding("adventure", i));
      else if (stageId === "operasi") qs.push(genOperasi("adventure", i));
      else if (stageId === "boss") {
        const topics = ["konsep", "senilai", "banding", "operasi"];
        const t = topics[i % topics.length];
        if (t === "konsep") qs.push(genKonsep("boss", i));
        else if (t === "senilai") qs.push(genSenilai("boss", i));
        else if (t === "banding") qs.push(genBanding("boss", i));
        else qs.push(genOperasi("boss", i));
      }
    }
    return qs;
  }

  function generateBlitzQuestion(index = 0) {
    const topics = ["konsep", "senilai", "banding", "operasi"];
    const t = topics[Math.floor(Math.random() * topics.length)];
    if (t === "konsep") return genKonsep("blitz", index);
    if (t === "senilai") return genSenilai("blitz", index);
    if (t === "banding") return genBanding("blitz", index);
    return genOperasi("blitz", index);
  }

  function generatePractice(topic, count = 8) {
    return generateStage(topic, count);
  }

  return {
    gcd,
    lcm,
    simplify,
    sameValue,
    generateStage,
    generateBlitzQuestion,
    generatePractice,
  };
})();
