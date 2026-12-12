import express from "express";
import request from "supertest";
import { describe, it, expect } from "vitest";
import { uploadSingle } from "./upload";
import { decodeOriginalName } from "../controllers/documentHelpers";

// Exercises multer itself (no DB), so a multer upgrade that changes buffering,
// size limits or filename decoding fails here instead of in production.
const app = express();
app.post("/u", uploadSingle("file"), (req, res) => {
  res.json({ size: req.file?.buffer.length, name: decodeOriginalName(req.file!.originalname) });
});

describe("uploadSingle", () => {
  it("buffers the file and keeps a Hebrew filename recoverable", async () => {
    const res = await request(app).post("/u").attach("file", Buffer.from("%PDF-1.4 test"), "תלוש שכר.pdf");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ size: 13, name: "תלוש שכר.pdf" });
  });

  it("rejects a file over 10MB with a 400 JSON error", async () => {
    const res = await request(app).post("/u").attach("file", Buffer.alloc(10 * 1024 * 1024 + 1), "big.pdf");
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  it("rejects an unexpected field with a 400 JSON error", async () => {
    const res = await request(app).post("/u").attach("other", Buffer.from("x"), "a.pdf");
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });
});
