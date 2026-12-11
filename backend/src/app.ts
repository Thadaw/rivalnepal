import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { config, STOREFRONT_ORIGINS } from "./shared/config";
import { AppError } from "./shared/errors";
import { csrfGuard, errorHandler } from "./shared/middleware";
import { adminApiRouter, publicApiRouter } from "./modules";

export const app = express();
app.set("trust proxy", 1); // needed behind Render/Railway so rate limits see the real IP
app.use(helmet());
const allowedOrigins = [...new Set([...config.CLIENT_ORIGIN, ...STOREFRONT_ORIGINS])];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "2mb" })); // payment screenshots arrive as base64
app.use(cookieParser());
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: true, legacyHeaders: false }));
app.use(csrfGuard);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.get("/", (_req, res) => {
  const uptime = Math.floor(process.uptime());
  res.status(200).send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Rival Nepal API — Status</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #f6f7f9; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { background: #fff; border-radius: 12px; padding: 40px 48px; box-shadow: 0 2px 12px rgba(0,0,0,.08); text-align: center; max-width: 440px; }
    .dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: #16a34a; margin-right: 8px; }
    h1 { font-size: 22px; margin: 0 0 8px; }
    p { color: #555; margin: 6px 0; font-size: 15px; }
    a { color: #2563eb; font-size: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <h1><span class="dot"></span>Backend is running</h1>
    <p>Rival Nepal API is up and responding with no errors.</p>
    <p>Status: <strong>200 OK</strong> &middot; Uptime: ${uptime}s</p>
    <a href="/api/health">/api/health</a>
  </div>
</body>
</html>`);
});
app.use("/api/admin", adminApiRouter);
app.use("/api", publicApiRouter);

app.use((_req, _res, next) => next(new AppError(404, "Not found")));
app.use(errorHandler);
