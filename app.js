const {
  TRACKER_STORE_KEY: storeKey,
  todayISO,
  normalizeDateInput,
  isValidISODate,
  calendarDaysBetween,
  daysBetween,
  addDaysISO,
  formatShortDate: formatDate,
  formatElapsedSince,
  bindDateQuickPicks,
  readSavedLastContactDate,
  syncLastContactDate,
  clearSavedCalculatorDate
} = window.NoContactDateUtils;

const { drawMilestoneCard } = window.NoContactMilestoneCard;
const { getDailyStage } = window.NoContactDailyStages || {};
const { buildTrendChartSVG, getGroundingReply, attachHoldAction } = window.NoContactInsights || {};

const defaultState = {
  profile: null,
  checkins: [],
  letters: [],
  vault: [],
  realityChecks: [],
  resets: [],
  bestStreak: 0
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

let state = loadState();
let shareTextDirty = false;
let liveTimerInterval = null;
let viewedStageDay = null;

const nowInit = new Date();
let calendarViewYear = nowInit.getFullYear();
let calendarViewMonth = nowInit.getMonth();

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(storeKey));
    if (!parsed || typeof parsed !== "object") return { ...defaultState };
    return {
      profile: parsed.profile || null,
      checkins: Array.isArray(parsed.checkins) ? parsed.checkins : [],
      letters: Array.isArray(parsed.letters) ? parsed.letters : [],
      vault: Array.isArray(parsed.vault) ? parsed.vault : [],
      realityChecks: Array.isArray(parsed.realityChecks) ? parsed.realityChecks : [],
      resets: Array.isArray(parsed.resets) ? parsed.resets : [],
      bestStreak: Number.isFinite(Number(parsed.bestStreak)) ? Math.max(0, Number(parsed.bestStreak)) : 0
    };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  try {
    localStorage.setItem(storeKey, JSON.stringify(state));
  } catch {
    /* Storage is optional. */
  }
  const activeDate = state.profile?.lastContactDate || state.profile?.breakupDate;
  if (activeDate) {
    syncLastContactDate(activeDate);
  }
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getCounterStartDate(profile = state.profile) {
  return profile?.lastContactDate || profile?.breakupDate || "";
}

function updateLiveTimer() {
  const el = $("#liveTimer");
  if (!el || !state.profile) return;
  const counterStartDate = getCounterStartDate();
  el.textContent = `${formatElapsedSince(counterStartDate)} since last contact`;
}

function startLiveTimer() {
  if (liveTimerInterval) clearInterval(liveTimerInterval);
  if (!state.profile) return;
  updateLiveTimer();
  liveTimerInterval = setInterval(updateLiveTimer, 1000);
}

function render() {
  if (!state.profile) {
    $("#setupPanel").classList.remove("hidden");
    $("#dashboard").classList.add("hidden");
    document.body.classList.remove("has-tracker");
    if (liveTimerInterval) {
      clearInterval(liveTimerInterval);
      liveTimerInterval = null;
    }
    return;
  }

  $("#setupPanel").classList.add("hidden");
  $("#dashboard").classList.remove("hidden");
  document.body.classList.add("has-tracker");

  const { personName, breakupDate, startDate } = state.profile;
  const counterStartDate = getCounterStartDate();
  const apartDays = breakupDate ? daysBetween(breakupDate) : 0;
  const noContactDays = daysBetween(counterStartDate);
  const togetherDays = startDate && breakupDate ? daysBetween(startDate, breakupDate) : 0;
  const milestoneDays = [7, 14, 30, 60, 90, 100, 180, 365];
  const upcomingMilestone = milestoneDays.find((day) => day > noContactDays);
  const bestStreak = Math.max(noContactDays, state.bestStreak || 0);

  if ($("#noContactHeadline")) $("#noContactHeadline").textContent = noContactDays;
  $("#heroNoContactDays").textContent = noContactDays;
  $("#lastContactDisplay").textContent = formatDate(counterStartDate);
  $("#personContext").textContent = personName ? ` with ${personName}` : "";
  $("#daysApart").textContent = apartDays;
  $("#togetherDays").textContent = togetherDays ? `${togetherDays} days` : "Not set";
  const togetherStatItem = $("#togetherStatItem");
  if (togetherStatItem) {
    togetherStatItem.classList.toggle("hidden", !togetherDays);
  }
  $("#checkinCount").textContent = state.checkins.length;
  $("#vaultCount").textContent = state.vault.length;
  const resetInput = $("#resetStreakDate");
  if (resetInput && !resetInput.value) {
    resetInput.value = todayISO();
  }
  $("#heroMessage").textContent =
    state.profile.vow || "You do not have to feel healed today. You only have to stay close to yourself.";
  $("#nextMilestone").textContent = upcomingMilestone
    ? `${upcomingMilestone - noContactDays} ${upcomingMilestone - noContactDays === 1 ? "day" : "days"} to your Day ${upcomingMilestone} milestone`
    : "Keep protecting the progress you have made.";

  const bestBadge = $("#bestStreakBadge");
  if (bestBadge) {
    if (bestStreak > noContactDays && bestStreak > 0) {
      bestBadge.textContent = `Longest streak: ${bestStreak} ${bestStreak === 1 ? "day" : "days"}`;
      bestBadge.classList.remove("hidden");
    } else {
      bestBadge.classList.add("hidden");
    }
  }

  startLiveTimer();
  renderDailyStage(noContactDays);
  renderCalendar();
  renderLetters();
  renderRealityChecks();
  renderVault();
  renderTrendChart();
  renderTimeline();
  updateShareText();
  drawShareCard();
}

