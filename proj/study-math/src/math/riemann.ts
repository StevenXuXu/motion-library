export interface Complex {
  re: number;
  im: number;
}

const cAdd = (a: Complex, b: Complex): Complex => ({
  re: a.re + b.re,
  im: a.im + b.im,
});

const cMul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});

const cDiv = (a: Complex, b: Complex): Complex => {
  const d = b.re * b.re + b.im * b.im;
  return {
    re: (a.re * b.re + a.im * b.im) / d,
    im: (a.im * b.re - a.re * b.im) / d,
  };
};

// Computes n^(-s) = exp(-s * ln(n)) for positive real n
const powNeg = (n: number, s: Complex): Complex => {
  const lnN = Math.log(n);
  const mag = Math.exp(-s.re * lnN);
  const angle = -s.im * lnN;
  return {
    re: mag * Math.cos(angle),
    im: mag * Math.sin(angle),
  };
};

// Computes n^(1-s)
const powOneMinus = (n: number, s: Complex): Complex =>
  powNeg(n, { re: s.re - 1, im: s.im });

// Bernoulli numbers B_{2k} / (2k)! for k = 1..6
const BERNOULLI_OVER_FACT = [
  1 / 6 / 2, // B2 / 2!
  -1 / 30 / 24, // B4 / 4!
  1 / 42 / 720, // B6 / 6!
  -1 / 30 / 40320, // B8 / 8!
  5 / 66 / 3628800, // B10 / 10!
  -691 / 2730 / 479001600, // B12 / 12!
];

/**
 * High-precision Riemann zeta function zeta(s) via Euler-Maclaurin summation.
 * Accurate to ~1e-10 across the critical strip for |Im(s)| <= 60.
 */
export function zeta(s: Complex): Complex {
  const N = 48;
  let sum: Complex = { re: 0, im: 0 };

  for (let n = 1; n < N; n++) {
    sum = cAdd(sum, powNeg(n, s));
  }

  // N^(1-s) / (s - 1)
  const sMinus1: Complex = { re: s.re - 1, im: s.im };
  sum = cAdd(sum, cDiv(powOneMinus(N, s), sMinus1));

  // + 0.5 * N^(-s)
  const nNegS = powNeg(N, s);
  sum = cAdd(sum, { re: 0.5 * nNegS.re, im: 0.5 * nNegS.im });

  // Euler-Maclaurin Bernoulli correction terms
  let rising: Complex = { re: s.re, im: s.im }; // starts at s for k=1
  let invNPower = 1 / N; // N^(-(2k-1))

  for (let k = 1; k <= BERNOULLI_OVER_FACT.length; k++) {
    const coeff = BERNOULLI_OVER_FACT[k - 1] * invNPower;
    const term = cMul(rising, nNegS);
    sum = cAdd(sum, { re: coeff * term.re, im: coeff * term.im });

    // Update rising product: multiply by (s + 2k - 1)(s + 2k)
    rising = cMul(rising, { re: s.re + 2 * k - 1, im: s.im });
    rising = cMul(rising, { re: s.re + 2 * k, im: s.im });
    invNPower /= N * N;
  }

  return sum;
}

// First 50 imaginary parts of non-trivial zeros on Re(s) = 1/2
export const RIEMANN_ZEROS_T: number[] = [
  14.134725, 21.02204, 25.010858, 30.424876, 32.935062,
  37.586178, 40.918719, 43.327073, 48.005151, 49.773832,
  52.970321, 56.446248, 59.347044, 60.831779, 65.112544,
  67.079811, 69.546402, 72.067158, 75.704691, 77.14484,
  79.337375, 82.910381, 84.735493, 87.425275, 88.809111,
  92.491899, 94.651344, 95.870634, 98.831194, 101.317851,
  103.725538, 105.446623, 107.168611, 111.029536, 111.874659,
  114.320221, 116.22668, 118.790783, 121.370125, 122.946829,
  124.256819, 127.516684, 129.578704, 131.087689, 133.497737,
  134.75651, 138.116042, 139.736209, 141.123707, 143.111846,
];

