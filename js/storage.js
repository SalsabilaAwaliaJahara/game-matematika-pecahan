/* =========================================================
   LocalStorage Persistence: Profiles, Progress, Badges & Ranking
   ========================================================= */

const Storage = (() => {
  const KEY = "petualangan_pecahan_v1";

  const BADGES = [
    { id: "first_win", icon: "🚩", name: "Langkah Pertama", desc: "Menyelesaikan 1 pulau" },
    { id: "pizza_master", icon: "🍕", name: "Ahli Konsep", desc: "Raih 3★ di Pulau Konsep Dasar" },
    { id: "twin_hunter", icon: "🧩", name: "Pemburu Senilai", desc: "Raih 3★ di Pulau Pecahan Senilai" },
    { id: "scale_master", icon: "⚖️", name: "Master Timbangan", desc: "Raih 3★ di Pulau Banding & Urut" },
    { id: "potion_wiz", icon: "🧪", name: "Peracik Ramuan", desc: "Raih 3★ di Pulau Tambah & Kurang" },
    { id: "boss_slayer", icon: "👑", name: "Penakluk Bos", desc: "Kalahkan Bos Naga Pecahan" },
    { id: "combo_king", icon: "🔥", name: "Raja Kombo", desc: "Capai 5 jawaban benar beruntun" },
    { id: "blitz_hero", icon: "⚡", name: "Juara Kilat", desc: "Raih skor 600+ di Tantangan Kilat" },
  ];

  // Friendly rival NPC adventurers so the ranking board feels alive on first load
  const RIVALS = [
    { id: "npc-bima", name: "Bima", gender: "boy", color: "ocean", totalScore: 3450, blitzBest: 920, stars: 13, accuracy: 91, isNPC: true },
    { id: "npc-citra", name: "Citra", gender: "girl", color: "coral", totalScore: 2820, blitzBest: 760, stars: 11, accuracy: 88, isNPC: true },
    { id: "npc-dimas", name: "Dimas", gender: "boy", color: "amber", totalScore: 2150, blitzBest: 610, stars: 9, accuracy: 84, isNPC: true },
    { id: "npc-farah", name: "Farah", gender: "girl", color: "plum", totalScore: 1480, blitzBest: 480, stars: 6, accuracy: 79, isNPC: true },
    { id: "npc-gilang", name: "Gilang", gender: "boy", color: "teal", totalScore: 860, blitzBest: 320, stars: 3, accuracy: 74, isNPC: true },
  ];

  function defaultState() {
    return {
      activePlayerId: null,
      players: [],
      soundOn: true,
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        activePlayerId: parsed.activePlayerId || null,
        players: Array.isArray(parsed.players) ? parsed.players : [],
        soundOn: parsed.soundOn !== false,
      };
    } catch {
      return defaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  function getTitle(stars) {
    if (stars >= 14) return "Legenda Pecahan";
    if (stars >= 10) return "Kesatria Pecahan";
    if (stars >= 6) return "Penjelajah Hebat";
    if (stars >= 3) return "Petualang Tangkas";
    return "Penjelajah Muda";
  }

  function createOrSelectPlayer(name, gender, color) {
    const cleanName = name.trim().slice(0, 18) || (gender === "girl" ? "Putri" : "Putra");
    const state = load();
    let existing = state.players.find(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase() && p.gender === gender
    );

    if (!existing) {
      existing = {
        id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: cleanName,
        gender,
        color: color || "teal",
        coins: 40,
        totalScore: 0,
        blitzBest: 0,
        totalCorrect: 0,
        totalAnswered: 0,
        bestStreak: 0,
        stageBestScore: {},
        stageStars: {},
        badges: [],
        createdAt: Date.now(),
      };
      state.players.push(existing);
    } else {
      existing.color = color || existing.color;
    }

    state.activePlayerId = existing.id;
    save(state);
    return existing;
  }

  function selectPlayerById(id) {
    const state = load();
    const p = state.players.find((pl) => pl.id === id);
    if (!p) return null;
    state.activePlayerId = p.id;
    save(state);
    return p;
  }

  function getActivePlayer() {
    const state = load();
    if (!state.activePlayerId) return null;
    return state.players.find((p) => p.id === state.activePlayerId) || null;
  }

  function getAllPlayers() {
    return load().players;
  }

  function updatePlayer(mutatorFn) {
    const state = load();
    const p = state.players.find((pl) => pl.id === state.activePlayerId);
    if (!p) return null;
    mutatorFn(p);
    save(state);
    return p;
  }

  function getTotalStars(player) {
    return Object.values(player.stageStars || {}).reduce((sum, s) => sum + (s || 0), 0);
  }

  function getAccuracy(player) {
    if (!player.totalAnswered) return 0;
    return Math.round((player.totalCorrect / player.totalAnswered) * 100);
  }

  function recordLeaderboard(genderFilter = "all", mode = "total") {
    const state = load();
    const realEntries = state.players.map((p) => ({
      id: p.id,
      name: p.name,
      gender: p.gender,
      color: p.color,
      totalScore: p.totalScore || 0,
      blitzBest: p.blitzBest || 0,
      stars: getTotalStars(p),
      accuracy: getAccuracy(p),
      isNPC: false,
      isMe: p.id === state.activePlayerId,
    }));

    const combined = [...realEntries, ...RIVALS.map((r) => ({ ...r, isMe: false }))];
    const filtered = combined.filter((item) => {
      if (genderFilter === "girl") return item.gender === "girl";
      if (genderFilter === "boy") return item.gender === "boy";
      return true;
    });

    filtered.sort((a, b) => {
      const scoreA = mode === "blitz" ? a.blitzBest : a.totalScore;
      const scoreB = mode === "blitz" ? b.blitzBest : b.totalScore;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.stars - a.stars;
    });

    return filtered;
  }

  function resetPlayers() {
    const state = defaultState();
    save(state);
  }

  return {
    BADGES,
    load,
    save,
    getTitle,
    createOrSelectPlayer,
    selectPlayerById,
    getActivePlayer,
    getAllPlayers,
    updatePlayer,
    getTotalStars,
    getAccuracy,
    recordLeaderboard,
    resetPlayers,
  };
})();
