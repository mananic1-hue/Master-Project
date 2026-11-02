
/*
  TYPING LESSON UI
  Canvas: 1280 x 670
  Made with p5.js only.

  How to read this file:
  - Lesson text is in the LESSON DATA section near the top.
  - Screen functions draw what the learner sees.
  - Input functions handle clicks and key presses near the bottom.
  - Most x, y, width, and height values are canvas pixel positions.

  Features:
  - Lessons page
  - Selectable lesson categories
  - Start buttons
  - Video placeholder
  - Skip Video button
  - Randomized typing practice using lesson vocabulary
  - Clickable virtual keyboard
  - Correct and incorrect answer feedback
  - Progress bar
  - Rotating passages for longer typing tests
  - Home and navigation buttons
*/

// --------------------------------------------------
// 1. CANVAS SETTINGS
// --------------------------------------------------

const CANVAS_W = 1280;
const CANVAS_H = 670;
const APPEARANCE_STORAGE_KEY = "typingGameAppearance";
const COLOR_THEMES = {
  classic: {
    label: "Calm Blue",
    page: "#EAF1F8",
    panel: "#F5F8FC",
    card: "#FFFFFF",
    border: "#C3D0DF",
    text: "#17324D",
    secondaryText: "#40566D",
    accent: "#0057B8",
    completed: "#247A27",
    preview: "#DCE9F6"
  },
  ocean: {
    label: "Soft Green",
    page: "#EAF2EC",
    panel: "#F4F8F5",
    card: "#FFFFFF",
    border: "#C8D8CC",
    text: "#1D3829",
    secondaryText: "#45594C",
    accent: "#176B3A",
    completed: "#247A27",
    preview: "#DCEADF"
  },
  sunset: {
    label: "Warm Sand",
    page: "#F4EDE3",
    panel: "#FAF7F1",
    card: "#FFFFFF",
    border: "#DDD0BF",
    text: "#44382B",
    secondaryText: "#665746",
    accent: "#8E3B24",
    completed: "#247A27",
    preview: "#F0E2D0"
  }
};
const HIGH_CONTRAST_PALETTE = {
  page: "#000000",
  panel: "#000000",
  card: "#000000",
  border: "#FFFFFF",
  text: "#FFFFFF",
  secondaryText: "#FFFFFF",
  accent: "#FFFF00",
  completed: "#00FF66",
  preview: "#000000"
};

// These variables are the app's shared state. p5.js calls draw() repeatedly,
// so changing this state is how input handlers update what the learner sees.
// currentScreen selects the view draw() renders.
let currentScreen = "lessons";
let previousScreen = "lessons";
let highContrastEnabled = false;
let selectedColorTheme = "classic";

// Lesson identity uses an ID; group and section positions are zero-based
// array indexes (so group 0 is displayed to the learner as Level 1).
let selectedLesson = "keys1";
let selectedGroup = 0;
let selectedSection = 0;

// currentWords keeps word/paragraph boundaries for display. currentSequence
// flattens those words to individual characters (including spaces/newlines),
// and currentStep is the index of the next character the learner must type.
let currentSequence = [];
let currentStep = 0;
let currentWords = [];
// Remember the last lesson prompt for each section so a restart changes it.
let lastLessonPrompts = {};

// Completion shape: completedLevels[lessonID][groupIndex][sectionIndex].
// Each innermost boolean records whether that section has been completed.
let completedLevels = {};

// Feedback is timed using p5's elapsed milliseconds; draw() clears it after
// feedbackUntil, avoiding a separate browser timer.
let feedback = "";
let feedbackType = "";
let feedbackUntil = 0;
// Streak values describe the current lesson section; mistakes are separate
// from testErrors so lesson and test statistics do not affect one another.
let correctStreak = 0;
let bestCorrectStreak = 0;
let lessonMistakes = 0;

// testMode reuses the exercise view for a full passage instead of one lesson.
let testMode = false;
let testErrors = 0;
let testStartTime = 0;
// Test passages are drawn from a shuffled bag, then reshuffled after all are used.
let randomizedTestPassages = [];
let lastTestPassage = "";
let videoPlaying = false;
// The virtual Shift state applies to the next virtual letter only.
let virtualShift = false;

// Every frame, drawing helpers add rectangles here for clickable controls.
// mousePressed() checks these same rectangles against the pointer position.
let hitboxes = [];

// --------------------------------------------------
// 2. LESSON DATA
// --------------------------------------------------

// Data structure: lesson ID -> lesson -> groups (levels) -> sections -> words.
// The arrays determine the order shown and used for progression. A section
// is stored as words so lesson view can show words while practice can flatten it.
const lessons = {
  keys1: {
    name: "Learn the Keys 1",
    groups: [
      {
        title: "Level 1: J, K, L, and Space",
        sections: [
          ["Jill", "likes", "jam."],
          ["Jake", "likes", "jelly."],
          ["Look", "at", "the", "lake."]
        ]
      },
      {
        title: "Level 2: A, S, and D",
        sections: [
          ["A", "sad", "dad."],
          ["Add", "a", "dash!"],
          ["Dad", "adds", "salad."]
        ]
      },
      {
        title: "Level 3: W, O, and P",
        sections: [
          ["Wow!", "pop", "and", "paw."],
          ["A", "paw", "puts", "on", "a", "show."],
          ["Plow", "slowly", "past", "the", "pond."]
        ]
      }
    ]
  },

  keys2: {
    name: "Learn the Keys 2",
    groups: [
      {
        title: "Level 1: F, G, and H",
        sections: [
          ["Five", "fish", "fly", "high."],
          ["A", "flag", "falls", "flat."],
          ["Fish", "fight", "for", "food."]
        ]
      },
      {
        title: "Level 2: E, R, and T",
        sections: [
          ["The", "tree", "is", "tall."],
          ["Green", "leaves", "turn", "red."],
          ["Three", "birds", "return", "at", "dawn."]
        ]
      },
      {
        title: "Level 3: U, I, and O",
        sections: [
          ["Quiet", "music", "fills", "the", "room."],
          ["I", "found", "a", "bright", "coin."],
          ["You", "can", "use", "it", "outside."]
        ]
      }
    ]
  },

  code: {
    name: "Typing Code",
    groups: [
      {
        title: "Level 1: Short Words",
        sections: [
          ["The", "cat", "ran."],
          ["A", "red", "fox", "jumps!"],
          ["The", "sun", "shines", "brightly."]
        ]
      },
      {
        title: "Level 2: Type a Sentence",
        sections: [
          ["The", "quick", "dog", "jumps."],
          ["It", "runs", "over", "a", "log!"],
          ["Then", "the", "dog", "runs", "home."]
        ]
      },
      {
        title: "Level 3: Longer Words",
        sections: [
          ["Practice", "makes", "progress."],
          ["Typing", "feels", "smooth", "with", "focus."],
          ["Keep", "going", "and", "improve", "every", "day!"]
        ]
      }
    ]
  }
};

// Each test has two paragraphs so the learner also practices pressing ENTER.
// The passages are original and cover a range of everyday typing vocabulary.
const testPassages = [
  [
    "Mira packed a small bag and walked toward the lake. The cool air moved through the trees, and sunlight crossed the water.",
    "A blue bird landed nearby. Mira wrote a note about the quiet morning before following the path back home."
  ],
  [
    "The class built a paper tower and tested it near the window. Their first design leaned, so they changed the base.",
    "They tried again and watched it stand tall beside the books. Then they wrote down what made the new design stronger."
  ],
  [
    "A warm breeze crossed the garden as Leo watered the young plants. The soil felt soft beneath his shoes.",
    "He marked each row on a chart and returned the tools before the afternoon rain began to fall across the yard."
  ],
  [
    "Nina followed a map through the town square and found a small shop beside the bridge. A bell rang as she entered.",
    "She asked for directions, thanked the shopkeeper, and took the path along the river toward the old stone steps."
  ],
  [
    "The bright moon appeared while the campers set up their tent. They shared a warm meal near the trail.",
    "Later, they listened to the wind, checked their supplies, and planned a morning hike through the nearby hills."
  ],
  [
    "A robot rolled across the floor and stopped beside a red box. Sam checked its wheels and tightened one small screw.",
    "After the repair, the robot moved again and carried the box across the room to a shelf near the bright window."
  ]
];

