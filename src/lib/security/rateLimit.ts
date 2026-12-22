/**
 * Simple in-memory limiter for the single-instance MVP.
 * Use shared Redis or Supabase storage for many app instances.
 */

const ipBuckets = new Map<string, number[]>();

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;
let lastCleanup = Date.now();

function cleanupExpiredBuckets(now: number) {
  if (now - lastCleanup < WINDOW_MS) return;
  lastCleanup = now;

  for (const [ip, timestamps] of ipBuckets) {
    if (timestamps.every((timestamp) => now - timestamp >= WINDOW_MS)) {
      ipBuckets.delete(ip);
    }
  }
}

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  cleanupExpiredBuckets(now);
  const timestamps = (ipBuckets.get(ip) ?? []).filter((ts) => now - ts < WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    ipBuckets.set(ip, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  ipBuckets.set(ip, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

// Gemini ka daily budget
let trackedDate = new Date().toISOString().slice(0, 10);
let trackedSpendUsd = 0;

function resetIfNewDay() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== trackedDate) {
    trackedDate = today;
    trackedSpendUsd = 0;
  }
}

export function getDailyCapUsd(): number {
  const parsed = Number(process.env.GEMINI_DAILY_CAP_USD);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
}

export function canSpendGemini(): boolean {
  resetIfNewDay();
  return trackedSpendUsd < getDailyCapUsd();
}

export function recordGeminiSpend(estimatedUsd: number) {
  resetIfNewDay();
  trackedSpendUsd += Math.max(0, estimatedUsd);
}
