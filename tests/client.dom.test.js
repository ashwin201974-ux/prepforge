/**
 * PrepForge — client wiring test (stub DOM + real HTTP API).
 *
 * Purpose: prove the shipped page logic (src/web/app.js) actually drives the
 * real endpoints — start, 15 answers including the confidence gate, completion,
 * and profile render — without a browser dependency.
 *
 * This is a deliberately small harness, not a browser: it mirrors only the
 * elements app.html declares (ids are read from the file, so a missing id
 * fails loudly) plus the three confidence buttons and one notice slot per
 * screen. Anything visual is Agent 06's review, not this test's claim.
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

import { createApp } from "../src/server.js";
import { createMemoryStore } from "../src/db/memory-store.js";
import { mountApp } from "../src/web/app.js";

const HTML = readFileSync(new URL("../src/web/app.html", import.meta.url), "utf8");

// ---------------------------------------------------------------------------
// Minimal DOM
// ---------------------------------------------------------------------------
class ClassList {
  constructor() { this.set = new Set(); }
  add(...c) { c.forEach((x) => this.set.add(x)); }
  remove(...c) { c.forEach((x) => this.set.delete(x)); }
  contains(c) { return this.set.has(c); }
  toggle(c, force) {
    const on = force === undefined ? !this.set.has(c) : Boolean(force);
    if (on) this.set.add(c); else this.set.delete(c);
    return on;
  }
}

class El {
  constructor(tag = "div", id = "") {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.children = [];
    this.parent = null;
    this.style = {};
    this.dataset = {};
    this._classes = new ClassList();
    this._text = "";
    this.onclick = null;
    this.disabled = false;
    this.attrs = {};
  }
  get classList() { return this._classes; }
  set className(v) { this._classes = new ClassList(); String(v).split(/\s+/).filter(Boolean).forEach((c) => this._classes.add(c)); }
  get className() { return [...this._classes.set].join(" "); }
  set textContent(v) { this._text = String(v); this.children = []; }
  get textContent() {
    return this._text + this.children.map((c) => c.textContent).join(" ");
  }
  appendChild(child) { child.parent = this; this.children.push(child); return child; }
  addEventListener(type, fn) { if (type === "click") this.onclick = fn; }
  setAttribute(name, value) { this.attrs[name] = value; }
  /** Supports the two selector shapes the client uses. */
  querySelectorAll(selector) {
    const out = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (matches(child, selector)) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
  click() { return this.onclick?.({ target: this }); }
}

function matches(el, selector) {
  if (selector.startsWith("#")) return el.id === selector.slice(1);
  if (selector.startsWith(".")) return el.classList.contains(selector.slice(1));
  if (selector.startsWith("[") && selector.endsWith("]")) {
    const attr = selector.slice(1, -1).replace(/^data-/, "");
    return el.dataset[attr] !== undefined || el.attrs[selector.slice(1, -1)] !== undefined;
  }
  return el.id === selector;
}

function buildDocument() {
  const body = new El("body");
  const doc = {
    body,
    defaultView: { scrollTo() {}, alert() {} },
    getElementById(id) {
      const found = body.querySelectorAll(`#${id}`);
      return found[0] ?? null;
    },
    querySelectorAll: (sel) => body.querySelectorAll(sel),
    createElement: (tag) => new El(tag),
    createTextNode: (text) => {
      const node = new El("#text");
      node.textContentSafe = String(text);
      node.textContent = text;
      return node;
    },
  };

  const ids = [...HTML.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids)) {
    const tag = id.startsWith("screen") ? "section" : "div";
    body.appendChild(new El(tag, id));
  }

  // One notice slot per screen, as app.html declares.
  for (const id of ["screen1", "screen2", "screen3"]) {
    const notice = new El("div");
    notice.dataset.notice = "";
    notice.classList.add("hidden");
    doc.getElementById(id).appendChild(notice);
  }

  // The three confidence buttons inside #conf.
  for (const c of ["high", "mid", "low"]) {
    const btn = new El("button");
    btn.dataset.c = c;
    btn.classList.add("cbtn");
    btn.classList.add("hidden");
    doc.getElementById("conf").appendChild(btn);
  }

  // Screens start hidden except the landing screen (matches app.html).
  for (const id of ["screen2", "screen3", "screenLoading"]) doc.getElementById(id).classList.add("hidden");

  return doc;
}