/**
 * Convert a section's words into the character-by-character answer sequence.
 * Spaces are included so learners must type the gaps between words too.
 */
function buildTypingSequence(words) {
  // Joining inserts the spaces the learner needs to type; splitting gives
  // answerKey() one expected character at each currentStep.
  return words.join(" ").split("");
}

/**
 * Return a shuffled copy of a list using the Fisher-Yates method.
 * The original lesson or passage data stays in its original order.
 */
function shuffleItems(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const swapIndex = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[i]];
  }

  return shuffled;
}

/**
 * Create a fresh prompt from the selected level's vocabulary.
 * Words stay tied to the chosen lesson and level, but their order changes.
 */
function createRandomizedLessonPrompt(lessonID, groupIndex, sectionIndex) {
  const group = lessons[lessonID].groups[groupIndex];
  const wordPool = [...new Set(
    group.sections.flat().map(word =>
      word.replace(/[.,!?;:]+$/g, "").toLowerCase()
    )
  )];
  const promptKey = lessonID + ":" + groupIndex + ":" + sectionIndex;
  const previousPrompt = lastLessonPrompts[promptKey];
  const endingMarks = [".", "!", "?"];
  let promptWords = [];

  // Try a few shuffled combinations to avoid immediately repeating a prompt.
  for (let attempt = 0; attempt < 10; attempt++) {
    const shuffledWords = shuffleItems(wordPool);
    const minLength = Math.min(6, shuffledWords.length);
    const maxLength = Math.min(10, shuffledWords.length);
    const promptLength = minLength + Math.floor(
      Math.random() * (maxLength - minLength + 1)
    );

    promptWords = shuffledWords.slice(0, promptLength);
    promptWords[0] = promptWords[0].charAt(0).toUpperCase() +
      promptWords[0].slice(1);
    promptWords[promptWords.length - 1] +=
      endingMarks[Math.floor(Math.random() * endingMarks.length)];

    if (promptWords.join(" ") !== previousPrompt) {
      break;
    }
  }

  // If random picks still matched the last prompt, change its ending mark.
  if (promptWords.join(" ") === previousPrompt) {
    const lastWordIndex = promptWords.length - 1;
    const endingIndex = endingMarks.indexOf(
      promptWords[lastWordIndex].slice(-1)
    );
    promptWords[lastWordIndex] = promptWords[lastWordIndex].slice(0, -1) +
      endingMarks[(endingIndex + 1) % endingMarks.length];
  }

  lastLessonPrompts[promptKey] = promptWords.join(" ");
  return promptWords;
}

/**
 * Select one test passage from a shuffled bag.
 * A passage will not repeat until the other passages have been used.
 */
function getNextTestPassage() {
  if (randomizedTestPassages.length === 0) {
    randomizedTestPassages = shuffleItems(testPassages);

    // The next passage comes from the end of the bag, so avoid putting the
    // previous passage there when a new shuffled batch is created.
    if (
      randomizedTestPassages.length > 1 &&
      randomizedTestPassages[randomizedTestPassages.length - 1].join("\n") ===
        lastTestPassage
    ) {
      const lastIndex = randomizedTestPassages.length - 1;
      [randomizedTestPassages[lastIndex], randomizedTestPassages[lastIndex - 1]] = [
        randomizedTestPassages[lastIndex - 1],
        randomizedTestPassages[lastIndex]
      ];
    }
  }

  const passage = randomizedTestPassages.pop();
  lastTestPassage = passage.join("\n");
  return [...passage];
}

/**
 * Restore saved section completion while matching it to the current lesson data.
 * Older saves that stored one boolean per group are expanded to each section.
 */
function loadCompletedLevels() {
  let savedProgress = {};

  try {
    // localStorage is browser-specific and may be empty on a first visit.
    const storedProgress = localStorage.getItem("typingLessonProgress");
    savedProgress = storedProgress ? JSON.parse(storedProgress) : {};
  } catch (error) {
    // A malformed or unavailable save should not prevent the lessons loading.
    console.error("Unable to load saved lesson progress.", error);
  }

  // Ignore valid JSON values that are not an object of saved lesson records.
  if (!savedProgress || typeof savedProgress !== "object") {
    savedProgress = {};
  }

  // Build fresh progress from the current lesson definitions. This also
  // supplies false values for sections missing from an older saved version.
  for (const lessonID of Object.keys(lessons)) {
    const savedGroups = savedProgress[lessonID];
    completedLevels[lessonID] = lessons[lessonID].groups.map(
      (group, index) => {
        // Older data may have a single boolean for an entire group; treat it
        // as the completion state of every section in that group.
        const savedGroup = Array.isArray(savedGroups)
          ? savedGroups[index]
          : undefined;

        if (typeof savedGroup === "boolean") {
          return group.sections.map(() => savedGroup);
        }

        // Accept a saved section only when its value is actually boolean.
        // Missing, malformed, or newly-added sections start as incomplete.
        return group.sections.map((section, sectionIndex) => (
          Array.isArray(savedGroup) &&
          typeof savedGroup[sectionIndex] === "boolean"
            ? savedGroup[sectionIndex]
            : false
        ));
      }
    );
  }
}

/** Clear completion for every lesson and level. */
function resetCompletedLevels() {
  for (const lessonID of Object.keys(lessons)) {
    completedLevels[lessonID] = lessons[lessonID].groups.map(
      (group) => group.sections.map(() => false)
    );
  }
}

/** Persist the in-memory lesson/group/section completion map in this browser. */
function saveCompletedLevels() {
  try {
    // Store the entire small progress map as JSON under one stable key.
    localStorage.setItem(
      "typingLessonProgress",
      JSON.stringify(completedLevels)
    );
  } catch (error) {
    console.error("Unable to save lesson progress.", error);
  }
}

/** Restore the learner's display preferences from this browser. */
function loadAppearanceSettings() {
  try {
    const storedSettings = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!storedSettings) return;

    const settings = JSON.parse(storedSettings);
    if (!settings || typeof settings !== "object") return;

    if (typeof settings.highContrastEnabled === "boolean") {
      highContrastEnabled = settings.highContrastEnabled;
    }
    if (Object.prototype.hasOwnProperty.call(COLOR_THEMES, settings.colorTheme)) {
      selectedColorTheme = settings.colorTheme;
    }
  } catch (error) {
    console.error("Unable to load typing-game appearance settings.", error);
  }
}

/** Save display preferences in this browser. */
function saveAppearanceSettings() {
  try {
    localStorage.setItem(
      APPEARANCE_STORAGE_KEY,
      JSON.stringify({
        highContrastEnabled,
        colorTheme: selectedColorTheme
      })
    );
  } catch (error) {
    console.error("Unable to save typing-game appearance settings.", error);
  }
}

/** Return the selected palette, or the dedicated accessible high-contrast palette. */
function getAppearancePalette() {
  return highContrastEnabled
    ? HIGH_CONTRAST_PALETTE
    : COLOR_THEMES[selectedColorTheme];
}

// --------------------------------------------------
// 3. P5.JS SETUP
// --------------------------------------------------

/** Initialize saved progress and the fixed-size canvas before the draw loop. */
function setup() {
  loadCompletedLevels();
  loadAppearanceSettings();
  createCanvas(CANVAS_W, CANVAS_H);
  // Set a consistent baseline for all later text and rectangle drawing.
  textFont("Trebuchet MS");
  textAlign(CENTER, CENTER);
  rectMode(CORNER);
}

// --------------------------------------------------
// 4. MAIN DRAW FUNCTION
// --------------------------------------------------

