import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { injectSEOTags } from "./seo";

const app = express();

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

// SEO injection middleware - intercepts HTML responses and injects meta tags
app.use((req, res, next) => {
  // Only intercept non-API HTML requests
  if (req.path.startsWith("/api") || req.path.startsWith("/@") || req.path.includes(".")) {
    return next();
  }

  const originalEnd = res.end;
  let chunks: Buffer[] = [];

  res.end = function(chunk?: any, encoding?: any, callback?: any): Response {
    if (chunk) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    
    const body = Buffer.concat(chunks).toString('utf8');
    
    // Only process HTML responses with our placeholders
    if (body.includes('__SITE_TITLE__') || body.includes('__META_DESCRIPTION__')) {
      injectSEOTags(body).then(injectedBody => {
        res.setHeader('Content-Length', Buffer.byteLength(injectedBody));
        originalEnd.call(res, injectedBody, 'utf8');
      }).catch(() => {
        originalEnd.call(res, body, 'utf8');
      });
      return res;
    }
    
    return originalEnd.call(res, chunk, encoding, callback);
  } as any;

  // Intercept write to capture chunks
  const originalWrite = res.write;
  res.write = function(chunk: any, encoding?: any, callback?: any): boolean {
    if (chunk) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return true;
  } as any;

  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
