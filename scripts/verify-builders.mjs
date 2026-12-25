/**
 * Resume and biodata builders in a real browser: typing, autosave, every
 * template, design options, page breaks, the PDF itself and phones.
 *
 * Run: npm run build && npm start, then node scripts/verify-builders.mjs
 * Another address: BASE_URL=http://localhost:3100 node scripts/...
 */
import puppeteer from "puppeteer-core";
import { findBrowser } from "./browser.mjs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const PHOTO =
  "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAF0lEQVR42mP8/5/hPwMRgHFUIX0VAgDpiR/xn7uk2QAAAABJRU5ErkJggg==";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
let total = 0;

const KINDS = {
  resume: {
    nameInput: "input[placeholder='Priya Sharma']",
    example: "Kivo Payments",
    heading: "Experience",
    templates: 16,
    addButton: "Add role",
  },
  biodata: {
    nameInput: "input[placeholder='Ananya Iyer']",
    example: "Chartered Accountant",
    heading: "Horoscope",
    templates: 12,
    addButton: "sibling",
  },
};

async function run(kind) {
  const spec = KINDS[kind];
  const check = (label, ok) => {
    total++;
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${kind}: ${label}`);
  };
  const browser = await puppeteer.launch({ executablePath: findBrowser() });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => d.accept());
    await page.setViewport({ width: 1500, height: 950 });
    await page.evaluateOnNewDocument(() => {
      window.print = () => (window.__printed = true);
      window.open = (url) => (window.__opened = url);
    });
    const click = (text) =>
      page.evaluate((t) => {
        const el = [...document.querySelectorAll("button")].find((b) =>
          b.textContent.trim().toLowerCase().includes(t.toLowerCase())
        );
        el?.click();
        return Boolean(el);
      }, text);
    const sheet = () =>
      page.$$eval("[data-sheet]", (els) => ({
        text: els[0].textContent,
        pages: els.length,
        photo: Boolean(els[0].querySelector("img")),
      }));
    const stored = () =>
      page.evaluate((k) => localStorage.getItem(`marque:${k}:v1`) ?? "", kind);

    // Arriving from the site with a name and a template
    const chosen = kind === "resume" ? "axiom" : "patola";
    await page.goto(`${BASE}/build/${kind}?name=Arjun%20Mehta&template=${chosen}`);
    await page.waitForSelector(spec.nameInput);
    await page.waitForSelector("[data-sheet]");
    check("name from the landing page is filled in",
      (await page.$eval(spec.nameInput, (el) => el.value)) === "Arjun Mehta");
    let first = await sheet();
    check("empty sections don't print",
      first.text.includes("Arjun Mehta") && !first.text.includes(spec.heading));

    await page.type(spec.nameInput, " Rao");
    // Closing the tab at once must not lose the last keystrokes
    await page.reload();
    await page.waitForSelector(spec.nameInput);
    const saved = await stored();
    check("typing right before leaving is saved", saved.includes("Arjun Mehta Rao"));
    check("template from the link is kept", saved.includes(`"templateId":"${chosen}"`));

    await click("Load example");
    await page.waitForFunction(
      (t) => document.querySelector("[data-sheet]")?.textContent.includes(t),
      { timeout: 5000 },
      spec.example
    );
    check("example loads", true);

    if (kind === "biodata") {
      const input = await page.$("input[type=file]");
      await input.evaluate((el, b64) => {
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        const data = new DataTransfer();
        data.items.add(new File([bytes], "p.png", { type: "image/png" }));
        el.files = data.files;
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }, PHOTO);
      await page.waitForSelector("[data-sheet] img");
      check("photo appears in the document", true);
    }

    // Design tab
    await page.evaluate(() =>
      [...document.querySelectorAll("[role=tab]")]
        .find((t) => t.textContent === "Design")
        .click()
    );
    await page.waitForSelector("button[aria-label^='Use '][aria-label$=' template']");
    const names = await page.$$eval(
      "button[aria-label^='Use '][aria-label$=' template']",
      (els) => els.map((el) => el.getAttribute("aria-label"))
    );
    check(`${spec.templates} templates offered`, names.length === spec.templates);
    const broken = [];
    for (const name of names) {
      await page.$eval(`[aria-label="${name}"]`, (el) => el.click());
      await wait(60);
      const now = await sheet();
      if (!now.text.includes(spec.example)) broken.push(name);
      if (kind === "biodata" && !now.photo) broken.push(`${name} (photo)`);
    }
    check(`every template draws the content ${broken.join(", ")}`, !broken.length);

    await page.$eval("button[aria-label='Use colour #0f6b5c'], button[aria-label='Use colour #0e5f4f']", (el) => el.click());
    await click("Relaxed");
    if (kind === "biodata") {
      await click("हिन्दी");
      await wait(150);
      first = await sheet();
      check("labels switch to Hindi, content stays",
        first.text.includes("जन्म तिथि") && first.text.includes(spec.example));
    }
    await wait(1000);
    const designed = await stored();
    check("colour and spacing are saved",
      /"accent":"#0(f6b5c|e5f4f)"/.test(designed) && designed.includes('"density":"relaxed"'));

    // Overflow onto a second page, then compare the preview with the PDF
    await page.evaluate(() =>
      [...document.querySelectorAll("[role=tab]")]
        .find((t) => t.textContent === "Content")
        .click()
    );
    await page.waitForSelector(spec.nameInput);
    for (let i = 0; i < 9; i++) await click(spec.addButton);
    await page.evaluate((k) => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      const inputs = [...document.querySelectorAll(
        k === "resume"
          ? "#sec-experience input[placeholder='Senior Product Designer']"
          : "#sec-family input"
      )];
      inputs.filter((el) => !el.value).forEach((el, i) => {
        set.call(el, `Filler entry ${i}`);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }, kind);
    await wait(500);
    const preview = await sheet();
    check(`long content makes more pages (${preview.pages})`, preview.pages > 1);
    const cut = await page.evaluate(() => {
      // No line of text may cross the edge of its sheet
      const bad = [];
      document.querySelectorAll("[data-sheet]").forEach((s) => {
        const box = s.getBoundingClientRect();
        s.querySelectorAll("[data-block]").forEach((b) => {
          const pad = parseFloat(getComputedStyle(b).paddingTop) || 0;
          const r = b.getBoundingClientRect();
          const k = box.width / 794;
          const top = r.top + pad * k;
          if (top < box.bottom - 1 && r.bottom > box.bottom + 1 && top > box.top)
            bad.push(b.textContent.slice(0, 30));
        });
      });
      return bad;
    });
    check(`nothing is cut by a page edge ${cut.join("; ")}`, !cut.length);

    await click("Download PDF");
    await page.waitForSelector("dialog[open]", { timeout: 2000 }).catch(() => {});
    if (await page.$("dialog[open]")) await click("Download without an account");
    await wait(100);
    check("download opens the print page",
      (await page.evaluate(() => window.__opened)) === `/build/${kind}/print`);

    await page.goto(`${BASE}/build/${kind}/print`);
    await page.waitForFunction(() => window.__printed, { timeout: 8000 });
    const pdf = Buffer.from(
      await page.pdf({ preferCSSPageSize: true, printBackground: true })
    ).toString("latin1");
    const pdfPages = (pdf.match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length;
    check(`PDF has the same pages as the preview (${pdfPages})`, pdfPages === preview.pages);
    check("PDF contains real text (embedded fonts)", /\/ToUnicode/.test(pdf));
    check("PDF file name is the document title",
      (await page.title()).includes(kind === "resume" ? "Resume" : "Biodata"));

    // Phone
    await page.setViewport({ width: 390, height: 800 });
    await page.goto(`${BASE}/build/${kind}`);
    await page.waitForSelector(spec.nameInput, { visible: true });
    await page.evaluate(() =>
      [...document.querySelectorAll("[role=tab]")]
        .find((t) => t.textContent === "Preview")
        .click()
    );
    await wait(300);
    const phone = await page.evaluate((sel) => {
      const s = document.querySelector("[data-sheet]").getBoundingClientRect();
      return {
        fits: s.width > 300 && s.right <= innerWidth,
        formHidden: !document.querySelector(sel)?.offsetParent,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    }, spec.nameInput);
    check("phone preview fits the screen", phone.fits && phone.formHidden && !phone.overflow);
    check(`no page errors ${errors.join("; ")}`, !errors.length);
  } catch (err) {
    check(`stopped: ${err.message}`, false);
  } finally {
    await browser.close();
  }
}

await Promise.all([run("resume"), run("biodata")]);
console.log(`\n${total - failed}/${total} checks passed`);
process.exitCode = failed ? 1 : 0;