/** p5.js calls this continuously; each frame redraws the active screen. */
function draw() {
  // Buttons are re-created while drawing; discard last frame's locations so
  // clicks always match the controls currently visible on the active screen.
  hitboxes = [];

  const palette = getAppearancePalette();
  document.body.style.backgroundColor = palette.page;
  background(palette.page);

  if (currentScreen === "lessons") {
    drawLessonsScreen();
  } else if (currentScreen === "video") {
    drawVideoScreen();
  } else if (currentScreen === "exercise") {
    drawExerciseScreen();
  } else if (currentScreen === "complete") {
    drawCompleteScreen();
  } else if (currentScreen === "appearance") {
    drawAppearanceScreen();
  }
}

// --------------------------------------------------
// 5. GENERAL DRAWING HELPERS
// --------------------------------------------------

/** Paint a horizontal color blend as narrow adjacent rectangles. */
function drawGradient(x, y, w, h, startColor, endColor) {
  const steps = 50;

  for (let i = 0; i < steps; i++) {
    // lerpColor blends endpoints from 0 (start) through 1 (end).
    let amount = i / (steps - 1);
    let col = lerpColor(
      color(startColor),
      color(endColor),
      amount
    );

    noStroke();
    fill(col);

    // Slightly overlap adjacent strips to prevent hairline gaps on the canvas.
    rect(
      x + (i * w) / steps,
      y,
      w / steps + 1,
      h
    );
  }
}

/**
 * Draw a labeled control and register its rectangle for mouse interaction.
 * Optional styles live in options; action and data are dispatched on a click.
 */
function drawButton(
  x,
  y,
  w,
  h,
  label,
  action,
  options = {}
) {
  // x/y set the top-left corner; w/h set the size in canvas pixels.
  // Use a default when an option is absent; each screen can override only
  // the styles it needs rather than repeating every visual setting.
  const bg = highContrastEnabled
    ? options.bg === "#6688E8" ? "#FFFF00" : "#FFFFFF"
    : options.bg || "#FFFFFF";
  const fg = highContrastEnabled ? "#000000" : options.fg || "#111111";
  const border = highContrastEnabled ? "#FFFFFF" : options.border || "#555555";
  const size = options.size || 20;
  const radius = options.radius || 12;

  stroke(border);
  strokeWeight(1.5);
  fill(bg);

  rect(x, y, w, h, radius);

  noStroke();
  fill(fg);
  textSize(size);
  textStyle(BOLD);

  text(label, x + w / 2, y + h / 2);

  textStyle(NORMAL);

  // Store the same bounds used to draw the control. data carries an optional
  // ID/index (for example, which lesson or group was clicked).
  hitboxes.push({
    x: x,
    y: y,
    w: w,
    h: h,
    action: action,
    data: options.data
  });
}

/** Draw the shared navigation bar and the page title. */
function drawHeader(title) {
  const palette = getAppearancePalette();

  // Draw the background first so the controls and title sit on top of it.
  drawGradient(
    20, 12,
    1240, 72,
    highContrastEnabled ? "#000000" : "#D4E2F5",
    highContrastEnabled ? "#1A1A1A" : "#83A6D7"
  );

  // Outline the gradient bar.
  noFill();
  stroke(highContrastEnabled ? "#FFFFFF" : "#222222");
  strokeWeight(2);
  rect(20, 12, 1240, 72);

  // Left side: open lessons or start a typing test.
  drawButton(
    38, 25, 145, 46,
    "LESSONS",
    "lessons",
    {
      bg: currentScreen === "lessons"
        ? "#F0A18F"
        : "#626262",
      fg: currentScreen === "lessons"
        ? "#111111"
        : "#FFFFFF",
      size: 17
    }
  );

  drawButton(
    195, 25, 100, 46,
    "TEST",
    "test",
    {
      bg: testMode ? "#F0A18F" : "#626262",
      fg: "#FFFFFF",
      size: 17
    }
  );

  if (currentScreen === "lessons" || currentScreen === "appearance") {
    drawButton(
      825, 25, 110, 46,
      currentScreen === "appearance" ? "BACK" : "STYLE",
      currentScreen === "appearance" ? "closeAppearance" : "openAppearance",
      {
        bg: "#FFFFFF",
        fg: "#111111",
        size: 16
      }
    );
  }

  if (currentScreen === "lessons") {
    drawButton(
      950, 25, 190, 46,
      "RESET PROGRESS",
      "resetProgress",
      {
        bg: "#FFFFFF",
        fg: "#111111",
        size: 15
      }
    );
  }

  // Center: show the current screen's title.
  noStroke();
  fill(palette.text);
  textSize(30);
  textStyle(BOLD);
  text(title, 650, 48);
  textStyle(NORMAL);

  // Right side: return to the lesson list.
  drawButton(
    1175, 23, 55, 50,
    "⌂",
    "home",
    {
      bg: "#AFC5E7",
      fg: "#111111",
      size: 35,
      radius: 4
    }
  );
}

/** Let learners customize contrast and the typing game's color palette. */
function drawAppearanceScreen() {
  const palette = getAppearancePalette();

  drawHeader("Appearance");
  drawWorkspace();

  noStroke();
  fill(palette.text);
  textSize(20);
  text("Choose a color theme", 640, 155);

  const themeIDs = Object.keys(COLOR_THEMES);
  const themeWidth = 250;
  const themeGap = 35;
  const themeStartX =
    (CANVAS_W - themeIDs.length * themeWidth -
      (themeIDs.length - 1) * themeGap) / 2;
  for (let i = 0; i < themeIDs.length; i++) {
    const themeID = themeIDs[i];
    const theme = COLOR_THEMES[themeID];
    const x = themeStartX + i * (themeWidth + themeGap);
    const selected = selectedColorTheme === themeID;

    const borderColor = highContrastEnabled
      ? selected ? "#FFFFFF" : "#888888"
      : selected ? "#222222" : "#888888";
    stroke(borderColor);
    strokeWeight(selected ? 3 : 1);
    fill(theme.preview);
    rect(x, 195, 250, 100, 14);
    noStroke();
    fill(theme.accent);
    textSize(44);
    textStyle(BOLD);
    text("Aa", x + 125, 245);
    textStyle(NORMAL);

    drawButton(
      x,
      315,
      250,
      58,
      (selected ? "✓  " : "") + theme.label,
      "setColorTheme",
      {
        data: themeID,
        bg: selected ? "#D5E4F7" : "#FFFFFF",
        fg: "#111111",
        size: 19
      }
    );
  }

  drawButton(
    390,
    425,
    500,
    70,
    "High contrast: " + (highContrastEnabled ? "On" : "Off"),
    "toggleHighContrast",
    {
      bg: highContrastEnabled ? "#222222" : "#FFFFFF",
      fg: highContrastEnabled ? "#FFFFFF" : "#111111",
      size: 22
    }
  );

  noStroke();
  fill(palette.secondaryText);
  textSize(16);
  text("Your appearance choices are saved in this browser.", 640, 545);
}

/** Draw the shared background panel used by lesson, practice, and result views. */
function drawWorkspace() {
  const palette = getAppearancePalette();

  noStroke();
  fill(palette.panel);

  rect(25, 96, 1230, 550, 8);
}

/**
 * Draw either a count-based progress bar or one whose segment states are given
 * explicitly as booleans.
 */
function drawProgressBar(
  x,
  y,
  w,
  h,
  total,
  completed,
  completeColor = getAppearancePalette().completed
) {
  // There is no useful segment width when the requested count is zero.
  if (total <= 0) return;

  const gap = 3;
  // Divide the remaining width equally after reserving gaps between segments.
  const segmentWidth = (w - gap * (total - 1)) / total;

  // Draw one rectangle for each unit of progress.
  for (let i = 0; i < total; i++) {
    // Some callers pass a boolean array (individual section states); others
    // pass a count (the first N units are complete).
    const isComplete = Array.isArray(completed)
      ? completed[i]
      : i < completed;

    if (isComplete) {
      fill(completeColor);
    } else {
      fill("#F3F3F3");
    }

    stroke(getAppearancePalette().border);
    strokeWeight(1);

    rect(
      x + i * (segmentWidth + gap),
      y,
      segmentWidth,
      h
    );
  }
}

