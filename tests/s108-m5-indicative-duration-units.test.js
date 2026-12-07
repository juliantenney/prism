"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const indicative = require("../lib/indicative-duration.js");

test("durations below 60 minutes stay in minutes", () => {
  const band = indicative.computeIndicativeDuration(25);
  assert.equal(band.lowMinutes, 17);
  assert.equal(band.highMinutes, 33);
  assert.equal(band.label, "17–33 minutes");
  assert.equal(indicative.formatIndicativeDuration(25), "17–33 minutes");
  assert.equal(indicative.formatIndicativeDuration(20), "15–25 minutes");
  assert.equal(indicative.formatIndicativeDuration(5), "Around 5 minutes");
});

test("hour-scale ranges keep the minute calculation and adapt each endpoint", () => {
  const study = indicative.computeIndicativeDuration(180);
  assert.equal(study.lowMinutes, 155);
  assert.equal(study.highMinutes, 205);
  assert.equal(study.upperBoundaryMinutes, 205);
  assert.equal(study.label, "2 hr 35 min – 3 hr 25 min");

  const moduleBand = indicative.computeIndicativeDuration(1800);
  assert.equal(moduleBand.lowMinutes, 1530);
  assert.equal(moduleBand.highMinutes, 2070);
  assert.equal(moduleBand.label, "25 hr 30 min – 34 hr 30 min");
  assert.equal(indicative.formatIndicativeDuration(1800), moduleBand.label);
});

test("exact hours omit a zero minute remainder, including a mixed range", () => {
  const crossing = indicative.computeIndicativeDuration(50);
  assert.equal(crossing.lowMinutes, 40);
  assert.equal(crossing.highMinutes, 60);
  assert.equal(crossing.label, "40 min – 1 hr");

  const hours = indicative.computeIndicativeDuration(120);
  assert.equal(hours.lowMinutes, 105);
  assert.equal(hours.highMinutes, 135);
  assert.equal(hours.label, "1 hr 45 min – 2 hr 15 min");
});