function renderDailyStage(currentNoContactDays) {
  const card = $("#dailyStageCard");
  if (!card || typeof getDailyStage !== "function") return;

  const maxUnlocked = Math.max(0, currentNoContactDays);
  if (viewedStageDay === null || viewedStageDay > maxUnlocked) {
    viewedStageDay = maxUnlocked;
  }

  const displayDay = Math.max(0, Math.min(viewedStageDay, maxUnlocked));
  const stage = getDailyStage(displayDay);
  const isToday = displayDay === maxUnlocked;

  $("#dailyPhasePill").textContent = stage.phase.label;
  $("#dailyStageDayLabel").textContent = isToday
    ? `Today · Day ${displayDay}`
    : `Unlocked earlier · Day ${displayDay} of ${maxUnlocked}`;
  $("#dailyStageTitle").textContent = `Day ${displayDay} — ${stage.title}`;
  $("#dailyStageHappening").textContent = stage.happening;
  $("#dailyStageAction").textContent = stage.microAction;
  const actionPreview = $("#dailyStageActionPreview");
  if (actionPreview) actionPreview.textContent = stage.microAction;
  $("#dailyStageReminder").textContent = `“${stage.reminder}”`;

  const guideLink = $("#dailyStageGuideLink");
  if (guideLink) {
    if (stage.guidePath) {
      guideLink.href = `./${stage.guidePath}`;
      guideLink.textContent = stage.guideLabel || "Read related guide";
      guideLink.classList.remove("hidden");
    } else {
      guideLink.classList.add("hidden");
    }
  }

  const prevBtn = $("#stagePrevDayBtn");
  const nextBtn = $("#stageNextDayBtn");
  const todayBtn = $("#stageTodayBtn");
  if (prevBtn) prevBtn.disabled = displayDay <= 0;
  if (nextBtn) nextBtn.disabled = displayDay >= maxUnlocked;
  if (todayBtn) todayBtn.classList.toggle("hidden", isToday);

  const teaser = $("#dailyStageTeaser");
  if (teaser) {
    if (isToday && stage.nextPreview) {
      const unlockText =
        stage.nextPreview.nextDay === displayDay + 1
          ? `Unlocks tomorrow · Day ${stage.nextPreview.nextDay}: ${stage.nextPreview.title}`
          : `Next milestone · Day ${stage.nextPreview.nextDay}: ${stage.nextPreview.title}`;
      teaser.textContent = unlockText;
      teaser.classList.remove("hidden");
    } else if (!isToday) {
      teaser.textContent = `Viewing Day ${displayDay} · Today is Day ${maxUnlocked}`;
      teaser.classList.remove("hidden");
    } else {
      teaser.classList.add("hidden");
    }
  }
}