/** Show readable labels for non-printing keys in learner feedback. */
function displayKey(key) {
  if (key === " ") return "SPACE";
  if (key === "\n") return "ENTER";
  return key;
}

// --------------------------------------------------
// 6. LESSONS SCREEN
// --------------------------------------------------

/** Render lesson choices, each level's section progress, and its start control. */
function drawLessonsScreen() {
  const palette = getAppearancePalette();

  // Add the shared page layout, then show lesson choices and level cards.
  drawHeader("Typing Lessons");
  drawWorkspace();

  // Use the object keys as stable IDs and the lesson object for display data.
  const lessonIDs = Object.keys(lessons);

  // Left column: clicking a category changes the selected lesson.
  const sideX = 65;
  const sideW = 365;
  const sideH = 82;
  const sideGap = 23;
  const sideStartY = 165;

  for (let i = 0; i < lessonIDs.length; i++) {
    const id = lessonIDs[i];
    const lesson = lessons[id];

    // The constant row height plus gap keeps each category evenly spaced.
    const y = sideStartY + i * (sideH + sideGap);
    const active = selectedLesson === id;

    drawButton(
      sideX,
      y,
      sideW,
      sideH,
      lesson.name + "    ▶",
      "selectLesson",
      {
        data: id,
        bg: active ? "#6688E8" : "#FFFFFF",
        fg: active ? "#FFFFFF" : "#111111",
        size: 23,
        radius: 13
      }
    );
  }

  // Right panel: list the levels for the selected lesson.
  drawGradient(
    475, 120,
    735, 495,
    palette.panel,
    palette.page
  );

  stroke(palette.border);
  strokeWeight(1.5);
  noFill();
  rect(475, 120, 735, 495, 55);

  noStroke();
  fill(palette.text);
  textAlign(LEFT, CENTER);
  textSize(27);
  textStyle(BOLD);
  text("Starting Out", 525, 155);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);

  const selected = lessons[selectedLesson];

  // Each group gets a card, a start action, and one progress segment per section.
  for (let i = 0; i < selected.groups.length; i++) {
    const group = selected.groups[i];

    const cardX = 515;
    const cardY = 180 + i * 137;
    const cardW = 655;
    const cardH = 113;

    // Each card is positioned using the group's index in the list.
    fill(palette.card);
    stroke(palette.border);
    strokeWeight(1.5);
    rect(cardX, cardY, cardW, cardH, 15);

    // Display a human-friendly number; array indexes start at zero.
    noStroke();
    fill(palette.text);
    textSize(34);
    textStyle(BOLD);
    text(i + 1, cardX + 40, cardY + 35);

    // Group name.
    textAlign(LEFT, CENTER);
    textSize(22);
    textStyle(NORMAL);
    text(
      group.title,
      cardX + 80,
      cardY + 35,
      330,
      36
    );

    textAlign(CENTER, CENTER);

    // Pass this group's index to startGroup() when clicked.
    drawButton(
      cardX + 505,
      cardY + 19,
      115,
      48,
      "Start",
      "startGroup",
      {
        data: i,
        bg: "#F0F34D",
        fg: "#111111",
        size: 21,
        radius: 12
      }
    );

    // Show completion separately for every section in the level.
    drawProgressBar(
      cardX + 85,
      cardY + 78,
      420,
      13,
      group.sections.length,
      completedLevels[selectedLesson][i]
    );

    noStroke();
    fill(palette.secondaryText);
    textSize(13);
    text(
      completedLevels[selectedLesson][i].filter(Boolean).length +
        " / " + group.sections.length + " sections",
      cardX + 570,
      cardY + 85
    );
  }

  noStroke();
  fill(palette.secondaryText);
  textSize(14);
  text(
    "Progress saves automatically in this browser.",
    640,
    632
  );
}

// --------------------------------------------------
// 7. VIDEO PLACEHOLDER SCREEN
// --------------------------------------------------

/** Show the selected section's introduction and controls before practice. */
function drawVideoScreen() {
  const palette = getAppearancePalette();

  // The selection indexes identify which title and section introduction to show.
  const lesson = lessons[selectedLesson];
  const group = lesson.groups[selectedGroup];

  drawHeader(group.title + " · Section " + (selectedSection + 1));
  drawWorkspace();

  // Main white panel stands in for a video player.
  fill(palette.card);
  stroke(palette.border);
  strokeWeight(8);
  rect(205, 145, 870, 405);

  // This text changes when the play button is clicked.
  noStroke();
  fill(palette.text);
  textSize(34);
  textStyle(BOLD);
  text(
    "Instructional Video",
    640,
    220
  );
  textStyle(NORMAL);

  fill(palette.secondaryText);
  textSize(19);
  text(
    "Get ready to type this short section.",
    640,
    265
  );

  textSize(16);

  if (videoPlaying) {
    text(
      "Placeholder playback — add your video here later.",
      640,
      305
    );
  } else {
    text(
      "Video preview placeholder",
      640,
      305
    );
  }

  // Draw the play icon.
  fill("#FFFFFF");
  stroke("#222222");
  strokeWeight(5);
  ellipse(640, 405, 88, 88);

  noStroke();
  fill("#222222");
  textSize(39);
  text("▶", 645, 405);

  // Invisible rectangle that makes the play icon respond to clicks.
  hitboxes.push({
    x: 585,
    y: 350,
    w: 110,
    h: 110,
    action: "playVideo"
  });

  // Let the learner skip the introduction and start typing.
  drawButton(
    520, 565,
    240, 53,
    "Skip Video",
    "skipVideo",
    {
      bg: "#9FB9F0",
      fg: "#FFFFFF",
      size: 22,
      radius: 10
    }
  );

  noStroke();
  fill(palette.secondaryText);
  textSize(14);
  text(
    "Skip the introduction and start this section.",
    640,
    632
  );
}

// --------------------------------------------------
// 8. START A LESSON
// --------------------------------------------------

/** Select the first unfinished section in a group and open its introduction. */
function startGroup(groupIndex) {
  selectedGroup = groupIndex;
  const groupProgress = completedLevels[selectedLesson][groupIndex];
  // Resume at the first unfinished section; if every section is done, start
  // from the beginning so the learner can practice the level again.
  const nextSection = groupProgress.findIndex(isComplete => !isComplete);
  selectedSection = nextSection === -1 ? 0 : nextSection;

  loadLessonSection(selectedSection);

  testMode = false;
  videoPlaying = false;
  currentScreen = "video";
}

/**
 * Load a section and reset all per-section typing, feedback, and streak state.
 * The completion map is intentionally left untouched.
 */
function loadLessonSection(sectionIndex) {
  selectedSection = sectionIndex;
  // Build a shuffled prompt from this level's vocabulary. The section index
  // still controls progress, while the prompt changes whenever it is loaded.
  currentWords = createRandomizedLessonPrompt(
    selectedLesson,
    selectedGroup,
    sectionIndex
  );
  // Convert the new word order to the sequence compared by both input methods.
  currentSequence = buildTypingSequence(currentWords);

  // A new section starts at the first character with clean feedback/statistics.
  currentStep = 0;
  feedback = "";
  feedbackType = "";
  feedbackUntil = 0;
  correctStreak = 0;
  bestCorrectStreak = 0;
  lessonMistakes = 0;
  virtualShift = false;
}

/** Advance to the next unfinished section, or restart the group if all are done. */
function startNextLessonSection() {
  const groupProgress = completedLevels[selectedLesson][selectedGroup];
  // Find the next section that has not yet been marked complete.
  const nextSection = groupProgress.findIndex(isComplete => !isComplete);

  if (nextSection >= 0) {
    loadLessonSection(nextSection);
    currentScreen = "exercise";
    return;
  }

  loadLessonSection(0);
  currentScreen = "exercise";
}

