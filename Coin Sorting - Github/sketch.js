let pennyImage;
let nickelImage;
let dimeImage;
let quarterImage;
let fiftyCentImage;
let dollarCoinImage;
let victorySound;
let confetti = [];

let stageNumber = 1;
let stageCoins = [];
let stageSlots = [];
let screen = 'playing';
let missedDrops = 0;
let draggedCoin = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

const canvasWidth = 1280;
const canvasHeight = 670;

function preload() {
  pennyImage = loadImage('images/1 cent.png');
  nickelImage = loadImage('images/nickel.png');
  dimeImage = loadImage('images/dime.png');
  quarterImage = loadImage('images/quarter.png');
  fiftyCentImage = loadImage('images/50 cents.png');
  dollarCoinImage = loadImage('images/dollar coin.png');
  victorySound = loadSound('sound effects/yay victory sound.mp3');
}

function setup() {
  createCanvas(canvasWidth, canvasHeight);
  textFont('Arial');
  confetti = Array.from({ length: 60 }, () => ({
    x: random(width),
    y: random(height),
    speed: random(1.5, 4),
    drift: random(-1, 1),
    size: random(5, 10),
    rotation: random(TWO_PI),
    rotationSpeed: random(-0.08, 0.08),
    color: random(['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6']),
    isRound: random() < 0.3
  }));
  victorySound.onended(() => {
    if (screen === 'celebrating') {
      screen = 'victory';
    }
  });
  loadStage(1);
}

function draw() {
  background(234, 242, 250);
  drawHeader();
  drawGame();

  if (screen === 'celebrating') {
    drawMessage('Congratulations! 😊', '', []);
  } else if (screen === 'victory') {
    drawVictoryScreen();
  } else if (screen === 'comingSoon') {
    drawMessage('More stages coming soon!', 'You can restart this stage or come back when the next one is ready.', [
      { label: 'Back', x: 520, action: 'back' }
    ]);
  }

  if (screen === 'celebrating' || screen === 'victory') {
    drawConfetti();
  }
}

function drawHeader() {
  const context = drawingContext;
  const gradient = context.createLinearGradient(33, 0, 1247, 0);
  gradient.addColorStop(0, '#c6d9f1');
  gradient.addColorStop(0.52, '#a9c5e8');
  gradient.addColorStop(1, '#82a8d7');

  context.save();
  context.beginPath();
  context.roundRect(33, 23, 1214, 70, 10);
  context.fillStyle = gradient;
  context.fill();
  context.restore();

  noFill();
  stroke(38, 58, 82);
  strokeWeight(1.5);
  rect(31, 21, 1218, 74, 12);
  noStroke();

  fill(62, 82, 108);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(15);
  text('COIN SORTING', 65, 58);

  fill(27, 52, 81);
  textAlign(CENTER, CENTER);
  textSize(28);
  text('Sorting Practice', 640, 58);

  fill(62, 82, 108);
  textAlign(RIGHT, CENTER);
  textSize(15);
  text('STAGE ' + stageNumber, 1170, 58);

  fill(255, 255, 255, 110);
  stroke(160, 177, 197);
  strokeWeight(1);
  rect(1192, 38, 42, 40, 9);
  noStroke();
  fill(38, 58, 82);
  triangle(1200, 56, 1213, 45, 1226, 56);
  rect(1203, 54, 20, 16, 2);
  fill(198, 217, 241);
  rect(1210, 61, 6, 9, 1);
}

