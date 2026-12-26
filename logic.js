// name: [points, weight, how often]
export const FOOD = { paneer: ['Paneer tikka', 30, 2, 5], naan: ['Butter naan', 12, 1, 7], gulab: ['Gulab jamun', 25, 1, 5], pulao: ['Pulao', 15, 3, 6], dal: ['Dal makhani', 18, 2, 6], chaat: ['Aloo tikki', 20, 2, 5], jalebi: ['Jalebi', 22, 1, 4], salad: ['Salad', -5, 1, 4], karela: ['Karela', -15, 2, 3] };
export const PAIRS = [['paneer', 'naan', 25], ['dal', 'pulao', 20], ['gulab', 'jalebi', 25]], TIME = 60, TIP = 4, FULL = 9;
export const ASK = [
  ['Mausi', 'So, how many marks?', ['Full marks in eating.', 'Let me tell you subject by subject.', 'Why, are you hiring?'], 0], ['Fufaji', 'Do you remember me?', ['No. Who are you?', 'Of course! You have not changed at all.', 'From the electricity office?'], 1],
  ['Tauji', 'What is your plan in life?', ['It is a long story.', 'I have no plan.', 'To be like you, Tauji.'], 2], ['Bua', 'You have become so thin!', ['That is why I am here, Bua.', 'You have not.', 'Actually I weighed myself, and'], 0],
  ['Sharma aunty', 'My son is in America. And you?', ['Tell me more about him.', 'In the paneer line, aunty.', 'Which America?'], 1], ['Dadi', 'When is your turn to marry?', ['After yours, Dadi.', 'Can we talk about it now?', 'After the gulab jamun, Dadi.'], 2],
  ['Chachu', 'Come, dance one song!', ['Show me first, Chachu. I will copy.', 'No.', 'Which song? Which step? Which side?'], 0], ['Photographer', 'One family photo, please.', ['How many photos?', 'This is my good side, click fast!', 'Let me call everyone.'], 1],
];
const pick = (s) => { const l = Object.entries(FOOD).filter(([k]) => k !== s.dish?.k && !(k === 'paneer' && s.left < 18)), t = l.reduce((n, x) => n + x[1][3], 0); let q = s.rand() * t; for (const [k, f] of l) if ((q -= f[3]) < 0) return k; return l[0][0]; };
export const newGame = (rand = Math.random) => { const s = { rand, left: TIME, plate: [[], [], []], score: 0, plates: 0, combo: [], dish: null, wait: 0, ask: null, next: 9, asked: [], tilt: 0, end: false, events: [], spills: 0 }; s.dish = { k: 'naan', x: 0 }; return s; };
export const weight = (s, i) => s.plate[i].reduce((n, k) => n + FOOD[k][2], 0);
export const lean = (s) => weight(s, 2) - weight(s, 0);
export const size = (s) => s.plate.flat().length;
export const speed = (s) => 0.36 + (TIME - s.left) * 0.0042;
export function take(s, i) { if (s.end || s.ask || !s.dish || s.wait > 0 || size(s) >= FULL) return false; const k = s.dish.k; s.plate[i].push(k); s.dish = null; s.wait = 0.25; s.events.push('take'); if (Math.abs(lean(s)) >= TIP) { s.plate = [[], [], []]; s.spills++; s.events.push('spill'); } return true; }
export const worth = (s) => { const l = s.plate.flat(), hit = PAIRS.filter(([a, b]) => l.includes(a) && l.includes(b)); return { base: l.reduce((n, k) => n + FOOD[k][1], 0), hit, total: l.reduce((n, k) => n + FOOD[k][1], 0) + hit.reduce((n, p) => n + p[2], 0) + (l.length >= FULL ? 20 : 0) }; };
export function eat(s) { if (s.end || s.ask || !size(s)) return false; s.last = worth(s); s.score += s.last.total; s.plates++; s.plate = [[], [], []]; s.left -= 1.5; s.events.push('eat'); return true; }
export function answer(s, i) { if (!s.ask || s.ask.hold > 0) return false; if (i === s.ask.good) { s.ask = null; s.next = 7 + s.rand() * 5; s.events.push('free'); } else { s.ask.hold = 2; s.events.push('lecture'); } return true; }
export function step(s, dt) {
  s.events = []; if (s.end) return s; s.left -= dt; if (s.left <= 0) { s.left = 0; if (size(s)) { s.last = worth(s); s.score += s.last.total; } s.end = true; s.events.push('end'); return s; }
  if (s.ask) { if (s.ask.hold > 0) s.ask.hold -= dt; } else if ((s.next -= dt) <= 0) { if (s.asked.length === ASK.length) s.asked = []; let i; do i = Math.floor(s.rand() * ASK.length); while (s.asked.includes(i)); s.asked.push(i); const [who, q, a, good] = ASK[i], o = [0, 1, 2].sort(() => s.rand() - 0.5); s.ask = { who, q, a: o.map((x) => a[x]), good: o.indexOf(good), hold: 0 }; s.events.push('ask'); }
  if (s.wait > 0) s.wait -= dt; else if (!s.dish) s.dish = { k: pick(s), x: 0 }; else { s.dish.x += speed(s) * dt; if (s.dish.x >= 1) { s.dish = { k: pick(s), x: 0 }; } } return s;
}
