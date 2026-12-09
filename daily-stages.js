(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.NoContactDailyStages = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, () => {
  const PHASES = [
    {
      id: "shock",
      number: 1,
      label: "Phase 1 · Shock & Acute Urge",
      range: "Day 0–3",
      minDay: 0,
      maxDay: 3,
      summary: "Your nervous system is reacting to sudden disconnection. Survival and avoiding impulsive texts come first."
    },
    {
      id: "habit-dip",
      number: 2,
      label: "Phase 2 · The Habit Dip",
      range: "Day 4–7",
      minDay: 4,
      maxDay: 7,
      summary: "Initial adrenaline fades while the muscle memory of updating your ex is still loud. Getting through week one is a real win."
    },
    {
      id: "testing-quiet",
      number: 3,
      label: "Phase 3 · Testing the Quiet",
      range: "Day 8–14",
      minDay: 8,
      maxDay: 14,
      summary: "Texting urges often shift toward checking social media or reading into silence. Your triggers become much easier to spot."
    },
    {
      id: "rewiring",
      number: 4,
      label: "Phase 4 · Rewiring Routine",
      range: "Day 15–21",
      minDay: 15,
      maxDay: 21,
      summary: "New daily habits start taking root. Waves of anger, sadness, and sudden pockets of normal can show up in the same week."
    },
    {
      id: "clarity",
      number: 5,
      label: "Phase 5 · Clarity & Patterns",
      range: "Day 22–30",
      minDay: 22,
      maxDay: 30,
      summary: "Distance softens the urgency. You begin seeing the whole relationship—not just the highlight reel—and prepare for a calm Day 30 review."
    },
    {
      id: "grounded",
      number: 6,
      label: "Phase 6 · Grounded Distance",
      range: "Day 31+",
      minDay: 31,
      maxDay: 9999,
      summary: "The breakup stops steering every hour of your day. Your attention returns to sleep, self-trust, and the life you are building next."
    }
  ];

  const DAILY_ENTRIES = [
    {
      day: 0,
      phaseId: "shock",
      title: "Closing the loop",
      happening: "Starting today can feel jarring because every instinct still wants one more reply, explanation, or reassurance. You do not need to feel ready—you only need to stop adding new fuel to the conversation.",
      microAction: "Mute their chat thread and move your messaging app off your home screen so reaching out takes extra effort.",
      reminder: "One quiet boundary today saves you days of waiting.",
      guidePath: "no-contact-rule-after-breakup/",
      guideLabel: "Read the no contact rule guide"
    },
    {
      day: 1,
      phaseId: "shock",
      title: "The silence feels unreal",
      happening: "On day 1, your brain still treats their absence like a temporary error it can fix with the right message. Physical restlessness—checking your phone, tight chest, replaying the last talk—is completely normal.",
      microAction: "Put every sentence you wish you had said into the Unsent Letter tab instead of opening your texting app.",
      reminder: "Surviving the first 24 hours is enough for today.",
      guidePath: "no-contact-day-1/",
      guideLabel: "Read the Day 1 guide"
    },
    {
      day: 2,
      phaseId: "shock",
      title: "The withdrawal peak",
      happening: "Day 2 often hits harder than day 1 because the shock settles into real longing. Your brain is looking for the quick dopamine hit of seeing their name light up your screen.",
      microAction: "Eat something warm, drink water, and text one safe friend—do not isolate yourself with your phone tonight.",
      reminder: "An intense urge is a withdrawal wave, not a sign you should text.",
      guidePath: "want-to-text-your-ex/",
      guideLabel: "Use the 60-second texting pause"
    },
    {
      day: 3,
      phaseId: "shock",
      title: "The first bargaining wave",
      happening: "Around 72 hours in, your mind may start inventing polite excuses to break silence—returning a minor item, apologizing again, or asking a logistics question that can wait.",
      microAction: "Write down the excuse you are tempted to send, then ask honestly: 'Would I still send this if I knew they would not reply?'",
      reminder: "Bargaining is grief wearing a practical disguise.",
      guidePath: "no-contact-day-3/",
      guideLabel: "Read the Day 3 guide"
    },
    {
      day: 4,
      phaseId: "habit-dip",
      title: "When adrenaline wears off",
      happening: "The initial surge of pride, anger, or shock begins fading on day 4, leaving ordinary quiet hours behind. That quiet can feel heavy simply because you used to fill it with small daily updates.",
      microAction: "Pick one small routine for the exact hour you used to text them—a walk, shower, podcast, or short check-in here.",
      reminder: "Quiet feels uncomfortable before it starts feeling peaceful."
    },
    {
      day: 5,
      phaseId: "habit-dip",
      title: "The nostalgia filter",
      happening: "Around day 5, selective memory often kicks in: your mind replays only the warmest moments while quietly editing out the stress, confusion, or unmet needs that led to the breakup.",
      microAction: "List three honest reasons the relationship was hurting you—not out of bitterness, just to keep your memory balanced.",
      reminder: "Missing the good moments does not erase why it ended."
    },
    {
      day: 6,
      phaseId: "habit-dip",
      title: "Unstructured hours feel louder",
      happening: "Free evenings and slow mornings tend to amplify loneliness near the end of week one. Without distractions, the urge to check if they miss you can spike unexpectedly.",
      microAction: "Plan just one concrete thing for tonight—even cooking a real meal or calling someone—so you are not staring at your phone.",
      reminder: "You are one sleep away from holding a full week."
    },
    {
      day: 7,
      phaseId: "habit-dip",
      title: "One full week held",
      happening: "Day 7 can feel bittersweet—you proved you can survive seven days of waves, yet you may still feel frustrated that it still hurts. Seven days is a boundary win, not a healing deadline.",
      microAction: "Open the Milestone Card tab and save your private Day 7 card so your brain sees concrete proof of your self-restraint.",
      reminder: "Seven days of choosing yourself is real evidence you can keep going.",
      guidePath: "no-contact-day-7/",
      guideLabel: "Read the Day 7 guide"
    },
    {
      day: 8,
      phaseId: "testing-quiet",
      title: "The social media side door",
      happening: "Once texting stops, the impulse often reroutes into checking their stories, likes, or active status. Even without sending a message, profile checking keeps your nervous system hooked on them.",
      microAction: "Mute their accounts and clear your recent search history so checking is no longer one effortless tap away.",
      reminder: "Closing the front door works best when you close the side windows too.",
      guidePath: "stop-checking-ex-social-media/",
      guideLabel: "Open the social media friction checklist"
    },
    {
      day: 9,
      phaseId: "testing-quiet",
      title: "Phantom notifications",
      happening: "Every buzz or unread message might still make your stomach jump, hoping it is them. Feeling disappointed when it is not them is a normal part of unlearning emotional anticipation.",
      microAction: "Turn off non-essential lock-screen previews for tonight so your phone stops pulling your nervous system every few minutes.",
      reminder: "Waiting for a notification keeps you living on their schedule."
    },
    {
      day: 10,
      phaseId: "testing-quiet",
      title: "Double digits, mixed feelings",
      happening: "Reaching day 10 often brings a strange mix: a tiny spark of relief in the morning followed by an unexpected wave of grief at night. Non-linear moods mean healing is happening, not stalling.",
      microAction: "Glance at your Calendar tab and notice how many consecutive days you have already protected.",
      reminder: "A hard evening does not cancel ten days of progress."
    },
    {
      day: 11,
      phaseId: "testing-quiet",
      title: "Dreams & sudden flashbacks",
      happening: "Vivid dreams about your ex are extremely common in week two as your brain consolidates emotional memories during sleep. Waking up aching from a dream can make day 11 feel like day 1 again.",
      microAction: "Get out of bed, splash cold water on your face, and log a quick check-in instead of lying there replaying the dream.",
      reminder: "A dream is your brain filing away the past, not a sign from the universe."
    },
    {
      day: 12,
      phaseId: "testing-quiet",
      title: "The 'just checking if they're okay' urge",
      happening: "Concern or guilt can disguise itself as kindness around day 12, tempting you to send a 'hope you are doing well' text. Usually that impulse is still hoping for warmth or reassurance back.",
      microAction: "Keep the kind wish in your head—or write it in an unsent letter sealed for 30 days—without sending it.",
      reminder: "You can wish someone well from a distance.",
      guidePath: "unsent-letter-to-ex-examples/",
      guideLabel: "Read unsent letter examples"
    },
    {
      day: 13,
      phaseId: "testing-quiet",
      title: "Notice what didn't break you",
      happening: "By day 13, you have likely walked past a reminder, song, or lonely evening without texting. Even if it felt messy, your stress response is learning that urges peak and pass on their own.",
      microAction: "Log your missing level today and note one specific trigger you handled better than you would have last week.",
      reminder: "Surviving an urge without acting on it weakens the next one."
    },
    {
      day: 14,
      phaseId: "testing-quiet",
      title: "Two weeks: patterns appear",
      happening: "At two weeks, the fog thins just enough to spot repeating patterns—whether your hardest moments are late at night, after drinking, on Sundays, or after scrolling social media.",
      microAction: "Review your last 14 days in the Calendar tab and pick the single trigger you want to guard against in week three.",
      reminder: "Once you can name the pattern, it loses half its surprise.",
      guidePath: "no-contact-day-14/",
      guideLabel: "Read the Day 14 checkpoint"
    },
    {
      day: 15,
      phaseId: "rewiring",
      title: "Anger shows up (and that is okay)",
      happening: "When the raw panic softens, frustration or anger often surfaces—about broken promises, mixed signals, or how much energy you gave. Anger is a healthy boundary signal as long as you do not text from it.",
      microAction: "Let the anger out privately—write an unfiltered unsent letter or go for a brisk walk—without sending a single word.",
      reminder: "Feeling angry means your self-respect is waking back up."
    },
    {
      day: 16,
      phaseId: "rewiring",
      title: "Small pockets of normal",
      happening: "You might notice an hour where you laughed, focused on work, or forgot to check the clock—and then feel weirdly guilty for feeling okay. Healing does not mean what you had never mattered.",
      microAction: "Notice one small normal moment today and let yourself enjoy it without pulling your mind back to the breakup.",
      reminder: "Feeling lighter for an hour is not betrayal; it is recovery."
    },
    {
      day: 17,
      phaseId: "rewiring",
      title: "Letting go of the imaginary conversation",
      happening: "Around week three, many people catch themselves rehearsing speeches in the shower—explaining how much they hurt or proving their point. That mental script keeps your ex sitting in the front seat of your mind.",
      microAction: "When you catch yourself rehearsing a speech, say 'not today' out loud and shift your body to another task.",
      reminder: "You do not need them to agree with your version of events to move forward."
    },
    {
      day: 18,
      phaseId: "rewiring",
      title: "When a song or place catches you",
      happening: "Just when you feel steadier, an unexpected sensory cue—a cafe, scent, or playlist—can trigger a sudden wave of grief. Think of it as an aftershock, not a full setback.",
      microAction: "Seal one heavy song or place into your Memory Vault tab so you acknowledge it without letting it run the whole day.",
      reminder: "An aftershock still means the earthquake is already behind you."
    },
    {
      day: 19,
      phaseId: "rewiring",
      title: "Energy returning to your day",
      happening: "Not spending hours analyzing texts or waiting for replies starts freeing up real mental bandwidth. You may feel restless with that extra space before you decide where to put it.",
      microAction: "Reinvest 20 minutes of that reclaimed energy into something purely for you—exercise, a neglected hobby, or tidying your space.",
      reminder: "Every ounce of energy you stop pouring into waiting comes back to you."
    },
    {
      day: 20,
      phaseId: "rewiring",
      title: "Stopping the mental replay",
      happening: "It is tempting around day 20 to re-read old text threads or scroll through camera roll photos just to feel close. Reopening old archives almost always drags your nervous system backward.",
      microAction: "Archive or move old photos into a hidden folder today—you do not have to delete them permanently, just remove them from daily view.",
      reminder: "You cannot heal a wound while reopening it every evening."
    },
    {
      day: 21,
      phaseId: "rewiring",
      title: "Three weeks: new neural tracks",
      happening: "Twenty-one days of consistent boundaries means your brain has practiced a different response dozens of times. Missing them may still visit, yet the reflex to immediately reach for their chat is noticeably slower.",
      microAction: "Save a Day 21 check-in or milestone card and compare your missing level today with your very first week.",
      reminder: "Three weeks proves your new habit is stronger than your old reflex."
    },
    {
      day: 22,
      phaseId: "clarity",
      title: "Seeing the relationship clearly",
      happening: "With three weeks of distance, the idealized glow fades enough to hold two truths at once: you cared deeply about them, and parts of the relationship genuinely did not meet your needs.",
      microAction: "Write one honest sentence about what you want to feel in your next chapter—peace, consistency, reciprocity, or honesty.",
      reminder: "Clarity arrives quietly once urgency leaves the room."
    },
    {
      day: 23,
      phaseId: "clarity",
      title: "The quiet urge to test the water",
      happening: "Because you feel calmer than in week one, your brain might whisper, 'I'm fine now, maybe I can send one casual text.' Feeling calmer is the result of distance—not proof that contact is safe yet.",
      microAction: "If you feel tempted to test the waters, run through the Should I Text My Ex checklist before touching your phone.",
      reminder: "Do not break the boundary that created your calm.",
      guidePath: "should-i-text-my-ex/",
      guideLabel: "Open the 'Should I text my ex?' checklist"
    },
    {
      day: 24,
      phaseId: "clarity",
      title: "Choosing yourself without guilt",
      happening: "You may start feeling less responsible for managing your ex's feelings or wondering if silence looks cold. Protecting your own mental health is not cruelty; it is basic self-care.",
      microAction: "Say yes to one social plan, personal goal, or restful evening purely because it feels good for you.",
      reminder: "Protecting your peace is never something to apologize for."
    },
    {
      day: 25,
      phaseId: "clarity",
      title: "Grieving the future you pictured",
      happening: "Even when you accept the breakup logically, a quieter layer of grief often shows up around day 25: mourning the trips, holidays, and shared plans that will not happen.",
      microAction: "Put one plan on your calendar for next month that belongs completely to your own life—a trip, dinner, class, or solo day.",
      reminder: "Letting go of an imagined future makes room for a real one."
    },
    {
      day: 26,
      phaseId: "clarity",
      title: "Your routine is yours again",
      happening: "Notice how your mornings and nights have started settling into your own rhythm. Small choices—what you watch, eat, listen to, and prioritize—no longer orbit around someone else's mood.",
      microAction: "Write down two daily habits from the past three weeks that made you feel noticeably steadier.",
      reminder: "Your ordinary Tuesday belongs to you again."
    },
    {
      day: 27,
      phaseId: "clarity",
      title: "Silence stops feeling like punishment",
      happening: "Early in no contact, silence feels tense and loud. Near the end of month one, silence often shifts from something you endure into a quiet room where you can actually hear yourself think.",
      microAction: "Take 5 screen-free minutes today—just tea, fresh air, or music—and notice how much calmer your baseline feels.",
      reminder: "Quiet is no longer empty; it is becoming home."
    },
    {
      day: 28,
      phaseId: "clarity",
      title: "Four weeks of self-trust",
      happening: "Every time you felt an urge and kept your promise to yourself, you built self-trust. Four full weeks means you now know you can sit with discomfort without abandoning your boundaries.",
      microAction: "Export a quick JSON backup of your tracker if you want to keep your first month's reflections safe.",
      reminder: "Keeping small promises to yourself rebuilds confidence faster than anything else."
    },
    {
      day: 29,
      phaseId: "clarity",
      title: "Preparing for the Day 30 review",
      happening: "Many people treat day 30 like an automatic green light to text—and feel anxious the night before. Remind yourself today that day 30 is simply a calm checkpoint, not a deadline.",
      microAction: "Ask yourself tonight: 'If I texted tomorrow and got no reply, would my peace stay intact?' Let that answer guide you.",
      reminder: "You get to decide whether to extend no contact—not the calendar."
    },
    {
      day: 30,
      phaseId: "clarity",
      title: "One month: clarity, not a command to text",
      happening: "Thirty days of no contact is a major milestone. You have created enough distance to see your triggers clearly, read any 30-day sealed unsent letters with fresh eyes, and choose your next window calmly.",
      microAction: "Download your Day 30 Milestone Card and use the Day 30 review guide to decide whether extending to Day 60 protects you best.",
      reminder: "Thirty days proves you can stand steady on your own.",
      guidePath: "no-contact-day-30/",
      guideLabel: "Open the Day 30 review guide"
    }
  ];

  const LONG_TERM_STAGES = [
    {
      minDay: 31,
      maxDay: 45,
      phaseId: "grounded",
      title: "Month two: consolidating your calm",
      happening: "Past day 30, the novelty of counting fades—which is actually a good sign. Your nervous system is settling into steady ground, even if occasional nostalgic evenings still pass through.",
      microAction: "Check in only when an urge hits or once a week; let your daily focus shift toward friendships, health, and personal projects.",
      reminder: "Steady progress rarely feels dramatic.",
      nextMilestone: { nextDay: 45, title: "Day 45 · Deeper emotional distance" },
      guidePath: "how-long-should-i-do-no-contact/",
      guideLabel: "Review your next no-contact window"
    },
    {
      minDay: 46,
      maxDay: 60,
      phaseId: "grounded",
      title: "Approaching 60 days: urges lose their grip",
      happening: "Between days 46 and 60, triggers that once hijacked an entire weekend typically pass in minutes. You start recognizing old relationship patterns without feeling pulled back into them.",
      microAction: "Compare a recent check-in with your first week—notice how much shorter and quieter your waves have become.",
      reminder: "Distance is turning hindsight into wisdom.",
      nextMilestone: { nextDay: 60, title: "Day 60 · Two full months of peace" },
      guidePath: "how-long-should-i-do-no-contact/",
      guideLabel: "Explore the 60-day checkpoint"
    },
    {
      minDay: 61,
      maxDay: 90,
      phaseId: "grounded",
      title: "Toward 90 days: identity beyond the breakup",
      happening: "Two to three months in, the breakup stops being the headline of your week. Memories can still surface with warmth or sadness, yet they no longer dictate your choices.",
      microAction: "Look ahead to day 90 by investing in one area of life you put on pause during the relationship.",
      reminder: "You are no longer just recovering—you are rebuilding.",
      nextMilestone: { nextDay: 90, title: "Day 90 · Three months grounded" },
      guidePath: "how-long-does-heartbreak-last/",
      guideLabel: "Read how long heartbreak lasts"
    },
    {
      minDay: 91,
      maxDay: 180,
      phaseId: "grounded",
      title: "100+ days: part of your story, not the whole story",
      happening: "After three months, you may feel more confident about your boundary, while difficult days can still come and go. Birthdays, holidays, or unexpected messages may bring feelings back. Your pace can vary.",
      microAction: "Choose one small action today: mute a triggering update, plan a short walk, or message someone you trust. Pick what feels manageable.",
      reminder: "A difficult day can sit alongside the progress you have made.",
      nextMilestone: { nextDay: 180, title: "Day 180 · Half a year clear" },
      guidePath: "no-contact-milestone-card/",
      guideLabel: "Create your milestone card"
    },
    {
      minDay: 181,
      maxDay: 364,
      phaseId: "grounded",
      title: "Half a year and beyond: quiet confidence",
      happening: "After six months, you may notice changes in how you view relationships. Sadness or uncertainty can still return, and you can adjust your boundary to what supports you now.",
      microAction: "Look back at your earliest unsent letters only if it brings gratitude for how far you have come.",
      reminder: "Growth isn't loud—it shows up in your peace.",
      nextMilestone: { nextDay: 365, title: "Day 365 · One full year" },
      guidePath: "no-contact-milestone-card/",
      guideLabel: "Create a milestone card"
    },
    {
      minDay: 365,
      maxDay: Infinity,
      phaseId: "grounded",
      title: "One full year: completely in your own corner",
      happening: "A year can hold many changes, and memories may still feel tender. You can reflect on what has helped and choose the support or boundaries you need today.",
      microAction: "Export your journal if you want to archive this chapter, and celebrate how steadily you showed up for yourself.",
      reminder: "You chose yourself—and kept choosing yourself.",
      nextMilestone: null,
      guidePath: "no-contact-milestone-card/",
      guideLabel: "Create your 1-year milestone card"
    }
  ];

  function getPhaseById(phaseId) {
    return PHASES.find((p) => p.id === phaseId) || PHASES[0];
  }

  function getDailyStage(rawDays) {
    const days = Math.max(0, Number.isFinite(Number(rawDays)) ? Math.floor(Number(rawDays)) : 0);

    if (days <= 30) {
      const entry = DAILY_ENTRIES[days];
      const phase = getPhaseById(entry.phaseId);
      const nextPreview =
        days < 30
          ? { nextDay: days + 1, title: DAILY_ENTRIES[days + 1].title }
          : { nextDay: 31, title: LONG_TERM_STAGES[0].title };
      return {
        day: days,
        isExactDay: true,
        phase,
        title: entry.title,
        happening: entry.happening,
        microAction: entry.microAction,
        reminder: entry.reminder,
        guidePath: entry.guidePath || "",
        guideLabel: entry.guideLabel || "",
        nextPreview
      };
    }

    const stage =
      LONG_TERM_STAGES.find((item) => days >= item.minDay && days <= item.maxDay) ||
      LONG_TERM_STAGES[LONG_TERM_STAGES.length - 1];
    const phase = getPhaseById(stage.phaseId);
    const nextPreview =
      stage.nextMilestone && stage.nextMilestone.nextDay > days
        ? stage.nextMilestone
        : stage.minDay < 365
          ? { nextDay: 365, title: "One full year: completely in your own corner" }
          : null;

    return {
      day: days,
      isExactDay: false,
      phase,
      title: stage.title,
      happening: stage.happening,
      microAction: stage.microAction,
      reminder: stage.reminder,
      guidePath: stage.guidePath || "",
      guideLabel: stage.guideLabel || "",
      nextPreview
    };
  }

  function getStageCatalog() {
    return {
      phases: PHASES,
      dailyEntries: DAILY_ENTRIES,
      longTermStages: LONG_TERM_STAGES
    };
  }

  return {
    PHASES,
    DAILY_ENTRIES,
    LONG_TERM_STAGES,
    getDailyStage,
    getStageCatalog
  };
});
