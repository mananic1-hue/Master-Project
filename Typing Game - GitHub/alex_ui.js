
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
  - Hand placement guide before lessons
  - Start Lesson button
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
const FALLING_KEY_DURATION_MS = 850;
const typingKeySound = new Audio(
  "./Game Sounds/Assets/mixkit-single-key-type-2533.wav"
);
typingKeySound.preload = "auto";
const BACKGROUND_MUSIC_TRACKS = {
  launch: "./Game Sounds/Assets/launch.mp3",
  lesson: "./Game Sounds/Assets/royaltyfreesongs-crimson-horizon-286315.mp3"
};
const congratulationsMusicAudio = new Audio(
  "./Game Sounds/Assets/congratulations.mp3"
);
congratulationsMusicAudio.loop = true;
congratulationsMusicAudio.preload = "auto";
const backgroundMusicAudio = new Audio(
  BACKGROUND_MUSIC_TRACKS.launch
);
backgroundMusicAudio.loop = true;
backgroundMusicAudio.preload = "auto";
let musicVolume = 58;
backgroundMusicAudio.volume = musicVolume / 100;
congratulationsMusicAudio.volume = musicVolume / 100;
let soundEffectsVolume = 100;
let gameAudioContext = null;
let gameAudioEffectsGain = null;
let typingKeySoundSource = null;
let typingKeySoundGain = null;
let completionMusicStarting = false;
let completionMusicGeneration = 0;
let completionMusicBlocked = false;
let backgroundMusicStarting = false;
let backgroundMusicBlocked = false;
let backgroundMusicGeneration = 0;
let activeBackgroundMusicTrack = BACKGROUND_MUSIC_TRACKS.launch;
// Enable input as soon as the tile fits inside the press box, before it settles.
const FALLING_KEY_READY_FRACTION = 0.76;
const APPEARANCE_STORAGE_KEY = "typingGameAppearance";
const COLOR_THEMES = {
  classic: {
    label: "Calm Blue",
    page: "#EAF1F8",
    panel: "#F5F8FC",
    card: "#FFFFFF",
    border: "#C3D0DF",
    progressTrack: "#DCE5EF",
    text: "#17324D",
    secondaryText: "#40566D",
    accent: "#0057B8",
    contrastAccent: "#69B8FF",
    contrastPage: "#211A2B",
    contrastPanel: "#30263D",
    contrastCard: "#3D3150",
    contrastBorder: "#D8C7EE",
    contrastText: "#FFF9FF",
    contrastSecondaryText: "#EEE3F5",
    contrastHeaderStart: "#2A2038",
    contrastHeaderEnd: "#463653",
    completed: "#247A27",
    preview: "#DCE9F6"
  },
  ocean: {
    label: "Soft Green",
    page: "#EAF2EC",
    panel: "#F4F8F5",
    card: "#FFFFFF",
    border: "#C8D8CC",
    progressTrack: "#DCE9DF",
    text: "#1D3829",
    secondaryText: "#45594C",
    accent: "#176B3A",
    contrastAccent: "#62DBA3",
    contrastPage: "#10271F",
    contrastPanel: "#19382C",
    contrastCard: "#214636",
    contrastBorder: "#B8DFC8",
    contrastText: "#F3FFF7",
    contrastSecondaryText: "#DCEFE3",
    contrastHeaderStart: "#163126",
    contrastHeaderEnd: "#28513C",
    completed: "#247A27",
    preview: "#DCEADF"
  },
  sunset: {
    label: "Warm Sand",
    page: "#F4EDE3",
    panel: "#FAF7F1",
    card: "#FFFFFF",
    border: "#DDD0BF",
    progressTrack: "#E9DFD2",
    text: "#44382B",
    secondaryText: "#665746",
    accent: "#8E3B24",
    contrastAccent: "#FFC477",
    contrastPage: "#302018",
    contrastPanel: "#482F22",
    contrastCard: "#573B2C",
    contrastBorder: "#F0CCAD",
    contrastText: "#FFF8F0",
    contrastSecondaryText: "#F2E0D0",
    contrastHeaderStart: "#3C281D",
    contrastHeaderEnd: "#624331",
    completed: "#247A27",
    preview: "#F0E2D0"
  }
};
const HIGH_CONTRAST_PALETTE = {
  page: "#211A2B",
  panel: "#30263D",
  card: "#3D3150",
  border: "#D8C7EE",
  progressTrack: "#51445F",
  text: "#FFF9FF",
  secondaryText: "#EEE3F5",
  accent: "#4DE1FF",
  completed: "#FFD166",
  error: "#FF8A80",
  button: "#F2F6FC",
  buttonText: "#142238",
  buttonBorder: "#BFD1E5",
  selectedButton: "#4DE1FF",
  headerStart: "#2A2038",
  headerEnd: "#463653",
  preview: "#142238"
};
const TYPING_SOUND_THEMES = {
  classic: { label: "Classic key" },
  soft: { label: "Soft thock" },
  pop: { label: "Bright pop" }
};

// These variables are the app's shared state. p5.js calls draw() repeatedly,
// so changing this state is how input handlers update what the learner sees.
// currentScreen selects the view draw() renders.
let currentScreen = "lessons";
let previousScreen = "lessons";
let settingsPreviousScreen = "lessons";
let homeNavigationLink;
let highContrastEnabled = false;
let selectedColorTheme = "classic";
let selectedTypingSound = "classic";
let brightnessLevel = 100;

// Lesson identity uses an ID; group and section positions are zero-based
// array indexes (so group 0 is displayed to the learner as Level 1).
let selectedLesson = "keys1";
let selectedGroup = 0;
let selectedSection = 0;

// Word-based lessons and tests use currentWords for display; key drills put
// their key sequence directly in currentSequence. currentStep is the next key.
let currentSequence = [];
let currentStep = 0;
let currentWords = [];
let fallingKeyStartTime = 0;
let keyBubbleAnimationKey = "";
let keyBubbleAnimationStart = 0;
let keyBubbleAnimationCorrect = true;
let completionAnimationStart = 0;
let completionParticles = [];
// Remember the last lesson prompt for each section so a restart changes it.
let lastLessonPrompts = {};
let randomizedSentencePrompts = {};
let lastKeySequences = {};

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
let testEndTime = null;
// Keep generated quiz prompts unique within the current browser session.
let usedTestPassages = new Set();
// The virtual Shift state applies to the next virtual letter only.
let virtualShift = false;

// Every frame, drawing helpers add rectangles here for clickable controls.
// mousePressed() checks these same rectangles against the pointer position.
let hitboxes = [];
let activeSlider = null;

// --------------------------------------------------
// 2. LESSON DATA
// --------------------------------------------------

/** Build three key-only sections, each practicing every key three times. */
function createKeyPracticeSections(keys) {
  return Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => keys).flat()
  );
}

// Word lessons store sections as words; key lessons store the exact key
// sequence to practice. The shared group structure keeps progress tracking alike.
const lessons = {
  keys1: {
    name: "Learn the Keys 1",
    groups: [
      {
        title: "Level 1: J, K, L, and Space",
        keys: ["j", "k", "l", " "],
        sections: createKeyPracticeSections(["j", "k", "l", " "])
      },
      {
        title: "Level 2: A, S, and D",
        keys: ["a", "s", "d"],
        sections: createKeyPracticeSections(["a", "s", "d"])
      },
      {
        title: "Level 3: W, O, and P",
        keys: ["w", "o", "p"],
        sections: createKeyPracticeSections(["w", "o", "p"])
      }
    ]
  },

  keys2: {
    name: "Learn the Keys 2",
    groups: [
      {
        title: "Level 1: F, G, and H",
        keys: ["f", "g", "h"],
        sections: createKeyPracticeSections(["f", "g", "h"])
      },
      {
        title: "Level 2: E, R, and T",
        keys: ["e", "r", "t"],
        sections: createKeyPracticeSections(["e", "r", "t"])
      },
      {
        title: "Level 3: U, I, and O",
        keys: ["u", "i", "o"],
        sections: createKeyPracticeSections(["u", "i", "o"])
      }
    ]
  },

  code: {
    name: "Typing Code",
    groups: [
      {
        title: "Level 1: Short Words",
        practiceWords: [
          "cat", "dog", "sun", "red", "fox", "hat", "run", "big", "map",
          "bed", "cup", "box", "hen", "top", "leg", "win", "fun", "jam",
          "bus", "pen", "van", "hop", "sit", "mop", "web", "six", "zip",
          "mud", "bug", "lip", "net", "pot", "fan", "get", "fit", "hot"
        ],
        sections: [
          ["The", "cat", "ran."],
          ["A", "red", "fox", "jumps!"],
          ["The", "sun", "shines", "brightly."]
        ]
      },
      {
        title: "Level 2: Type a Sentence",
        sentencePractice: true,
        sentencePrompts: [
          "The cat can run.",
          "We see a big dog.",
          "I like my blue hat.",
          "A red fox can hop.",
          "The sun is warm.",
          "My dog likes to nap.",
          "We can play a game.",
          "The bird can fly.",
          "I see a green frog.",
          "A small bug is here.",
          "You can make a big map.",
          "The blue bus is fast.",
          "We like the sunny day.",
          "My red cup is on top.",
          "The dog ran to the van.",
          "I can see the bright sun.",
          "A cat sat on my bed.",
          "The hen has a little egg."
        ],
        sections: [
          ["The", "cat", "can", "run."],
          ["We", "see", "a", "big", "dog."],
          ["I", "like", "my", "blue", "hat."]
        ]
      },
      {
        title: "Level 3: Longer Words",
        practiceWords: [
          "practice", "progress", "typing", "smooth", "focus", "improve",
          "every", "day", "careful", "quickly", "bright", "learning",
          "helpful", "remember", "computer", "keyboard", "creative",
          "friendly", "important", "together", "favorite", "beautiful",
          "wonderful", "challenge", "confident", "discover", "adventure",
          "excellent", "delightful", "knowledge", "excellent", "curious",
          "thoughtful", "enjoyable", "powerful", "successful", "patient"
        ],
        sections: [
          ["Practice", "makes", "progress."],
          ["Typing", "feels", "smooth", "with", "focus."],
          ["Keep", "going", "and", "improve", "every", "day!"]
        ]
      }
    ]
  }
};

