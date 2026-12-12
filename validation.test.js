import test from "node:test";
import assert from "node:assert/strict";

// Unit tests for the request rules. API integration tests should also be added
// when a disposable MySQL test database is configured.
function validTicketCount(value) {
  return Number.isInteger(Number(value)) && Number(value) >= 1;
}
test("ticket count accepts a positive whole number", () => {
  assert.equal(validTicketCount(2), true);
});
test("ticket count rejects zero, negatives and fractions", () => {
  assert.equal(validTicketCount(0), false);
  assert.equal(validTicketCount(-1), false);
  assert.equal(validTicketCount(1.5), false);
});