function renderCalendar() {
  const grid = $("#calendarGrid");
  const monthLabel = $("#calendarMonthLabel");
  if (!grid || !monthLabel || !state.profile) return;

  const counterStartDate = getCounterStartDate();
  const today = todayISO();
  const checkinsByDate = new Map(state.checkins.map((item) => [item.date, item]));
  const resetsByDate = new Set((state.resets || []).map((item) => item.newStart));

  const firstDay = new Date(calendarViewYear, calendarViewMonth, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(calendarViewYear, calendarViewMonth + 1, 0).getDate();

  monthLabel.textContent = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric"
  }).format(firstDay);

  const cells = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push('<span class="cal-empty" aria-hidden="true"></span>');
  }

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
    const iso = `${calendarViewYear}-${String(calendarViewMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    const checkin = checkinsByDate.get(iso);
    const isToday = iso === today;
    const isStart = iso === counterStartDate;
    const isStreak =
      isValidISODate(counterStartDate) &&
      calendarDaysBetween(counterStartDate, iso) >= 0 &&
      calendarDaysBetween(iso, today) >= 0;

    const classes = ["cal-day"];
    if (isStreak) classes.push("is-streak");
    if (isStart) classes.push("is-start");
    if (isToday) classes.push("is-today");
    if (checkin) classes.push(checkin.urge ? "has-urge" : "has-checkin");
    if (resetsByDate.has(iso)) classes.push("is-reset");

    const dot = checkin
      ? `<span class="cal-dot ${checkin.urge ? "dot-urge" : "dot-checkin"}" aria-hidden="true"></span>`
      : "";

    cells.push(
      `<button type="button" class="${classes.join(" ")}" data-cal-date="${iso}" aria-label="${formatDate(iso)}${isStreak ? ", no contact day" : ""}${checkin ? ", check-in saved" : ""}"><span>${dayNum}</span>${dot}</button>`
    );
  }

  grid.innerHTML = cells.join("");
}

function showCalendarDayDetail(iso) {
  const detail = $("#calendarDayDetail");
  if (!detail || !state.profile) return;
  const counterStartDate = getCounterStartDate();
  const today = todayISO();
  const checkin = state.checkins.find((item) => item.date === iso);
  const reset = (state.resets || []).find((item) => item.newStart === iso);

  const parts = [formatDate(iso)];
  const streakOffset = calendarDaysBetween(counterStartDate, iso);
  const isFuture = calendarDaysBetween(iso, today) < 0;

  if (isFuture) {
    parts.push("Upcoming day");
  } else if (iso === counterStartDate) {
    parts.push("Streak start date (Day 0)");
  } else if (streakOffset > 0) {
    parts.push(`No Contact Day ${streakOffset}`);
  }

  if (reset) {
    parts.push(reset.trigger ? `Clean reset (trigger: ${reset.trigger})` : "Clean reset");
  }

  if (checkin) {
    const urgeText = checkin.urge ? "Urge resisted" : "Calm check-in";
    parts.push(`${urgeText} · Missing ${checkin.missLevel}/10`);
    if (checkin.note) parts.push(`“${checkin.note}”`);
  } else if (!isFuture && streakOffset >= 0) {
    parts.push("No check-in logged");
  }

  detail.textContent = parts.join(" · ");
}

function renderLetters() {
  const today = todayISO();
  const recipientEl = $("#chatRecipientName");
  if (recipientEl) {
    recipientEl.textContent = (state.profile?.personName || "").trim() || "Someone";
  }

  const stream = $("#lettersList");
  if (!state.letters.length) {
    stream.innerHTML = `
      <div class="sim-bubble sim-bubble-system">
        <p>Write the message you wish you could text them. It stays trapped right here in your browser—never delivered.</p>
      </div>
    `;
    return;
  }

  const itemsHtml = state.letters
    .map((item, originalIndex) => {
      const daysLeft = item.openAt ? calendarDaysBetween(today, item.openAt) : 0;
      const isLocked = Boolean(item.openAt && daysLeft > 0 && !item.unlockedEarly);
      const statusLabel = item.openAt
        ? isLocked
          ? `Sealed until ${formatDate(item.openAt)} · ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`
          : item.unlockedEarly
            ? `Opened early · Not sent`
            : `Unlocked ${formatDate(item.openAt)} · Not sent`
        : "Held safely · Not sent";

      const bodyHtml = isLocked
        ? `<p class="sealed-letter-note">Locked away until ${formatDate(item.openAt)} so you can read it with distance.</p>
           <button class="text-action-btn" type="button" data-unlock-letter="${originalIndex}">Open early</button>`
        : `<p>${escapeHTML(item.text)}</p>`;

      return `
        <article class="sim-bubble sim-bubble-outgoing">
          ${bodyHtml}
          <div class="sim-bubble-meta">
            <span>${formatDate(item.date)} · ${statusLabel}</span>
            <button class="item-delete-btn" type="button" data-delete-letter="${originalIndex}" aria-label="Delete unsent message">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");

  const replyText =
    typeof getGroundingReply === "function"
      ? getGroundingReply(state.letters.length - 1)
      : "Held safely on this device. Nothing was sent.";

  stream.innerHTML =
    itemsHtml +
    `<div class="sim-bubble sim-bubble-system"><p>${escapeHTML(replyText)}</p></div>`;
  stream.scrollTop = stream.scrollHeight;
}