function drawGame() {
  let sortedCount = stageCoins.filter((coin) => coin.sorted).length;
  let progressWidth = (sortedCount / stageCoins.length) * 640;

  fill(255);
  rect(34, 111, 1212, 529, 14);

  fill(86, 111, 143);
  textAlign(CENTER, CENTER);
  textSize(16);
  textStyle(BOLD);
  text('DRAG EACH COIN INTO ITS MATCHING BOX', 640, 165);
  fill(137, 157, 180);
  textSize(13);
  textStyle(NORMAL);
  text('Match the value on each coin to the amount shown below', 640, 189);

  for (let i = 0; i < stageSlots.length; i++) {
    drawCoinSlot(stageSlots[i], i);
  }

  fill(91, 113, 139);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(13);
  text('YOUR COINS', 640, 439);

  for (let i = 0; i < stageCoins.length; i++) {
    let coin = stageCoins[i];
    image(coin.image, coin.x, coin.y, coin.width, coin.height);
  }

  fill(91, 113, 139);
  textStyle(BOLD);
  textSize(13);
  text('SORTING PROGRESS', 640, 578);
  noStroke();
  fill(222, 231, 241);
  rect(320, 591, 640, 14, 7);
  fill(53, 145, 94);
  rect(320, 591, progressWidth, 14, 7);
  fill(91, 113, 139);
  textStyle(NORMAL);
  textSize(13);
  text(sortedCount + ' / ' + stageCoins.length + ' coins in boxes     •     Missed drops: ' + missedDrops, 640, 620);
}

function drawCoinSlot(slot, index) {
  let centerX = slot.x + slot.width / 2;
  let centerY = slot.y + slot.height / 2;

  noStroke();
  fill(215, 225, 237, 110);
  rect(slot.x + 3, slot.y + 5, slot.width, slot.height, 12);
  fill(247, 250, 254);
  stroke(205, 217, 232);
  strokeWeight(1.5);
  rect(slot.x, slot.y, slot.width, slot.height, 12);

  noStroke();
  fill(slot.accent);
  rect(slot.x + 12, slot.y + 11, 5, 26, 2);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(slot.width < 200 ? 11 : 14);
  fill(49, 69, 94);
  text(slot.name, slot.x + 27, slot.y + 24);
  textAlign(RIGHT, CENTER);
  textStyle(NORMAL);
  textSize(slot.width < 200 ? 10 : 12);
  fill(103, 123, 149);
  text(slot.value, slot.x + slot.width - 14, slot.y + 24);

  noFill();
  stroke(216, 226, 238);
  strokeWeight(2);
  ellipse(centerX, centerY, 72, 72);
  noStroke();
  fill(232, 239, 247);
  ellipse(centerX, centerY, 56, 56);
  fill(142, 160, 181);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(11);
  text(stageCoins.some((coin) => coin.sorted && coin.correctSlot === index) ? 'SORTED' : 'DROP', centerX, centerY);
}

