import test from "node:test";
import assert from "node:assert/strict";
import {
  ECOCASH_MERCHANT_CODE,
  ecocashSteps,
  isValidEcocashReference,
  normalizeEcocashPhone,
} from "../src/lib/payments/ecocash.js";

test("manual EcoCash uses the studio merchant code and clear steps", () => {
  assert.equal(ECOCASH_MERCHANT_CODE, "129091");
  const steps = ecocashSteps();
  assert.equal(steps.length, 6);
  assert.equal(steps[0], "Dial *200#");
  assert.ok(steps.some((step) => step.includes("129091")));
});

test("EcoCash phone numbers accept Lesotho 5/6 prefixes and strip +266", () => {
  assert.equal(normalizeEcocashPhone("+266 6212 3456"), "62123456");
  assert.equal(normalizeEcocashPhone("5812-3456"), "58123456");
  assert.equal(normalizeEcocashPhone("266 62123456"), "62123456");
  assert.equal(normalizeEcocashPhone("12345"), "");
  assert.equal(normalizeEcocashPhone(""), "");
});

test("EcoCash references are required and constrained", () => {
  assert.equal(isValidEcocashReference("MP2601.1234/AB"), true);
  assert.equal(isValidEcocashReference("abc"), false);
  assert.equal(isValidEcocashReference(""), false);
  assert.equal(isValidEcocashReference("bad ref with spaces"), false);
});