function renderRealityChecks() {
  const list = $("#realityList");
  if (!list) return;
  const items = Array.isArray(state.realityChecks) ? state.realityChecks : [];
  list.innerHTML = items.length
    ? items
        .map((item, originalIndex) => ({ item, originalIndex }))
        .reverse()
        .map(
          ({ item, originalIndex }) => `
          <article class="list-item reality-item">
            <div class="list-item-head">
              <span>Saved ${formatDate(item.date)} · Reality check</span>
              <button class="item-delete-btn" type="button" data-delete-reality="${originalIndex}" aria-label="Delete reality check">Delete</button>
            </div>
            <p>${escapeHTML(item.text)}</p>
          </article>
        `
        )
        .join("")
    : `<article class="list-item"><p>No reality checks saved yet. Add 2–3 honest reasons it ended so your future self has them during late-night urges.</p></article>`;
}

function renderTrendChart() {
  const mount = $("#trendChartMount");
  const summaryEl = $("#trendSummary");
  if (!mount || !summaryEl || typeof buildTrendChartSVG !== "function") return;
  const result = buildTrendChartSVG(state.checkins, formatDate);
  summaryEl.textContent = result.summary;
  mount.innerHTML = result.hasChart
    ? result.svg
    : `<div class="trend-empty-placeholder">Your missing-level line chart will appear here once you log two different days.</div>`;
}

function renderVault() {
  $("#vaultList").innerHTML = state.vault.length
    ? state.vault
        .map((item, originalIndex) => ({ item, originalIndex }))
        .reverse()
        .map(
          ({ item, originalIndex }) => `
          <article class="list-item">
            <div class="list-item-head">
              <span>${escapeHTML(item.type)} · ${formatDate(item.date)}</span>
              <button class="item-delete-btn" type="button" data-delete-vault="${originalIndex}" aria-label="Delete memory">Delete</button>
            </div>
            <p><strong>${escapeHTML(item.title)}</strong></p>
            <p>${escapeHTML(item.content || "Sealed.")}</p>
          </article>
        `
        )
        .join("")
    : `<article class="list-item"><p>You can seal a song, a place, a sentence, or a promise here.</p></article>`;
}

function renderTimeline() {
  const counterStartDate = getCounterStartDate();
  const noContactDays = daysBetween(counterStartDate);
  const milestoneText = [
    [1, "Day 1", "Everything may still feel loud, but you started tracking instead of reaching out."],
    [7, "Day 7", "The first week matters. You gave yourself space through the hardest early stretch."],
    [14, "Day 14", "Missing them may still arrive, but it does not have to take the whole day."],
    [30, "Day 30", "You are learning not to treat every notification as an answer."],
    [50, "Day 50", "Your own rhythm is starting to become visible again."],
    [100, "Day 100", "The relationship can be part of your story without being the whole story."],
    [365, "Day 365", "A year later, the memory can exist without running your life."]
  ];

  const milestones = milestoneText
    .filter(([day]) => noContactDays >= day)
    .map(([day, title, text]) => ({
      sortDay: day,
      heading: `${title} milestone`,
      text,
      kind: "milestone"
    }));

  const checkins = state.checkins.map((item) => {
    const rawDay = calendarDaysBetween(counterStartDate, item.date);
    const daySuffix = Number.isFinite(rawDay) && rawDay >= 0 ? `Day ${rawDay}` : "Earlier streak";
    return {
      sortDay: Number.isFinite(rawDay) ? rawDay : -99999,
      heading: `${formatDate(item.date)} · Missing level ${item.missLevel}/10 · ${daySuffix}`,
      text:
        item.note ||
        (item.urge
          ? "You felt the urge to contact them, and you came here first."
          : "You completed a quiet check-in today."),
      kind: "checkin"
    };
  });

  const resetNodes = (state.resets || []).map((item) => {
    const rawDay = calendarDaysBetween(counterStartDate, item.newStart);
    return {
      sortDay: Number.isFinite(rawDay) ? rawDay : -99998,
      heading: `${formatDate(item.newStart)} · Clean streak reset (previous: ${item.previousDays} ${item.previousDays === 1 ? "day" : "days"})`,
      text: item.trigger ? `Trigger noted: ${item.trigger}` : "Restarted cleanly without deleting your recovery history.",
      kind: "reset"
    };
  });

  const nodes = [...milestones, ...checkins, ...resetNodes].sort((a, b) => b.sortDay - a.sortDay);
  $("#timelineList").innerHTML = nodes.length
    ? nodes
        .map(
          (item) => `
          <div class="timeline-node">
            <strong>${escapeHTML(item.heading)}</strong>
            <p>${escapeHTML(item.text)}</p>
          </div>
        `
        )
        .join("")
    : `<div class="timeline-node"><strong>Day 0</strong><p>Your recovery milestones will appear here as your no-contact streak grows.</p></div>`;
}