// ---------------------------------------------------------------------------
// Cookie-aware fetch against the real server
// ---------------------------------------------------------------------------
function makeClient(base) {
  let cookie = null;
  async function call(url, init = {}) {
    const headers = { ...(init.headers ?? {}) };
    if (cookie) headers.cookie = cookie;
    const res = await fetch(`${base}${url}`, { ...init, headers });
    for (const raw of res.headers.getSetCookie?.() ?? []) {
      if (raw.startsWith("pf_anon=")) cookie = raw.split(";")[0];
    }
    return res;
  }
  return { call, get cookie() { return cookie; } };
}

async function waitFor(predicate, { timeout = 3000, label = "condition" } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await predicate()) return;
    await new Promise((r) => setTimeout(r, 15));
  }
  throw new Error(`timed out waiting for ${label}`);
}

const visible = (doc, id) => !doc.getElementById(id).classList.contains("hidden");

// ---------------------------------------------------------------------------
describe("D-01 landing screen", () => {
  let server;
  let base;

  before(async () => {
    server = createServer(createApp({ store: createMemoryStore() }));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    if (server) {
      server.closeIdleConnections?.();
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("starts a session on click and renders server-supplied slot 1", async (t) => {
    const doc = buildDocument();
    const api = makeClient(base);
    const app = mountApp(doc, api.call);
    t.after(() => app.destroy());
    await new Promise((r) => setTimeout(r, 50));

    assert.ok(visible(doc, "screen1"));
    await doc.getElementById("startBtn").click();

    await waitFor(() => visible(doc, "screen2"), { label: "question screen" });
    assert.match(doc.getElementById("qtext").textContent, /First Law of Thermodynamics/);
    assert.equal(doc.getElementById("pcount").textContent, "Question 1 of 15");
    assert.equal(doc.getElementById("qstyle").textContent, "Technical concept");
    assert.equal(doc.getElementById("opts").children.length, 4);
    assert.equal(doc.getElementById("nextBtn").disabled, true, "cannot advance before choosing");
    assert.ok(!/correct|answer key/i.test(doc.getElementById("qtext").textContent));
  });

  it("plays all 15 slots through the UI and renders the server profile", async (t) => {
    const doc = buildDocument();
    const api = makeClient(base);
    const app = mountApp(doc, api.call);
    t.after(() => app.destroy());
    await new Promise((r) => setTimeout(r, 50));

    await doc.getElementById("startBtn").click();
    await waitFor(() => visible(doc, "screen2"), { label: "question screen" });

    for (let slot = 1; slot <= 15; slot += 1) {
      assert.equal(doc.getElementById("pcount").textContent, `Question ${slot} of 15`);

      const opts = doc.getElementById("opts").children;
      assert.equal(opts.length, 4);
      const confidence = doc.getElementById("conf");
      const needsConfidence = !confidence.classList.contains("hidden");

      // Pick option A. On confidence slots the gate must block Next first.
      doc.getElementById("opts").children[0].click();
      if (needsConfidence) {
        assert.equal(doc.getElementById("nextBtn").disabled, true, `slot ${slot} gate`);
        const unsure = doc.querySelectorAll(".cbtn").find((b) => b.dataset.c === "low");
        unsure.click();
      }
      assert.equal(doc.getElementById("nextBtn").disabled, false, `slot ${slot} should advance`);
      assert.equal(doc.getElementById("qtime").textContent.startsWith("⏱"), true);

      await doc.getElementById("nextBtn").click();
      if (slot < 15) await waitFor(() => doc.getElementById("pcount").textContent === `Question ${slot + 1} of 15`, {
        label: `slot ${slot + 1}`,
      });
    }

    await waitFor(() => visible(doc, "screen3"), { label: "result screen", timeout: 5000 });
    const text = doc.getElementById("screen3").textContent;

    assert.match(doc.getElementById("disclaimer").textContent, /Provisional/);
    assert.ok(doc.getElementById("strengths").children.length > 0, "strengths rendered");
    assert.ok(doc.getElementById("gaps").children.length > 0, "gaps rendered");
    assert.ok(doc.getElementById("calib").textContent.length > 0);
    assert.ok(doc.getElementById("practice").children.length > 0);
    assert.match(doc.getElementById("progression").textContent, /re-take/i);

    // The result must never show a score or readiness number.
    assert.ok(!/readiness|out of 100|\bscore\b/i.test(text), "no numeric score in result");
    assert.ok(!/\bD[1-9]\b/.test(text), "no dimension codes in result");
  });
});
