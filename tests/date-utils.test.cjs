const { test } = require("node:test");
const assert = require("node:assert/strict");
const utils = require("../date-utils.js");

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    }
  };
}

test("todayISO formats local calendar date regardless of UTC offset", () => {
  const fakeLocalLateEvening = {
    getFullYear: () => 2026,
    getMonth: () => 10, // November (0-indexed)
    getDate: () => 5
  };
  assert.equal(utils.todayISO(fakeLocalLateEvening), "2026-11-05");
});

test("normalizeDateInput and isValidISODate validate calendar dates strictly", () => {
  assert.equal(utils.normalizeDateInput(" 20260724 "), "2026-07-24");
  assert.equal(utils.normalizeDateInput("2026-07-24"), "2026-07-24");

  assert.equal(utils.isValidISODate("2024-02-29"), true);
  assert.equal(utils.isValidISODate("2026-02-29"), false);
  assert.equal(utils.isValidISODate("2026-13-01"), false);
  assert.equal(utils.isValidISODate(""), false);
  assert.equal(utils.isValidISODate("", { allowEmpty: true }), true);
});

test("calendarDaysBetween and daysBetween are DST-safe and handle future dates", () => {
  // Spans spring-forward and fall-back DST windows
  assert.equal(utils.calendarDaysBetween("2026-03-07", "2026-03-09"), 2);
  assert.equal(utils.calendarDaysBetween("2026-10-31", "2026-11-02"), 2);
  assert.equal(utils.calendarDaysBetween("2026-12-10", "2026-12-05"), -5);
  assert.equal(utils.daysBetween("2026-12-10", "2026-12-05"), 0);
  assert.equal(utils.daysBetween("2026-11-05", "2026-12-05"), 30);
});

test("addDaysISO shifts dates across month and year boundaries", () => {
  assert.equal(utils.addDaysISO("2026-12-15", 30), "2027-01-14");
  assert.equal(utils.addDaysISO("2024-02-01", 28), "2024-02-29");
  assert.equal(utils.addDaysISO("invalid", 30), "");
});

test("storage sync shares last contact date across calculator, reset tool, and tracker", () => {
  const storage = createMemoryStorage();

  // Calculator saves date before tracker profile exists
  assert.equal(utils.syncLastContactDate("20261110", storage), true);
  assert.equal(storage.getItem(utils.CALCULATOR_DATE_KEY), "2026-11-10");
  assert.equal(utils.readSavedLastContactDate(storage), "2026-11-10");

  // Tracker profile takes precedence once created
  storage.setItem(
    utils.TRACKER_STORE_KEY,
    JSON.stringify({
      profile: {
        personName: "A",
        breakupDate: "2026-09-01",
        lastContactDate: "2026-11-20",
        startDate: "2025-01-01",
        vow: "Stay calm"
      },
      checkins: [{ date: "2026-11-21", missLevel: 6, urge: true, note: "Held steady" }],
      letters: [],
      vault: []
    })
  );
  assert.equal(utils.readSavedLastContactDate(storage), "2026-11-20");

  // Resetting no contact updates both calculator key and tracker lastContactDate while preserving breakupDate and history
  assert.equal(
    utils.syncLastContactDate("2026-12-01", storage, { updateTrackerProfile: true }),
    true
  );
  assert.equal(storage.getItem(utils.CALCULATOR_DATE_KEY), "2026-12-01");
  const updated = JSON.parse(storage.getItem(utils.TRACKER_STORE_KEY));
  assert.equal(updated.profile.lastContactDate, "2026-12-01");
  assert.equal(updated.profile.breakupDate, "2026-09-01");
  assert.equal(updated.checkins.length, 1);

  utils.clearSavedCalculatorDate(storage);
  assert.equal(storage.getItem(utils.CALCULATOR_DATE_KEY), null);
});

test("storage helpers fail safely when browser storage is blocked", () => {
  const blocked = {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
    removeItem() {
      throw new Error("blocked");
    }
  };
  assert.equal(utils.readSavedLastContactDate(blocked), "");
  assert.equal(utils.syncLastContactDate("2026-12-01", blocked, { updateTrackerProfile: true }), false);
  assert.doesNotThrow(() => utils.clearSavedCalculatorDate(blocked));
});
