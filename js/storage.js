/*
 * localStorage persistence for the NutriKid static demo.
 * Everything here is client-side only — no backend, no network calls.
 */

const STORE = (() => {
  const KEYS = {
    profile: "nutrikid_profile",
    alternatives: "nutrikid_alternatives",
    cart: "nutrikid_cart",
    history: "nutrikid_history",
  };

  const DEFAULT_PROFILE = {
    name: "Emma",
    age: 4,
    gender: "Boy",
    weight: 18.5,
    height: 105,
    activity: "mod", // sed | mod | high
    allergies: ["Nuts", "Gluten"],
  };

  const DEFAULT_HISTORY = [
    { d: "Sen", kcal: 0.55 }, { d: "Sel", kcal: 0.85 }, { d: "Rab", kcal: 0.6 },
    { d: "Kam", kcal: 0.95 }, { d: "Jum", kcal: 0.42 }, { d: "Sab", kcal: 0.22 }, { d: "Min", kcal: 0.05 },
  ];

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return JSON.parse(raw);
    } catch (e) {
      return structuredClone(fallback);
    }
  }
  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const getProfile = () => read(KEYS.profile, DEFAULT_PROFILE);
  const saveProfile = (p) => write(KEYS.profile, p);

  const getAlternatives = () => read(KEYS.alternatives, MADM.DEFAULT_ALTERNATIVES);
  const saveAlternatives = (alts) => write(KEYS.alternatives, alts);
  const resetAlternatives = () => { localStorage.removeItem(KEYS.alternatives); return getAlternatives(); };

  const getCart = () => read(KEYS.cart, []);
  const saveCart = (cart) => write(KEYS.cart, cart);
  function addToCart(item) {
    const cart = getCart();
    const existing = cart.find((c) => c.name === item.name);
    if (existing) existing.qty = (existing.qty || 1) + (item.qty || 1);
    else cart.push({ qty: 1, ...item });
    saveCart(cart);
    return cart;
  }
  function removeFromCart(name) {
    const cart = getCart().filter((c) => c.name !== name);
    saveCart(cart);
    return cart;
  }

  const getHistory = () => read(KEYS.history, DEFAULT_HISTORY);

  /*
   * Nutrition target formula (simplified, explainable demo estimate — NOT a clinical
   * WHO growth-chart calculation):
   *   Kalori dasar = 1000 + (usia_tahun x 100)         [aturan umum kebutuhan kalori anak 1-10 th]
   *   Kalori target = Kalori dasar x faktor_aktivitas   [sedentary 0.9 | moderate 1.0 | aktif 1.1]
   *   Makro (AMDR anak): Protein 15% / Karbohidrat 55% / Lemak 30% dari total kkal
   *     protein_g = (kkal x 0.15) / 4   |  carbs_g = (kkal x 0.55) / 4   |  fat_g = (kkal x 0.30) / 9
   *   BMI = berat_kg / (tinggi_m ^ 2)  — ditampilkan sebagai indikator kasar, bukan persentil WHO resmi.
   */
  function computeNutritionTargets(profile) {
    const activityFactor = { sed: 0.9, mod: 1.0, high: 1.1 }[profile.activity] ?? 1.0;
    const baseKcal = 1000 + profile.age * 100;
    const kcal = Math.round(baseKcal * activityFactor);
    const protein = Math.round((kcal * 0.15) / 4);
    const carbs = Math.round((kcal * 0.55) / 4);
    const fat = Math.round((kcal * 0.3) / 9);
    const heightM = profile.height / 100;
    const bmi = heightM > 0 ? profile.weight / (heightM * heightM) : 0;
    let bmiLabel = "Normal";
    if (bmi > 0) {
      if (bmi < 14.5) bmiLabel = "Kurus";
      else if (bmi > 18) bmiLabel = "Lebih";
      else bmiLabel = "Normal";
    }
    return { kcal, protein, carbs, fat, bmi: Math.round(bmi * 10) / 10, bmiLabel, baseKcal, activityFactor };
  }

  function showToast(msg, ms = 1800) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      const shell = document.querySelector(".app-shell") || document.body;
      shell.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), ms);
  }

  return {
    KEYS, DEFAULT_PROFILE, DEFAULT_HISTORY,
    getProfile, saveProfile,
    getAlternatives, saveAlternatives, resetAlternatives,
    getCart, saveCart, addToCart, removeFromCart,
    getHistory,
    computeNutritionTargets,
    showToast,
  };
})();