function loadStage(number) {
  stageNumber = number;
  screen = 'playing';
  missedDrops = 0;
  draggedCoin = null;

  let definitions = number === 1
    ? {
      slots: [
        { name: 'PENNY', value: '1 CENT', accent: '#c16f4b' },
        { name: 'NICKEL', value: '5 CENTS', accent: '#728497' },
        { name: 'DIME', value: '10 CENTS', accent: '#5a91be' },
        { name: 'QUARTER', value: '25 CENTS', accent: '#5b9f81' }
      ],
      coins: [
        { name: 'Penny', image: pennyImage, width: 80, height: 80, x: 365, y: 457 },
        { name: 'Nickel', image: nickelImage, width: 90, height: 90, x: 500, y: 452 },
        { name: 'Dime', image: dimeImage, width: 70, height: 70, x: 645, y: 462 },
        { name: 'Quarter', image: quarterImage, width: 110, height: 110, x: 800, y: 442 }
      ]
    }
    : {
      slots: [
        { name: 'PENNY', value: '1 CENT', accent: '#c16f4b' },
        { name: 'NICKEL', value: '5 CENTS', accent: '#728497' },
        { name: 'DIME', value: '10 CENTS', accent: '#5a91be' },
        { name: 'QUARTER', value: '25 CENTS', accent: '#5b9f81' },
        { name: '50 CENT COIN', value: '50 CENTS', accent: '#5a91be' },
        ...(number >= 3 ? [{ name: '1 DOLLAR COIN', value: '1 DOLLAR', accent: '#5b9f81' }] : [])
      ],
      coins: [
        { name: 'Penny', image: pennyImage, width: 80, height: 80, x: 0, y: 457 },
        { name: 'Nickel', image: nickelImage, width: 90, height: 90, x: 0, y: 452 },
        { name: 'Dime', image: dimeImage, width: 70, height: 70, x: 0, y: 462 },
        { name: 'Quarter', image: quarterImage, width: 110, height: 110, x: 0, y: 442 },
        { name: '50 Cent Coin', image: fiftyCentImage, width: 100, height: 100, x: 440, y: 452 },
        ...(number >= 3 ? [{ name: '1 Dollar Coin', image: dollarCoinImage, width: 100, height: 100, x: 740, y: 452 }] : [])
      ]
    };

  let slotWidth = definitions.slots.length > 4 ? 185 : 220;
  let slotHeight = 145;
  let slotGap = definitions.slots.length > 4 ? 20 : 70;
  let totalSlotWidth = definitions.slots.length * slotWidth + (definitions.slots.length - 1) * slotGap;
  let firstSlotX = (width - totalSlotWidth) / 2;
  let slotOrder = shuffle(definitions.slots.map((_, index) => index));
  let coinOrder = shuffle(definitions.coins.map((_, index) => index));

  stageSlots = slotOrder.map((definitionIndex, index) => ({
    ...definitions.slots[definitionIndex],
    x: firstSlotX + index * (slotWidth + slotGap),
    y: 270,
    width: slotWidth,
    height: slotHeight
  }));
  let coinPositions = definitions.coins.map((coin, index) => ({
    centerX: definitions.coins.length > 4
      ? firstSlotX + index * (slotWidth + slotGap) + slotWidth / 2
      : coin.x + coin.width / 2,
    centerY: coin.y + coin.height / 2
  }));
  stageCoins = coinOrder.map((definitionIndex, positionIndex) => {
    let coin = definitions.coins[definitionIndex];
    let position = coinPositions[positionIndex];
    let x = position.centerX - coin.width / 2;
    let y = position.centerY - coin.height / 2;
    return {
      ...coin,
      x,
      y,
      startX: x,
      startY: y,
      sorted: false,
      correctSlot: slotOrder.indexOf(definitionIndex)
    };
  });
}

function mousePressed() {
  userStartAudio();

  if (isPointInButton(mouseX, mouseY, 1192, 38, 42, 40)) {
    window.location.assign('../index.html');
    return;
  }

  if (screen === 'victory') {
    for (let button of getVictoryButtons()) {
      if (isPointInButton(mouseX, mouseY, button.x, 378, button.width, 58)) {
        if (button.action === 'restart') {
          loadStage(stageNumber);
        } else if (button.action === 'back') {
          loadStage(stageNumber - 1);
        } else if (stageNumber < 3) {
          loadStage(stageNumber + 1);
        } else {
          screen = 'comingSoon';
        }
        break;
      }
    }
    return;
  }

  if (screen === 'comingSoon') {
    if (isPointInButton(mouseX, mouseY, 520, 378, 240, 58)) {
      screen = 'victory';
    }
    return;
  }

  if (screen !== 'playing') {
    return;
  }

  for (let i = stageCoins.length - 1; i >= 0; i--) {
    let coin = stageCoins[i];
    if (
      !coin.sorted &&
      mouseX >= coin.x &&
      mouseX <= coin.x + coin.width &&
      mouseY >= coin.y &&
      mouseY <= coin.y + coin.height
    ) {
      draggedCoin = coin;
      dragOffsetX = mouseX - coin.x;
      dragOffsetY = mouseY - coin.y;
      break;
    }
  }
}

function mouseDragged() {
  if (draggedCoin && screen === 'playing') {
    draggedCoin.x = mouseX - dragOffsetX;
    draggedCoin.y = mouseY - dragOffsetY;
  }
}