function updateShareText(force = false) {
  const shareText = $("#shareText");
  if (!force && shareTextDirty) return;
  const latest = state.checkins.at(-1);
  shareText.value = latest?.note || "I did not text them today. I came back to myself instead.";
}

function drawShareCard() {
  if (!state.profile) return;
  const canvas = $("#shareCanvas");
  const counterStartDate = getCounterStartDate();
  const noContactDays = daysBetween(counterStartDate);
  const personName = (state.profile.personName || "").trim();
  const showName = !$("#hideName").checked && Boolean(personName);
  const theme = $("#shareTheme")?.value || "moonlit";

  drawMilestoneCard(canvas, {
    days: noContactDays,
    personName,
    showName,
    message: $("#shareText").value,
    theme,
    footerLine: `Protected since ${formatDate(counterStartDate)} · ${new Intl.DateTimeFormat("en-US").format(new Date())}`
  });
}

$("#setupForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const setupError = $("#setupError");
  const personName = form.get("personName").trim();
  const startDate = normalizeDateInput(form.get("startDate"));
  const breakupDate = normalizeDateInput(form.get("breakupDate"));
  const lastContactDate = normalizeDateInput(form.get("lastContactDate"));

  setupError.textContent = "";
  if (!lastContactDate) {
    setupError.textContent = "Please choose the date of your last contact.";
    return;
  }
  if (![startDate, breakupDate, lastContactDate].every((value) => isValidISODate(value, { allowEmpty: true }))) {
    setupError.textContent = "Use a valid date like 2023-05-01 or 20230501.";
    return;
  }
  if (calendarDaysBetween(lastContactDate) < 0) {
    setupError.textContent = "Your last contact date cannot be in the future.";
    return;
  }
  if (breakupDate && calendarDaysBetween(breakupDate) < 0) {
    setupError.textContent = "Your breakup date cannot be in the future.";
    return;
  }
  if (startDate && calendarDaysBetween(startDate) < 0) {
    setupError.textContent = "Your relationship start date cannot be in the future.";
    return;
  }

  state.profile = {
    personName,
    startDate,
    breakupDate: breakupDate || lastContactDate,
    lastContactDate,
    vow: form.get("vow").trim()
  };
  saveState();
  window.trackEvent?.("tracker_created");
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

$("#checkinForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const today = todayISO();
  const existingIndex = state.checkins.findIndex((item) => item.date === today);
  const item = {
    date: today,
    missLevel: Number(form.get("missLevel")),
    urge: form.get("urge") === "on",
    note: form.get("note").trim()
  };
  const isFirstToday = existingIndex < 0;
  if (existingIndex >= 0) state.checkins[existingIndex] = item;
  else state.checkins.push(item);
  saveState();
  $("#todayResult").textContent = item.urge
    ? "You put the urge here first. That is not avoidance; it is a pause that protects your peace."
    : "You did not contact them today. That is not cold; it is you protecting your healing.";
  window.trackEvent?.("daily_checkin_saved", {
    urge: item.urge,
    missLevel: item.missLevel
  });
  if (isFirstToday) {
    window.trackEvent?.("daily_checkin_first_saved");
  }
  render();
});

$("#missLevel").addEventListener("input", (event) => {
  $("#missValue").textContent = event.target.value;
});

function saveUnsentLetter(mode = "seal") {
  const input = $("#letterInput");
  const hint = $("#letterHoldHint");
  const text = (input?.value || "").trim();
  if (!text) {
    if (hint) hint.textContent = "Type at least one honest sentence before holding or sending.";
    return;
  }
  const today = todayISO();
  state.letters.push({
    date: today,
    text,
    openAt: mode === "later" ? addDaysISO(today, 30) : "",
    unlockedEarly: false
  });
  $("#letterForm").reset();
  if (hint) {
    hint.textContent =
      mode === "later"
        ? `Sealed for 30 days (unlocks ${formatDate(addDaysISO(today, 30))}).`
        : "Held privately on this device—never sent.";
  }
  saveState();
  window.trackEvent?.("unsent_letter_saved", { mode });
  render();
}

$("#letterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  saveUnsentLetter("seal");
});

if (typeof attachHoldAction === "function") {
  attachHoldAction($("#holdSealLetterBtn"), {
    durationMs: 1800,
    onComplete: () => saveUnsentLetter("later")
  });
}

$$("[data-reality-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = $("#realityInput");
    if (!input) return;
    input.value = btn.dataset.realityPreset;
    input.focus();
  });
});

$("#realityForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#realityInput");
  const text = (input?.value || "").trim();
  if (!text) return;
  state.realityChecks = Array.isArray(state.realityChecks) ? state.realityChecks : [];
  state.realityChecks.push({
    date: todayISO(),
    text
  });
  event.currentTarget.reset();
  saveState();
  renderRealityChecks();
});

