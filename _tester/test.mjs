import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "./worker.mjs";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("schema.sql", import.meta.url), "utf8"));
const alerts = [];
const env = {
  ALERT: { send: async (m) => alerts.push(m) },
  ALERT_TO: "owner@example.com",
  LIMITER: { limit: () => ({ success: true }) },
  DB: {
    prepare: (sql) => ({
      bind: (...args) => ({
        run() {
          const { changes } = db.prepare(sql).run(...args);
          return { success: true, meta: { changes } };
        },
      }),
    }),
  },
};
const origin = "https://breathestrong.com.au";
const base = {
  firstName: "Demo",
  email: "test@example.com",
  platform: "Android",
  consent: true,
  watch: "Garmin",
  watchModel: "245 Music",
  interest: "Yes",
};
function post(changes = {}, bindings = env, source = origin) {
  return worker.fetch(
    new Request(origin + "/api/testers", {
      method: "POST",
      headers: { origin: source, "Content-Type": "application/json" },
      body: JSON.stringify({ ...base, ...changes }),
    }),
    bindings,
  );
}
test("one row per email and platform, wearable details conditional", async () => {
  assert.deepEqual(await (await post()).json(), { accepted: true });
  await post({ email: "TEST@example.com", firstName: "Replacement" });
  await post({ watch: "none", platform: "iPhone" });
  assert.deepEqual(
    db
      .prepare(
        "SELECT first_name,watch_model,watch_interest FROM applications ORDER BY id",
      )
      .all()
      .map(Object.values),
    [
      ["Demo", "245 Music", "Yes"],
      ["Demo", null, null],
    ],
  );
  // One alert per new application, none for the repeat.
  assert.equal(alerts.length, 2);
  assert.equal(alerts[0].to, "owner@example.com");
  assert.equal(alerts[0].replyTo, "test@example.com");
  assert.match(alerts[0].text, /Watch: Garmin, 245 Music/);
  assert.match(alerts[1].text, /Watch: No watch/);
});
test("a failed alert does not fail the application", async () => {
  const broken = {
    ...env,
    ALERT: {
      send: async () => {
        throw Error("mail down");
      },
    },
  };
  assert.equal((await post({ email: "other@example.com" }, broken)).status, 200);
});
test("invalid and oversized inputs", async () => {
  for (const input of [
    { consent: false },
    { watch: "Other" },
    { firstName: " " },
    { website: "spam" },
    { platform: "Unknown" },
    { email: "bad" },
    { phoneModel: "x".repeat(81) },
  ])
    assert.equal((await post(input)).status, 400);
  assert.equal((await post({ extra: "x".repeat(5000) })).status, 413);
});
test("private, rate limited, fails closed", async () => {
  assert.equal(
    (await worker.fetch(new Request(origin + "/api/testers"), env)).status,
    405,
  );
  assert.equal((await post({}, env, "https://example.com")).status, 403);
  assert.equal(
    (await post({}, { LIMITER: { limit: () => ({ success: false }) } })).status,
    429,
  );
  assert.equal((await post({}, { LIMITER: env.LIMITER })).status, 503);
  assert.equal(alerts.length, 2);
});
