import type { Request, Response, NextFunction } from "express";
import redisClient from "./redisClient.js";

const MAX_TOKEN = 10;
const REFILL_RATE = 1;

interface RateLimitData {
  tokens: number;
  lastRefill: number;
}

export const rateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const userId = req.ip;
  const key = `rate_limit:${userId}`;

  try {
    let data = await redisClient.get(key);
    let tokens = MAX_TOKEN;
    let lastRefill = Date.now();

    if(data) {
        const parsed: RateLimitData = JSON.parse(data);
        tokens = parsed.tokens;
        lastRefill = parsed.lastRefill;
    }

    const now = Date.now();
    const elapsed = (now - lastRefill)/1000;

    tokens = Math.min(MAX_TOKEN, Math.floor(tokens + elapsed * REFILL_RATE));

    if(tokens < 1) {
        res.status(429).json({
            "message": "Too many requests!! please try later."
        });
    }

    tokens -= 1;

    await redisClient.set(
        key,
        JSON.stringify({
            tokens,
            lastRefill: now,

        }),
        {
            expiration: {
                type: "EX",
                value: 60
            }
        }
    )

    next();

  } catch (error) {
    console.error(error);
    next();
  }
};