function mouseReleased() {
  if (!draggedCoin || screen !== 'playing') {
    return;
  }

  let coin = draggedCoin;
  let slotIndex = findSlotAtCoinCenter(coin);
  if (slotIndex === coin.correctSlot || slotIndex === -1) {
    if (slotIndex !== coin.correctSlot) {
      coin.x = coin.startX;
      coin.y = coin.startY;
    }
  } else {
    missedDrops++;
    coin.x = coin.startX;
    coin.y = coin.startY;
  }

  if (slotIndex === coin.correctSlot) {
    coin.sorted = true;
    let slot = stageSlots[slotIndex];
    coin.x = slot.x + (slot.width - coin.width) / 2;
    coin.y = slot.y + (slot.height - coin.height) / 2;
  }

  draggedCoin = null;
  if (stageCoins.every((item) => item.sorted)) {
    screen = 'celebrating';
    victorySound.play();
  }
}

function findSlotAtCoinCenter(coin) {
  let centerX = coin.x + coin.width / 2;
  let centerY = coin.y + coin.height / 2;
  return stageSlots.findIndex((slot) =>
    centerX >= slot.x &&
    centerX <= slot.x + slot.width &&
    centerY >= slot.y &&
    centerY <= slot.y + slot.height
  );
}

function drawVictoryScreen() {
  drawMessage('Stage ' + stageNumber + ' complete!', 'You sorted every coin correctly!', [
    ...getVictoryButtons()
  ]);
}

function getVictoryButtons() {
  if (stageNumber === 1) {
    return [
      { label: 'Restart Stage', x: 380, width: 240, action: 'restart' },
      { label: 'Next Stage', x: 660, width: 240, action: 'next' }
    ];
  }

  return [
    { label: 'Restart Stage', x: 320, width: 180, action: 'restart' },
    { label: 'Back', x: 550, width: 180, action: 'back' },
    { label: 'Next Stage', x: 780, width: 180, action: 'next' }
  ];
}

function drawConfetti() {
  noStroke();
  for (let piece of confetti) {
    piece.y += piece.speed;
    piece.x = (piece.x + piece.drift + width) % width;
    piece.rotation += piece.rotationSpeed;
    if (piece.y > height + piece.size) {
      piece.y = -piece.size;
      piece.x = random(width);
    }

    if (piece.x > 300 && piece.x < 980 && piece.y > 190 && piece.y < 480) {
      continue;
    }

    push();
    translate(piece.x, piece.y);
    rotate(piece.rotation);
    fill(piece.color);
    if (piece.isRound) {
      ellipse(0, 0, piece.size, piece.size);
    } else {
      rectMode(CENTER);
      rect(0, 0, piece.size, piece.size * 0.55);
      rectMode(CORNER);
    }
    pop();
  }
}

function drawMessage(title, message, buttons) {
  noStroke();
  fill(20, 38, 58, 125);
  rect(0, 0, width, height);

  fill(255);
  rect(300, 190, 680, 290, 18);
  fill(38, 58, 82);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(30);
  text(title, 640, 263);

  if (message) {
    fill(91, 113, 139);
    textStyle(NORMAL);
    textSize(16);
    text(message, 640, 315);
  }

  for (let i = 0; i < buttons.length; i++) {
    let button = buttons[i];
    drawButton(button.label, button.x, 378, button.width || 240, 58, button.label === 'Next Stage');
  }
}

function drawButton(label, x, y, buttonWidth, buttonHeight, primary) {
  fill(primary ? color(53, 113, 184) : color(255));
  stroke(primary ? color(53, 113, 184) : color(160, 177, 197));
  strokeWeight(1.5);
  rect(x, y, buttonWidth, buttonHeight, 11);
  noStroke();
  fill(primary ? color(255) : color(38, 58, 82));
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(16);
  text(label, x + buttonWidth / 2, y + buttonHeight / 2);
}

function isPointInButton(x, y, buttonX, buttonY, buttonWidth, buttonHeight) {
  return x >= buttonX &&
    x <= buttonX + buttonWidth &&
    y >= buttonY &&
    y <= buttonY + buttonHeight;
}
