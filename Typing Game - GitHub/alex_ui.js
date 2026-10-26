
/*
  TYPING LESSON UI
  Canvas: 1280 x 670
  Made with p5.js only.

  Features:
  - Lessons page
  - Selectable lesson categories
  - Start buttons
  - Video placeholder
  - Skip Video button
  - Typing practice starting with J
  - Clickable virtual keyboard
  - Correct and incorrect answer feedback
  - Progress bar
  - Typing test
  - Home and navigation buttons
*/

// --------------------------------------------------
// 1. CANVAS SETTINGS
// --------------------------------------------------

const CANVAS_W = 1280;
const CANVAS_H = 670;

let currentScreen = "lessons";

let selectedLesson = "keys1";
let selectedGroup = 0;
let selectedSection = 0;

let currentSequence = [];
let currentStep = 0;
let currentWords = [];
let completedLevels = {};

let feedback = "";
let feedbackType = "";
let feedbackUntil = 0;
let correctStreak = 0;
let bestCorrectStreak = 0;
let lessonMistakes = 0;

let testMode = false;
let testErrors = 0;
let testStartTime = 0;
let videoPlaying = false;
let virtualShift = false;

// Stores clickable areas for buttons and keyboard keys.
let hitboxes = [];

// --------------------------------------------------
// 2. LESSON DATA
// --------------------------------------------------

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

function buildTypingSequence(words) {
  return words.join(" ").split("");
}

