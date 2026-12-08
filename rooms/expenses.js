// Pure money logic for trip-room expenses. All amounts are INTEGER PAISE (₹1 = 100),
// so there are never floating point errors. The AI never does this maths.

export const CATEGORIES = ["Food", "Stay", "Transport", "Activities", "Shopping", "Other"];
export const MAX_AMOUNT_PAISE = 10_000_000 * 100;   // ₹1 crore sanity cap

// split `amount` between people; the leftover paise go one by one to the first people
export function shares(amount, emails) {
  const list = [...new Set(emails)].sort();
  const n = list.length;
  const base = Math.floor(amount / n);
  const rem = amount - base * n;
  return Object.fromEntries(list.map((e, i) => [e, base + (i < rem ? 1 : 0)]));
}

// net[email] > 0  => the group owes them;  < 0 => they owe the group
export function computeBalances(expenses) {
  const net = {};
  for (const x of expenses) {
    net[x.paidBy] = (net[x.paidBy] || 0) + x.amount;
    for (const [e, v] of Object.entries(shares(x.amount, x.splitAmong))) net[e] = (net[e] || 0) - v;
  }
  return net;
}

// fewest payments that settle everybody (greedy: biggest debtor pays biggest creditor)
export function settle(net) {
  const cred = [], debt = [];
  for (const [email, v] of Object.entries(net)) {
    if (v > 0) cred.push({ email, v });
    else if (v < 0) debt.push({ email, v: -v });
  }
  cred.sort((a, b) => b.v - a.v || a.email.localeCompare(b.email));
  debt.sort((a, b) => b.v - a.v || a.email.localeCompare(b.email));
  const out = [];
  let i = 0, j = 0;
  while (i < cred.length && j < debt.length) {
    const pay = Math.min(cred[i].v, debt[j].v);
    if (pay > 0) out.push({ from: debt[j].email, to: cred[i].email, amount: pay });
    cred[i].v -= pay; debt[j].v -= pay;
    if (cred[i].v === 0) i++;
    if (debt[j].v === 0) j++;
  }
  return out;
}

export function totalsByCategory(expenses) {
  const by = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  for (const x of expenses) by[x.category] = (by[x.category] || 0) + x.amount;
  return by;
}