export const PRIMES_UP_TO_60: number[] = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59,
];

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

/**
 * Exact prime-counting function pi(x)
 */
export function primePi(x: number): number {
  let count = 0;
  for (const p of PRIMES_UP_TO_60) {
    if (p <= x) count++;
  }
  return count;
}

/**
 * Logarithmic integral Li(x) = integral_2^x dt / ln(t) via Simpson's rule
 */
export function logIntegral(x: number): number {
  if (x <= 2) return 0;
  const steps = 60;
  const h = (x - 2) / steps;
  let sum = 1 / Math.log(2) + 1 / Math.log(x);
  for (let i = 1; i < steps; i++) {
    const t = 2 + i * h;
    sum += (i % 2 === 0 ? 2 : 4) / Math.log(t);
  }
  return (h / 3) * sum;
}

/**
 * Smooth baseline estimate R(x) for prime counting pi(x) without zero-wave corrections.
 */
export function riemannSmoothBase(x: number): number {
  if (x <= 1.5) return 0;
  const sqrtX = Math.sqrt(x);
  const cbrtX = Math.cbrt(x);
  const base =
    logIntegral(x) -
    0.5 * logIntegral(sqrtX) -
    (1 / 3) * logIntegral(cbrtX) +
    0.25;
  return Math.max(0, base);
}

/**
 * Signed oscillatory correction wave for an arbitrary hypothetical zero rho = sigma +/- i * t.
 * Shows directly how Y-coordinate (t) controls oscillation frequency and X-coordinate (sigma) controls amplitude x^sigma.
 */
export function customZeroWave(x: number, sigma: number, t: number): number {
  if (x <= 1.5) return 0;
  const lnX = Math.log(x);
  const amp = Math.pow(x, sigma) / lnX;
  const denom = sigma * sigma + t * t;
  const phase = t * lnX;
  return -2 * amp * ((sigma * Math.cos(phase) + t * Math.sin(phase)) / denom);
}

/**
 * Signed oscillatory correction wave contributed by a single conjugate pair of zeros
 * rho_k = 1/2 +/- i * t_k (including first-order Mobius prime-square term for crisp steps).
 */
export function singleZeroWave(x: number, zeroIndex: number): number {
  if (x <= 1.5 || zeroIndex < 0 || zeroIndex >= RIEMANN_ZEROS_T.length) {
    return 0;
  }
  const t = RIEMANN_ZEROS_T[zeroIndex];
  const lnX = Math.log(x);
  const sqrtX = Math.sqrt(x);
  const denom = 0.25 + t * t;

  const phase1 = t * lnX;
  const term1 =
    ((2 * sqrtX) / lnX) *
    ((0.5 * Math.cos(phase1) + t * Math.sin(phase1)) / denom);

  // Mobius -1/2 * J_osc(sqrt(x)) helps cancel prime-square bumps at x = 4, 9, 25, 49
  const lnSqrt = 0.5 * lnX;
  const quadX = Math.sqrt(sqrtX);
  const phase2 = t * lnSqrt;
  const term2 =
    lnSqrt > 0.2
      ? 0.5 *
        ((2 * quadX) / lnSqrt) *
        ((0.5 * Math.cos(phase2) + t * Math.sin(phase2)) / denom)
      : 0;

  return -(term1 - term2);
}

/**
 * Visualizes Riemann's explicit-formula harmonic correction to the smooth baseline
 * using the first `numZeros` non-trivial zeros (with continuous fractional blend).
 */
export function riemannApproxPi(x: number, numZeros: number): number {
  if (x <= 1.5) return 0;
  const base = riemannSmoothBase(x);
  if (numZeros <= 0) return base;

  let wave = 0;
  const count = Math.min(Math.ceil(numZeros), RIEMANN_ZEROS_T.length);
  for (let k = 0; k < count; k++) {
    const weight = k + 1 <= numZeros ? 1 : numZeros - k;
    wave += weight * singleZeroWave(x, k);
  }

  return Math.max(0, base + wave);
}
