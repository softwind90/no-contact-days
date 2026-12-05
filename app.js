const {
  TRACKER_STORE_KEY: storeKey,
  todayISO,
  normalizeDateInput,
  isValidISODate,
  calendarDaysBetween,
  daysBetween,
  addDaysISO,
  formatShortDate: formatDate,
  readSavedLastContactDate,
  syncLastContactDate,
  clearSavedCalculatorDate
} = window.NoContactDateUtils;

const defaultState = {
  profile: null,
  checkins: [],
  letters: [],
  vault: []
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

let state = loadState();
let shareTextDirty = false;

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem(storeKey)) };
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

function render() {
  if (!state.profile) {
    $("#setupPanel").classList.remove("hidden");
    $("#dashboard").classList.add("hidden");
    document.body.classList.remove("has-tracker");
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

  $("#noContactHeadline").textContent = noContactDays;
  $("#heroNoContactDays").textContent = noContactDays;
  $("#lastContactDisplay").textContent = formatDate(counterStartDate);
  $("#personContext").textContent = personName ? ` with ${personName}` : "";
  $("#daysApart").textContent = apartDays;
  $("#togetherDays").textContent = togetherDays ? `${togetherDays} days` : "Not set";
  $("#checkinCount").textContent = state.checkins.length;
  $("#vaultCount").textContent = state.vault.length;
  $("#heroMessage").textContent = state.profile.vow || "You do not have to feel healed today. You only have to stay close to yourself.";
  $("#nextMilestone").textContent = upcomingMilestone
    ? `${upcomingMilestone - noContactDays} ${upcomingMilestone - noContactDays === 1 ? "day" : "days"} to your Day ${upcomingMilestone} milestone`
    : "Keep protecting the progress you have made.";

  renderLetters();
  renderVault();
  renderTimeline();
  updateShareText();
  drawShareCard();
}

function renderLetters() {
  $("#lettersList").innerHTML = state.letters.length
    ? state.letters
        .slice()
        .reverse()
        .map((item) => `
          <article class="list-item">
            <span>${formatDate(item.date)} · ${item.openAt ? `Open on ${formatDate(item.openAt)}` : "Sealed"}</span>
            <p>${escapeHTML(item.text)}</p>
          </article>
        `)
        .join("")
    : `<article class="list-item"><p>No unsent letters yet.</p></article>`;
}

function renderVault() {
  $("#vaultList").innerHTML = state.vault.length
    ? state.vault
        .slice()
        .reverse()
        .map((item) => `
          <article class="list-item">
            <span>${escapeHTML(item.type)} · ${formatDate(item.date)}</span>
            <p><strong>${escapeHTML(item.title)}</strong></p>
            <p>${escapeHTML(item.content || "Sealed.")}</p>
          </article>
        `)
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
      text: item.note || (item.urge ? "You felt the urge to contact them, and you came here first." : "You completed a quiet check-in today."),
      kind: "checkin"
    };
  });

  const nodes = [...milestones, ...checkins].sort((a, b) => b.sortDay - a.sortDay);
  $("#timelineList").innerHTML = nodes.length
    ? nodes
        .map((item) => `
          <div class="timeline-node">
            <strong>${escapeHTML(item.heading)}</strong>
            <p>${escapeHTML(item.text)}</p>
          </div>
        `)
        .join("")
    : `<div class="timeline-node"><strong>Day 0</strong><p>Your recovery milestones will appear here as your no-contact streak grows.</p></div>`;
}

function updateShareText(force = false) {
  const shareText = $("#shareText");
  if (!force && shareTextDirty) return;
  const latest = state.checkins.at(-1);
  shareText.value = latest?.note || "I did not text them today. I came back to myself instead.";
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(/(\s+)/);
  let line = "";
  words.forEach((word, index) => {
    const testLine = line + word;
    if (ctx.measureText(testLine.trim()).width > maxWidth && line.trim()) {
      ctx.fillText(line, x, y);
      line = word.trimStart();
      y += lineHeight;
    } else {
      line = testLine;
    }
    if (index === words.length - 1 && line.trim()) ctx.fillText(line.trimEnd(), x, y);
  });
}

