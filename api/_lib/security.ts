import type { VercelRequest } from '@vercel/node';

const RATE_LIMIT_WINDOW_SECONDS = 600; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const MIN_FILL_TIME_MS = 2000;

interface MemoryRateEntry {
  count: number;
  resetAt: number;
}

const memoryStore = new Map<string, MemoryRateEntry>();
let warnedMemoryFallback = false;

export function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  return '127.0.0.1';
}

export function isBotFillTime(
  formStartedAt: number,
  nowMs: number = Date.now()
): boolean {
  const elapsed = nowMs - formStartedAt;
  return elapsed < MIN_FILL_TIME_MS || elapsed > 24 * 60 * 60 * 1000;
}

export async function checkRateLimit(
  ip: string,
  scope: string
): Promise<{ allowed: boolean; remaining: number }> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const bucketKey = `ratelimit:${scope}:${ip}`;

  if (redisUrl && redisToken) {
    try {
      const pipelineRes = await fetch(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', bucketKey],
          ['EXPIRE', bucketKey, String(RATE_LIMIT_WINDOW_SECONDS), 'NX'],
        ]),
      });

      if (pipelineRes.ok) {
        const data = (await pipelineRes.json()) as Array<{ result?: number }>;
        const count = Number(data[0]?.result ?? 1);
        return {
          allowed: count <= RATE_LIMIT_MAX_REQUESTS,
          remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - count),
        };
      }
    } catch (err) {
      console.warn('Upstash rate limit check failed, using memory fallback:', err);
    }
  } else if (!warnedMemoryFallback) {
    warnedMemoryFallback = true;
    console.warn(
      'UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not configured; using best-effort in-memory rate limiting.'
    );
  }

  const now = Date.now();
  const existing = memoryStore.get(bucketKey);
  if (!existing || now > existing.resetAt) {
    memoryStore.set(bucketKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_SECONDS * 1000,
    });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1 };
  }

  existing.count += 1;
  return {
    allowed: existing.count <= RATE_LIMIT_MAX_REQUESTS,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - existing.count),
  };
}

export async function verifyTurnstileToken(
  token: string | undefined,
  ip: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return true;
  }
  if (!token) {
    return false;
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secret);
    formData.append('response', token);
    formData.append('remoteip', ip);

    const verifyRes = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
      }
    );

    if (!verifyRes.ok) return false;
    const payload = (await verifyRes.json()) as { success?: boolean };
    return Boolean(payload.success);
  } catch {
    return false;
  }
}

export async function generateReferenceNumber(prefix = 'MAI'): Promise<string> {
  const year = new Date().getUTCFullYear();
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (redisUrl && redisToken) {
    try {
      const counterKey = `seq:${prefix}:${year}`;
      const res = await fetch(`${redisUrl}/incr/${encodeURIComponent(counterKey)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${redisToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: number };
        const seq = Number(data.result ?? 1);
        return `${prefix}-${year}-${String(seq).padStart(4, '0')}`;
      }
    } catch {
      // Fallback below
    }
  }

  const randomCode = String(Math.floor(1000 + Math.random() * 9000));
  return `${prefix}-${year}-${randomCode}`;
}

export function resetMemoryRateLimiterForTests(): void {
  memoryStore.clear();
}