$("#realityList")?.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest("[data-delete-reality]");
  if (!deleteBtn) return;
  const idx = Number(deleteBtn.dataset.deleteReality);
  if (!Number.isInteger(idx) || !state.realityChecks[idx]) return;
  if (!confirm("Delete this reality check note?")) return;
  state.realityChecks.splice(idx, 1);
  saveState();
  renderRealityChecks();
});

$("#lettersList").addEventListener("click", (event) => {
  const unlockBtn = event.target.closest("[data-unlock-letter]");
  if (unlockBtn) {
    const idx = Number(unlockBtn.dataset.unlockLetter);
    if (!Number.isInteger(idx) || !state.letters[idx]) return;
    if (!confirm("Open this 30-day letter early?")) return;
    state.letters[idx].unlockedEarly = true;
    saveState();
    renderLetters();
    return;
  }

  const deleteBtn = event.target.closest("[data-delete-letter]");
  if (deleteBtn) {
    const idx = Number(deleteBtn.dataset.deleteLetter);
    if (!Number.isInteger(idx) || !state.letters[idx]) return;
    if (!confirm("Delete this unsent letter from this browser?")) return;
    state.letters.splice(idx, 1);
    saveState();
    renderLetters();
  }
});

$("#vaultForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  state.vault.push({
    date: todayISO(),
    type: form.get("type"),
    title: form.get("title").trim(),
    content: form.get("content").trim()
  });
  event.currentTarget.reset();
  saveState();
  window.trackEvent?.("memory_saved", {
    type: state.vault.at(-1).type
  });
  render();
});

$("#vaultList").addEventListener("click", (event) => {
  const deleteBtn = event.target.closest("[data-delete-vault]");
  if (!deleteBtn) return;
  const idx = Number(deleteBtn.dataset.deleteVault);
  if (!Number.isInteger(idx) || !state.vault[idx]) return;
  if (!confirm("Delete this memory from your vault?")) return;
  state.vault.splice(idx, 1);
  saveState();
  render();
});

$("#calendarGrid")?.addEventListener("click", (event) => {
  const dayBtn = event.target.closest("[data-cal-date]");
  if (!dayBtn) return;
  $$("#calendarGrid .cal-day.is-selected").forEach((el) => el.classList.remove("is-selected"));
  dayBtn.classList.add("is-selected");
  showCalendarDayDetail(dayBtn.dataset.calDate);
});

$("#calPrevMonth")?.addEventListener("click", () => {
  calendarViewMonth -= 1;
  if (calendarViewMonth < 0) {
    calendarViewMonth = 11;
    calendarViewYear -= 1;
  }
  renderCalendar();
});

$("#calNextMonth")?.addEventListener("click", () => {
  calendarViewMonth += 1;
  if (calendarViewMonth > 11) {
    calendarViewMonth = 0;
    calendarViewYear += 1;
  }
  renderCalendar();
});

$("#calTodayMonth")?.addEventListener("click", () => {
  const todayDate = new Date();
  calendarViewYear = todayDate.getFullYear();
  calendarViewMonth = todayDate.getMonth();
  renderCalendar();
  showCalendarDayDetail(todayISO());
});

// Clean streak reset (keeps history & best streak)
$("#toggleStreakResetBtn")?.addEventListener("click", () => {
  const panel = $("#streakResetPanel");
  if (!panel) return;
  panel.classList.toggle("hidden");
  if (!panel.classList.contains("hidden")) {
    $("#resetStreakDate").value = todayISO();
    $("#streakResetError").textContent = "";
  }
});

$("#cancelStreakResetBtn")?.addEventListener("click", () => {
  $("#streakResetPanel")?.classList.add("hidden");
});

function commitCleanStreakReset() {
  if (!state.profile) return;
  const formEl = $("#streakResetForm");
  if (!formEl) return;
  const form = new FormData(formEl);
  const newLastContactDate = normalizeDateInput(form.get("newLastContactDate"));
  const trigger = String(form.get("trigger") || "").trim();
  const errorEl = $("#streakResetError");
  errorEl.textContent = "";

  if (!isValidISODate(newLastContactDate)) {
    errorEl.textContent = "Use a valid date like 2026-07-24 or 20260724.";
    return;
  }
  if (calendarDaysBetween(newLastContactDate) < 0) {
    errorEl.textContent = "The reset date cannot be in the future.";
    return;
  }

  const previousStart = getCounterStartDate();
  const previousDays = daysBetween(previousStart);
  state.bestStreak = Math.max(state.bestStreak || 0, previousDays);
  state.resets = Array.isArray(state.resets) ? state.resets : [];
  state.resets.push({
    date: todayISO(),
    previousStart,
    previousDays,
    newStart: newLastContactDate,
    trigger
  });
  state.profile.lastContactDate = newLastContactDate;
  viewedStageDay = null;
  saveState();
  formEl.reset();
  if ($("#resetStreakDate")) $("#resetStreakDate").value = todayISO();
  const statusEl = $("#streakResetError");
  if (statusEl) statusEl.textContent = "Clean reset saved. Your past check-ins, letters, and longest streak were kept.";
  window.trackEvent?.("streak_reset_saved");
  render();
}

