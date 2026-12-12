import type { ErrorRequestHandler, Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { config } from "./config";
import { prisma } from "./db";
import { AppError } from "./errors";

export interface AuthPayload {
  sub: string;
  role: "ADMIN" | "CUSTOMER";
  /** Bumped on logout/password change so old cookies stop working server-side. */
  ver: number;
}
declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function readToken(req: Request): string | undefined {
  return req.cookies?.token;
}

/**
 * Verifies the JWT signature *and* that the token's version still matches the user
 * in the database. That second check is what makes logout/password-change revoke
 * previously issued cookies instead of leaving them valid until they expire.
 */
async function verifyToken(req: Request): Promise<AuthPayload> {
  const token = readToken(req);
  if (!token) throw new AppError(401, "Log in to continue");

  let payload: Partial<AuthPayload>;
  try {
    payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ["HS256"] }) as Partial<AuthPayload>;
  } catch {
    throw new AppError(401, "Your session has expired. Log in again.");
  }
  if (!payload.sub) throw new AppError(401, "Log in to continue");

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { role: true, tokenVersion: true },
  });
  if (!user || payload.ver !== user.tokenVersion || payload.role !== user.role)
    throw new AppError(401, "Your session has expired. Log in again.");

  return { sub: payload.sub, role: user.role, ver: user.tokenVersion };
}

export const requireAuth: RequestHandler = async (req, _res, next) => {
  req.user = await verifyToken(req);
  next();
};

export const requireAdmin: RequestHandler = async (req, _res, next) => {
  const payload = await verifyToken(req);
  if (payload.role !== "ADMIN") throw new AppError(403, "Only admins can do this");
  req.user = payload;
  next();
};

// Cookies are sent automatically, so require a header that a cross-site form cannot set.
export const csrfGuard: RequestHandler = (req, _res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.get("x-requested-with") !== "XMLHttpRequest") throw new AppError(403, "Request blocked");
  next();
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError)
    return res.status(400).json({ message: "Check the highlighted fields and try again", issues: err.flatten().fieldErrors });
  if (err instanceof AppError) return res.status(err.status).json({ message: err.message });
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return res.status(409).json({ message: "That value is already in use" });
    if (err.code === "P2003") return res.status(400).json({ message: "A referenced item does not exist" });
    if (err.code === "P2025") return res.status(404).json({ message: "Not found" });
  }
  // Body-parser and other client errors carry a 4xx status: surface it instead of
  // reporting a server fault (malformed JSON -> 400, payload too large -> 413).
  const status = (err as { status?: unknown })?.status ?? (err as { statusCode?: unknown })?.statusCode;
  if (typeof status === "number" && status >= 400 && status < 500)
    return res.status(status).json({
      message: status === 413 ? "That file is too large. Try a smaller image." : "We could not read that request. Check the data and try again.",
    });
  console.error(err);
  res.status(500).json({ message: "Something went wrong on our side. Try again in a moment." });
};
