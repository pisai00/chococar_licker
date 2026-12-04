export function formatNum(n) {
  const num = Math.floor(n);
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + "M";
  return num.toLocaleString("zh-TW");
}

export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