$("#streakResetForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
});

if (typeof attachHoldAction === "function") {
  attachHoldAction($("#holdConfirmResetBtn"), {
    durationMs: 1800,
    onComplete: commitCleanStreakReset
  });
}

// Local JSON export & import backup
$("#exportBackupBtn")?.addEventListener("click", () => {
  const payload = {
    version: 1,
    exportedAt: todayISO(),
    data: state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `no-contact-days-backup-${todayISO()}.json`;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  const status = $("#backupStatus");
  if (status) {
    status.textContent = `Backup exported (${todayISO()}). Keep this file private.`;
    status.classList.remove("hidden");
  }
  window.trackEvent?.("backup_exported");
});

$("#importBackupInput")?.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  const status = $("#backupStatus");
  if (!file) return;

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const candidate = parsed?.data && typeof parsed.data === "object" ? parsed.data : parsed;
    if (!candidate || typeof candidate !== "object" || !candidate.profile || !isValidISODate(normalizeDateInput(candidate.profile.lastContactDate || candidate.profile.breakupDate || ""))) {
      throw new Error("Invalid backup file");
    }
    if (!confirm("Import this backup? It will replace the tracker currently saved in this browser.")) return;
    state = {
      profile: {
        personName: String(candidate.profile.personName || "").slice(0, 24),
        startDate: isValidISODate(normalizeDateInput(candidate.profile.startDate || "")) ? normalizeDateInput(candidate.profile.startDate) : "",
        breakupDate: isValidISODate(normalizeDateInput(candidate.profile.breakupDate || "")) ? normalizeDateInput(candidate.profile.breakupDate) : normalizeDateInput(candidate.profile.lastContactDate),
        lastContactDate: normalizeDateInput(candidate.profile.lastContactDate || candidate.profile.breakupDate),
        vow: String(candidate.profile.vow || "").slice(0, 120)
      },
      checkins: Array.isArray(candidate.checkins) ? candidate.checkins : [],
      letters: Array.isArray(candidate.letters) ? candidate.letters : [],
      vault: Array.isArray(candidate.vault) ? candidate.vault : [],
      realityChecks: Array.isArray(candidate.realityChecks) ? candidate.realityChecks : [],
      resets: Array.isArray(candidate.resets) ? candidate.resets : [],
      bestStreak: Number.isFinite(Number(candidate.bestStreak)) ? Math.max(0, Number(candidate.bestStreak)) : 0
    };
    saveState();
    render();
    if (status) {
      status.textContent = "Backup restored into this browser.";
      status.classList.remove("hidden");
    }
  } catch {
    if (status) {
      status.textContent = "Could not import that file. Choose a JSON backup exported from No Contact Days.";
      status.classList.remove("hidden");
    }
  }
});

function openTrackerTab(tabName) {
  const button = $(`.tab[data-tab="${tabName}"]`);
  const panel = $(`#${tabName}Panel`);
  if (!button || !panel) return;
  $$(".tab").forEach((tab) => tab.classList.toggle("active", tab === button));
  $$(".tab-panel").forEach((p) => p.classList.add("hidden"));
  panel.classList.remove("hidden");
  $$("[data-mobile-tab]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.mobileTab === tabName);
  });
  const drawer = $("#mobileToolsDrawer");
  const toggleBtn = $("#toggleMobileToolsBtn");
  if (drawer && !drawer.classList.contains("hidden")) {
    drawer.classList.add("hidden");
    toggleBtn?.setAttribute("aria-expanded", "false");
  }
  if (tabName === "share") drawShareCard();
  if (tabName === "calendar") renderCalendar();
  if (tabName === "settings") {
    const resetInput = $("#resetStreakDate");
    if (resetInput) resetInput.value = todayISO();
  }
}

$$(".tab").forEach((button) => {
  button.addEventListener("click", () => openTrackerTab(button.dataset.tab));
});

$$("[data-mobile-tab]").forEach((button) => {
  button.addEventListener("click", () => openTrackerTab(button.dataset.mobileTab));
});