/** Whether the selected level is one of the key-only courses. */
function isKeyDrillLesson() {
  return !testMode &&
    Array.isArray(lessons[selectedLesson].groups[selectedGroup].keys);
}

/** Whether the selected exercise is one of the key-only lessons. */
function isFallingKeysLesson() {
  return isKeyDrillLesson() && selectedSection === 2;
}

/** Keep falling-key input and the on-screen landing state in sync. */
function isFallingKeyReady() {
  return millis() - fallingKeyStartTime >=
    FALLING_KEY_DURATION_MS * FALLING_KEY_READY_FRACTION;
}

// Each quiz passage is generated from these combinations so practice can keep
// changing without downloading or maintaining a fixed passage list.
const testPassageWords = {
  names: [
    "Mira", "Leo", "Nina", "Sam", "Ava", "Owen", "Maya", "Jordan",
    "Riley", "Casey", "Kai", "Tara"
  ],
  places: [
    "garden", "station", "library", "harbor", "workshop", "meadow",
    "museum", "market", "trail", "classroom", "shore", "greenhouse"
  ],
  animals: [
    "rabbit", "fox", "bird", "turtle", "puppy", "otter", "horse",
    "squirrel", "kitten", "duck", "butterfly", "dolphin"
  ],
  objects: [
    "basket", "notebook", "lantern", "camera", "map", "parcel", "compass",
    "lunchbox", "toolbox", "sketchbook", "telescope", "journal", "umbrella"
  ],
  adjectives: [
    "quiet", "bright", "gentle", "curious", "colorful", "wooden", "silver",
    "small", "fresh", "sunny", "peaceful", "lively"
  ],
  actions: [
    "waited", "wandered", "rested", "strolled", "paused", "played",
    "slept", "swam", "trotted", "glided", "explored", "hopped"
  ],
  times: [
    "cool morning", "sunny afternoon", "quiet evening", "spring day",
    "Saturday morning", "bright autumn day", "warm summer evening",
    "cloudy afternoon", "early morning", "clear night"
  ],
  activities: [
    "explore", "relax", "learn something new", "take a walk",
    "practice drawing", "look for birds", "watch the sunset", "read quietly",
    "meet a friend", "take a few photos"
  ],
  topics: [
    "local birds", "the night sky", "old maps", "garden plants",
    "simple machines", "ocean life", "weather patterns", "folk music",
    "wild flowers", "distant planets", "forest animals", "painted signs"
  ]
};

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

/** Shuffle a key sequence without adjacent duplicates or repeating a line. */
function createRandomizedKeySequence(keys, lessonID, groupIndex, sectionIndex) {
  const promptKey = lessonID + ":" + groupIndex + ":" + sectionIndex;
  const previousSequence = lastKeySequences[promptKey];
  const keyPool = Array.from({ length: 3 }, () => keys).flat();
  let sequence;

  for (let attempt = 0; attempt < 50; attempt++) {
    const candidate = shuffleItems(keyPool);
    const hasAdjacentMatches = candidate.some(
      (key, index) => index > 0 && key === candidate[index - 1]
    );
    if (!hasAdjacentMatches && candidate.join("") !== previousSequence) {
      sequence = candidate;
      break;
    }
  }

  if (!sequence) {
    const shuffledKeys = shuffleItems(keys);
    sequence = [];
    for (let repetition = 0; repetition < 3; repetition++) {
      sequence.push(
        ...shuffledKeys.map((_, index) =>
          shuffledKeys[(index + repetition) % shuffledKeys.length]
        )
      );
    }

    if (sequence.join("") === previousSequence) {
      sequence = [...sequence.slice(1), sequence[0]];
    }
  }

  lastKeySequences[promptKey] = sequence.join("");
  return sequence;
}

/**
 * Draw a tappable key bubble and move it briefly after the learner presses it.
 */
function drawKeyBubble(key, x, y, w, h, active, isSpace) {
  const palette = getAppearancePalette();
  const isAnimating = key === keyBubbleAnimationKey;
  const animationProgress = isAnimating
    ? Math.min(1, (millis() - keyBubbleAnimationStart) / 280)
    : 1;
  let bounce = 0;
  let shake = 0;

  if (isAnimating && animationProgress < 1) {
    if (keyBubbleAnimationCorrect) {
      bounce = Math.sin(animationProgress * Math.PI) * 18;
    } else {
      shake = Math.sin(animationProgress * Math.PI * 6) *
        (1 - animationProgress) * 7;
    }
  }

  const visualY = y - bounce;
  const bubbleW = isSpace ? Math.min(w - 18, 170) : Math.min(h, w - 16);
  const visualW = bubbleW + bounce * 0.18;
  const visualH = h + bounce * 0.18;
  const visualX = x + (w - visualW) / 2 + shake;
  const visualTop = visualY + (h - visualH) / 2;
  const bubbleColor = active
    ? highContrastEnabled
      ? palette.accent
      : COLOR_THEMES[selectedColorTheme].contrastAccent
    : palette.card;
  const radius = isSpace ? visualH / 2 : visualW / 2;

  noStroke();
  fill(0, 0, 0, 18);
  ellipse(x + w / 2, y + h - 2, w * 0.72, 15);
  fill(bubbleColor);
  stroke(active ? palette.accent : palette.border);
  strokeWeight(active ? 3 : 2);
  rect(visualX, visualTop, visualW, visualH, radius);

  noStroke();
  fill(active ? "#17324D" : palette.text);
  textSize(isSpace ? 20 : 37);
  textStyle(BOLD);
  text(
    isSpace ? "SPACE" : key.toUpperCase(),
    visualX + visualW / 2,
    visualTop + visualH / 2
  );
  textStyle(NORMAL);

  hitboxes.push({
    x,
    y,
    w,
    h,
    action: "answerKey",
    data: key
  });
}

/**
 * Create a fresh prompt from the selected level's vocabulary.
 * Words stay tied to the chosen lesson and level, but their order changes.
 */
function createRandomizedLessonPrompt(lessonID, groupIndex, sectionIndex) {
  const group = lessons[lessonID].groups[groupIndex];
  const wordPool = [...new Set(
    (group.practiceWords || group.sections.flat()).map(word =>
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

/** Select a fresh complete sentence for the sentence-practice lesson. */
function createRandomizedSentencePrompt(lessonID, groupIndex) {
  const group = lessons[lessonID].groups[groupIndex];
  const promptKey = lessonID + ":" + groupIndex + ":sentences";
  const previousPrompt = lastLessonPrompts[promptKey];
  if (
    !Array.isArray(randomizedSentencePrompts[promptKey]) ||
    randomizedSentencePrompts[promptKey].length === 0
  ) {
    const newBatch = shuffleItems(
      group.sentencePrompts.filter(sentence => sentence !== previousPrompt)
    );
    randomizedSentencePrompts[promptKey] = newBatch.length > 0
      ? newBatch
      : shuffleItems(group.sentencePrompts);
  }

  const sentence = randomizedSentencePrompts[promptKey].pop();
  lastLessonPrompts[promptKey] = sentence;
  return sentence.split(" ");
}

/** Generate four varied sentences arranged as two quiz paragraphs. */
function createGeneratedTestPassage() {
  const words = testPassageWords;
  const choose = list => list[Math.floor(Math.random() * list.length)];
  const withArticle = noun =>
    (/^[aeiou]/i.test(noun) ? "an " : "a ") + noun;
  const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);
  const name = choose(words.names);
  const place = choose(words.places);
  const animal = choose(words.animals);
  const object = choose(words.objects);
  const adjective = choose(words.adjectives);
  const time = choose(words.times);
  const topic = choose(words.topics);
  const activities = shuffleItems(words.activities);
  const actions = shuffleItems(words.actions);
  const sentences = shuffleItems([
    "On a " + time + ", " + name + " visited the " + place +
      " to " + activities[0] + ".",
    capitalize(
      withArticle(adjective) + " " + animal + " " + actions[0] +
      " beside the " + place + "."
    ),
    "The " + adjective + " " + object + " helped " + name +
      " find the way through the " + place + ".",
    "That " + time + ", " + name + " studied " + topic +
      " and wrote notes in a " + choose(["notebook", "journal", "sketchbook"]) + ".",
    "At the " + place + ", " + name + " learned about " + topic +
      " and asked a thoughtful question.",
    "After a short walk, " + name + " shared " + withArticle(adjective) +
      " " + object + " with a friend.",
    name + " took " + withArticle(object) + " outside and drew the " +
      adjective + " " + place + ".",
    "Near the " + place + ", " + withArticle(animal) + " " + actions[1] +
      " while " + name + " watched from a safe distance."
  ]);
  return [
    sentences.slice(0, 2).join(" "),
    sentences.slice(2, 4).join(" ")
  ];
}

/**
 * Generate a new test passage and avoid reusing one in this browser session.
 */
function getNextTestPassage() {
  let passage;
  let passageText;

  do {
    passage = createGeneratedTestPassage();
    passageText = passage.join("\n");
  } while (usedTestPassages.has(passageText));

  usedTestPassages.add(passageText);
  return passage;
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
    if (
      Object.prototype.hasOwnProperty.call(
        TYPING_SOUND_THEMES,
        settings.typingSound
      )
    ) {
      selectedTypingSound = settings.typingSound;
    }
    if (
      Number.isFinite(settings.musicVolume) &&
      settings.musicVolume >= 0 &&
      settings.musicVolume <= 100
    ) {
      musicVolume = settings.musicVolume;
      backgroundMusicAudio.volume = musicVolume / 100;
      congratulationsMusicAudio.volume = musicVolume / 100;
    }
    if (
      Number.isFinite(settings.soundEffectsVolume) &&
      settings.soundEffectsVolume >= 0 &&
      settings.soundEffectsVolume <= 100
    ) {
      soundEffectsVolume = settings.soundEffectsVolume;
      typingKeySound.volume = soundEffectsVolume / 100;
    }
    if (
      Number.isFinite(settings.brightnessLevel) &&
      settings.brightnessLevel >= 40 &&
      settings.brightnessLevel <= 100
    ) {
      brightnessLevel = settings.brightnessLevel;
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
        colorTheme: selectedColorTheme,
        typingSound: selectedTypingSound,
        musicVolume,
        soundEffectsVolume,
        brightnessLevel
      })
    );
  } catch (error) {
    console.error("Unable to save typing-game appearance settings.", error);
  }
}

