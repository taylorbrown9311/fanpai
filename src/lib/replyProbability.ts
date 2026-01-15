export type ReplyProbabilityInput = {
  followers: number;
  isBlueVerified: boolean;
  isFemale: boolean;
  hour: number;
  isWeekend: boolean;
};

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function calculateCzReplyProbability(input: ReplyProbabilityInput) {
  const followers = Number.isFinite(input.followers)
    ? Math.max(0, input.followers)
    : 0;
  const hour = Number.isFinite(input.hour)
    ? Math.max(0, Math.min(23, Math.floor(input.hour)))
    : 0;

  const logF = Math.log10(followers + 1);
  const vVal = input.isBlueVerified ? 1 : 0;
  const fVal = input.isFemale ? 1 : 0;

  const rng = mulberry32(hour);
  const noise = rng() - 0.5;

  const z = -8.6 + 1.29 * vVal + 1.11 * logF + 0.5 * fVal + noise;
  let p = 1 / (1 + Math.exp(-z));
  if (input.isWeekend) p *= 0.5;
  p *= 0.1;

  if (!Number.isFinite(p)) p = 0;
  p = Math.max(0, Math.min(1, p));
  return { probability: p, z, noise, hour };
}
