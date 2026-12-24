import { createHash } from 'node:crypto';
import type { IncrementResponse, Options, Store } from 'express-rate-limit';

import { prisma } from './prisma';

export class PrismaRateLimitStore implements Store {
  prefix: string;
  private windowMs = 60 * 1000;

  constructor(prefix: string) {
    this.prefix = prefix;
  }

  init(options: Options) {
    this.windowMs = options.windowMs;
  }

  async increment(key: string): Promise<IncrementResponse> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.windowMs);

    const [row] = await prisma.$queryRaw<{ hits: number; expiresAt: Date }[]>`
      INSERT INTO "RateLimit" ("key", "hits", "expiresAt")
      VALUES (${this.getStoredKey(key)}, 1, ${expiresAt})
      ON CONFLICT ("key") DO UPDATE SET
        "hits" = CASE
          WHEN "RateLimit"."expiresAt" <= ${now} THEN 1
          ELSE "RateLimit"."hits" + 1
        END,
        "expiresAt" = CASE
          WHEN "RateLimit"."expiresAt" <= ${now} THEN ${expiresAt}
          ELSE "RateLimit"."expiresAt"
        END
      RETURNING "hits", "expiresAt"
    `;

    return { totalHits: row.hits, resetTime: row.expiresAt };
  }

  async decrement(key: string) {
    await prisma.rateLimit.updateMany({
      where: { key: this.getStoredKey(key), hits: { gt: 0 } },
      data: { hits: { decrement: 1 } },
    });
  }

  async resetKey(key: string) {
    await prisma.rateLimit.deleteMany({
      where: { key: this.getStoredKey(key) },
    });
  }

  private getStoredKey(key: string) {
    const hash = createHash('sha256').update(key).digest('hex');

    return `${this.prefix}:${hash}`;
  }
}
