// Показатели города: 0–100. Бюджет — в миллионах рублей.
const INDICATORS = {
  budget:    { name: "Бюджет",     color: "#7bd88f", isMoney: true },
  rating:    { name: "Рейтинг",    color: "#f2c94c" },
  roads:     { name: "Дороги",     color: "#6fc3df" },
  education: { name: "Образование",color: "#a98bfa" },
  medicine:  { name: "Медицина",   color: "#f27e7e" },
  safety:    { name: "Безопасность", color: "#8fd3a8" }
};

// Каждые N недель — выборы. Рейтинг >= 50 — переизбран.
const ELECTION_EVERY = 8;
const ELECTION_THRESHOLD = 50;
