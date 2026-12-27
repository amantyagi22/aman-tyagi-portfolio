import assert from "node:assert/strict";
import { test } from "node:test";
import { addPoison, newSim, NO_FAULTS, statusOf, step } from "./sim.ts";

const run = (s, faults, seconds) => {
  const f = { ...NO_FAULTS, ...faults };
  let wentDown = false;
  for (let i = 0; i < seconds * 20; i++) {
    s = step(s, f, 0.05);
    wentDown ||= s.downAt !== null;
  }
  return { s, wentDown, status: statusOf(s, f) };
};

test("left alone, it stays quiet", () => {
  assert.equal(run(newSim(), {}, 60).status, "quiet");
});

// the page tells visitors this, so it has to be true
for (const fault of ["spike", "cache", "workers"])
  test(`${fault} alone never takes it down`, () => {
    const r = run(newSim(), { [fault]: true }, 300);
    assert.equal(r.wentDown, false);
    assert.equal(r.status, "holding");
  });

for (const fault of ["cache", "workers"])
  test(`a spike plus ${fault} takes it down, and fixing it recovers`, () => {
    const broken = run(newSim(), { spike: true, [fault]: true }, 20);
    assert.equal(broken.status, "down");
    const fixed = run(broken.s, {}, 20);
    assert.equal(fixed.status, "recovered");
    assert.ok(fixed.s.lastOutage > 0);
  });

test("a poison job ends in dead letters without an outage", () => {
  const r = run(addPoison(newSim()), {}, 5);
  assert.equal(r.s.dead, 1);
  assert.equal(r.s.poison.length, 0);
  assert.equal(r.wentDown, false);
});

// the first animation frame can be stamped at or before the moment we woke up
test("a frame with no time in it changes nothing", () => {
  const s = newSim();
  assert.deepEqual(step(s, NO_FAULTS, 0), s);
  assert.deepEqual(step(s, NO_FAULTS, -0.01), s);
});
