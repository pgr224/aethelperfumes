/**
 * Simple in-memory rate limiter for API routes.
 * Not suitable for multi-instance deployments — use Redis-backed
 * rate limiting (e.g. @upstash/ratelimit) in production clusters.
 */

const rateLimitMap = new Map();

// Clean up stale entries every 5 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitMap) {
        if (now - entry.windowStart > 60000) {
            rateLimitMap.delete(key);
        }
    }
}, 300000);

/**
 * @param {string} identifier - Unique key (IP, session, etc.)
 * @param {number} limit - Max requests per window
 * @param {number} windowMs - Time window in milliseconds
 * @returns {{ allowed: boolean, remaining: number }}
 */
export function rateLimit(identifier, limit = 30, windowMs = 60000) {
    const now = Date.now();
    const entry = rateLimitMap.get(identifier);

    if (!entry || now - entry.windowStart > windowMs) {
        rateLimitMap.set(identifier, { count: 1, windowStart: now });
        return { allowed: true, remaining: limit - 1 };
    }

    entry.count++;
    if (entry.count > limit) {
        return { allowed: false, remaining: 0 };
    }

    return { allowed: true, remaining: limit - entry.count };
}