$("#toggleMobileToolsBtn")?.addEventListener("click", () => {
  const drawer = $("#mobileToolsDrawer");
  const btn = $("#toggleMobileToolsBtn");
  if (!drawer || !btn) return;
  const isOpen = !drawer.classList.toggle("hidden");
  btn.setAttribute("aria-expanded", String(isOpen));
});

$("#checkinShortcut")?.addEventListener("click", () => openTrackerTab("today"));
$("#progressShortcut")?.addEventListener("click", () => openTrackerTab("calendar"));

$("#shareText").addEventListener("input", () => {
  shareTextDirty = true;
  drawShareCard();
});
$("#hideName").addEventListener("change", drawShareCard);
$("#shareTheme")?.addEventListener("change", drawShareCard);

$("#downloadCard").addEventListener("click", () => {
  drawShareCard();
  const link = document.createElement("a");
  link.download = `no-contact-days-card-${todayISO()}.png`;
  link.href = $("#shareCanvas").toDataURL("image/png");
  link.click();
  window.trackEvent?.("milestone_card_downloaded");
});

$("#copyToolLink").addEventListener("click", async () => {
  const url = "https://www.thenocontacttracker.com/no-contact-tracker/";
  const result = $("#copyToolLinkResult");
  try {
    await navigator.clipboard.writeText(url);
    result.textContent = "Free tracker link copied.";
    window.trackEvent?.("free_tracker_link_copied");
  } catch {
    result.textContent = "Copy this link: thenocontacttracker.com/no-contact-tracker/";
  }
});

$("#stagePrevDayBtn")?.addEventListener("click", () => {
  if (!state.profile) return;
  const maxUnlocked = daysBetween(getCounterStartDate());
  const current = viewedStageDay === null ? maxUnlocked : viewedStageDay;
  viewedStageDay = Math.max(0, current - 1);
  renderDailyStage(maxUnlocked);
});

$("#stageNextDayBtn")?.addEventListener("click", () => {
  if (!state.profile) return;
  const maxUnlocked = daysBetween(getCounterStartDate());
  const current = viewedStageDay === null ? maxUnlocked : viewedStageDay;
  viewedStageDay = Math.min(maxUnlocked, current + 1);
  renderDailyStage(maxUnlocked);
});

$("#stageTodayBtn")?.addEventListener("click", () => {
  if (!state.profile) return;
  const maxUnlocked = daysBetween(getCounterStartDate());
  viewedStageDay = maxUnlocked;
  renderDailyStage(maxUnlocked);
});

$("#resetBtn").addEventListener("click", () => {
  const confirmed = confirm("Clear all tracker data? This removes your profile, check-ins, unsent messages, memories, and streak history, plus the saved calculator date in this browser. Export a backup first if you want to keep a copy.");
  if (!confirmed) return;
  state = { ...defaultState };
  viewedStageDay = null;
  saveState();
  clearSavedCalculatorDate();
  render();
});

function updateSetupPreview() {
  const input = $("#setupLastContactDate");
  const preview = $("#setupLivePreview");
  if (!input || !preview) return;
  const value = normalizeDateInput(input.value);
  if (!isValidISODate(value)) {
    preview.classList.add("hidden");
    preview.textContent = "";
    return;
  }
  const days = calendarDaysBetween(value);
  if (days < 0) {
    preview.classList.add("hidden");
    preview.textContent = "";
    return;
  }
  const milestoneDays = [7, 14, 30, 60, 90, 100, 180, 365];
  const next = milestoneDays.find((d) => d > days);
  const nextText = next
    ? `${next - days} ${next - days === 1 ? "day" : "days"} to Day ${next}`
    : "Over a year of no contact";
  preview.textContent =
    days === 0
      ? `Day 0 today (counts full days since ${formatDate(value)}) · ${nextText}`
      : `Day ${days} since ${formatDate(value)} · ${nextText}`;
  preview.classList.remove("hidden");
}

$("#setupLastContactDate")?.addEventListener("input", updateSetupPreview);
$("#setupLastContactDate")?.addEventListener("change", updateSetupPreview);

bindDateQuickPicks(document, updateSetupPreview);

const prefilledLastContactDate = normalizeDateInput(new URLSearchParams(location.search).get("lastContactDate") || "");
if (!state.profile) {
  if (isValidISODate(prefilledLastContactDate)) {
    $("#setupForm [name=lastContactDate]").value = prefilledLastContactDate;
    window.trackEvent?.("tracker_setup_date_prefilled");
  } else {
    const savedCalculatorDate = readSavedLastContactDate();
    if (savedCalculatorDate) {
      $("#setupForm [name=lastContactDate]").value = savedCalculatorDate;
    }
  }
  updateSetupPreview();
}

render();