function loadCompletedLevels() {
  let savedProgress = {};

  try {
    const storedProgress = localStorage.getItem("typingLessonProgress");
    savedProgress = storedProgress ? JSON.parse(storedProgress) : {};
  } catch (error) {
    console.error("Unable to load saved lesson progress.", error);
  }

  if (!savedProgress || typeof savedProgress !== "object") {
    savedProgress = {};
  }

  for (const lessonID of Object.keys(lessons)) {
    const savedGroups = savedProgress[lessonID];
    completedLevels[lessonID] = lessons[lessonID].groups.map(
      (group, index) => {
        const savedGroup = Array.isArray(savedGroups)
          ? savedGroups[index]
          : undefined;

        if (typeof savedGroup === "boolean") {
          return group.sections.map(() => savedGroup);
        }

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

function saveCompletedLevels() {
  try {
    localStorage.setItem(
      "typingLessonProgress",
      JSON.stringify(completedLevels)
    );
  } catch (error) {
    console.error("Unable to save lesson progress.", error);
  }
}

// --------------------------------------------------
// 3. P5.JS SETUP
// --------------------------------------------------

function setup() {
  loadCompletedLevels();
  createCanvas(CANVAS_W, CANVAS_H);
  textFont("Trebuchet MS");
  textAlign(CENTER, CENTER);
  rectMode(CORNER);
}

// --------------------------------------------------
// 4. MAIN DRAW FUNCTION
// --------------------------------------------------

function draw() {
  // Reset clickable areas every frame.
  hitboxes = [];

  background("#D0D0D0");

  if (currentScreen === "lessons") {
    drawLessonsScreen();
  } else if (currentScreen === "video") {
    drawVideoScreen();
  } else if (currentScreen === "exercise") {
    drawExerciseScreen();
  } else if (currentScreen === "complete") {
    drawCompleteScreen();
  }
}

// --------------------------------------------------
// 5. GENERAL DRAWING HELPERS
// --------------------------------------------------

function drawGradient(x, y, w, h, startColor, endColor) {
  const steps = 50;

  for (let i = 0; i < steps; i++) {
    let amount = i / (steps - 1);
    let col = lerpColor(
      color(startColor),
      color(endColor),
      amount
    );

    noStroke();
    fill(col);

    rect(
      x + (i * w) / steps,
      y,
      w / steps + 1,
      h
    );
  }
}

function drawButton(
  x,
  y,
  w,
  h,
  label,
  action,
  options = {}
) {
  const bg = options.bg || "#FFFFFF";
  const fg = options.fg || "#111111";
  const border = options.border || "#555555";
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

  // Register the button for mouse input.
  hitboxes.push({
    x: x,
    y: y,
    w: w,
    h: h,
    action: action,
    data: options.data
  });
}

function drawHeader(title) {
  // Header background.
  drawGradient(
    20, 12,
    1240, 72,
    "#D4E2F5",
    "#83A6D7"
  );

  // Header border.
  noFill();
  stroke("#222222");
  strokeWeight(2);
  rect(20, 12, 1240, 72);

  // Navigation buttons.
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

  // Header title.
  noStroke();
  fill("#111111");
  textSize(30);
  textStyle(BOLD);
  text(title, 650, 48);
  textStyle(NORMAL);

  // Home button.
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

function drawWorkspace() {
  noStroke();
  fill("#CECECE");

  rect(25, 96, 1230, 550, 8);
}

function drawProgressBar(x, y, w, h, total, completed) {
  if (total <= 0) return;

  const gap = 3;
  const segmentWidth = (w - gap * (total - 1)) / total;

  for (let i = 0; i < total; i++) {
    const isComplete = Array.isArray(completed)
      ? completed[i]
      : i < completed;

    if (isComplete) {
      fill("#75E849");
    } else {
      fill("#F3F3F3");
    }

    stroke("#777777");
    strokeWeight(1);

    rect(
      x + i * (segmentWidth + gap),
      y,
      segmentWidth,
      h
    );
  }
}

function displayKey(key) {
  if (key === " ") return "SPACE";
  if (key === "\n") return "ENTER";
  return key;
}

// --------------------------------------------------
// 6. LESSONS SCREEN
// --------------------------------------------------

function drawLessonsScreen() {
  drawHeader("Typing Lessons");
  drawWorkspace();

  const lessonIDs = Object.keys(lessons);

  // Left side: lesson categories.
  const sideX = 65;
  const sideW = 365;
  const sideH = 82;
  const sideGap = 23;
  const sideStartY = 165;

  for (let i = 0; i < lessonIDs.length; i++) {
    const id = lessonIDs[i];
    const lesson = lessons[id];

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

  // Right side: lesson group panel.
  drawGradient(
    475, 120,
    735, 495,
    "#D9E5F7",
    "#8DADD9"
  );

  stroke("#777777");
  strokeWeight(1.5);
  noFill();
  rect(475, 120, 735, 495, 55);

  noStroke();
  fill("#111111");
  textAlign(LEFT, CENTER);
  textSize(27);
  textStyle(BOLD);
  text("Starting Out", 525, 155);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);

  const selected = lessons[selectedLesson];

  // Draw each group card.
  for (let i = 0; i < selected.groups.length; i++) {
    const group = selected.groups[i];

    const cardX = 515;
    const cardY = 180 + i * 137;
    const cardW = 655;
    const cardH = 113;

    // Card.
    fill("#FFFFFF");
    stroke("#707070");
    strokeWeight(1.5);
    rect(cardX, cardY, cardW, cardH, 15);

    // Group number.
    noStroke();
    fill("#111111");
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

    // Start button.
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

    // Each segment represents one short section in this level.
    drawProgressBar(
      cardX + 85,
      cardY + 78,
      420,
      13,
      group.sections.length,
      completedLevels[selectedLesson][i]
    );

    noStroke();
    fill("#444444");
    textSize(13);
    text(
      completedLevels[selectedLesson][i].filter(Boolean).length +
        " / " + group.sections.length + " sections",
      cardX + 570,
      cardY + 85
    );
  }

  noStroke();
  fill("#333333");
  textSize(14);
  text(
    "Choose a lesson, then select Start to begin.",
    640,
    632
  );
}

// --------------------------------------------------
// 7. VIDEO PLACEHOLDER SCREEN
// --------------------------------------------------

function drawVideoScreen() {
  const lesson = lessons[selectedLesson];
  const group = lesson.groups[selectedGroup];

  drawHeader(group.title + " · Section " + (selectedSection + 1));
  drawWorkspace();

  // White video screen.
  fill("#F7F7F7");
  stroke("#FFFFFF");
  strokeWeight(8);
  rect(205, 145, 870, 405);

  // Placeholder content.
  noStroke();
  fill("#333333");
  textSize(34);
  textStyle(BOLD);
  text(
    "Instructional Video",
    640,
    220
  );
  textStyle(NORMAL);

  fill("#707070");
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

  // Play button.
  fill("#FFFFFF");
  stroke("#222222");
  strokeWeight(5);
  ellipse(640, 405, 88, 88);

  noStroke();
  fill("#222222");
  textSize(39);
  text("▶", 645, 405);

  // Transparent clickable play area.
  hitboxes.push({
    x: 585,
    y: 350,
    w: 110,
    h: 110,
    action: "playVideo"
  });

  // Skip Video button.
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
  fill("#333333");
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

function startGroup(groupIndex) {
  selectedGroup = groupIndex;
  const groupProgress = completedLevels[selectedLesson][groupIndex];
  const nextSection = groupProgress.findIndex(isComplete => !isComplete);
  selectedSection = nextSection === -1 ? 0 : nextSection;

  loadLessonSection(selectedSection);

  testMode = false;
  videoPlaying = false;
  currentScreen = "video";
}

function loadLessonSection(sectionIndex) {
  selectedSection = sectionIndex;
  currentWords = [
    ...lessons[selectedLesson].groups[selectedGroup].sections[sectionIndex]
  ];
  currentSequence = buildTypingSequence(currentWords);

  currentStep = 0;
  feedback = "";
  feedbackType = "";
  feedbackUntil = 0;
  correctStreak = 0;
  bestCorrectStreak = 0;
  lessonMistakes = 0;
  virtualShift = false;
}

function startNextLessonSection() {
  const groupProgress = completedLevels[selectedLesson][selectedGroup];
  const nextSection = groupProgress.findIndex(isComplete => !isComplete);

  if (nextSection >= 0) {
    loadLessonSection(nextSection);
    currentScreen = "exercise";
    return;
  }

  loadLessonSection(0);
  currentScreen = "exercise";
}

function skipVideo() {
  currentStep = 0;
  feedback = "";
  feedbackType = "";
  currentScreen = "exercise";
}

// --------------------------------------------------
// 9. VIRTUAL KEYBOARD
// --------------------------------------------------

function drawVirtualKey(x, y, w, h, label, active) {
  if (active && feedbackType === "bad") {
    fill("#F2A5A5");
    stroke("#C33A3A");
    strokeWeight(2.5);
  } else if (active && feedbackType === "word") {
    fill("#A8E5A1");
    stroke("#52A04D");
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

function getVirtualKeyValue(label) {
  if (label === "SPACE") return " ";
  if (label === "ENTER") return "\n";
  if (label === "." || label === "," || label === "?" || label === "!") {
    return label;
  }

  return virtualShift ? label : label.toLowerCase();
}

function drawVirtualKeyboard() {
  const target = currentSequence[currentStep];
  const yOffset = testMode ? 55 : 0;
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

  // Row 1.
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

  // Row 2.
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

  // Row 3.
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

  // Shift, space, punctuation, and paragraph-break keys.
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

function drawTestPassage() {
  const left = 145;
  const top = 165;
  const maxWidth = 990;
  const lineHeight = 39;
  const paragraphGap = 15;
  let sequenceIndex = 0;
  let y = top;

  textSize(23);
  textStyle(NORMAL);
  textAlign(LEFT, CENTER);

  for (const paragraph of currentWords) {
    const lines = [];
    let currentLine = [];
    let lineWidth = 0;
    const words = paragraph.split(" ");

    for (let wordIndex = 0; wordIndex < words.length; wordIndex++) {
      const word = words[wordIndex];
      const wordWidth = [...word].reduce(
        (width, character) => width + textWidth(character),
        0
      );
      const spaceWidth = currentLine.length > 0 ? textWidth(" ") : 0;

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

    lines.push(currentLine);

    for (const lineCharacters of lines) {
      let x = left;

      for (const item of lineCharacters) {
        const characterWidth = textWidth(item.character);

        if (item.index < currentStep) {
          fill("#247A27");
        } else if (item.index === currentStep) {
          fill("#245BC5");
        } else {
          fill("#333333");
        }

        text(item.character, x, y);

        if (item.index === currentStep) {
          stroke("#245BC5");
          strokeWeight(2.5);
          line(x, y + 15, x + characterWidth, y + 15);
          noStroke();
        }

        x += characterWidth;
      }

      y += lineHeight;
    }

    sequenceIndex++;
    y += paragraphGap;
  }

  textAlign(CENTER, CENTER);
}

function drawCurrentWord() {
  const wordIndex = currentSequence
    .slice(0, currentStep)
    .filter(key => key === " ").length;
  const word = currentWords[wordIndex] || "";
  const wordStart = currentSequence.lastIndexOf(" ", currentStep - 1) + 1;
  const typedCharacters = Math.max(
    0,
    Math.min(word.length, currentStep - wordStart)
  );
  const characterGap = 4;

  textSize(40);
  textStyle(BOLD);

  const characterWidths = word.split("").map(character => textWidth(character));
  const wordWidth = characterWidths.reduce(
    (total, width) => total + width,
    0
  ) + characterGap * (word.length - 1);
  let x = 640 - wordWidth / 2;

  for (let i = 0; i < word.length; i++) {
    const characterWidth = characterWidths[i];

    if (i < typedCharacters) {
      fill("#247A27");
    } else if (i === typedCharacters) {
      fill("#6688E8");
    } else {
      fill("#111111");
    }

    text(
      word[i],
      x + characterWidth / 2,
      207
    );

    if (i === typedCharacters) {
      stroke("#6688E8");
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

function drawExerciseScreen() {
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

  const target = currentSequence[currentStep];
  const completedSectionCount = completedLevels[selectedLesson][selectedGroup]
    .filter(Boolean).length;

  // Main instruction card.
  fill("#FFFFFF");
  stroke(
    feedbackType === "bad" && millis() < feedbackUntil
      ? "#D94F4F"
      : feedbackType === "word" && millis() < feedbackUntil
        ? "#58A65C"
        : "#222222"
  );
  strokeWeight(feedbackType === "bad" ? 3 : 1.5);
  if (testMode) {
    rect(105, 110, 1070, 225, 24);
  } else {
    rect(190, 115, 900, 145, 38);
  }

  noStroke();
  fill("#666666");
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
    fill("#737B89");
    textSize(13);
    text(
      "Match upper/lowercase and punctuation · Use SHIFT for capitals",
      640,
      247
    );
  }

  fill(testMode ? "#F0F4FF" : "#F4F7FB");
  stroke(testMode ? "#8CA8E5" : "#AAB6C8");
  strokeWeight(1);
  rect(962, 124, 105, 27, 13);
  noStroke();
  fill("#40557A");
  textSize(11);
  textStyle(BOLD);
  text(testMode ? "EXACT MATCH" : "CASE MATTERS", 1014, 138);
  textStyle(NORMAL);

  // Virtual keyboard.
  drawVirtualKeyboard();

  // Feedback.
  noStroke();

  if (feedbackType === "good") {
    fill("#247A27");
  } else if (feedbackType === "bad") {
    fill("#A52F2F");
  } else {
    fill("#333333");
  }

  textSize(17);
  const feedbackY = testMode ? 550 : 505;
  const feedbackOffset = feedbackType === "bad" && millis() < feedbackUntil
    ? Math.sin(millis() / 18) * 5
    : 0;
  if (feedback && millis() < feedbackUntil) {
    noStroke();
    fill(
      feedbackType === "bad"
        ? "#FCE3E3"
        : feedbackType === "word"
          ? "#E5F6E5"
          : "#EEF3FC"
    );
    rect(350 + feedbackOffset, feedbackY - 19, 580, 38, 12);
  }

  if (!testMode && currentScreen === "exercise") {
    fill("#444444");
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
      ? "#A52F2F"
      : feedbackType === "word"
        ? "#247A27"
        : feedbackType === "good"
          ? "#386FBA"
          : "#333333"
  );
  textSize(17);
  text(feedback, 640 + feedbackOffset, feedbackY);

  // Progress bar.
  drawProgressBar(
    testMode ? 360 : 310,
    testMode ? 572 : 534,
    testMode ? 560 : 660,
    13,
    testMode ? 40 : currentSequence.length,
    testMode
      ? Math.floor((currentStep / currentSequence.length) * 40)
      : currentStep
  );

  fill("#333333");
  textSize(14);
  if (testMode) {
    const elapsedSeconds = Math.max(
      1,
      Math.floor((millis() - testStartTime) / 1000)
    );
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
    drawProgressBar(
      470,
      552,
      340,
      12,
      lessons[selectedLesson].groups[selectedGroup].sections.length,
      completedLevels[selectedLesson][selectedGroup]
    );
    fill("#333333");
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

  // Navigation buttons.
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

function formatElapsedTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return minutes + ":" + String(remainingSeconds).padStart(2, "0");
}

// --------------------------------------------------
// 11. CHECK A TYPED KEY
// --------------------------------------------------

function answerKey(pressedKey) {
  if (currentScreen !== "exercise") {
    return;
  }

  if (currentStep >= currentSequence.length) {
    return;
  }

  const expectedKey = currentSequence[currentStep];

  const normalizedKey = String(pressedKey);
  virtualShift = false;

  if (normalizedKey === expectedKey) {
    currentStep++;
    correctStreak++;
    bestCorrectStreak = Math.max(bestCorrectStreak, correctStreak);

    if (currentStep >= currentSequence.length) {
      feedbackType = "word";
      feedback = "Section complete! You're doing great!";
      feedbackUntil = millis() + 900;
      if (!testMode) {
        completedLevels[selectedLesson][selectedGroup][selectedSection] = true;
        saveCompletedLevels();
      }
      currentScreen = "complete";
    } else {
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
    feedbackType = "bad";
    feedbackUntil = millis() + 850;
    correctStreak = 0;
    if (testMode) {
      testErrors++;
      const typed = normalizedKey === "\n"
        ? "ENTER"
        : normalizedKey === " "
          ? "SPACE"
          : normalizedKey;
      feedback = "You pressed " + typed +
        ". Take a breath and try " + displayKey(expectedKey) + ".";
    } else {
      lessonMistakes++;
      feedback = "Oops! The next key is " + displayKey(expectedKey) +
        ". You can do it!";
    }
  }
}

// --------------------------------------------------
// 12. COMPLETION SCREEN
// --------------------------------------------------

function drawCompleteScreen() {
  if (testMode) {
    drawTestCompleteScreen();
    return;
  }

  drawHeader("Lesson Complete");
  drawWorkspace();

  const group = lessons[selectedLesson].groups[selectedGroup];
  const completedSections = completedLevels[selectedLesson][selectedGroup];
  const allSectionsComplete = completedSections.every(Boolean);
  const sectionNumber = selectedSection + 1;

  // Celebration card for this section and its level progress.
  fill("#FFFFFF");
  stroke(allSectionsComplete ? "#75B957" : "#6688E8");
  strokeWeight(2);
  rect(250, 135, 780, 475, 32);

  noStroke();
  fill("#F0F34D");
  ellipse(640, 205, 76, 76);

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

  fill("#287D2B");
  textSize(40);
  textStyle(BOLD);
  text(allSectionsComplete ? "Level Complete!" : "Section Complete!", 640, 270);
  textStyle(NORMAL);

  fill("#333333");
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

  drawProgressBar(
    390,
    388,
    500,
    22,
    group.sections.length,
    completedSections
  );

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
  fill("#444444");
  textSize(15);
  text(
    "Mistakes this section: " + lessonMistakes +
    "    |    Best streak: " + bestCorrectStreak,
    640,
    548
  );
}

function drawTestCompleteScreen() {
  const elapsedSeconds = Math.max(
    1,
    Math.floor((millis() - testStartTime) / 1000)
  );
  const accuracy = Math.floor(
    (currentStep / (currentStep + testErrors)) * 100
  );
  const wordsPerMinute = Math.round(
    (currentStep / 5) / (elapsedSeconds / 60)
  );

  drawHeader("Typing Test Results");
  drawWorkspace();

  fill("#FFFFFF");
  stroke("#6688E8");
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

  fill("#287D2B");
  textSize(39);
  textStyle(BOLD);
  text("Congratulations!", 640, 237);
  textStyle(NORMAL);

  fill("#444444");
  textSize(18);
  text(
    "You finished the full typing test. Keep practicing to improve your score!",
    640,
    276
  );

  const stats = [
    { label: "SPEED", value: wordsPerMinute + " WPM", color: "#6688E8" },
    { label: "ACCURACY", value: accuracy + "%", color: "#75B957" },
    { label: "MISTAKES", value: String(testErrors), color: "#E58D7D" },
    { label: "TIME", value: formatElapsedTime(elapsedSeconds), color: "#A17CC2" }
  ];

  for (let i = 0; i < stats.length; i++) {
    const x = 270 + i * 187;

    fill("#F5F7FB");
    stroke(stats[i].color);
    strokeWeight(2);
    rect(x, 320, 170, 105, 14);

    noStroke();
    fill("#555555");
    textSize(13);
    textStyle(BOLD);
    text(stats[i].label, x + 85, 345);

    fill(stats[i].color);
    textSize(27);
    text(stats[i].value, x + 85, 388);
    textStyle(NORMAL);
  }

  fill("#444444");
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

function startTest() {
  currentWords = [
    "On a quiet morning, Maya packed a small bag and walked toward the lake. The air was cool, and sunlight moved across the water.",
    "A blue bird landed nearby. Maya smiled, took a deep breath, and wrote a note about the peaceful day before heading home."
  ];
  currentSequence = currentWords.join("\n").split("");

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

function handleAction(action, data) {
  switch (action) {
    case "lessons":
    case "home":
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
      selectedLesson = data;
      break;

    case "startGroup":
      startGroup(data);
      break;

    case "skipVideo":
      skipVideo();
      break;

    case "playVideo":
      videoPlaying = !videoPlaying;
      break;

    case "answerKey":
      answerKey(data);
      break;

    case "toggleShift":
      virtualShift = !virtualShift;
      feedback = virtualShift ? "Shift is on — type a capital letter." : "";
      feedbackType = virtualShift ? "good" : "";
      feedbackUntil = millis() + 900;
      break;

    case "back":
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
      currentStep = testMode
        ? 0
        : currentSequence.lastIndexOf(" ", currentStep - 1) + 1;
      feedback = "";
      feedbackType = "";
      feedbackUntil = 0;
      if (testMode) {
        testErrors = 0;
        testStartTime = millis();
      }
      break;

    case "nextSection":
      startNextLessonSection();
      break;

    case "retry":
      if (testMode) {
        currentStep = 0;
        feedback = "";
        feedbackType = "";
        feedbackUntil = 0;
        testErrors = 0;
        testStartTime = millis();
        currentScreen = "exercise";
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

function mousePressed() {
  // Check from last drawn to first drawn.
  // This gives later-drawn buttons priority if areas overlap.
  for (let i = hitboxes.length - 1; i >= 0; i--) {
    const item = hitboxes[i];

    const inside =
      mouseX >= item.x &&
      mouseX <= item.x + item.w &&
      mouseY >= item.y &&
      mouseY <= item.y + item.h;

    if (inside) {
      handleAction(item.action, item.data);
      return;
    }
  }
}

// --------------------------------------------------
// 16. PHYSICAL KEYBOARD INPUT
// --------------------------------------------------

function keyPressed() {
  if (currentScreen !== "exercise") {
    return;
  }

  // Keep the page from scrolling when Space is pressed.
  if (key === " ") {
    answerKey(" ");
    return false;
  }

  if (keyCode === ENTER || keyCode === RETURN) {
    answerKey("\n");
    return false;
  }

  // Use actual letter keys to answer the exercise.
  if (key && key.length === 1) {
    answerKey(key);
  }

  return false;
}
