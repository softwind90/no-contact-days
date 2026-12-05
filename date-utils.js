(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.NoContactDateUtils = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, () => {
  const TRACKER_STORE_KEY = "no-contact-days-mvp";
  const CALCULATOR_DATE_KEY = "no-contact-calculator-date";

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function todayISO(now = new Date()) {
    return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  }

  function normalizeDateInput(value) {
    const trimmed = String(value || "").trim();
    if (/^\d{8}$/.test(trimmed)) {
      return `${trimmed.slice(0, 4)}-${trimmed.slice(4, 6)}-${trimmed.slice(6)}`;
    }
    return trimmed;
  }

  function isValidISODate(value, { allowEmpty = false } = {}) {
    if (!value) return allowEmpty;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  function toUtcDayMs(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  }

  function calendarDaysBetween(dateA, dateB = todayISO()) {
    if (!isValidISODate(dateA) || !isValidISODate(dateB)) return NaN;
    return Math.floor((toUtcDayMs(dateB) - toUtcDayMs(dateA)) / 86400000);
  }

  function daysBetween(dateA, dateB = todayISO()) {
    const diff = calendarDaysBetween(dateA, dateB);
    return Number.isFinite(diff) ? Math.max(diff, 0) : 0;
  }

  function addDaysISO(isoDate, days) {
    if (!isValidISODate(isoDate)) return "";
    const target = new Date(toUtcDayMs(isoDate) + days * 86400000);
    return `${target.getUTCFullYear()}-${pad2(target.getUTCMonth() + 1)}-${pad2(target.getUTCDate())}`;
  }

  function formatShortDate(isoDate) {
    if (!isValidISODate(isoDate)) return "";
    const [year, month, day] = isoDate.split("-").map(Number);
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
      new Date(year, month - 1, day)
    );
  }

  function formatElapsedSince(isoDate, now = new Date()) {
    if (!isValidISODate(isoDate)) return "";
    const [year, month, day] = isoDate.split("-").map(Number);
    const startLocal = new Date(year, month - 1, day, 0, 0, 0, 0);
    const diffMs = Math.max(0, now.getTime() - startLocal.getTime());
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = daysBetween(isoDate, todayISO(now));
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${days}d · ${pad2(hours)}h · ${pad2(minutes)}m · ${pad2(seconds)}s`;
  }

  function bindDateQuickPicks(rootDoc = typeof document !== "undefined" ? document : null, onChange) {
    if (!rootDoc) return;
    rootDoc.querySelectorAll("[data-quick-date]").forEach((button) => {
      if (button.dataset.quickBound) return;
      button.dataset.quickBound = "1";
      button.addEventListener("click", () => {
        const targetSelector = button.dataset.target;
        const target = targetSelector ? rootDoc.querySelector(targetSelector) : null;
        if (!target) return;
        const today = todayISO();
        const value = button.dataset.quickDate === "yesterday" ? addDaysISO(today, -1) : today;
        target.value = value;
        target.dispatchEvent(new Event("input", { bubbles: true }));
        if (typeof onChange === "function") onChange(value, target);
      });
    });

    rootDoc.querySelectorAll(".native-date-proxy").forEach((picker) => {
      if (picker.dataset.proxyBound) return;
      picker.dataset.proxyBound = "1";
      picker.max = todayISO();
      picker.addEventListener("change", () => {
        const targetSelector = picker.dataset.proxyTarget;
        const target = targetSelector ? rootDoc.querySelector(targetSelector) : null;
        if (!target || !picker.value) return;
        target.value = picker.value;
        target.dispatchEvent(new Event("input", { bubbles: true }));
        if (typeof onChange === "function") onChange(picker.value, target);
      });
    });
  }

  function getSafeStorage(storage) {
    if (storage) return storage;
    try {
      return typeof localStorage !== "undefined" ? localStorage : null;
    } catch {
      return null;
    }
  }

  function readTrackerState(storage) {
    const store = getSafeStorage(storage);
    if (!store) return null;
    try {
      const raw = store.getItem(TRACKER_STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function readSavedLastContactDate(storage) {
    const store = getSafeStorage(storage);
    if (!store) return "";
    const tracker = readTrackerState(store);
    const trackerDate = normalizeDateInput(
      tracker?.profile?.lastContactDate || tracker?.profile?.breakupDate || ""
    );
    if (isValidISODate(trackerDate)) return trackerDate;
    try {
      const calcDate = normalizeDateInput(store.getItem(CALCULATOR_DATE_KEY) || "");
      if (isValidISODate(calcDate)) return calcDate;
    } catch {
      return "";
    }
    return "";
  }

  function syncLastContactDate(isoDate, storage, { updateTrackerProfile = false } = {}) {
    const normalized = normalizeDateInput(isoDate);
    if (!isValidISODate(normalized)) return false;
    const store = getSafeStorage(storage);
    if (!store) return false;
    try {
      store.setItem(CALCULATOR_DATE_KEY, normalized);
      if (updateTrackerProfile) {
        const tracker = readTrackerState(store);
        if (tracker && tracker.profile) {
          tracker.profile.lastContactDate = normalized;
          if (!tracker.profile.breakupDate) {
            tracker.profile.breakupDate = normalized;
          }
          store.setItem(TRACKER_STORE_KEY, JSON.stringify(tracker));
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  function clearSavedCalculatorDate(storage) {
    const store = getSafeStorage(storage);
    if (!store) return;
    try {
      store.removeItem(CALCULATOR_DATE_KEY);
    } catch {
      /* Storage is optional. */
    }
  }

  return {
    TRACKER_STORE_KEY,
    CALCULATOR_DATE_KEY,
    todayISO,
    normalizeDateInput,
    isValidISODate,
    calendarDaysBetween,
    daysBetween,
    addDaysISO,
    formatShortDate,
    formatElapsedSince,
    bindDateQuickPicks,
    readSavedLastContactDate,
    syncLastContactDate,
    clearSavedCalculatorDate
  };
});