/** Return the selected palette, or the dedicated accessible high-contrast palette. */
function getAppearancePalette() {
  const theme = COLOR_THEMES[selectedColorTheme];
  return highContrastEnabled
    ? {
      ...HIGH_CONTRAST_PALETTE,
      page: theme.contrastPage,
      panel: theme.contrastPanel,
      card: theme.contrastCard,
      border: theme.contrastBorder,
      text: theme.contrastText,
      secondaryText: theme.contrastSecondaryText,
      accent: theme.contrastAccent,
      selectedButton: theme.contrastAccent,
      headerStart: theme.contrastHeaderStart,
      headerEnd: theme.contrastHeaderEnd
    }
    : theme;
}

// --------------------------------------------------
// 3. P5.JS SETUP
// --------------------------------------------------

/** Initialize saved progress and the fixed-coordinate canvas before the draw loop. */
function setup() {
  loadCompletedLevels();
  loadAppearanceSettings();
  createCanvas(CANVAS_W, CANVAS_H).parent("game-frame");
  homeNavigationLink = document.querySelector(".home-navigation-link--typing");
  homeNavigationLink.addEventListener("click", event => {
    if (currentScreen !== "lessons") {
      event.preventDefault();
      handleAction("home");
    }
  });
  applyDisplayBrightness();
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
  cursor(ARROW);
  if (currentScreen === "complete") {
    stopBackgroundMusic();
    startCompletionMusic();
  } else {
    stopCompletionMusic();
    startBackgroundMusic();
  }

  const palette = getAppearancePalette();
  const homeLabel = currentScreen === "lessons"
    ? "Return to game selection"
    : "Return to lesson selection";
  if (homeNavigationLink.getAttribute("aria-label") !== homeLabel) {
    homeNavigationLink.setAttribute("aria-label", homeLabel);
    homeNavigationLink.title = homeLabel;
  }
  document.body.style.backgroundColor = palette.page;
  background(palette.page);

  if (currentScreen === "lessons") {
    drawLessonsScreen();
  } else if (currentScreen === "guide") {
    drawHandPlacementScreen();
  } else if (currentScreen === "exercise") {
    drawExerciseScreen();
  } else if (currentScreen === "complete") {
    drawCompleteScreen();
  } else if (currentScreen === "appearance") {
    drawAppearanceScreen();
  } else if (currentScreen === "settings") {
    drawSettingsScreen();
  }

  if (
    hitboxes.some((item) =>
      isPointerOver(mouseX, mouseY, item.x, item.y, item.w, item.h)
    )
  ) {
    cursor(HAND);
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
  const palette = getAppearancePalette();
  const bg = highContrastEnabled
    ? options.bg === "#6688E8" || options.bg === palette.accent
      ? palette.selectedButton
      : options.bg === "#F0F34D"
        ? palette.completed
        : palette.button
    : options.bg || "#FFFFFF";
  const fg = highContrastEnabled
    ? palette.buttonText
    : options.fg || "#111111";
  const border = highContrastEnabled
    ? palette.buttonBorder
    : options.border || "#555555";
  const size = options.size || 20;
  const radius = options.radius || 12;
  const hovered = isPointerOver(mouseX, mouseY, x, y, w, h);

  if (hovered) {
    cursor(HAND);
    drawingContext.shadowColor = palette.accent;
    drawingContext.shadowBlur = 14;
    drawingContext.shadowOffsetX = 0;
    drawingContext.shadowOffsetY = 0;
  }

  stroke(hovered ? palette.accent : border);
  strokeWeight(hovered ? 3 : 1.5);
  fill(
    hovered
      ? lerpColor(color(bg), color(palette.accent), 0.12)
      : bg
  );

  rect(x, y, w, h, radius);
  if (hovered) {
    drawingContext.shadowColor = "rgba(0, 0, 0, 0)";
    drawingContext.shadowBlur = 0;
    drawingContext.shadowOffsetX = 0;
    drawingContext.shadowOffsetY = 0;
  }
  strokeWeight(1.5);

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

function isPointerOver(pointerX, pointerY, x, y, w, h) {
  return pointerX >= x &&
    pointerX <= x + w &&
    pointerY >= y &&
    pointerY <= y + h;
}

/** Draw the shared navigation bar and the page title. */
function drawHeader(title) {
  const palette = getAppearancePalette();

  // Draw the background first so the controls and title sit on top of it.
  drawGradient(
    20, 12,
    1240, 72,
    highContrastEnabled ? palette.headerStart : "#D4E2F5",
    highContrastEnabled ? palette.headerEnd : "#83A6D7"
  );

  // Outline the gradient bar.
  noFill();
  stroke(highContrastEnabled ? palette.border : "#222222");
  strokeWeight(2);
  rect(20, 12, 1240, 72);

  // Left side: open lessons or start a typing test.
  drawButton(
    38, 25, 145, 46,
    "LESSONS",
    "lessons",
    {
      bg: currentScreen === "lessons"
      ? highContrastEnabled ? palette.accent : "#F0A18F"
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
    bg: testMode
      ? highContrastEnabled ? palette.accent : "#F0A18F"
      : "#626262",
      fg: "#FFFFFF",
      size: 17
    }
  );

  if (
    currentScreen === "lessons" ||
    currentScreen === "appearance" ||
    currentScreen === "settings"
  ) {
    const isBackButton = currentScreen !== "lessons";
    drawButton(
      825, 25, 110, 46,
      isBackButton ? "BACK" : "STYLE",
      currentScreen === "settings"
        ? "closeSettings"
        : isBackButton ? "closeAppearance" : "openAppearance",
      {
        bg: "#FFFFFF",
        fg: "#111111",
        size: 16
      }
    );
  }

  if (currentScreen === "lessons") {
    drawButton(
      950, 25, 145, 46,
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

  if (currentScreen !== "settings") {
    drawButton(
      1105, 23, 55, 50,
      "⚙",
      "openSettings",
      {
        bg: "#AFC5E7",
        fg: "#111111",
        size: 29,
        radius: 4
      }
    );
  }

}

/** Let learners customize contrast and the typing game's color palette. */
function drawAppearanceScreen() {
  const palette = getAppearancePalette();

  drawHeader("Appearance");
  drawWorkspace();

  noStroke();
  fill(palette.text);
  textSize(20);
  text("Choose a color theme", 640, 145);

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
      ? selected ? palette.accent : palette.border
      : selected ? "#222222" : "#888888";
    stroke(borderColor);
    strokeWeight(selected ? 3 : 1);
    fill(
      highContrastEnabled
        ? theme.contrastCard
        : theme.preview
    );
    rect(x, 175, 250, 88, 14);
    noStroke();
    fill(highContrastEnabled ? theme.contrastAccent : theme.accent);
    textSize(44);
    textStyle(BOLD);
    text("Aa", x + 125, 219);
    textStyle(NORMAL);

    drawButton(
      x,
      275,
      250,
      52,
      (selected ? "✓  " : "") + theme.label,
      "setColorTheme",
      {
        data: themeID,
        bg: selected
          ? highContrastEnabled ? palette.selectedButton : "#D5E4F7"
          : "#FFFFFF",
        fg: "#111111",
        size: 19
      }
    );
  }

  drawButton(
    390,
    350,
    500,
    56,
    "High contrast: " + (highContrastEnabled ? "On" : "Off"),
    "toggleHighContrast",
    {
    bg: highContrastEnabled ? palette.accent : "#FFFFFF",
      fg: highContrastEnabled ? "#FFFFFF" : "#111111",
      size: 22
    }
  );

  drawButton(
    915,
    350,
    240,
    56,
    "Reset to blue style",
    "resetAppearanceStyle",
    {
      bg: "#FFFFFF",
      fg: "#111111",
      size: 18
    }
  );

  noStroke();
  fill(palette.secondaryText);
  textSize(16);
  text(
    "High contrast keeps your theme accent, with amber typed text and coral errors.",
    640,
    423
  );

  noStroke();
  fill(palette.text);
  textSize(20);
  text("Choose a typing sound", 640, 463);

  const soundIDs = Object.keys(TYPING_SOUND_THEMES);
  const soundWidth = 230;
  const soundGap = 24;
  const soundStartX =
    (CANVAS_W - soundIDs.length * soundWidth -
      (soundIDs.length - 1) * soundGap) / 2;
  for (let i = 0; i < soundIDs.length; i++) {
    const soundID = soundIDs[i];
    const selected = selectedTypingSound === soundID;
    drawButton(
      soundStartX + i * (soundWidth + soundGap),
      490,
      soundWidth,
      58,
      (selected ? "✓  " : "") + TYPING_SOUND_THEMES[soundID].label,
      "setTypingSound",
      {
        data: soundID,
        bg: selected
          ? highContrastEnabled ? palette.selectedButton : "#D5E4F7"
          : "#FFFFFF",
        fg: "#111111",
        size: 18
      }
    );
  }

  textSize(14);
  text(
    "Click a sound to preview it. Your choices are saved in this browser.",
    640,
    590
  );
}

/** Draw the audio and display controls. */
function drawSettingsScreen() {
  const palette = getAppearancePalette();

  drawHeader("Settings");
  drawWorkspace();

  drawSlider(
    320,
    270,
    640,
    "Music volume",
    musicVolume,
    0,
    100,
    "setMusicVolume"
  );
  drawSlider(
    320,
    350,
    640,
    "Sound effects volume",
    soundEffectsVolume,
    0,
    100,
    "setSoundEffectsVolume"
  );
  drawSlider(
    320,
    430,
    640,
    "Brightness",
    brightnessLevel,
    40,
    100,
    "setBrightness"
  );

  noStroke();
  fill(palette.secondaryText);
  textSize(16);
  text("These settings are saved in this browser.", 640, 545);
}

/** Draw a labeled slider and register its pointer-drag area. */
function drawSlider(x, y, width, label, value, min, max, action) {
  const palette = getAppearancePalette();
  const progress = (value - min) / (max - min);
  const knobX = x + width * progress;

  noStroke();
  fill(palette.text);
  textSize(20);
  text(label + ": " + value + "%", CANVAS_W / 2, y - 32);

  stroke(palette.border);
  strokeWeight(8);
  line(x, y, x + width, y);
  stroke(palette.accent);
  line(x, y, knobX, y);

  stroke(highContrastEnabled ? palette.border : "#555555");
  strokeWeight(2);
  fill(highContrastEnabled ? palette.selectedButton : "#FFFFFF");
  circle(knobX, y, 24);

  hitboxes.push({
    x: x - 18,
    y: y - 18,
    w: width + 36,
    h: 36,
    action,
    data: { min, max, startX: x, width }
  });
}

/** Apply the saved brightness level to the game frame without changing layout. */
function applyDisplayBrightness() {
  const gameFrame = document.getElementById("game-frame");
  if (gameFrame) {
    gameFrame.style.filter = "brightness(" + brightnessLevel / 100 + ")";
  }
}

/** Draw the shared background panel used by lesson, practice, and result views. */
function drawWorkspace() {
  const palette = getAppearancePalette();

  fill(palette.panel);
  if (highContrastEnabled) {
    stroke(palette.border);
    strokeWeight(1.5);
  } else {
    noStroke();
  }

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

  const palette = getAppearancePalette();
  const completedUnits = Array.isArray(completed)
    ? completed.filter(Boolean).length
    : completed;
  const progress = Math.max(0, Math.min(1, completedUnits / total));
  const radius = h / 2;
  const filledWidth = w * progress;

  noStroke();
  fill(palette.progressTrack);
  rect(x, y, w, h, radius);

  if (filledWidth > 0) {
    fill(completeColor);
    rect(x, y, filledWidth, h, Math.min(radius, filledWidth / 2));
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
// 7. HAND PLACEMENT GUIDE
// --------------------------------------------------

/** Show a visual finger guide before starting the selected lesson section. */
function drawHandPlacementScreen() {
  const palette = getAppearancePalette();

  // The selection indexes identify which lesson level and section to preview.
  const lesson = lessons[selectedLesson];
  const group = lesson.groups[selectedGroup];
  const focusKeys = Array.isArray(group.keys)
    ? group.keys.map(key => key === " " ? "SPACE" : key.toUpperCase())
    : [];

  drawHeader("Hand Placement");
  drawWorkspace();

  fill(palette.card);
  stroke(palette.border);
  strokeWeight(1.5);
  rect(105, 112, 1070, 480, 20);

  noStroke();
  fill(palette.text);
  textSize(28);
  textStyle(BOLD);
  text("Set your fingers on the home row", 640, 145);
  textStyle(NORMAL);

  fill(palette.secondaryText);
  textSize(16);
  text(
    "Rest your left fingers on A, S, D, F and your right fingers on J, K, L, ;",
    640,
    178
  );
  textSize(15);
  text(
    focusKeys.length
      ? "Focus keys: " + focusKeys.join("   ")
      : "Use the colors to find the right finger for each key.",
    640,
    201
  );

  drawHandPlacementKeyboard(focusKeys);

  fill(palette.secondaryText);
  textSize(14);
  text(
    "Colored fingertip markers show where to rest each finger.",
    640,
    468
  );

  drawButton(
    515, 486,
    250, 54,
    "Start Lesson",
    "startLesson",
    {
      bg: "#F0F34D",
      fg: "#111111",
      size: 21,
      radius: 12
    }
  );
}

/** Show fingertip targets on the color-coded keyboard. */
function drawHandPlacementKeyboard(focusKeys) {
  const fingerColors = [
    "#F4D7D7",
    "#F7E4CF",
    "#F8F0C9",
    "#DDEFCF",
    "#D1ECE9",
    "#D8E5F8",
    "#E7DDF5",
    "#F3DCEE"
  ];
  const fingerMarkerColors = [
    "#B85F65",
    "#B77D3F",
    "#AA922B",
    "#648C45",
    "#3E8982",
    "#5277AC",
    "#8365A8",
    "#A8588D"
  ];
  const fingerByColumn = [0, 1, 2, 3, 3, 4, 4, 5, 6, 7];
  const keyWidth = 46;
  const keyHeight = 36;
  const gap = 6;
  const rowWidth = keyWidth * 10 + gap * 9;
  const startX = (CANVAS_W - rowWidth) / 2;
  const rows = [
    { keys: "QWERTYUIOP", y: 280, offset: 0 },
    { keys: "ASDFGHJKL;", y: 319, offset: 16 },
    { keys: "ZXCVBNM,./", y: 358, offset: 30 }
  ];

  for (const row of rows) {
    for (let i = 0; i < row.keys.length; i++) {
      const key = row.keys[i];
      const x = startX + row.offset + i * (keyWidth + gap);
      const focused = focusKeys.includes(key);

      stroke(focused ? "#B8860B" : "#AAB8C9");
      strokeWeight(focused ? 2.5 : 1);
      fill(fingerColors[fingerByColumn[i]]);
      rect(x, row.y, keyWidth, keyHeight, 6);
    }
  }

  const spaceFocused = focusKeys.includes("SPACE");
  stroke(spaceFocused ? "#B8860B" : "#AAB8C9");
  strokeWeight(spaceFocused ? 2.5 : 1);
  fill("#E8EDF4");
  rect(550, 400, 180, 34, 7);

  for (const row of rows) {
    for (let i = 0; i < row.keys.length; i++) {
      const key = row.keys[i];
      const x = startX + row.offset + i * (keyWidth + gap);
      const focused = focusKeys.includes(key);

      noStroke();
      fill("#17243B");
      textStyle(BOLD);
      textSize(15);
      text(key, x + keyWidth / 2, row.y + 13);

      if (row.y === 319 && [0, 1, 2, 3, 6, 7, 8, 9].includes(i)) {
        stroke("#40566D");
        strokeWeight(1);
        fill(fingerMarkerColors[fingerByColumn[i]]);
        ellipse(x + keyWidth / 2, row.y + 28, 14, 14);
      }

      stroke(focused ? "#B8860B" : "#AAB8C9");
      strokeWeight(focused ? 2.5 : 1);
      noFill();
      rect(x, row.y, keyWidth, keyHeight, 6);
    }
  }

  stroke(spaceFocused ? "#B8860B" : "#AAB8C9");
  strokeWeight(spaceFocused ? 2.5 : 1);
  noFill();
  rect(550, 400, 180, 34, 7);
  noStroke();
  fill("#17243B");
  textStyle(BOLD);
  textSize(13);
  text("SPACE · THUMBS", 640, 417);
  textStyle(NORMAL);

  const fingerLabels = [
    "L Pinky",
    "L Ring",
    "L Middle",
    "L Index",
    "R Index",
    "R Middle",
    "R Ring",
    "R Pinky"
  ];
  const legendItemWidth = 84;
  const legendStartX = (CANVAS_W - fingerLabels.length * legendItemWidth) / 2;

  textAlign(LEFT, CENTER);
  textSize(11);
  for (let i = 0; i < fingerLabels.length; i++) {
    const x = legendStartX + i * legendItemWidth;
    noStroke();
    fill(fingerMarkerColors[i]);
    circle(x + 6, 446, 12);
    fill("#40566D");
    text(fingerLabels[i], x + 17, 446);
  }
  textAlign(CENTER, CENTER);
}

// --------------------------------------------------
// 8. START A LESSON
// --------------------------------------------------

/** Select the first unfinished section in a group and open its hand guide. */
function startGroup(groupIndex) {
  selectedGroup = groupIndex;
  const groupProgress = completedLevels[selectedLesson][groupIndex];
  // Resume at the first unfinished section; if every section is done, start
  // from the beginning so the learner can practice the level again.
  const nextSection = groupProgress.findIndex(isComplete => !isComplete);
  selectedSection = nextSection === -1 ? 0 : nextSection;

  loadLessonSection(selectedSection);

  testMode = false;
  currentScreen = "guide";
}

/**
 * Load a section and reset all per-section typing, feedback, and streak state.
 * The completion map is intentionally left untouched.
 */
function loadLessonSection(sectionIndex) {
  selectedSection = sectionIndex;
  const group = lessons[selectedLesson].groups[selectedGroup];
  if (Array.isArray(group.keys)) {
    currentWords = [];
    currentSequence = createRandomizedKeySequence(
      group.keys,
      selectedLesson,
      selectedGroup,
      sectionIndex
    );
  } else if (group.sentencePractice) {
    currentWords = createRandomizedSentencePrompt(
      selectedLesson,
      selectedGroup
    );
    currentSequence = buildTypingSequence(currentWords);
  } else {
    // Build a shuffled prompt from this level's vocabulary. The section index
    // still controls progress, while the prompt changes whenever it is loaded.
    currentWords = createRandomizedLessonPrompt(
      selectedLesson,
      selectedGroup,
      sectionIndex
    );
    // Convert the new word order to the sequence compared by both input methods.
    currentSequence = buildTypingSequence(currentWords);
  }

  // A new section starts at the first character with clean feedback/statistics.
  currentStep = 0;
  fallingKeyStartTime = millis();
  keyBubbleAnimationKey = "";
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

/** Begin the selected section after the learner reviews hand placement. */
function startLesson() {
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
  const palette = getAppearancePalette();
  const hovered = isPointerOver(mouseX, mouseY, x, y, w, h);

  // The expected key gets feedback coloring; inactive keys retain a neutral style.
  if (active && feedbackType === "bad") {
    fill(highContrastEnabled ? palette.error : "#F2A5A5");
    stroke(highContrastEnabled ? palette.error : "#C33A3A");
    strokeWeight(2.5);
  } else if (active && feedbackType === "word") {
    fill(highContrastEnabled ? palette.completed : "#A8E5A1");
    stroke(highContrastEnabled ? palette.completed : "#52A04D");
    strokeWeight(2.5);
  } else if (active) {
    fill(highContrastEnabled ? palette.accent : "#F3DD4A");
    stroke(highContrastEnabled ? palette.accent : "#C8AA1A");
    strokeWeight(2.5);
  } else {
    fill(highContrastEnabled ? palette.card : "#FFFFFF");
    stroke(highContrastEnabled ? palette.border : "#BDBDBD");
    strokeWeight(1.5);
  }

  if (hovered) {
    drawingContext.shadowColor = palette.accent;
    drawingContext.shadowBlur = 14;
    drawingContext.shadowOffsetX = 0;
    drawingContext.shadowOffsetY = 0;
    stroke(palette.accent);
    strokeWeight(3);
  }
  rect(x, y, w, h, 6);
  if (hovered) {
    drawingContext.shadowColor = "rgba(0, 0, 0, 0)";
    drawingContext.shadowBlur = 0;
    drawingContext.shadowOffsetX = 0;
    drawingContext.shadowOffsetY = 0;
  }
  strokeWeight(1.5);

  noStroke();
  fill(highContrastEnabled ? palette.text : "#111111");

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
  const palette = getAppearancePalette();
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
        ? highContrastEnabled ? palette.accent : "#C9D9FA"
        : "#FFFFFF",
      border: virtualShift || (needsShift && !virtualShift)
        ? highContrastEnabled ? palette.accent : "#6688E8"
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

/** Show a complete sentence with character-by-character typing feedback. */
function drawCurrentSentence() {
  const palette = getAppearancePalette();
  const sentence = currentSequence;
  textSize(30);
  textStyle(BOLD);
  const characterWidths = sentence.map(character => textWidth(character));
  const sentenceWidth = characterWidths.reduce(
    (total, width) => total + width,
    0
  );
  let x = CANVAS_W / 2 - sentenceWidth / 2;

  for (let i = 0; i < sentence.length; i++) {
    const character = sentence[i];
    const characterWidth = characterWidths[i];
    fill(
      i < currentStep
        ? palette.completed
        : i === currentStep
          ? palette.accent
          : palette.text
    );
    text(character, x + characterWidth / 2, 207);

    if (i === currentStep) {
      stroke(palette.accent);
      strokeWeight(3);
      line(x, 232, x + characterWidth, 232);
      noStroke();
    }

    x += characterWidth;
  }

  textStyle(NORMAL);
}

/** Draw the final-section playfield as one vertical lane with a press box. */
function drawFallingKey() {
  const palette = getAppearancePalette();
  const group = lessons[selectedLesson].groups[selectedGroup];
  const centerX = CANVAS_W / 2;
  const laneX = centerX - 135;
  const laneY = 160;
  const laneWidth = 270;
  const laneHeight = 300;
  const targetBox = {
    x: centerX - 110,
    y: 378,
    w: 220,
    h: 82
  };
  const tileWidth = 128;
  const tileHeight = 54;
  const startY = 185;
  const landedY = targetBox.y + targetBox.h / 2;
  const elapsed = Math.max(0, millis() - fallingKeyStartTime);
  const fallProgress = Math.min(1, elapsed / FALLING_KEY_DURATION_MS);
  const easedProgress = fallProgress < 0.5
    ? 4 * Math.pow(fallProgress, 3)
    : 1 - Math.pow(-2 * fallProgress + 2, 3) / 2;
  const keyY = startY + (landedY - startY) * easedProgress;
  const targetKey = currentSequence[currentStep];
  const tileColor = COLOR_THEMES[selectedColorTheme].contrastAccent;
  const laneTint = color(tileColor);
  laneTint.setAlpha(highContrastEnabled ? 24 : 18);

  fill(palette.secondaryText);
  textSize(16);
  textStyle(BOLD);
  text(
    "SECTION " + (selectedSection + 1) + " OF " +
      group.sections.length + "    ·    PRESS EACH KEY WHEN IT REACHES THE BOX",
    centerX,
    134
  );
  textStyle(NORMAL);

  const landed = isFallingKeyReady();
  noStroke();
  fill(laneTint);
  rect(laneX, laneY, laneWidth, laneHeight, 34);
  stroke(palette.border);
  strokeWeight(2);
  noFill();
  rect(laneX, laneY, laneWidth, laneHeight, 34);

  stroke(palette.border);
  strokeWeight(2);
  line(centerX, laneY + 28, centerX, targetBox.y - 43);
  noStroke();
  fill(palette.border);
  triangle(
    centerX - 9, targetBox.y - 50,
    centerX + 9, targetBox.y - 50,
    centerX, targetBox.y - 34
  );

  fill(highContrastEnabled ? palette.card : "#FFFFFF");
  stroke(landed ? palette.accent : palette.border);
  strokeWeight(landed ? 4 : 2);
  rect(targetBox.x, targetBox.y, targetBox.w, targetBox.h, 18);
  noStroke();
  fill(palette.secondaryText);
  textSize(12);
  textStyle(BOLD);
  text(landed ? "PRESS THE KEY" : "DROP ZONE", centerX, targetBox.y - 15);
  textStyle(NORMAL);

  if (landed) {
    hitboxes.push({
      x: targetBox.x,
      y: targetBox.y,
      w: targetBox.w,
      h: targetBox.h,
      action: "answerKey",
      data: targetKey
    });
  }

  noStroke();
  fill(0, 0, 0, landed ? 35 : 16);
  ellipse(centerX, targetBox.y + targetBox.h + 4, tileWidth * 0.86, 13);
  fill(highContrastEnabled ? palette.accent : tileColor);
  stroke(highContrastEnabled ? palette.border : "#E8F4FF");
  strokeWeight(2);
  rect(centerX - tileWidth / 2, keyY - tileHeight / 2, tileWidth, tileHeight, 16);
  noStroke();
  fill("#17324D");
  textSize(targetKey === " " ? 17 : 30);
  textStyle(BOLD);
  text(targetKey === " " ? "SPACE" : targetKey.toUpperCase(), centerX, keyY);
  textStyle(NORMAL);
}

/** Draw the first two key-drill sections as a row of tappable keys. */
function drawStandardKeyPractice() {
  const palette = getAppearancePalette();
  const group = lessons[selectedLesson].groups[selectedGroup];
  const keys = group.keys;
  const laneGap = keys.length === 4 ? 12 : 18;
  const laneWidth = keys.length === 4 ? 174 : 220;
  const totalWidth = keys.length * laneWidth + (keys.length - 1) * laneGap;
  const left = (CANVAS_W - totalWidth) / 2;
  const targetKey = currentSequence[currentStep];

  fill(palette.secondaryText);
  textSize(16);
  textStyle(BOLD);
  text(
    "SECTION " + (selectedSection + 1) + " OF " +
      group.sections.length + "    ·    TYPE OR TAP THE HIGHLIGHTED KEY",
    640,
    134
  );
  textStyle(NORMAL);

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    drawKeyBubble(
      key,
      left + i * (laneWidth + laneGap),
      235,
      laneWidth,
      122,
      key === targetKey,
      key === " "
    );
  }
}

// --------------------------------------------------
// 10. TYPING EXERCISE SCREEN
// --------------------------------------------------

/** Render practice/test prompts, keyboard, feedback, progress, and navigation. */
function drawExerciseScreen() {
  const palette = getAppearancePalette();
  const keyDrillMode = isKeyDrillLesson();
  const fallingMode = isFallingKeysLesson();
  const sentencePractice = !testMode &&
    !keyDrillMode &&
    lessons[selectedLesson].groups[selectedGroup].sentencePractice === true;
  // Expire temporary feedback by comparing p5's elapsed time with its deadline.
  if (feedbackUntil > 0 && millis() >= feedbackUntil) {
    feedback = "";
    feedbackType = "";
    feedbackUntil = 0;
  }

  drawHeader(
    testMode
      ? "Typing Test"
      : keyDrillMode
        ? fallingMode ? "Falling Keys" : "Key Practice"
        : "Typing Practice"
  );

  drawWorkspace();

  // If all keys have been completed, show completion.
  if (currentStep >= currentSequence.length) {
    if (testMode && testEndTime === null) {
      testEndTime = millis();
    }
    currentScreen = "complete";
    if (!testMode && completionAnimationStart === 0) {
      startCompletionCelebration();
    }
    return;
  }

  // Cache the current expected character and section total for this frame's UI.
  const target = currentSequence[currentStep];
  const completedSectionCount = completedLevels[selectedLesson][selectedGroup]
    .filter(Boolean).length;
  const promptBorder = highContrastEnabled
    ? feedbackType === "bad" && millis() < feedbackUntil
      ? palette.error
      : palette.text
    : feedbackType === "bad" && millis() < feedbackUntil
      ? "#D94F4F"
      : feedbackType === "word" && millis() < feedbackUntil
        ? "#58A65C"
        : "#222222";

  if (testMode) {
    fill(palette.card);
    stroke(promptBorder);
    strokeWeight(feedbackType === "bad" ? 3 : 1.5);
    rect(105, 110, 1070, 225, 24);

    noStroke();
    fill(palette.secondaryText);
    textSize(19);
    text(
      target === "\n"
        ? "End of paragraph — press ENTER to continue"
        : target === " "
          ? "Press SPACE between words"
          : "Type the passage exactly as shown",
      640,
      128
    );
    drawTestPassage();
  } else if (keyDrillMode) {
    if (fallingMode) {
      drawFallingKey();
    } else {
      drawStandardKeyPractice();
    }
  } else {
    fill(palette.card);
    stroke(promptBorder);
    strokeWeight(feedbackType === "bad" ? 3 : 1.5);
    rect(190, 115, 900, 145, 38);

    noStroke();
    fill(palette.secondaryText);
    textSize(19);
    text(
      sentencePractice
        ? "Section " + (selectedSection + 1) + " of " +
          lessons[selectedLesson].groups[selectedGroup].sections.length +
          "  ·  Type the sentence:"
        : target === " "
          ? "Press SPACE between words:"
          : "Section " + (selectedSection + 1) + " of " +
            lessons[selectedLesson].groups[selectedGroup].sections.length +
            "  ·  Type the words:",
      640,
      151
    );
    if (sentencePractice) {
      drawCurrentSentence();
    } else {
      drawCurrentWord();
    }
    noStroke();
    fill(palette.secondaryText);
    textSize(13);
    text(
      sentencePractice
        ? "Type the sentence in order · Match case and punctuation"
        : "Word order changes each time · Match case and punctuation",
      640,
      247
    );
  }

  // This label reminds learners whether capital letters must match exactly.
  if (!keyDrillMode) {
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
  }

  // Draw the virtual keys and register their clickable areas.
  if (!keyDrillMode) drawVirtualKeyboard();

  // Feedback has a slight horizontal shake on errors; the same offset is used
  // for both its background and text so they stay visually aligned.
  noStroke();

  if (feedbackType === "good") {
    fill(palette.completed);
  } else if (feedbackType === "bad") {
    fill(highContrastEnabled ? palette.error : "#A52F2F");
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

  if (!testMode && !keyDrillMode && currentScreen === "exercise") {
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
      ? highContrastEnabled ? palette.error : "#A52F2F"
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
    testMode ? 566 : 534,
    testMode ? 560 : 660,
    13,
    currentSequence.length,
    currentStep,
    palette.completed
  );

  fill(palette.secondaryText);
  textSize(14);
  if (testMode) {
    const stats = getTypingTestStats();
    text(
      "Progress " + currentStep + " / " + currentSequence.length +
      "    |    Mistakes " + testErrors +
      "    |    Accuracy " + stats.accuracy + "%" +
      "    |    Time " + formatElapsedTime(stats.elapsedSeconds),
      640,
      585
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
      (isKeyDrillLesson()
        ? "Keys: " + currentStep + " / " + currentSequence.length
        : sentencePractice
          ? "Characters: " + currentStep + " / " + currentSequence.length
          : "Words: " + currentWords.length) +
      "  |  Sections done: " + completedSectionCount + " / " +
      lessons[selectedLesson].groups[selectedGroup].sections.length +
      "  |  Mistakes: " + lessonMistakes +
      "  |  Streak: " + correctStreak,
      640,
      572
    );
  }

  // Bottom controls: go back, retry, or leave the current activity.
  const bottomButtonY = 598;
  drawButton(
    310, bottomButtonY,
    160, 43,
    "Back",
    "back",
    {
      bg: "#FFFFFF",
      size: 17
    }
  );

  drawButton(
    500, bottomButtonY,
    240, 43,
    testMode
      ? "Restart Passage"
      : isKeyDrillLesson()
        ? "Try This Line Again"
        : sentencePractice
          ? "Try This Sentence Again"
          : "Try This Word Again",
    "tryAgain",
    {
      bg: "#FFFFFF",
      size: 16
    }
  );

  drawButton(
    770, bottomButtonY,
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

/** Calculate net WPM and keystroke accuracy using the test's elapsed time. */
function getTypingTestStats(now = millis()) {
  const endTime = testEndTime === null ? now : testEndTime;
  const elapsedMilliseconds = Math.max(1, endTime - testStartTime);
  const totalAttempts = currentStep + testErrors;

  return {
    elapsedSeconds: Math.floor(elapsedMilliseconds / 1000),
    accuracy: totalAttempts === 0
      ? 100
      : Math.round((currentStep / totalAttempts) * 100),
    wordsPerMinute: Math.round(
      (currentStep / 5) / (elapsedMilliseconds / 60000)
    )
  };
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
  const comparisonKey = isKeyDrillLesson()
    ? normalizedKey.toLowerCase()
    : normalizedKey;
  if (
    isFallingKeysLesson() &&
    !isFallingKeyReady()
  ) {
    feedback = "Wait for the key to reach the box.";
    feedbackType = "good";
    feedbackUntil = millis() + 700;
    return;
  }

  if (isKeyDrillLesson() && !isFallingKeysLesson()) {
    const keys = lessons[selectedLesson].groups[selectedGroup].keys;
    keyBubbleAnimationKey = keys.includes(comparisonKey)
      ? comparisonKey
      : expectedKey;
    keyBubbleAnimationStart = millis();
    keyBubbleAnimationCorrect = comparisonKey === expectedKey;
  }
  // Shift affects one virtual-key press only, whether the answer was right or wrong.
  virtualShift = false;

  if (comparisonKey === expectedKey) {
    // Correct input advances exactly one character and updates the streak.
    playTypingKeySound();
    currentStep++;
    if (isFallingKeysLesson()) fallingKeyStartTime = millis();
    correctStreak++;
    bestCorrectStreak = Math.max(bestCorrectStreak, correctStreak);

    if (currentStep >= currentSequence.length) {
      // Persist lesson completion only; typing-test runs do not change lesson data.
      feedbackType = "word";
      feedback = "Section complete! You're doing great!";
      feedbackUntil = millis() + 900;
      if (testMode) {
        testEndTime = millis();
      }
      if (!testMode) {
        completedLevels[selectedLesson][selectedGroup][selectedSection] = true;
        saveCompletedLevels();
        startCompletionCelebration();
      }
      currentScreen = "complete";
    } else {
      // A word is considered finished when the following sequence character is
      // a separator. Newlines also separate paragraphs in the typing test.
      const nextKey = currentSequence[currentStep];
      const finishedWord = !isKeyDrillLesson() &&
        (nextKey === " " || nextKey === "\n");
      feedbackType = finishedWord ? "word" : "good";
      feedback = finishedWord
        ? "Word complete! Nice work!"
        : isKeyDrillLesson()
          ? "Great key! Keep going."
        : correctStreak >= 5
          ? "Amazing streak! Keep it going!"
          : "Great key! Keep going.";
      feedbackUntil = millis() + (finishedWord ? 800 : 420);
    }
  } else {
    // Wrong input leaves currentStep unchanged so the same target can be retried.
    playWrongKeySound();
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

/** Play a short, buzzy tone to make incorrect input easy to notice. */
function playWrongKeySound() {
  const context = getGameAudioContext();
  if (!context) {
    console.error("Web Audio is unavailable; unable to play the wrong-key sound.");
    return;
  }

  const playTone = () => {
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    const startTime = context.currentTime;
    const endTime = startTime + 0.14;

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(320, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(190, endTime);
    volume.gain.setValueAtTime(0.115, startTime);
    volume.gain.exponentialRampToValueAtTime(0.001, endTime);
    oscillator.connect(volume);
    volume.connect(gameAudioEffectsGain);
    oscillator.start(startTime);
    oscillator.stop(endTime);
  };

  if (context.state !== "running") {
    context.resume().then(playTone).catch((error) => {
      console.error("Unable to start audio for the wrong-key sound.", error);
    });
    return;
  }

  playTone();
}

function getGameAudioContext() {
  const AudioContextConstructor =
    window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    return null;
  }

  if (!gameAudioContext) {
    gameAudioContext = new AudioContextConstructor();
    gameAudioEffectsGain = gameAudioContext.createGain();
    gameAudioEffectsGain.gain.value = soundEffectsVolume / 100;
    gameAudioEffectsGain.connect(gameAudioContext.destination);
  }
  return gameAudioContext;
}

/** Warm and soften the mechanical key sample for a smoother, lubricated feel. */
function playTypingKeySound() {
  if (selectedTypingSound !== "classic") {
    const context = getGameAudioContext();
    if (!context) {
      console.error(
        "Web Audio is unavailable; unable to play the selected typing sound."
      );
      return;
    }

    const playSound = () => {
      playGeneratedTypingKeySound(context, selectedTypingSound);
    };
    if (context.state !== "running") {
      context.resume().then(playSound).catch((error) => {
        console.error(
          "Unable to start audio for the selected typing sound.",
          error
        );
      });
    } else {
      playSound();
    }
    return;
  }

  const context = getGameAudioContext();
  if (!context) {
    typingKeySound.currentTime = 0;
    typingKeySound.play().catch((error) => {
      console.error("Unable to play the typing key sound.", error);
    });
    return;
  }

  if (!typingKeySoundSource) {
    typingKeySoundSource = context.createMediaElementSource(typingKeySound);
    typingKeySound.volume = 1;
    const warmth = context.createBiquadFilter();
    const softener = context.createBiquadFilter();
    warmth.type = "lowshelf";
    warmth.frequency.value = 230;
    warmth.gain.value = 3.5;
    softener.type = "lowpass";
    softener.frequency.value = 6500;
    softener.Q.value = 0.7;
    typingKeySoundGain = context.createGain();
    typingKeySoundGain.gain.value = 1.5;
    typingKeySoundSource.connect(warmth);
    warmth.connect(softener);
    softener.connect(typingKeySoundGain);
    typingKeySoundGain.connect(gameAudioEffectsGain);
  }

  if (context.state === "suspended") {
    context.resume().catch((error) => {
      console.error("Unable to start game audio.", error);
    });
  }

  typingKeySound.playbackRate = 0.94;
  typingKeySound.currentTime = 0;
  typingKeySound.play().catch((error) => {
    console.error("Unable to play the typing key sound.", error);
    playGeneratedTypingKeySound(context);
  });
}

/** Layer a brief filtered key click over a low, varied thock or pop. */
function playGeneratedTypingKeySound(context, soundTheme = "soft") {
  const isBrightPop = soundTheme === "pop";
  const startTime = context.currentTime;
  const variation = 0.9 + Math.random() * 0.2;
  const clickDuration = isBrightPop ? 0.035 : 0.05;
  const clickFrameCount = Math.max(
    1,
    Math.floor(context.sampleRate * clickDuration)
  );
  const clickBuffer = context.createBuffer(
    1,
    clickFrameCount,
    context.sampleRate
  );
  const clickSamples = clickBuffer.getChannelData(0);

  for (let i = 0; i < clickFrameCount; i++) {
    const fade = Math.pow(1 - i / clickFrameCount, isBrightPop ? 4 : 2.6);
    clickSamples[i] = (Math.random() * 2 - 1) * fade;
  }

  const clickSource = context.createBufferSource();
  const clickFilter = context.createBiquadFilter();
  const clickGain = context.createGain();
  clickSource.buffer = clickBuffer;
  clickFilter.type = isBrightPop ? "bandpass" : "lowpass";
  clickFilter.frequency.setValueAtTime(
    isBrightPop ? 2400 : 1100,
    startTime
  );
  clickFilter.Q.value = isBrightPop ? 0.9 : 0.7;
  clickGain.gain.setValueAtTime(0.001, startTime);
  clickGain.gain.linearRampToValueAtTime(
    (isBrightPop ? 0.28 : 0.5) * variation,
    startTime + 0.002
  );
  clickGain.gain.exponentialRampToValueAtTime(
    0.001,
    startTime + clickDuration
  );
  clickSource.connect(clickFilter);
  clickFilter.connect(clickGain);
  clickGain.connect(gameAudioEffectsGain);
  clickSource.onended = () => {
    clickSource.disconnect();
    clickFilter.disconnect();
    clickGain.disconnect();
  };
  clickSource.start(startTime);
  clickSource.stop(startTime + clickDuration);

  const bodyDuration = isBrightPop ? 0.085 : 0.075;
  const bodyOscillator = context.createOscillator();
  const bodyFilter = context.createBiquadFilter();
  const bodyGain = context.createGain();
  bodyOscillator.type = isBrightPop ? "triangle" : "sine";
  bodyOscillator.frequency.setValueAtTime(
    (isBrightPop ? 560 : 135) * variation,
    startTime
  );
  bodyOscillator.frequency.exponentialRampToValueAtTime(
    (isBrightPop ? 180 : 65) * variation,
    startTime + bodyDuration
  );
  bodyFilter.type = "lowpass";
  bodyFilter.frequency.setValueAtTime(
    isBrightPop ? 5000 : 1200,
    startTime
  );
  bodyGain.gain.setValueAtTime(0.001, startTime);
  bodyGain.gain.linearRampToValueAtTime(
    (isBrightPop ? 0.18 : 0.34) * variation,
    startTime + 0.004
  );
  bodyGain.gain.exponentialRampToValueAtTime(
    0.001,
    startTime + bodyDuration
  );
  bodyOscillator.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(gameAudioEffectsGain);
  bodyOscillator.onended = () => {
    bodyOscillator.disconnect();
    bodyFilter.disconnect();
    bodyGain.disconnect();
  };
  bodyOscillator.start(startTime);
  bodyOscillator.stop(startTime + bodyDuration);
}

/** Start the separate congratulations track while the result screen is open. */
function startCompletionMusic() {
  if (completionMusicStarting || completionMusicBlocked ||
      !congratulationsMusicAudio.paused) {
    return;
  }

  completionMusicStarting = true;
  const generation = completionMusicGeneration;
  congratulationsMusicAudio.currentTime = 0;
  const playback = congratulationsMusicAudio.play();
  if (playback) {
    playback.then(() => {
      if (generation !== completionMusicGeneration) {
        if (currentScreen === "complete") {
          completionMusicStarting = false;
        } else {
          stopCompletionMusic();
        }
        return;
      }
      completionMusicStarting = false;
    }).catch((error) => {
      if (generation === completionMusicGeneration) {
        completionMusicStarting = false;
        completionMusicBlocked = true;
        console.error("Unable to play the congratulations music.", error);
      }
    });
  } else {
    completionMusicStarting = false;
  }
}

/** Stop and rewind the congratulations music when leaving the result screen. */
function stopCompletionMusic() {
  if (congratulationsMusicAudio.paused && !completionMusicStarting) {
    return;
  }

  completionMusicGeneration++;
  completionMusicStarting = false;
  congratulationsMusicAudio.pause();
  congratulationsMusicAudio.currentTime = 0;
  congratulationsMusicAudio.volume = musicVolume / 100;
}

/** Play the looping background track for the current screen. */
function startBackgroundMusic() {
  const track = getBackgroundMusicTrack();
  if (track !== activeBackgroundMusicTrack) {
    backgroundMusicGeneration++;
    backgroundMusicStarting = false;
    backgroundMusicAudio.pause();
    backgroundMusicAudio.src = track;
    backgroundMusicAudio.load();
    activeBackgroundMusicTrack = track;
    backgroundMusicBlocked = false;
  }

  if (backgroundMusicStarting || backgroundMusicBlocked ||
      !backgroundMusicAudio.paused ||
      currentScreen === "complete") {
    return;
  }

  backgroundMusicStarting = true;
  const generation = backgroundMusicGeneration;
  const playback = backgroundMusicAudio.play();
  if (playback) {
    playback.then(() => {
      if (generation !== backgroundMusicGeneration) {
        return;
      }
      if (currentScreen === "complete") {
        stopBackgroundMusic();
        return;
      }
      backgroundMusicStarting = false;
    }).catch((error) => {
      if (generation === backgroundMusicGeneration) {
        backgroundMusicStarting = false;
        backgroundMusicBlocked = true;
        console.error("Unable to play the lesson background music.", error);
      }
    });
  } else {
    backgroundMusicStarting = false;
  }
}

/** Keep the home soundtrack on the lesson list and share one track in activities. */
function getBackgroundMusicTrack() {
  if (currentScreen === "lessons") {
    return BACKGROUND_MUSIC_TRACKS.launch;
  }
  if (currentScreen === "appearance" || currentScreen === "settings") {
    return activeBackgroundMusicTrack;
  }
  return BACKGROUND_MUSIC_TRACKS.lesson;
}

/** Retry blocked browser audio playback from a direct user interaction. */
function resumeMusicAfterUserGesture() {
  if (currentScreen === "complete") {
    stopBackgroundMusic();
    completionMusicBlocked = false;
    startCompletionMusic();
  } else {
    stopCompletionMusic();
    backgroundMusicBlocked = false;
    startBackgroundMusic();
  }
}

/** Stop and rewind the background track before congratulations music starts. */
function stopBackgroundMusic() {
  if (backgroundMusicAudio.paused && !backgroundMusicStarting) {
    return;
  }

  backgroundMusicGeneration++;
  backgroundMusicStarting = false;
  backgroundMusicAudio.pause();
  backgroundMusicAudio.currentTime = 0;
  backgroundMusicAudio.volume = musicVolume / 100;
}

// --------------------------------------------------
// 12. COMPLETION SCREEN
// --------------------------------------------------

/** Start or replay the badge animation and its short particle burst. */
function startCompletionCelebration() {
  completionAnimationStart = millis();
  completionParticles = [];

  const particleColors = ["#F0F34D", "#75B957", "#6688E8", "#E58D7D"];
  for (let i = 0; i < 32; i++) {
    const angle = (TWO_PI * i) / 32 + random(-0.12, 0.12);
    const speed = random(0.07, 0.16);
    completionParticles.push({
      angle,
      speed,
      size: random(5, 10),
      rotation: random(TWO_PI),
      spin: random(-0.008, 0.008),
      color: random(particleColors)
    });
  }
}

/** Draw the short-lived confetti burst from the completion badge. */
function drawCompletionParticles() {
  const elapsed = millis() - completionAnimationStart;
  const lifetime = 2200;

  for (const particle of completionParticles) {
    const progress = elapsed / lifetime;
    if (progress < 0 || progress >= 1) continue;

    const distance = particle.speed * elapsed;
    const x = 640 + Math.cos(particle.angle) * distance;
    const y = 192 + Math.sin(particle.angle) * distance +
      0.00022 * elapsed * elapsed;
    const particleColor = color(particle.color);
    particleColor.setAlpha(255 * (1 - progress));

    push();
    translate(x, y);
    rotate(particle.rotation + particle.spin * elapsed);
    noStroke();
    fill(particleColor);
    rect(-particle.size / 2, -particle.size / 2, particle.size, particle.size, 2);
    pop();
  }

  if (elapsed >= lifetime) {
    completionParticles = [];
  }
}

/** Show section-level celebration and offer the next section or a replay. */
function drawCompleteScreen() {
  const palette = getAppearancePalette();

  // Tests have their own result metrics and actions, but share this screen state.
  if (testMode) {
    drawTestCompleteScreen();
    return;
  }

  if (completionAnimationStart === 0) {
    startCompletionCelebration();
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

  drawCompletionParticles();

  const bannerX = 640;
  const bannerY = 192;
  const bannerHovered = mouseX >= bannerX - 205 &&
    mouseX <= bannerX + 205 &&
    mouseY >= bannerY - 45 &&
    mouseY <= bannerY + 45;
  cursor(bannerHovered ? HAND : ARROW);
  const animationTime = millis() - completionAnimationStart;
  const bannerPulse = 1 + Math.sin(animationTime / 210) * 0.025;
  const bannerColors = [
    palette.accent,
    "#E58D7D",
    "#75B957",
    "#D9A21B",
    "#6688E8",
    "#E58D7D",
    palette.accent,
    "#75B957",
    "#D9A21B",
    "#6688E8",
    palette.accent
  ];
  const celebrationText = "YOU DID IT!";

  push();
  translate(bannerX, bannerY);
  rotate(bannerHovered ? Math.sin(animationTime / 100) * 0.018 : 0);
  scale(bannerHovered ? 1.035 : bannerPulse);

  noStroke();
  fill(highContrastEnabled ? palette.border : "#DCE6F2");
  rect(-205, -42, 410, 84, 26);
  fill(highContrastEnabled ? palette.card : "#FFFFFF");
  rect(-199, -47, 398, 84, 26);

  textSize(38);
  textStyle(BOLD);
  textAlign(LEFT, CENTER);
  const characterWidths = [...celebrationText].map(character =>
    textWidth(character)
  );
  const totalTextWidth = characterWidths.reduce(
    (total, width) => total + width,
    0
  );
  let characterX = -totalTextWidth / 2;

  for (let i = 0; i < celebrationText.length; i++) {
    const character = celebrationText[i];
    const characterWidth = characterWidths[i];
    const bounce = Math.sin(animationTime / 125 - i * 0.58) *
      (bannerHovered ? 9 : 5);
    fill(character === " " ? palette.text : bannerColors[i]);
    textSize(38);
    text(character, characterX, bounce);
    characterX += characterWidth;
  }
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  pop();

  hitboxes.push({
    x: bannerX - 205,
    y: bannerY - 45,
    w: 410,
    h: 90,
    action: "celebrate"
  });

  noStroke();
  fill(palette.secondaryText);
  textSize(12);
  textStyle(BOLD);
  text("CLICK TO CELEBRATE AGAIN", bannerX, 252);
  textStyle(NORMAL);

  fill(palette.accent);
  textSize(40);
  textStyle(BOLD);
  text(allSectionsComplete ? "Level Complete!" : "Section Complete!", 640, 308);
  textStyle(NORMAL);

  fill(palette.text);
  textSize(19);
  text(
    allSectionsComplete
      ? "You finished every section in " + group.title + "!"
      : "Section " + sectionNumber + " of " + group.sections.length +
        " is complete. Keep the momentum going!",
    640,
    348
  );

  textSize(16);
  text(
    "Sections complete: " +
    completedSections.filter(Boolean).length + " / " + group.sections.length,
    640,
    385
  );

  // Show completion for every section in this level.
  drawProgressBar(
    390,
    408,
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
  const { elapsedSeconds, accuracy, wordsPerMinute } = getTypingTestStats();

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
  testEndTime = null;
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

    case "openSettings":
      settingsPreviousScreen = currentScreen;
      currentScreen = "settings";
      break;

    case "closeSettings":
      currentScreen = settingsPreviousScreen;
      break;

    case "setColorTheme":
      if (Object.prototype.hasOwnProperty.call(COLOR_THEMES, data)) {
        selectedColorTheme = data;
        saveAppearanceSettings();
      }
      break;

    case "setTypingSound":
      if (Object.prototype.hasOwnProperty.call(TYPING_SOUND_THEMES, data)) {
        selectedTypingSound = data;
        saveAppearanceSettings();
        playTypingKeySound();
      }
      break;

    case "setMusicVolume":
      musicVolume = data;
      backgroundMusicAudio.volume = musicVolume / 100;
      congratulationsMusicAudio.volume = musicVolume / 100;
      break;

    case "setSoundEffectsVolume":
      soundEffectsVolume = data;
      if (gameAudioEffectsGain) {
        gameAudioEffectsGain.gain.value = soundEffectsVolume / 100;
      } else {
        typingKeySound.volume = soundEffectsVolume / 100;
      }
      break;

    case "setBrightness":
      brightnessLevel = data;
      applyDisplayBrightness();
      break;

    case "toggleHighContrast":
      highContrastEnabled = !highContrastEnabled;
      saveAppearanceSettings();
      break;

    case "resetAppearanceStyle":
      selectedColorTheme = "classic";
      highContrastEnabled = false;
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

    case "startLesson":
      startLesson();
      break;

    case "answerKey":
      answerKey(data);
      break;

    case "celebrate":
      startCompletionCelebration();
      break;

    case "toggleShift":
      // Shift feedback is temporary, and answerKey consumes the state on a key.
      virtualShift = !virtualShift;
      feedback = virtualShift ? "Shift is on — type a capital letter." : "";
      feedbackType = virtualShift ? "good" : "";
      feedbackUntil = millis() + 900;
      break;

    case "back":
      // Back returns a test to lessons, but lesson practice to its guide.
      if (testMode) {
        currentScreen = "lessons";
        testMode = false;
      } else {
        currentScreen = "guide";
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
      } else if (isKeyDrillLesson()) {
        loadLessonSection(selectedSection);
      } else if (
        lessons[selectedLesson].groups[selectedGroup].sentencePractice
      ) {
        loadLessonSection(selectedSection);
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
  activeSlider = null;

  // Check from last drawn to first drawn.
  // This gives later-drawn buttons priority if areas overlap.
  for (let i = hitboxes.length - 1; i >= 0; i--) {
    const item = hitboxes[i];

    // Inclusive bounds make clicks on an edge count as inside the control.
    const inside = isPointerOver(
      mouseX,
      mouseY,
      item.x,
      item.y,
      item.w,
      item.h
    );

    if (inside) {
      if (
        item.action === "setMusicVolume" ||
        item.action === "setSoundEffectsVolume" ||
        item.action === "setBrightness"
      ) {
        activeSlider = item;
        updateSliderFromPointer(item, mouseX);
        resumeMusicAfterUserGesture();
        return false;
      }

      // Stop after the first match so an overlapping control cannot also fire.
      handleAction(item.action, item.data);
      resumeMusicAfterUserGesture();
      return;
    }
  }
  resumeMusicAfterUserGesture();
}

/** Update a slider while it is being clicked or dragged. */
function updateSliderFromPointer(slider, pointerX) {
  const { min, max, startX, width } = slider.data;
  const progress = Math.max(0, Math.min(1, (pointerX - startX) / width));
  const value = Math.round(min + progress * (max - min));
  handleAction(slider.action, value);
}

function mouseDragged() {
  if (activeSlider) {
    updateSliderFromPointer(activeSlider, mouseX);
    return false;
  }
}

function mouseReleased() {
  if (activeSlider) {
    saveAppearanceSettings();
    activeSlider = null;
  }
}

// --------------------------------------------------
// 16. PHYSICAL KEYBOARD INPUT
// --------------------------------------------------

/** Forward typing keys to the same answer handler used by the virtual keyboard. */
function keyPressed() {
  // Physical keys are only meaningful while a typing prompt is active.
  if (currentScreen !== "exercise") {
    resumeMusicAfterUserGesture();
    return;
  }

  // Keep the page from scrolling when Space is pressed.
  if (key === " ") {
    answerKey(" ");
    resumeMusicAfterUserGesture();
    return false;
  }

  if (keyCode === ENTER || keyCode === RETURN) {
    // Convert Enter into the newline character used between test paragraphs.
    answerKey("\n");
    resumeMusicAfterUserGesture();
    return false;
  }

  // Forward printable single-character input (letters and punctuation).
  // Modifier keys and other non-printing keys are ignored by this condition.
  if (key && key.length === 1) {
    answerKey(key);
    resumeMusicAfterUserGesture();
  }

  return false;
}
