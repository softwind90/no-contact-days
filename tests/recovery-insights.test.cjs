const { test } = require("node:test");
const assert = require("node:assert/strict");
const insights = require("../recovery-insights.js");

test("buildTrendChartSVG handles empty and single check-in states gracefully", () => {
  const empty = insights.buildTrendChartSVG([]);
  assert.equal(empty.hasChart, false);
  assert.equal(empty.svg, "");

  const one = insights.buildTrendChartSVG([{ date: "2026-12-01", missLevel: 8, urge: true }]);
  assert.equal(one.hasChart, false);
  assert.equal(one.count, 1);
});

test("buildTrendChartSVG renders a valid SVG polyline and detects softening trend", () => {
  const checkins = [
    { date: "2026-12-01", missLevel: 9, urge: true },
    { date: "2026-12-03", missLevel: 7, urge: true },
    { date: "2026-12-05", missLevel: 5, urge: false },
    { date: "2026-12-07", missLevel: 3, urge: false }
  ];
  const result = insights.buildTrendChartSVG(checkins);
  assert.equal(result.hasChart, true);
  assert.equal(result.count, 4);
  assert.match(result.summary, /Softening from 8\.0 to 4\.0\/10/);
  assert.match(result.summary, /2 urges resisted/);
  assert.match(result.svg, /<svg[^>]+class="trend-svg"/);
  assert.match(result.svg, /<polyline/);
  assert.match(result.svg, /#f0b38a/); // urge dot color
  assert.match(result.svg, /#9bdace/); // calm dot color
});

test("getGroundingReply returns deterministic calming messages", () => {
  const r0 = insights.getGroundingReply(0);
  const r1 = insights.getGroundingReply(1);
  assert.ok(r0.length > 20);
  assert.notEqual(r0, r1);
  assert.equal(insights.getGroundingReply(insights.GROUNDING_REPLIES.length), r0);
});