/** Bypass the placeholder introduction and begin the selected section. */
function skipVideo() {
  // The section was already loaded when its group was selected; only switch
  // the view and ensure the prompt starts at its first character.
  currentStep = 0;
  feedback = "";
  feedbackType = "";
  currentScreen = "exercise";
}

// --------------------------------------------------
// 9. VIRTUAL KEYBOARD
// --------------------------------------------------

/** Draw one on-screen key, highlighting the expected key and registering input. */
function drawVirtualKey(x, y, w, h, label, active) {
  // The expected key gets feedback coloring; inactive keys retain a neutral style.
  if (active && feedbackType === "bad") {
    fill(highContrastEnabled ? "#FF6666" : "#F2A5A5");
    stroke(highContrastEnabled ? "#FF6666" : "#C33A3A");
    strokeWeight(2.5);
  } else if (active && feedbackType === "word") {
    fill(highContrastEnabled ? "#00FF66" : "#A8E5A1");
    stroke(highContrastEnabled ? "#00FF66" : "#52A04D");
    strokeWeight(2.5);
  } else if (active) {
    fill("#F3DD4A");
    stroke("#C8AA1A");
    strokeWeight(2.5);
  } else {
    fill("#FFFFFF");
    stroke("#BDBDBD");
    strokeWeight(1.5);
  }

  rect(x, y, w, h, 6);

  noStroke();
  fill("#111111");

  textSize(18);
  textStyle(active ? BOLD : NORMAL);
  text(label, x + w / 2, y + h / 2);
  textStyle(NORMAL);

  // Make the on-screen key clickable.
  hitboxes.push({
    x: x,
    y: y,
    w: w,
    h: h,
    action: "answerKey",
    data: getVirtualKeyValue(label)
  });
}

/** Translate a displayed key label into the character the typing sequence uses. */
function getVirtualKeyValue(label) {
  // Convert display-only names back into the actual characters in the sequence.
  if (label === "SPACE") return " ";
  if (label === "ENTER") return "\n";
  if (label === "." || label === "," || label === "?" || label === "!") {
    return label;
  }

  // Letter labels are uppercase for display, but normally input lowercase.
  // Shift makes the next virtual letter uppercase; answerKey resets the flag.
  return virtualShift ? label : label.toLowerCase();
}

/** Arrange the virtual keys and highlight the key expected at the current step. */
function drawVirtualKeyboard() {
  // Tests need more vertical room for the passage, so move their keyboard down.
  const target = currentSequence[currentStep];
  const yOffset = testMode ? 55 : 0;
  // Show the Shift key as needed for uppercase letters and shifted punctuation.
  const needsShift = (
    target >= "A" && target <= "Z"
  ) || target === "!" || target === "?";

  // Keyboard rows.
  const row1 = ["Q", "W", "E", "R", "T",
                "Y", "U", "I", "O", "P"];

  const row2 = ["A", "S", "D", "F", "G",
                "H", "J", "K", "L"];

  const row3 = ["Z", "X", "C", "V", "B", "N", "M"];

  const keyW = 59;
  const keyH = 43;
  const gap = 6;

  // Center each row independently because the rows contain different numbers
  // of keys. The formula subtracts half the row width from the canvas center.
  let x1 = 640 - (row1.length * keyW
                   + (row1.length - 1) * gap) / 2;

  for (let i = 0; i < row1.length; i++) {
    drawVirtualKey(
      x1 + i * (keyW + gap),
      290 + yOffset,
      keyW,
      keyH,
      row1[i],
      target === getVirtualKeyValue(row1[i])
    );
  }

  // The home row is shorter, so calculate its own centered starting position.
  let x2 = 640 - (row2.length * keyW
                   + (row2.length - 1) * gap) / 2;

  for (let i = 0; i < row2.length; i++) {
    drawVirtualKey(
      x2 + i * (keyW + gap),
      340 + yOffset,
      keyW,
      keyH,
      row2[i],
      target === getVirtualKeyValue(row2[i])
    );
  }

  // Center the bottom letter row using its own key count as well.
  let x3 = 640 - (row3.length * keyW
                   + (row3.length - 1) * gap) / 2;

  for (let i = 0; i < row3.length; i++) {
    drawVirtualKey(
      x3 + i * (keyW + gap),
      390 + yOffset,
      keyW,
      keyH,
      row3[i],
      target === getVirtualKeyValue(row3[i])
    );
  }

  // The bottom row includes controls that do not fit in the letter rows.
  drawButton(
    260,
    444 + yOffset,
    100,
    42,
    virtualShift ? "SHIFT ✓" : "SHIFT",
    "toggleShift",
    {
      bg: virtualShift || (needsShift && !virtualShift)
        ? "#C9D9FA"
        : "#FFFFFF",
      border: virtualShift || (needsShift && !virtualShift)
        ? "#6688E8"
        : "#BDBDBD",
      fg: "#222222",
      size: 15,
      radius: 6
    }
  );

  drawVirtualKey(
    370,
    444 + yOffset,
    340,
    42,
    "SPACE",
    target === " "
  );

  for (const [index, symbol] of [".", ",", "?", "!"].entries()) {
    drawVirtualKey(
      720 + index * 60,
      444 + yOffset,
      54,
      42,
      symbol,
      target === getVirtualKeyValue(symbol)
    );
  }

  if (testMode) {
    drawVirtualKey(
      970,
      444 + yOffset,
      100,
      42,
      "ENTER",
      target === "\n"
    );
  }
}

/**
 * Wrap the test passage to the available width and color each character by
 * whether it is already typed, currently expected, or still upcoming.
 */
function drawTestPassage() {
  const palette = getAppearancePalette();
  const left = 145;
  const top = 165;
  const maxWidth = 990;
  const lineHeight = 39;
  const paragraphGap = 15;
  // sequenceIndex must track the same character order as currentSequence,
  // including spaces and each paragraph-separating newline.
  let sequenceIndex = 0;
  let y = top;

  textSize(23);
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);

  for (const paragraph of currentWords) {
    // Build visual lines as {character, index} entries. Keeping the original
    // sequence index lets wrapped text highlight the correct next character.
    const lines = [];
    let currentLine = [];
    let lineWidth = 0;
    const words = paragraph.split(" ");

    // Add words until the next one would go past the passage's width.
    for (let wordIndex = 0; wordIndex < words.length; wordIndex++) {
      const word = words[wordIndex];
      const wordWidth = [...word].reduce(
        // Measure one character at a time, matching how the passage is drawn.
        (width, character) => width + textWidth(character),
        0
      );
      const spaceWidth = currentLine.length > 0 ? textWidth(" ") : 0;

      // Keep whole words together when possible; the inserted wrap space still
      // maps to the same space character in the passage's typing sequence.
      if (lineWidth + spaceWidth + wordWidth > maxWidth && currentLine.length > 0) {
        currentLine.push({ character: " ", index: sequenceIndex });
        sequenceIndex++;
        lines.push(currentLine);
        currentLine = [];
        lineWidth = 0;
      } else if (spaceWidth > 0) {
        currentLine.push({ character: " ", index: sequenceIndex });
        sequenceIndex++;
        lineWidth += spaceWidth;
      }

      for (const character of word) {
        currentLine.push({ character, index: sequenceIndex });
        sequenceIndex++;
        lineWidth += textWidth(character);
      }
    }

    // Keep the final line, even when the paragraph did not need wrapping.
    lines.push(currentLine);

    // Draw the prepared lines. Wrapping changes positions, not typing order.
    for (const lineCharacters of lines) {
      let x = left;

      for (const item of lineCharacters) {
        const characterWidth = textWidth(item.character);

        // The colors distinguish completed input, the current target, and
        // future text without changing the source passage.
        if (item.index < currentStep) {
          fill(palette.completed);
        } else if (item.index === currentStep) {
          fill(palette.accent);
        } else {
          fill(palette.text);
        }

        text(item.character, x, y);

        if (item.index === currentStep) {
          stroke(palette.accent);
          strokeWeight(2.5);
          line(x, y + 15, x + characterWidth, y + 15);
          noStroke();
        }

        x += characterWidth;
      }

      y += lineHeight;
    }

    // currentSequence joins paragraphs with "\n"; advance over that newline
    // before the next paragraph so visual indexes continue to line up.
    sequenceIndex++;
    y += paragraphGap;
  }

  textAlign(CENTER, CENTER);
}

