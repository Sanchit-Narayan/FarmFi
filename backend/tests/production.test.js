/*
|--------------------------------------------------------------------------
| PRODUCTION SETUP TESTS
|--------------------------------------------------------------------------
| Serving the React build, health check, security headers, secure cookies,
| rate limiting, the first admin account and the seed's safety checks.
*/
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import session from "express-session";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import { createApp } from "../app.js";
import { isLocalMongoUri } from "../config/database.js";
import { ensureAdmin } from "../services/adminAccount.js";
import User from "../models/User.js";

const run = promisify(execFile);
const SEED = fileURLToPath(new URL("../seed.js", import.meta.url));

const appWith = (options = {}) =>
  createApp({
    sessionSecret: "test-secret",
    sessionStore: new session.MemoryStore(),
    clientOrigin: "http://localhost:5173",
    ...options
  });

/* ------------------------------------------------------------------ */
/* These need no database                                              */
/* ------------------------------------------------------------------ */

describe("seed safety", () => {
  test("recognises local and hosted connection strings", () => {
    assert.equal(isLocalMongoUri("mongodb://127.0.0.1:27017/farmfi"), true);
    assert.equal(isLocalMongoUri("mongodb://localhost/farmfi"), true);
    assert.equal(isLocalMongoUri("mongodb://user:pw@localhost:27017/farmfi?authSource=admin"), true);
    assert.equal(isLocalMongoUri("mongodb+srv://u:p@farmfi.abc.mongodb.net/farmfi"), false);
    assert.equal(isLocalMongoUri("mongodb://db.example.com:27017/farmfi"), false);
    assert.equal(isLocalMongoUri("mongodb://localhost:27017,db.example.com:27017/farmfi"), false);
    assert.equal(isLocalMongoUri(""), false);
  });

  const seedWith = (env, ...args) =>
    run(process.execPath, [SEED, ...args], { env: { ...process.env, ...env } });

  test("the seed refuses to run in production", async () => {
    await assert.rejects(
      seedWith({ NODE_ENV: "production", MONGO_URI: "mongodb://127.0.0.1:1/farmfi" }),
      /never runs with NODE_ENV=production/
    );
  });

  test("the seed refuses a hosted database", async () => {
    await assert.rejects(
      seedWith({ NODE_ENV: "development", MONGO_URI: "mongodb+srv://u:p@farmfi.abc.mongodb.net/farmfi" }),
      /hosted database/
    );
  });
});

describe("serving the React build", () => {
  let dir;
  let app;

  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "farmfi-dist-"));
    fs.mkdirSync(path.join(dir, "assets"));
    fs.writeFileSync(path.join(dir, "index.html"), "<!doctype html><title>FarmFi</title><div id=root></div>");
    fs.writeFileSync(path.join(dir, "assets", "index-abc123.js"), "console.log('farmfi')");
    app = appWith({ clientDir: dir });
  });

  after(() => fs.rmSync(dir, { recursive: true, force: true }));

  test("the home page is the React app", async () => {
    const res = await request(app).get("/");
    assert.equal(res.status, 200);
    assert.match(res.text, /<title>FarmFi<\/title>/);
  });

  test("refreshing an inner page still loads the React app", async () => {
    const res = await request(app).get("/farmer-dashboard");
    assert.equal(res.status, 200);
    assert.match(res.text, /id=root/);
    assert.equal(res.headers["cache-control"], "no-cache");
  });

  test("built assets are cached for a long time", async () => {
    const res = await request(app).get("/assets/index-abc123.js");
    assert.equal(res.status, 200);
    assert.match(res.headers["cache-control"], /immutable/);
  });

  test("unknown API routes are still JSON 404s", async () => {
    const res = await request(app).get("/api/nothing-here");
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  test("responses carry security headers", async () => {
    const res = await request(app).get("/");
    assert.match(res.headers["content-security-policy"], /default-src 'self'/);
    assert.equal(res.headers["x-content-type-options"], "nosniff");
  });
});

/* ------------------------------------------------------------------ */
/* These run against an in-memory MongoDB                              */
/* ------------------------------------------------------------------ */

describe("with a database", () => {
  let mongo;

  before(async () => {
    mongo = await MongoMemoryServer.create();
  });

  after(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });

  test("health check reports the database connection", async () => {
    const app = appWith();
    assert.equal((await request(app).get("/api/health")).status, 503);
    await mongoose.connect(mongo.getUri());
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.database, "connected");
  });

  test("behind an HTTPS proxy the session cookie is Secure and SameSite=Lax", async () => {
    const app = appWith({ behindProxy: true, secureCookies: true });
    const res = await request(app)
      .post("/api/auth/register")
      .set("X-Forwarded-Proto", "https")
      .send({ username: "cookiefarmer", password: "secret123", role: "Farmer", fullName: "Cookie Test", email: "cookie@test.in", phone: "9000000000" });
    assert.equal(res.status, 201, res.body.message);
    const cookie = res.headers["set-cookie"].join(";");
    assert.match(cookie, /Secure/);
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
  });

  test("repeated wrong passwords are rate limited", async () => {
    const app = appWith();
    let last;
    for (let i = 0; i < 11; i += 1) {
      last = await request(app).post("/api/auth/login").send({ username: "cookiefarmer", password: "wrong-password" });
    }
    assert.equal(last.status, 429);
    assert.match(last.body.message, /Too many login attempts/);
  });

  test("the first admin is created once and never overwritten", async () => {
    const first = await ensureAdmin({ username: "owner", password: "a-long-password" });
    assert.equal(first.status, "created");
    const hash = (await User.findOne({ username: "owner" })).password;

    const again = await ensureAdmin({ username: "owner", password: "another-password" });
    assert.equal(again.status, "exists");
    assert.equal((await User.findOne({ username: "owner" })).password, hash);

    const res = await request(appWith()).post("/api/auth/login").send({ username: "owner", password: "a-long-password" });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.role, "Admin");
  });

  test("admin bootstrap refuses weak passwords and other people's usernames", async () => {
    assert.equal((await ensureAdmin({ username: "boss", password: "short" })).status, "refused");
    assert.equal((await ensureAdmin({ username: "cookiefarmer", password: "a-long-password" })).status, "refused");
    assert.equal((await User.findOne({ username: "cookiefarmer" })).role, "Farmer");
    assert.equal((await ensureAdmin({})).status, "skipped");
  });
});
