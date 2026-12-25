/**
 * Saving, My documents, sign-out and account switching. Supabase is faked
 * inside the browser, so this needs no live project and no real account.
 *
 * Run: npm run build && npm start, then node scripts/verify-accounts.mjs
 */
import puppeteer from "puppeteer-core";
import { findBrowser } from "./browser.mjs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
let total = 0;
const check = (label, ok) => {
  total++;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
};

/* ---- fake Supabase ---- */
const db = { resumes: [], biodatas: [], events: [] };
let offline = false;
let nextId = 1;
const userFor = (email) => ({
  id: `00000000-0000-4000-8000-0000000000${email.startsWith("a") ? "0a" : "0b"}`,
  aud: "authenticated",
  role: "authenticated",
  email,
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
});
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const sessionFor = (email) => {
  const user = userFor(email);
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return {
    access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp, role: "authenticated" })}.c2ln`,
    token_type: "bearer",
    expires_in: 3600,
    expires_at: exp,
    refresh_token: "refresh",
    user,
  };
};

function respond(request) {
  const url = new URL(request.url());
  const headers = {
    "access-control-allow-origin": BASE,
    "access-control-allow-credentials": "true",
    "access-control-allow-headers": "*, authorization, apikey, content-type, prefer, accept-profile, content-profile, x-client-info, x-supabase-api-version",
    "access-control-allow-methods": "*, GET, POST, PATCH, DELETE",
    "content-type": "application/json",
  };
  const reply = (status, body) =>
    request.respond({ status, headers, body: body === undefined ? "" : JSON.stringify(body) });
  if (request.method() === "OPTIONS") return reply(200);
  if (offline) return request.abort("internetdisconnected");
  const body = request.postData() ? JSON.parse(request.postData()) : null;
  if (url.pathname.endsWith("/token")) return reply(200, sessionFor(body.email));
  if (url.pathname.includes("/auth/")) return reply(204);

  const table = url.pathname.split("/").pop();
  if (!db[table]) return reply(200, []);
  const auth = request.headers().authorization?.split(".")[1];
  const uid = JSON.parse(Buffer.from(auth, "base64url")).sub;
  const id = url.searchParams.get("id")?.replace("eq.", "");
  const mine = (row) => row.user_id === uid && (!id || row.id === id);
  const single = request.headers().accept?.includes("vnd.pgrst.object");
  switch (request.method()) {
    case "POST": {
      const row = { ...body, id: `doc-${nextId++}`, updated_at: new Date().toISOString() };
      db[table].push(row);
      return reply(201, single ? row : [row]);
    }
    case "PATCH": {
      const rows = db[table].filter(mine);
      rows.forEach((row) => Object.assign(row, body));
      return reply(200, rows);
    }
    case "DELETE":
      db[table] = db[table].filter((row) => !mine(row));
      return reply(204);
    default: {
      const rows = db[table].filter(mine);
      return reply(200, single ? rows[0] : rows);
    }
  }
}

const browser = await puppeteer.launch({ executablePath: findBrowser() });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1500, height: 950 });
  let answer = true;
  let asked = "";
  page.on("dialog", (d) => {
    asked = d.message();
    return answer ? d.accept() : d.dismiss();
  });
  await page.setRequestInterception(true);
  page.on("request", (r) =>
    /\/(auth|rest)\/v1\//.test(r.url()) ? respond(r) : r.continue()
  );
  const NAME = "input[placeholder='Priya Sharma']";
  const click = (selector) => page.$eval(selector, (el) => el.click());
  const clickText = (text) =>
    page.evaluate((t) => {
      const el = [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === t);
      if (!el) throw new Error(`No button "${t}"`);
      el.click();
    }, text);
  const until = (fn, ...args) =>
    page.waitForFunction(fn, { timeout: 8000 }, ...args).then(() => true, () => false);
  const names = () => db.resumes.map((r) => r.data.contact.fullName);
  const signIn = async (email) => {
    await page.goto(`${BASE}/login?next=/documents`);
    await page.waitForSelector("input[type=email]");
    await clickText("I already have an account");
    await page.type("input[type=email]", email);
    await page.type("input[type=password]", "secret-password");
    await click("button[type=submit]");
    await until(() => location.pathname === "/documents" && document.body.innerText.includes("My documents"));
    await wait(700);
  };
  const setName = async (name) => {
    await page.waitForSelector(NAME);
    await page.click(NAME, { count: 3 });
    await page.type(NAME, name);
  };
  const save = () => click("button[aria-label='Save to account'], button[aria-label='Saved to account'], button[aria-label='Not saved, try again']");
  const saveLabel = (label) => until((l) => Boolean(document.querySelector(`button[aria-label='${l}']`)), label);

  await page.goto(`${BASE}/build/resume`);
  await setName("First Draft");
  await signIn("a@example.com");
  check("a draft made before sign-in moves into the account", names().join() === "First Draft");
  check("the move is recorded", db.events.some((e) => e.type === "draft_migrated"));

  await page.reload();
  await until(() => document.body.innerText.includes("New resume"));
  await clickText("New resume");
  await until(() => location.pathname === "/build/resume");
  await setName("Second Resume");
  await save();
  await saveLabel("Saved to account");
  check("New resume makes a second document, the first is untouched",
    names().join() === "First Draft,Second Resume");

  await setName("Second Resume Edited");
  await save();
  await wait(400);
  check("saving again updates the same document", names().join() === "First Draft,Second Resume Edited");

  // Deleted on another device
  db.resumes = db.resumes.filter((r) => r.data.contact.fullName === "First Draft");
  await setName("Survivor");
  await save();
  await saveLabel("Saved to account");
  check("a document deleted elsewhere is saved again, not lost", names().join() === "First Draft,Survivor");

  offline = true;
  await setName("Offline Edit");
  await save();
  check("a failed save says so", await saveLabel("Not saved, try again"));
  answer = false;
  asked = "";
  await click("button[aria-label='Sign out']");
  await wait(1500);
  check("signing out with unsaved work asks first", asked.includes("only saved in this browser"));
  check("and choosing Cancel keeps the work",
    (await page.$eval(NAME, (el) => el.value)) === "Offline Edit");
  offline = false;
  answer = true;
  await save();
  await saveLabel("Saved to account");
  check("retrying makes no duplicate", names().join() === "First Draft,Offline Edit");

  await page.goto(`${BASE}/documents`);
  await page.waitForSelector("button[aria-label^='Open ']");
  await clickText("Open");
  await until(() => location.pathname === "/build/resume");
  await page.waitForSelector(NAME);
  check("opening a saved document loads it", (await page.$eval(NAME, (el) => el.value)) === "First Draft");

  await click("button[aria-label='Sign out']");
  await until((sel) => document.querySelector(sel)?.value === "", NAME);
  await wait(300);
  check("signing out clears the draft from the browser",
    !(await page.evaluate(() => JSON.stringify(localStorage))).includes("First Draft"));

  await signIn("b@example.com");
  check("the next person gets none of it",
    db.resumes.every((r) => r.user_id === userFor("a@example.com").id) &&
      !(await page.evaluate(() => document.body.innerText)).includes("First Draft"));

  // Session expired without signing out, then someone else signs in
  await page.goto(`${BASE}/build/resume`);
  await setName("Belongs To B");
  await save();
  await saveLabel("Saved to account");
  const cookies = await browser.cookies();
  await browser.deleteCookie(...cookies);
  await signIn("a@example.com");
  await page.goto(`${BASE}/build/resume`);
  await page.waitForSelector(NAME);
  await wait(500);
  check("an expired session's draft isn't shown to or saved by the next person",
    (await page.$eval(NAME, (el) => el.value)) !== "Belongs To B" &&
      db.resumes.filter((r) => r.data.contact.fullName === "Belongs To B").length === 1);

  for (const next of ["//evil.example", "/\\evil.example"]) {
    await page.goto(`${BASE}/login?next=${encodeURIComponent(next)}`);
    await wait(1200);
    check(`sign-in never redirects to another site (${next})`, page.url().startsWith(BASE));
  }
} catch (err) {
  check(`stopped: ${err.message}`, false);
} finally {
  await browser.close();
}
console.log(`\n${total - failed}/${total} checks passed`);
process.exitCode = failed ? 1 : 0;