/** Center the active lesson word and mark typed, next, and remaining letters. */
function drawCurrentWord() {
  const palette = getAppearancePalette();
  // Count spaces already typed to determine which word is currently active.
  const wordIndex = currentSequence
    .slice(0, currentStep)
    .filter(key => key === " ").length;
  const word = currentWords[wordIndex] || "";
  // Find this word's first character in the flattened sequence so currentStep
  // can be converted to a character offset within the displayed word.
  const wordStart = currentSequence.lastIndexOf(" ", currentStep - 1) + 1;
  const typedCharacters = Math.max(
    0,
    Math.min(word.length, currentStep - wordStart)
  );
  const characterGap = 4;

  textSize(40);
  textStyle(BOLD);

  // Measure each glyph first so the whole word can be centered as one unit.
  const characterWidths = word.split("").map(character => textWidth(character));
  const wordWidth = characterWidths.reduce(
    (total, width) => total + width,
    0
  ) + characterGap * (word.length - 1);
  let x = 640 - wordWidth / 2;

  for (let i = 0; i < word.length; i++) {
    const characterWidth = characterWidths[i];

    // Mark the prefix already entered, underline the next letter, and leave
    // the remainder dark to make the learner's position obvious.
    if (i < typedCharacters) {
      fill(palette.completed);
    } else if (i === typedCharacters) {
      fill(palette.accent);
    } else {
      fill(palette.text);
    }

    text(
      word[i],
      x + characterWidth / 2,
      207
    );

    if (i === typedCharacters) {
      stroke(palette.accent);
      strokeWeight(3);
      line(x, 232, x + characterWidth, 232);
      noStroke();
    }

    x += characterWidth + characterGap;
  }

  textStyle(NORMAL);
}

// --------------------------------------------------
// 10. TYPING EXERCISE SCREEN
// --------------------------------------------------

/** Render practice/test prompts, keyboard, feedback, progress, and navigation. */
function drawExerciseScreen() {
  const palette = getAppearancePalette();
  // Expire temporary feedback by comparing p5's elapsed time with its deadline.
  if (feedbackUntil > 0 && millis() >= feedbackUntil) {
    feedback = "";
    feedbackType = "";
    feedbackUntil = 0;
  }

  drawHeader(
    testMode ? "Typing Test" : "Typing Practice"
  );

  drawWorkspace();

  // If all keys have been completed, show completion.
  if (currentStep >= currentSequence.length) {
    currentScreen = "complete";
    return;
  }

  // Cache the current expected character and section total for this frame's UI.
  const target = currentSequence[currentStep];
  const completedSectionCount = completedLevels[selectedLesson][selectedGroup]
    .filter(Boolean).length;
  const promptBorder = highContrastEnabled
    ? feedbackType === "bad" && millis() < feedbackUntil
      ? "#FF6666"
      : palette.text
    : feedbackType === "bad" && millis() < feedbackUntil
      ? "#D94F4F"
      : feedbackType === "word" && millis() < feedbackUntil
        ? "#58A65C"
        : "#222222";

  // Main prompt area. The test card is taller because it contains a passage.
  fill(palette.card);
  stroke(promptBorder);
  strokeWeight(feedbackType === "bad" ? 3 : 1.5);
  // Choose a card size: the test needs room for the full passage.
  // Tests show the passage; lessons show only the word currently being typed.
  if (testMode) {
    rect(105, 110, 1070, 225, 24);
  } else {
    rect(190, 115, 900, 145, 38);
  }

  noStroke();
  fill(palette.secondaryText);
  textSize(19);
  text(
    testMode
      ? target === "\n"
        ? "End of paragraph — press ENTER to continue"
        : target === " "
          ? "Press SPACE between words"
          : "Type the passage exactly as shown"
      : target === " "
        ? "Press SPACE between words:"
        : "Section " + (selectedSection + 1) + " of " +
          lessons[selectedLesson].groups[selectedGroup].sections.length +
          "  ·  Type the words:",
    640,
    testMode ? 128 : 151
  );

  if (testMode) {
    drawTestPassage();
  } else {
    drawCurrentWord();
    noStroke();
    fill(palette.secondaryText);
    textSize(13);
    text(
      "Word order changes each time · Match case and punctuation",
      640,
      247
    );
  }

  // This label reminds learners whether capital letters must match exactly.
  fill(palette.panel);
  stroke(palette.secondaryText);
  strokeWeight(1);
  rect(962, 124, 105, 27, 13);
  noStroke();
  fill(palette.text);
  textSize(11);
  textStyle(BOLD);
  text(testMode ? "EXACT MATCH" : "CASE MATTERS", 1014, 138);
  textStyle(NORMAL);

  // Draw the virtual keys and register their clickable areas.
  drawVirtualKeyboard();

  // Feedback has a slight horizontal shake on errors; the same offset is used
  // for both its background and text so they stay visually aligned.
  noStroke();

  if (feedbackType === "good") {
    fill(palette.completed);
  } else if (feedbackType === "bad") {
    fill(highContrastEnabled ? "#FF6666" : "#A52F2F");
  } else {
    fill(palette.text);
  }

  textSize(17);
  const feedbackY = testMode ? 550 : 505;
  const feedbackOffset = feedbackType === "bad" && millis() < feedbackUntil
    ? Math.sin(millis() / 18) * 5
    : 0;
  if (feedback && millis() < feedbackUntil) {
    noStroke();
    fill(highContrastEnabled
      ? palette.panel
      : feedbackType === "bad"
        ? "#FCE3E3"
        : feedbackType === "word"
          ? "#E5F6E5"
          : "#EEF3FC");
    rect(350 + feedbackOffset, feedbackY - 19, 580, 38, 12);
  }

  if (!testMode && currentScreen === "exercise") {
    fill(palette.secondaryText);
    textSize(13);
    text(
      "Sections completed: " + completedSectionCount + " / " +
      lessons[selectedLesson].groups[selectedGroup].sections.length,
      640,
      270
    );
  }

  noStroke();
  fill(
    feedbackType === "bad"
      ? highContrastEnabled ? "#FF6666" : "#A52F2F"
      : feedbackType === "word"
        ? palette.completed
        : feedbackType === "good"
          ? palette.accent
          : palette.text
  );
  textSize(17);
  text(feedback, 640 + feedbackOffset, feedbackY);

  // Practice progress counts actual characters. The test bar is normalized to
  // 40 visual segments so a long passage remains easy to read at this size.
  drawProgressBar(
    testMode ? 360 : 310,
    testMode ? 572 : 534,
    testMode ? 560 : 660,
    13,
    testMode ? 40 : currentSequence.length,
    testMode
      ? Math.floor((currentStep / currentSequence.length) * 40)
      : currentStep,
    palette.completed
  );

  fill(palette.secondaryText);
  textSize(14);
  if (testMode) {
    // Clamp elapsed time to one second so a freshly started test cannot divide
    // by zero in later time/speed calculations.
    const elapsedSeconds = Math.max(
      1,
      Math.floor((millis() - testStartTime) / 1000)
    );
    // currentStep counts correct characters; errors count incorrect attempts.
    const accuracy = currentStep + testErrors === 0
      ? 100
      : Math.floor(
        (currentStep / (currentStep + testErrors)) * 100
      );
    text(
      "Progress " + currentStep + " / " + currentSequence.length +
      "    |    Mistakes " + testErrors +
      "    |    Accuracy " + accuracy + "%" +
      "    |    Time " + formatElapsedTime(elapsedSeconds),
      640,
      592
    );
  } else {
    // Lesson statistics are local to the active section and its containing level.
    drawProgressBar(
      470,
      552,
      340,
      12,
      lessons[selectedLesson].groups[selectedGroup].sections.length,
      completedLevels[selectedLesson][selectedGroup]
    );
    fill(palette.secondaryText);
    textSize(13);
    text(
      "Words: " + currentWords.length +
      "  |  Sections done: " + completedSectionCount + " / " +
      lessons[selectedLesson].groups[selectedGroup].sections.length +
      "  |  Mistakes: " + lessonMistakes +
      "  |  Streak: " + correctStreak,
      640,
      572
    );
  }

  // Bottom controls: go back, retry, or leave the current activity.
  drawButton(
    310, 610,
    160, 43,
    "Back",
    "back",
    {
      bg: "#FFFFFF",
      size: 17
    }
  );

  drawButton(
    500, 610,
    240, 43,
    testMode ? "Restart Passage" : "Try This Word Again",
    "tryAgain",
    {
      bg: "#FFFFFF",
      size: 16
    }
  );

  drawButton(
    770, 610,
    200, 43,
    testMode ? "Exit Test" : "Exit Lesson",
    "home",
    {
      bg: "#FFFFFF",
      size: 17
    }
  );
}

