import { Request, Response, NextFunction } from "express";
import { API_MESSAGES } from "../constants/messages";

// Unknown API route: a JSON 404 instead of Express' HTML "Cannot GET" page,
// which also echoed the requested path back to the caller.
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: API_MESSAGES.notFound });
}

// Last-resort error handler. Without it, Express' default handler answers in
// HTML and includes the stack trace whenever NODE_ENV isn't "production" -
// which leaks file paths and library versions. body-parser errors carry a
// status (400 malformed JSON, 413 too large) and get a matching Hebrew message.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // Express identifies error middleware by its 4-argument signature.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const { status, type } = (err ?? {}) as { status?: number; type?: string };
  if (type === "entity.parse.failed") {
    res.status(400).json({ error: API_MESSAGES.malformedJson });
    return;
  }
  if (type === "entity.too.large") {
    res.status(413).json({ error: API_MESSAGES.payloadTooLarge });
    return;
  }
  console.error("[app] unhandled error:", err);
  const code = typeof status === "number" && status >= 400 && status < 600 ? status : 500;
  res.status(code).json({ error: API_MESSAGES.internalError });
}