function drawShareCard() {
  if (!state.profile) return;
  const canvas = $("#shareCanvas");
  const ctx = canvas.getContext("2d");
  const counterStartDate = getCounterStartDate();
  const noContactDays = daysBetween(counterStartDate);
  const personName = (state.profile.personName || "").trim();
  const showName = !$("#hideName").checked && Boolean(personName);
  const cardHeadline = showName ? `No contact with ${personName}` : "No contact streak";
  const text = $("#shareText").value.trim() || "I did not text them today. I came back to myself instead.";

  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  // Moonlit Mist background gradient
  const bg = ctx.createLinearGradient(0, 0, width * 0.4, height);
  bg.addColorStop(0, "#071724");
  bg.addColorStop(0.52, "#0f293c");
  bg.addColorStop(1, "#183c4f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Top-right moonlight glow
  const topGlow = ctx.createRadialGradient(840, 190, 30, 840, 190, 480);
  topGlow.addColorStop(0, "rgba(155, 218, 206, 0.28)");
  topGlow.addColorStop(0.55, "rgba(116, 179, 173, 0.1)");
  topGlow.addColorStop(1, "rgba(155, 218, 206, 0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  // Lower mist glow
  const lowerGlow = ctx.createRadialGradient(220, 1140, 20, 220, 1140, 520);
  lowerGlow.addColorStop(0, "rgba(128, 196, 186, 0.16)");
  lowerGlow.addColorStop(1, "rgba(128, 196, 186, 0)");
  ctx.fillStyle = lowerGlow;
  ctx.fillRect(0, 0, width, height);

  // Translucent dark glass frame
  ctx.fillStyle = "rgba(10, 29, 43, 0.72)";
  roundRect(ctx, 88, 88, 904, 1174, 38);
  ctx.fill();

  ctx.strokeStyle = "rgba(224, 244, 241, 0.28)";
  ctx.lineWidth = 2.5;
  roundRect(ctx, 88, 88, 904, 1174, 38);
  ctx.stroke();

  ctx.strokeStyle = "rgba(155, 218, 206, 0.16)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, 124, 124, 832, 1102, 26);
  ctx.stroke();

  // Brand eyebrow
  ctx.fillStyle = "#9bdace";
  ctx.font = "700 30px system-ui, -apple-system, sans-serif";
  ctx.fillText("NO CONTACT DAYS", 174, 218);

  // Moon emblem
  ctx.save();
  ctx.fillStyle = "rgba(155, 218, 206, 0.14)";
  ctx.beginPath();
  ctx.arc(854, 206, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8f6f4";
  ctx.beginPath();
  ctx.arc(852, 206, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0e283b";
  ctx.beginPath();
  ctx.arc(864, 198, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Streak headline & day count
  ctx.fillStyle = "#c9e0de";
  ctx.font = "600 54px system-ui, -apple-system, sans-serif";
  wrapCanvasText(ctx, cardHeadline, 174, 378, 720, 68);

  ctx.fillStyle = "#f4faf9";
  ctx.font = "800 184px system-ui, -apple-system, sans-serif";
  ctx.fillText(`Day ${noContactDays}`, 166, 616);

  // Divider
  ctx.strokeStyle = "rgba(155, 218, 206, 0.26)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(174, 694);
  ctx.lineTo(906, 694);
  ctx.stroke();

  // Reflection quote
  ctx.fillStyle = "#e1f1ef";
  ctx.font = "600 46px system-ui, -apple-system, sans-serif";
  wrapCanvasText(ctx, text, 174, 792, 730, 66);

  // Footer metadata
  ctx.fillStyle = "#8eb3b5";
  ctx.font = "600 26px system-ui, -apple-system, sans-serif";
  ctx.fillText("Private no contact tracker · thenocontacttracker.com", 174, 1126);
  ctx.fillText(
    `Protected since ${formatDate(counterStartDate)} · ${new Intl.DateTimeFormat("en-US").format(new Date())}`,
    174,
    1174
  );
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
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
  render();
});

$("#missLevel").addEventListener("input", (event) => {
  $("#missValue").textContent = event.target.value;
});

$("#letterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const submitter = event.submitter;
  const form = new FormData(event.currentTarget);
  const text = form.get("letter").trim();
  if (!text) return;
  const today = todayISO();
  state.letters.push({
    date: today,
    text,
    openAt: submitter?.dataset?.mode === "later" ? addDaysISO(today, 30) : ""
  });
  event.currentTarget.reset();
  saveState();
  window.trackEvent?.("unsent_letter_saved", {
    mode: submitter?.dataset?.mode
  });
  render();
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

$$(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".tab").forEach((tab) => tab.classList.toggle("active", tab === button));
    $$(".tab-panel").forEach((panel) => panel.classList.add("hidden"));
    $(`#${button.dataset.tab}Panel`).classList.remove("hidden");
    if (button.dataset.tab === "share") drawShareCard();
  });
});

function openTrackerTab(tabName) {
  const button = $(`.tab[data-tab="${tabName}"]`);
  if (!button) return;
  button.click();
  $(".tabs").scrollIntoView({ behavior: "smooth", block: "start" });
}

$("#checkinShortcut").addEventListener("click", () => openTrackerTab("today"));
$("#progressShortcut").addEventListener("click", () => openTrackerTab("timeline"));

$("#shareText").addEventListener("input", () => {
  shareTextDirty = true;
  drawShareCard();
});
$("#hideName").addEventListener("change", drawShareCard);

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

$("#resetBtn").addEventListener("click", () => {
  const confirmed = confirm("Start over? This will clear the tracker stored in this browser.");
  if (!confirmed) return;
  state = { ...defaultState };
  saveState();
  clearSavedCalculatorDate();
  render();
});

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
}

render();