/** Format a duration as minutes and zero-padded seconds for the test summary. */
function formatElapsedTime(seconds) {
  // Split total seconds into whole minutes and the remainder for display.
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return minutes + ":" + String(remainingSeconds).padStart(2, "0");
}

// --------------------------------------------------
// 11. CHECK A TYPED KEY
// --------------------------------------------------

/**
 * Compare one physical or virtual key with the next expected character.
 * Correct keys advance the sequence; incorrect keys record an error without
 * advancing, so the learner can retry the same character.
 */
function answerKey(pressedKey) {
  // Ignore keys when the exercise is not active or has already reached its end.
  if (currentScreen !== "exercise") {
    return;
  }

  if (currentStep >= currentSequence.length) {
    return;
  }

  // Keep the expected value before changing currentStep below.
  const expectedKey = currentSequence[currentStep];

  // Inputs from the on-screen keyboard may not be strings, so normalize once.
  const normalizedKey = String(pressedKey);
  // Shift affects one virtual-key press only, whether the answer was right or wrong.
  virtualShift = false;

  if (normalizedKey === expectedKey) {
    // Correct input advances exactly one character and updates the streak.
    currentStep++;
    correctStreak++;
    bestCorrectStreak = Math.max(bestCorrectStreak, correctStreak);

    if (currentStep >= currentSequence.length) {
      // Persist lesson completion only; typing-test runs do not change lesson data.
      feedbackType = "word";
      feedback = "Section complete! You're doing great!";
      feedbackUntil = millis() + 900;
      if (!testMode) {
        completedLevels[selectedLesson][selectedGroup][selectedSection] = true;
        saveCompletedLevels();
      }
      currentScreen = "complete";
    } else {
      // A word is considered finished when the following sequence character is
      // a separator. Newlines also separate paragraphs in the typing test.
      const nextKey = currentSequence[currentStep];
      const finishedWord = nextKey === " " || nextKey === "\n";
      feedbackType = finishedWord ? "word" : "good";
      feedback = finishedWord
        ? "Word complete! Nice work!"
        : correctStreak >= 5
          ? "Amazing streak! Keep it going!"
          : "Great key! Keep going.";
      feedbackUntil = millis() + (finishedWord ? 800 : 420);
    }
  } else {
    // Wrong input leaves currentStep unchanged so the same target can be retried.
    feedbackType = "bad";
    feedbackUntil = millis() + 850;
    correctStreak = 0;
    if (testMode) {
      // Track test errors separately and use friendly names for invisible keys.
      testErrors++;
      const typed = normalizedKey === "\n"
        ? "ENTER"
        : normalizedKey === " "
          ? "SPACE"
          : normalizedKey;
      feedback = "You pressed " + typed +
        ". Take a breath and try " + displayKey(expectedKey) + ".";
    } else {
      // Lesson mistake counts are shown on the section completion screen.
      lessonMistakes++;
      feedback = "Oops! The next key is " + displayKey(expectedKey) +
        ". You can do it!";
    }
  }
}

// --------------------------------------------------
// 12. COMPLETION SCREEN
// --------------------------------------------------

/** Show section-level celebration and offer the next section or a replay. */
function drawCompleteScreen() {
  const palette = getAppearancePalette();

  // Tests have their own result metrics and actions, but share this screen state.
  if (testMode) {
    drawTestCompleteScreen();
    return;
  }

  drawHeader("Lesson Complete");
  drawWorkspace();

  const group = lessons[selectedLesson].groups[selectedGroup];
  const completedSections = completedLevels[selectedLesson][selectedGroup];
  // The level is complete only when every section's boolean is true.
  const allSectionsComplete = completedSections.every(Boolean);
  const sectionNumber = selectedSection + 1;

  // The card heading and color depend on whether the whole level is complete.
  fill(palette.card);
  stroke(highContrastEnabled
    ? palette.border
    : allSectionsComplete ? "#75B957" : "#6688E8");
  strokeWeight(2);
  rect(250, 135, 780, 475, 32);

  noStroke();
  fill("#F0F34D");
  ellipse(640, 205, 76, 76);

  // Place ten small celebration dots evenly around the badge.
  for (let i = 0; i < 10; i++) {
    const angle = (TWO_PI * i) / 10;
    const colorIndex = i % 3;
    fill(
      colorIndex === 0
        ? "#75B957"
        : colorIndex === 1
          ? "#6688E8"
          : "#E58D7D"
    );
    ellipse(
      640 + Math.cos(angle) * 62,
      205 + Math.sin(angle) * 62,
      9,
      9
    );
  }

  fill("#664E00");
  textSize(46);
  textStyle(BOLD);
  text("★", 640, 205);
  textStyle(NORMAL);

  fill(palette.accent);
  textSize(40);
  textStyle(BOLD);
  text(allSectionsComplete ? "Level Complete!" : "Section Complete!", 640, 270);
  textStyle(NORMAL);

  fill(palette.text);
  textSize(19);
  text(
    allSectionsComplete
      ? "You finished every section in " + group.title + "!"
      : "Section " + sectionNumber + " of " + group.sections.length +
        " is complete. Keep the momentum going!",
    640,
    317
  );

  textSize(16);
  text(
    "Sections complete: " +
    completedSections.filter(Boolean).length + " / " + group.sections.length,
    640,
    363
  );

  // Show completion for every section in this level.
  drawProgressBar(
    390,
    388,
    500,
    22,
    group.sections.length,
    completedSections
  );

  // Offer the next section, or a replay if every section is already complete.
  drawButton(
    350, 455,
    250, 58,
    allSectionsComplete ? "Practice Level Again" : "Next Section",
    allSectionsComplete ? "retry" : "nextSection",
    {
      bg: "#F0F34D",
      size: 18
    }
  );

  drawButton(
    625, 455,
    250, 58,
    "Back to Lessons",
    "home",
    {
      bg: "#A7BFF0",
      size: 18
    }
  );

  noStroke();
  fill(palette.secondaryText);
  textSize(15);
  text(
    "Mistakes this section: " + lessonMistakes +
    "    |    Best streak: " + bestCorrectStreak,
    640,
    548
  );
}

