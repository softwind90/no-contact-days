const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const stages = require("../daily-stages.js");

const root = path.resolve(__dirname, "..");

test("daily stages provide 31 unique, complete entries for Day 0 through Day 30", () => {
  assert.equal(stages.DAILY_ENTRIES.length, 31);
  const titles = new Set();

  for (let day = 0; day <= 30; day += 1) {
    const entry = stages.getDailyStage(day);
    assert.equal(entry.day, day);
    assert.equal(entry.isExactDay, true);
    assert.ok(entry.phase && entry.phase.label, `Day ${day} missing phase`);
    assert.ok(entry.title.length > 5, `Day ${day} missing title`);
    assert.ok(!titles.has(entry.title), `Duplicate title on Day ${day}: ${entry.title}`);
    titles.add(entry.title);
    assert.ok(entry.happening.length > 40, `Day ${day} happening too short`);
    assert.ok(entry.microAction.length > 20, `Day ${day} microAction too short`);
    assert.ok(entry.reminder.length > 10, `Day ${day} reminder too short`);
    assert.ok(entry.nextPreview && entry.nextPreview.nextDay === day + 1, `Day ${day} missing tomorrow teaser`);

    if (entry.guidePath) {
      const target = path.join(root, entry.guidePath, "index.html");
      assert.ok(fs.existsSync(target), `Day ${day} guidePath does not exist: ${entry.guidePath}`);
    }
  }
});

test("long-term recovery stages cover Day 31 through Day 365+ cleanly", () => {
  for (const day of [31, 45, 46, 60, 61, 90, 100, 180, 200, 365, 500]) {
    const entry = stages.getDailyStage(day);
    assert.equal(entry.day, day);
    assert.equal(entry.isExactDay, false);
    assert.equal(entry.phase.id, "grounded");
    assert.ok(entry.title.length > 5);
    if (day < 365) {
      assert.ok(entry.nextPreview && entry.nextPreview.nextDay > day, `Day ${day} should point to future milestone`);
    } else {
      assert.equal(entry.nextPreview, null);
    }
  }
});

test("getDailyStage handles negative or invalid inputs gracefully", () => {
  assert.equal(stages.getDailyStage(-5).day, 0);
  assert.equal(stages.getDailyStage("invalid").day, 0);
});
