// test/money.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { krInput, linesToRows, parseKr, parseQuantity, rowsToLines, totals } from "../src/lib/money.js";

test("parseKr reads Norwegian and English ways of writing amounts", () => {
  assert.equal(parseKr("1 234,50"), 123450);
  assert.equal(parseKr("1234.5"), 123450);
  assert.equal(parseKr("890"), 89000);
  assert.equal(parseKr("890 kr"), 89000);
  assert.equal(parseKr("-200"), -20000);
  assert.equal(parseKr("0,05"), 5);
  assert.equal(parseKr(""), null);
  assert.equal(parseKr("12,345"), null);
  assert.equal(parseKr("abc"), null);
  assert.equal(parseKr("1.234,50"), null);
});

test("parseQuantity", () => {
  assert.equal(parseQuantity("1,5"), 1.5);
  assert.equal(parseQuantity("2"), 2);
  assert.equal(parseQuantity("0.25"), 0.25);
  assert.equal(parseQuantity("1,555"), null);
  assert.equal(parseQuantity(""), null);
});

test("krInput goes back and forth", () => {
  for (const ore of [0, 5, 89000, 123450, -20000]) assert.equal(parseKr(krInput(ore)), ore);
  assert.equal(krInput(89000), "890");
  assert.equal(krInput(123450, "en"), "1234.50");
});

test("totals match the API: VAT rounded per rate", () => {
  const t = totals([
    { quantity: 1.5, unitPrice: 89000, vatRate: 25 },
    { quantity: 3, unitPrice: 3333, vatRate: 25 },
    { quantity: 1, unitPrice: 10001, vatRate: 15 },
    { quantity: 1, unitPrice: 50000, vatRate: 0 },
  ]);
  assert.deepEqual(t.byRate, [{ rate: 25, base: 143499, vat: 35875 }, { rate: 15, base: 10001, vat: 1500 }, { rate: 0, base: 50000, vat: 0 }]);
  assert.equal(t.net, 203500);
  assert.equal(t.gross, 203500 + 35875 + 1500);
});

test("rowsToLines skips empty rows, flags bad ones, defaults quantity to 1", () => {
  const { lines, bad } = rowsToLines([
    { description: "Arbeid", quantity: "2,5", unit: "t", price: "890", vatRate: "25" },
    { description: "", quantity: "", unit: "", price: "", vatRate: "25" },
    { description: "Rør", quantity: "", unit: "", price: "120,50", vatRate: "25" },
    { description: "Uten pris", quantity: "1", unit: "", price: "", vatRate: "25" },
    { description: "Rabatt", quantity: "1", unit: "", price: "-100", vatRate: "25" },
  ]);
  assert.deepEqual(lines, [
    { description: "Arbeid", quantity: 2.5, unit: "t", unitPrice: 89000, vatRate: 25 },
    { description: "Rør", quantity: 1, unitPrice: 12050, vatRate: 25 },
    { description: "Rabatt", quantity: 1, unitPrice: -10000, vatRate: 25 },
  ]);
  assert.deepEqual(bad, [3]);
  assert.deepEqual(rowsToLines(linesToRows(lines)).lines, lines);
});
