// test/lib.test.mjs
// The website's plain modules: formatting, tokens, language choice, and both languages complete.

import { test } from "node:test";
import assert from "node:assert/strict";
import { fill, formatAccount, formatDate, formatMoney, formatOrgNumber, formatQuantity, kr, lineNet } from "../src/lib/format.js";
import { cookieAge, tokenExpiry, tokenRole } from "../src/lib/tokens.js";
import { DICTS, langFromHeader, pickLang } from "../src/lib/i18n.js";

const { nb, en } = DICTS;
import { PRIVACY } from "../src/lib/privacy.js";

test("money, quantities, numbers and dates", () => {
  assert.equal(formatMoney(24375000), "243 750,00");
  assert.equal(formatMoney(166875, "en"), "1,668.75");
  assert.equal(formatMoney(-5), "-0,05");
  assert.equal(kr(166875), "1 668,75 kr");
  assert.equal(kr(166875, "en"), "NOK 1,668.75");
  assert.equal(formatQuantity(1.5), "1,5");
  assert.equal(formatAccount("86011117947"), "8601 11 17947");
  assert.equal(formatOrgNumber("923609016"), "923 609 016");
  assert.equal(formatDate("2027-01-10T00:00:00.000Z"), "10.01.2027");
  assert.equal(formatDate("2027-01-10T00:00:00.000Z", "en"), "10/01/2027");
  assert.equal(lineNet({ quantity: 1.5, unitPrice: 89000 }), 133500);
  assert.equal(fill("Hei {name}, {missing}", { name: "Ola" }), "Hei Ola, {missing}");
});

const jwt = (payload) => `x.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.y`;

test("tokens: expiry, cookie lifetime, role", () => {
  assert.equal(tokenExpiry(jwt({ exp: 1800000900 })), 1800000900);
  assert.equal(tokenExpiry("garbage"), null);
  assert.equal(cookieAge(jwt({ exp: 1800000900 }), 1800000000), 870);
  assert.equal(cookieAge(jwt({ exp: 1800000010 }), 1800000000), 0);
  assert.equal(cookieAge("garbage"), 0);
  assert.equal(tokenRole(jwt({ role: "office" })), "office");
});

test("language: the cookie first, then the browser; Norwegian by default", () => {
  assert.equal(langFromHeader("nb-NO,nb;q=0.9,en;q=0.8"), "nb");
  assert.equal(langFromHeader("nn"), "nb");
  assert.equal(langFromHeader("en-US,en;q=0.9"), "en");
  assert.equal(langFromHeader("pl-PL"), "en");
  assert.equal(langFromHeader(""), "nb");
  assert.equal(pickLang("en", "nb-NO"), "en");
  assert.equal(pickLang("de", "nb-NO"), "nb");
});

/** Every key path, with arrays by length, so both languages must match. */
function shape(value, path = "") {
  if (Array.isArray(value)) return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k));
  return [path];
}

test("Norwegian and English have the same texts and the same {placeholders}", () => {
  assert.deepEqual(shape(en).sort(), shape(nb).sort());
  const holes = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  const get = (obj, path) => path.split(/\.|\[|\]/).filter(Boolean).reduce((o, k) => o?.[k], obj);
  for (const path of shape(nb).filter((p) => !p.endsWith("]") || /\]\[\d+\]$/.test(p))) {
    const a = get(nb, path);
    if (typeof a === "string") assert.deepEqual(holes(get(en, path)), holes(a), path);
  }
  assert.equal(PRIVACY.en.sections.length, PRIVACY.nb.sections.length);
});
