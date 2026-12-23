import type { Request } from "express";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";

// On Lambda, serverless-http overwrites req.ip with the calling CloudFront
// server's address, which many unrelated visitors share. req.ips still respects
// "trust proxy", so its first entry is the real visitor. It's empty when there's
// no proxy (local development), where req.ip is correct.
const keyGenerator = (req: Request) => ipKeyGenerator(req.ips[0] ?? req.ip ?? "unknown");

// General API rate limiter. Each page load makes 2-4 requests and each saved
// record at least 2, so entering a stack of donations needs plenty of headroom.
export const apiLimiter = rateLimit({
  keyGenerator,
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs
  message: { error: "Too many requests from this IP, please try again later." },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Strict limiter for authentication routes - 5 requests per 15 minutes
export const authLimiter = rateLimit({
  keyGenerator,
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login/register attempts per windowMs
  message: { error: "Too many authentication attempts, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Limits how many emails one visitor can trigger. authLimiter ignores successful
// requests, so on its own it wouldn't stop someone flooding an inbox.
export const emailLimiter = rateLimit({
  keyGenerator,
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: "Too many emails requested. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Moderate limiter for data modification - 50 requests per 15 minutes
export const modifyLimiter = rateLimit({
  keyGenerator,
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: "Too many modification requests, please slow down." },
  standardHeaders: true,
  legacyHeaders: false,
});