/** Calculate and display final typing-test speed, accuracy, errors, and time. */
function drawTestCompleteScreen() {
  const palette = getAppearancePalette();

  // Avoid a zero-duration division if the test was completed almost instantly.
  const elapsedSeconds = Math.max(
    1,
    Math.floor((millis() - testStartTime) / 1000)
  );
  // Accuracy is correct characters divided by all attempts (correct + errors).
  const accuracy = Math.floor(
    (currentStep / (currentStep + testErrors)) * 100
  );
  // A standard typing estimate treats five typed characters as one word.
  const wordsPerMinute = Math.round(
    (currentStep / 5) / (elapsedSeconds / 60)
  );

  // Results card: greeting, score tiles, progress, and restart buttons.
  drawHeader("Typing Test Results");
  drawWorkspace();

  fill(palette.card);
  stroke(highContrastEnabled ? palette.border : "#6688E8");
  strokeWeight(2);
  rect(220, 118, 840, 505, 30);

  noStroke();
  fill("#F0F34D");
  ellipse(640, 177, 76, 76);

  fill("#664E00");
  textSize(46);
  textStyle(BOLD);
  text("★", 640, 178);
  textStyle(NORMAL);

  fill(palette.accent);
  textSize(39);
  textStyle(BOLD);
  text("Congratulations!", 640, 237);
  textStyle(NORMAL);

  fill(palette.secondaryText);
  textSize(18);
  text(
    "You finished the full typing test. Keep practicing to improve your score!",
    640,
    276
  );

  // Keep each result's label, formatted value, and accent color together.
  const stats = [
    { label: "SPEED", value: wordsPerMinute + " WPM", color: "#6688E8" },
    { label: "ACCURACY", value: accuracy + "%", color: "#75B957" },
    { label: "MISTAKES", value: String(testErrors), color: "#E58D7D" },
    { label: "TIME", value: formatElapsedTime(elapsedSeconds), color: "#A17CC2" }
  ];

  // Place one result tile for each item in the stats list above.
  for (let i = 0; i < stats.length; i++) {
    const x = 270 + i * 187;

    fill(palette.panel);
    stroke(highContrastEnabled ? palette.accent : stats[i].color);
    strokeWeight(2);
    rect(x, 320, 170, 105, 14);

    noStroke();
    fill(palette.secondaryText);
    textSize(13);
    textStyle(BOLD);
    text(stats[i].label, x + 85, 345);

    fill(highContrastEnabled ? palette.accent : stats[i].color);
    textSize(27);
    text(stats[i].value, x + 85, 388);
    textStyle(NORMAL);
  }

  fill(palette.secondaryText);
  textSize(16);
  text("Passage progress", 640, 455);
  drawProgressBar(
    385,
    472,
    510,
    18,
    40,
    40
  );

  drawButton(
    350, 525,
    250, 58,
    "Try the Test Again",
    "retry",
    {
      bg: "#F0F34D",
      size: 19
    }
  );

  drawButton(
    625, 525,
    250, 58,
    "Back to Lessons",
    "home",
    {
      bg: "#A7BFF0",
      size: 19
    }
  );
}

// --------------------------------------------------
// 13. START A TYPING TEST
// --------------------------------------------------

/** Load the next shuffled test passage and reset its counters and timer. */
function startTest() {
  // Each array entry is a paragraph; the newline means ENTER is part of the test.
  currentWords = getNextTestPassage();
  currentSequence = currentWords.join("\n").split("");

  // Starting or restarting a test begins a fresh run and timer.
  currentStep = 0;
  feedback = "";
  feedbackType = "";
  testErrors = 0;
  testStartTime = millis();
  virtualShift = false;
  feedbackUntil = 0;

  testMode = true;
  currentScreen = "exercise";
}

// --------------------------------------------------
// 14. HANDLE BUTTON ACTIONS
// --------------------------------------------------

/** Route a registered button/key action to the matching screen or state update. */
function handleAction(action, data) {
  // Each button stores an action name and optional ID/index in its hitbox.
  // This switch decides what happens when that button is clicked.
  switch (action) {
    case "openAppearance":
      previousScreen = currentScreen;
      currentScreen = "appearance";
      break;

    case "closeAppearance":
      currentScreen = previousScreen;
      break;

    case "setColorTheme":
      if (Object.prototype.hasOwnProperty.call(COLOR_THEMES, data)) {
        selectedColorTheme = data;
        saveAppearanceSettings();
      }
      break;

    case "toggleHighContrast":
      highContrastEnabled = !highContrastEnabled;
      saveAppearanceSettings();
      break;

    case "lessons":
      // Leaving an activity clears its mode and stale feedback.
      currentScreen = "lessons";
      testMode = false;
      feedback = "";
      feedbackType = "";
      feedbackUntil = 0;
      break;

    case "resetProgress":
      if (window.confirm("Reset all typing lesson progress to 0? This cannot be undone.")) {
        resetCompletedLevels();
        saveCompletedLevels();
      }
      break;

    case "home":
      if (currentScreen === "lessons") {
        window.location.assign("../index.html");
        return;
      }

      currentScreen = "lessons";
      testMode = false;
      feedback = "";
      feedbackType = "";
      feedbackUntil = 0;
      break;

    case "test":
      startTest();
      break;

    case "selectLesson":
      // data is the lesson ID attached to the clicked category button.
      selectedLesson = data;
      break;

    case "startGroup":
      startGroup(data);
      break;

    case "skipVideo":
      skipVideo();
      break;

    case "playVideo":
      // This only toggles placeholder text; no media file is currently played.
      videoPlaying = !videoPlaying;
      break;

    case "answerKey":
      answerKey(data);
      break;

    case "toggleShift":
      // Shift feedback is temporary, and answerKey consumes the state on a key.
      virtualShift = !virtualShift;
      feedback = virtualShift ? "Shift is on — type a capital letter." : "";
      feedbackType = virtualShift ? "good" : "";
      feedbackUntil = millis() + 900;
      break;

    case "back":
      // Back returns a test to lessons, but returns lesson practice to its intro.
      if (testMode) {
        currentScreen = "lessons";
        testMode = false;
      } else {
        currentScreen = "video";
        videoPlaying = false;
      }

      feedback = "";
      feedbackType = "";
      feedbackUntil = 0;
      break;

    case "tryAgain":
      // In a lesson, rewind to the start of the current word; in a test,
      // restart the entire passage and its counters.
      if (testMode) {
        // Start a new run with a different passage from the shuffled bag.
        startTest();
      } else {
        // For a lesson, rewind only to the beginning of the current word.
        currentStep = currentSequence.lastIndexOf(" ", currentStep - 1) + 1;
        feedback = "";
        feedbackType = "";
        feedbackUntil = 0;
      }
      break;

    case "nextSection":
      startNextLessonSection();
      break;

    case "retry":
      // Completion-screen retry restarts the current passage or lesson section.
      if (testMode) {
        // A fresh test starts with a different passage and a reset timer.
        startTest();
      } else {
        loadLessonSection(selectedSection);
        currentScreen = "exercise";
      }
      break;
  }
}

// --------------------------------------------------
// 15. MOUSE INPUT
// --------------------------------------------------

/** Dispatch clicks to the topmost hit area registered during the latest frame. */
function mousePressed() {
  // Check from last drawn to first drawn.
  // This gives later-drawn buttons priority if areas overlap.
  for (let i = hitboxes.length - 1; i >= 0; i--) {
    const item = hitboxes[i];

    // Inclusive bounds make clicks on an edge count as inside the control.
    const inside =
      mouseX >= item.x &&
      mouseX <= item.x + item.w &&
      mouseY >= item.y &&
      mouseY <= item.y + item.h;

    if (inside) {
      // Stop after the first match so an overlapping control cannot also fire.
      handleAction(item.action, item.data);
      return;
    }
  }
}

// --------------------------------------------------
// 16. PHYSICAL KEYBOARD INPUT
// --------------------------------------------------

/** Forward typing keys to the same answer handler used by the virtual keyboard. */
function keyPressed() {
  // Physical keys are only meaningful while a typing prompt is active.
  if (currentScreen !== "exercise") {
    return;
  }

  // Keep the page from scrolling when Space is pressed.
  if (key === " ") {
    answerKey(" ");
    return false;
  }

  if (keyCode === ENTER || keyCode === RETURN) {
    // Convert Enter into the newline character used between test paragraphs.
    answerKey("\n");
    return false;
  }

  // Forward printable single-character input (letters and punctuation).
  // Modifier keys and other non-printing keys are ignored by this condition.
  if (key && key.length === 1) {
    answerKey(key);
  }

  return false;
}
