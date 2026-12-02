import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { randomUUID } from "crypto";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../app";
import { ClientModel } from "../models/Client";
import { GuestUserModel } from "../models/GuestUser";
import { getJwtVersion } from "../config/auth";
import { GUEST_LIMITS } from "../constants/guest";
import { API_MESSAGES, CLIENT_MESSAGES, GUEST_MESSAGES } from "../constants/messages";
import { CLIENT_FIELD_LIMITS } from "./clients";

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri("kay-hardening-test"));
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await ClientModel.deleteMany({});
  await GuestUserModel.deleteMany({});
});

const auth = (username: string, isGuest = false) => ({
  Authorization: `Bearer ${jwt.sign(
    { username, isGuest, v: getJwtVersion() },
    process.env.JWT_SECRET as string
  )}`,
});

const PDF = Buffer.from("%PDF-1.4\n%fake test pdf\n");

async function seedGuest(usage: Record<string, { count: number; windowStart: Date }> = {}) {
  const id = `guest_${randomUUID()}`;
  await GuestUserModel.create({ id, expiresAt: new Date(Date.now() + GUEST_LIMITS.ttlMs), usage });
  return id;
}

describe("API error responses", () => {
  it("answers unknown routes with a JSON 404", async () => {
    const res = await request(app).get("/api/does-not-exist").set(auth("testuser"));
    expect(res.status).toBe(404);
    expect(res.body.error).toBe(API_MESSAGES.notFound);
  });

  it("answers malformed JSON with a JSON 400 and no stack trace", async () => {
    const res = await request(app)
      .post("/api/login")
      .set("Content-Type", "application/json")
      .send("{not json");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(API_MESSAGES.malformedJson);
    expect(res.text).not.toMatch(/at .*\.js/);
  });
});

describe("client field limits", () => {
  it("rejects a create with an oversized notes field", async () => {
    const res = await request(app)
      .post("/api/clients")
      .set(auth("testuser"))
      .send({ name: "לקוח", phone: "050", notes: "x".repeat(CLIENT_FIELD_LIMITS.notes + 1) });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(CLIENT_MESSAGES.fieldTooLong);
  });

  it("refuses to blank a required field on update", async () => {
    const id = randomUUID();
    await ClientModel.create({ id, userId: "testuser", name: "לקוח", phone: "050", documents: [] });
    const res = await request(app).patch(`/api/clients/${id}`).set(auth("testuser")).send({ name: "  " });
    expect(res.status).toBe(400);
    expect((await ClientModel.findOne({ id }))?.name).toBe("לקוח");
  });
});

describe("upload ordering", () => {
  it("404s on a foreign client before anything is written to storage", async () => {
    // R2 is unreachable in tests (MSW blocks it): reaching storage would 500.
    const id = randomUUID();
    await ClientModel.create({ id, userId: "otheruser", name: "זר", phone: "050", documents: [] });
    const res = await request(app)
      .post(`/api/upload/${id}`)
      .set(auth("testuser"))
      .attach("file", PDF, "doc.pdf");
    expect(res.status).toBe(404);
  });
});

describe("guest cost caps", () => {
  it("blocks uploads once the lifetime upload quota is spent, even with no documents left", async () => {
    const guestId = await seedGuest({ upload: { count: GUEST_LIMITS.uploads, windowStart: new Date() } });
    const id = randomUUID();
    await ClientModel.create({ id, userId: guestId, name: "לקוח", phone: "050", documents: [] });
    const res = await request(app)
      .post(`/api/upload/${id}`)
      .set(auth(guestId, true))
      .attach("file", PDF, "doc.pdf");
    expect(res.status).toBe(429);
    expect(res.body.error).toBe(GUEST_MESSAGES.uploadCapReached);
  });

  it("refunds the upload unit when the target client does not exist", async () => {
    const guestId = await seedGuest();
    const res = await request(app)
      .post(`/api/upload/${randomUUID()}`)
      .set(auth(guestId, true))
      .attach("file", PDF, "doc.pdf");
    expect(res.status).toBe(404);
    const guest = await GuestUserModel.findOne({ id: guestId });
    expect(guest?.usage.upload.count).toBe(0);
  });

  it("caps document validation runs for guests", async () => {
    const guestId = await seedGuest({
      validation: { count: GUEST_LIMITS.validationsPerWindow, windowStart: new Date() },
    });
    const res = await request(app).get(`/api/validation/${randomUUID()}`).set(auth(guestId, true));
    expect(res.status).toBe(429);
    expect(res.body.error).toBe(GUEST_MESSAGES.validationCapReached);
    // Machine-readable marker so the client can tell this from a rate limit.
    expect(res.body.code).toBe("guest_quota_exhausted");
  });

  it("does not charge a validation unit when there are no rules to check", async () => {
    const guestId = await seedGuest();
    const id = randomUUID();
    await ClientModel.create({ id, userId: guestId, name: "לקוח", phone: "050", documents: [] });
    const res = await request(app).get(`/api/validation/${id}`).set(auth(guestId, true));
    expect(res.status).toBe(200);
    expect(res.body.skipped).toBe(true);
    const guest = await GuestUserModel.findOne({ id: guestId });
    expect(guest?.usage.validation.count).toBe(0);
  });
});
