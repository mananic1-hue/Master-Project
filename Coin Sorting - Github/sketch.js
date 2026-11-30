let pennyImage;
let nickelImage;
let dimeImage;
let quarterImage;
let fiftyCentImage;
let dollarCoinImage;
let oneYenImage;
let fiveYenImage;
let tenYenImage;
let fiftyYenImage;
let oneHundredYenImage;
let fiveHundredYenImage;
let canadianCoinImages = [];
let victorySound;
let dingSound;
let backgroundMusic;
let musicVolume = 0.5;
let musicSliderDragging = false;
let confetti = [];

let stageNumber = 1;
let stageCoins = [];
let stageSlots = [];
let screen = 'home';
let missedDrops = 0;
let draggedCoin = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let selectedCountries = ['US'];
let tutorialCoinX = 590;
let tutorialCoinY = 255;
let tutorialCoinDragging = false;
let tutorialDragOffsetX = 0;
let tutorialDragOffsetY = 0;
let tutorialSolved = false;
let tutorialTryAgain = false;

const canvasWidth = 1280;
const canvasHeight = 670;
const tutorialCoinSize = 100;
const tutorialSlotY = 390;
const tutorialSlotWidth = 250;
const tutorialSlotHeight = 140;
const tutorialSlotXs = [335, 695];

function preload() {
  pennyImage = loadImage('images/1 cent.png');
  nickelImage = loadImage('images/nickel.png');
  dimeImage = loadImage('images/dime.png');
  quarterImage = loadImage('images/quarter.png');
  fiftyCentImage = loadImage('images/50 cents.png');
  dollarCoinImage = loadImage('images/dollar coin.png');
  oneYenImage = loadImage('images/1 yen.png');
  fiveYenImage = loadImage('images/5 yen.png');
  tenYenImage = loadImage('images/10 yen.png');
  fiftyYenImage = loadImage('images/50 yen.png');
  oneHundredYenImage = loadImage('images/100 yen.png');
  fiveHundredYenImage = loadImage('images/500 yen.png');
  canadianCoinImages = [
    loadImage('images/canadapenny.png'),
    loadImage('images/canadanickel.png'),
    loadImage('images/canadadime.png'),
    loadImage('images/canadaquarter.png'),
    loadImage('images/canadahalfdollar.png'),
    loadImage('images/canadaloonie.png'),
    loadImage('images/canadatoonie.png')
  ];
  victorySound = loadSound('sound effects/yay victory sound.mp3');
  dingSound = loadSound('sound effects/ding sound effect.mp3');
  backgroundMusic = loadSound('sound effects/lnplusmusic-background-music-628850.mp3');
}

function setup() {
  createCanvas(canvasWidth, canvasHeight);
  textFont('Arial');
  const tutorialSeen = localStorage.getItem('coinSortingTutorialSeen') === 'true';
  screen = tutorialSeen ? 'home' : 'tutorial';
  if (!tutorialSeen) {
    localStorage.setItem('coinSortingTutorialSeen', 'true');
  }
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
  window.addEventListener('beforeunload', stopBackgroundMusic);
  startBackgroundMusic();
}

function draw() {
  updateCursor();

  if (screen === 'home') {
    drawHome();
    return;
  }

  if (screen === 'tutorial') {
    drawTutorial();
    return;
  }

  background(234, 242, 250);
  drawHeader();
  drawGame();

  if (screen === 'celebrating') {
    drawMessage('Congratulations! 😊', '', []);
  } else if (screen === 'victory') {
    drawVictoryScreen();
  } else if (screen === 'endOfStages') {
    drawMessage('You reached the end!', 'You completed all available stages.', [
      { label: 'Back', x: 520, action: 'back' }
    ]);
  }

  if (screen === 'celebrating' || screen === 'victory') {
    drawConfetti();
  }

  if (screen !== 'playing') {
    drawMusicVolumeControl(780, 38, 130, 40);
  }
}

function updateCursor() {
  cursor(isPointerOverInteractiveArea() ? HAND : ARROW);
}

function isPointerOverInteractiveArea() {
  if (screen === 'home') {
    return isMusicVolumeControlAt(mouseX, mouseY) ||
      isPointInButton(mouseX, mouseY, 52, 29, 160, 38) ||
      isPointInButton(mouseX, mouseY, 1084, 29, 144, 38) ||
      isPointInButton(mouseX, mouseY, 235, 170, 810, 115) ||
      isPointInButton(mouseX, mouseY, 235, 300, 810, 115) ||
      isPointInButton(mouseX, mouseY, 235, 430, 810, 115) ||
      (selectedCountries.length > 0 && isPointInButton(mouseX, mouseY, 470, 574, 340, 58));
  }

  if (screen === 'tutorial') {
    if (isMusicVolumeControlAt(mouseX, mouseY)) {
      return true;
    }

    if (tutorialSolved) {
      return isPointInButton(mouseX, mouseY, 500, 548, 280, 56);
    }

    return mouseX >= tutorialCoinX &&
      mouseX <= tutorialCoinX + tutorialCoinSize &&
      mouseY >= tutorialCoinY &&
      mouseY <= tutorialCoinY + tutorialCoinSize;
  }

  if (
    isMusicVolumeControlAt(mouseX, mouseY) ||
    isPointInButton(mouseX, mouseY, 1098, 38, 126, 40) ||
    isPointInButton(mouseX, mouseY, 1000, 38, 88, 40)
  ) {
    return true;
  }

  if (screen === 'playing') {
    return stageCoins.some((coin) =>
      !coin.sorted &&
      mouseX >= coin.x &&
      mouseX <= coin.x + coin.width &&
      mouseY >= coin.y &&
      mouseY <= coin.y + coin.height
    );
  }

  if (screen === 'victory') {
    return getVictoryButtons().some((button) =>
      isPointInButton(mouseX, mouseY, button.x, 378, button.width, 58)
    );
  }

  return screen === 'endOfStages' &&
    isPointInButton(mouseX, mouseY, 520, 378, 240, 58);
}

function drawHome() {
  background('#f5f3ed');
  noStroke();
  fill('#ece8dc');
  ellipse(78, 70, 260, 260);
  fill('#e9eee5');
  ellipse(1200, 620, 340, 340);

  fill('#fffefa');
  stroke('#d8d8ca');
  strokeWeight(1);
  rect(52, 29, 160, 38, 12);
  noStroke();
  fill('#53644f');
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(12);
  text('←  MAIN MENU', 132, 48);

  /*fill('#455b47');
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(18);
  text('COIN CLUB', 240, 48);*/
  drawButton('Tutorial', 1084, 29, 144, 38, false);
  drawMusicVolumeControl(916, 29, 154, 38);

  fill('#344737');
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(38);
  text('Coin Sorting Game!', 640, 111);
  fill('#7a8274');
  textStyle(NORMAL);
  textSize(16);
  text('Choose a country and get ready to sort.', 640, 151);

  drawCountryCard(
    'US',
    'United States',
    'NORTH AMERICA',
    'Currency: U.S. dollar (USD)',
    ['Penny', 'Nickel', 'Dime', 'Quarter', 'Half dollar', 'Dollar'],
    180
  );
  drawCountryCard(
    'JP',
    'Japan',
    'EAST ASIA',
    'Currency: Japanese yen (JPY)',
    ['1 yen', '5 yen', '10 yen', '50 yen', '100 yen', '500 yen'],
    300
  );
  drawCountryCard(
    'CA',
    'Canada',
    'NORTH AMERICA',
    'Currency: Canadian dollar (CAD)',
    ['Penny', 'Nickel', 'Dime', 'Quarter', '50-cent', 'Loonie', 'Toonie'],
    430
  );

  const canStart = selectedCountries.length > 0;
  fill(canStart ? '#526f54' : '#b5b9ad');
  noStroke();
  rect(470, 574, 340, 58, 16);
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(17);
  text('Start sorting  →', 640, 603);
}

function drawTutorial() {
  background('#e9d8bd');
  noStroke();
  fill('#f7edda');
  rect(34, 24, 1212, 622, 18);
  noFill();
  stroke('#c9ad83');
  strokeWeight(2);
  rect(42, 32, 1196, 606, 14);
  noStroke();

  fill('#344737');
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(38);
  text('Coin Sorting Game!', 640, 116);
  fill('#7a735f');
  textStyle(NORMAL);
  textSize(16);
  text(tutorialSolved ? 'Nice!' : 'Drag the penny to the matching value.', 640, 161);

  drawTutorialValueBox(tutorialSlotXs[0], 'PENNY', '1 CENT', '#b95d38', tutorialSolved);
  drawTutorialValueBox(tutorialSlotXs[1], 'NICKEL', '5 CENTS', '#98a4ad', false);

  const coinSize = tutorialSolved ? 64 : tutorialCoinSize;
  image(pennyImage, tutorialCoinX, tutorialCoinY, coinSize, coinSize);

  if (tutorialTryAgain && !tutorialSolved) {
    fill('#9c5145');
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(14);
    text('Try again', 640, 548);
  }

  if (tutorialSolved) {
    drawButton('Continue  →', 500, 548, 280, 56, true);
  }

  drawMusicVolumeControl(916, 29, 154, 38);
}

function drawTutorialValueBox(x, name, value, accent, isSorted) {
  fill(0, 0, 0, 16);
  rect(x + 3, tutorialSlotY + 5, tutorialSlotWidth, tutorialSlotHeight, 14);
  fill(247, 250, 254);
  stroke(205, 217, 232);
  strokeWeight(1.5);
  rect(x, tutorialSlotY, tutorialSlotWidth, tutorialSlotHeight, 14);

  noStroke();
  fill(accent);
  rect(x + 12, tutorialSlotY + 11, 8, 28, 3);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(14);
  fill(49, 69, 94);
  text(name, x + 32, tutorialSlotY + 24);
  textAlign(RIGHT, CENTER);
  textStyle(NORMAL);
  textSize(12);
  fill(103, 123, 149);
  text(value, x + tutorialSlotWidth - 14, tutorialSlotY + 24);

  const centerX = x + tutorialSlotWidth / 2;
  const centerY = tutorialSlotY + tutorialSlotHeight / 2;
  noFill();
  stroke(accent);
  strokeWeight(3);
  ellipse(centerX, centerY, 72, 72);
  noStroke();
  fill(232, 239, 247);
  ellipse(centerX, centerY, 56, 56);
  fill(accent);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(11);
  text(isSorted ? 'SORTED' : 'DROP', centerX, centerY);
}

function drawCountryCard(countryId, name, region, currency, coinLabels, y) {
  const cardX = 235;
  const cardWidth = 810;
  const cardHeight = 115;
  const isSelected = selectedCountries.includes(countryId);

  fill(0, 0, 0, 15);
  rect(cardX + 3, y + 4, cardWidth, cardHeight, 14);
  fill('#fffefa');
  stroke(isSelected ? '#668065' : '#d8d8ca');
  strokeWeight(isSelected ? 2 : 1);
  rect(cardX, y, cardWidth, cardHeight, 14);
  noStroke();

  fill('#f0f1e8');
  rect(cardX + 12, y + 10, 124, 95, 12);
  if (countryId === 'US') {
    drawUSFlag(cardX + 28, y + 15);
  } else if (countryId === 'JP') {
    drawJapanFlag(cardX + 28, y + 15);
  } else {
    drawCanadaFlag(cardX + 28, y + 15);
  }

  fill('#73816d');
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(9);
  text(region, cardX + 74, y + 82);

  fill('#374638');
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(19);
  text(name, cardX + 155, y + 25);
  fill('#7a8274');
  textStyle(NORMAL);
  textSize(11);
  text(currency, cardX + 155, y + 47);

  if (isSelected) {
    fill('#668065');
    rect(cardX + cardWidth - 145, y + 12, 122, 30, 15);
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(10);
    text('✓  SELECTED', cardX + cardWidth - 84, y + 27);
  } else {
    noFill();
    stroke('#b9beaf');
    strokeWeight(1.5);
    rect(cardX + cardWidth - 145, y + 12, 122, 30, 15);
    noStroke();
    fill('#697365');
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(10);
    text('＋  SELECT', cardX + cardWidth - 84, y + 27);
  }

  const chipX = cardX + 155;
  const chipY = y + 66;
  const chipWidth = 70;
  const chipGap = 5;
  for (let i = 0; i < coinLabels.length; i++) {
    let x = chipX + i * (chipWidth + chipGap);
    fill('#f4f2e9');
    rect(x, chipY, chipWidth, 32, 8);
    fill('#53644f');
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(9);
    text(coinLabels[i], x + chipWidth / 2, chipY + 16);
  }
}

function drawUSFlag(x, y) {
  noStroke();
  fill('#ffffff');
  rect(x, y, 92, 58, 4);
  const stripeHeight = 58 / 7;
  for (let i = 0; i < 7; i++) {
    fill(i % 2 === 0 ? '#bd4c49' : '#ffffff');
    rect(x, y + i * stripeHeight, 92, stripeHeight);
  }
  fill('#38527b');
  rect(x, y, 40, 31, 3);
  fill('#ffffff');
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      ellipse(x + 7 + col * 8, y + 7 + row * 8, 2.5, 2.5);
    }
  }
}

function drawJapanFlag(x, y) {
  fill('#ffffff');
  stroke('#e3e3df');
  strokeWeight(1);
  rect(x, y, 92, 58, 4);
  noStroke();
  fill('#bc4c4c');
  ellipse(x + 46, y + 29, 26, 26);
}

function drawCanadaFlag(x, y) {
  fill('#ffffff');
  stroke('#e3e3df');
  strokeWeight(1);
  rect(x, y, 92, 58, 4);
  noStroke();
  fill('#bc343d');
  rect(x, y, 23, 58);
  rect(x + 69, y, 23, 58);
  drawMapleLeaf(drawingContext, x + 46, y + 29, 0.75, '#bc343d');
}

function drawMapleLeaf(context, x, y, scale, colorValue) {
  const points = [
    [0, -16], [4, -9], [11, -12], [9, -4],
    [17, -2], [11, 4], [13, 11], [4, 9],
    [0, 16], [-4, 9], [-13, 11], [-11, 4],
    [-17, -2], [-9, -4], [-11, -12], [-4, -9]
  ];

  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    context.lineTo(points[i][0], points[i][1]);
  }
  context.closePath();
  context.fillStyle = colorValue;
  context.fill();
  context.restore();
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
  text('COIN CLUB', 65, 58);

  fill(27, 52, 81);
  textAlign(CENTER, CENTER);
  textSize(28);
  text('Sorting Practice', 640, 58);

  fill(62, 82, 108);
  textAlign(RIGHT, CENTER);
  textSize(13);
  text('STAGE ' + stageNumber, 985, 58);

  drawMusicVolumeControl(780, 38, 130, 40);
  drawButton('Back', 1000, 38, 88, 40, false);
  drawButton('Home', 1098, 38, 126, 40, true);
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
  rect(slot.x + 12, slot.y + 11, 8, 28, 3);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(slot.width < 200 ? 11 : 14);
  fill(49, 69, 94);
  text(slot.name, slot.x + 32, slot.y + 24);
  textAlign(RIGHT, CENTER);
  textStyle(NORMAL);
  textSize(slot.width < 200 ? 10 : 12);
  fill(103, 123, 149);
  text(slot.value, slot.x + slot.width - 14, slot.y + 24);

  noFill();
  stroke(slot.accent);
  strokeWeight(3);
  ellipse(centerX, centerY, 72, 72);
  noStroke();
  fill(232, 239, 247);
  ellipse(centerX, centerY, 56, 56);
  fill(slot.accent);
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

  let countryId = selectedCountries[0] || 'US';
  let countryCoins = getCountryCoinSet(countryId);
  let coinCount = Math.min(number + 3, countryCoins.length);
  let coins = countryCoins.slice(0, coinCount);
  let definitions = {
    slots: coins.map((coin) => ({
      name: coin.slotName,
      value: coin.value,
      accent: coin.accent
    })),
    coins
  };

  let slotWidth = definitions.slots.length > 6 ? 150 : definitions.slots.length > 4 ? 185 : 220;
  let slotHeight = 145;
  let slotGap = definitions.slots.length > 6 ? 14 : definitions.slots.length > 4 ? 20 : 70;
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

function getCountryCoinSet(countryId) {
  if (countryId === 'CA') {
    return [
      { name: 'Canadian Penny', slotName: 'PENNY', value: '1 CENT', image: canadianCoinImages[0], width: 80, height: 80, x: 365, y: 457, accent: '#b95d38' },
      { name: 'Canadian Nickel', slotName: 'NICKEL', value: '5 CENTS', image: canadianCoinImages[1], width: 80, height: 80, x: 500, y: 457, accent: '#98a4ad' },
      { name: 'Canadian Dime', slotName: 'DIME', value: '10 CENTS', image: canadianCoinImages[2], width: 85, height: 85, x: 645, y: 452, accent: '#8799a6' },
      { name: 'Canadian Quarter', slotName: 'QUARTER', value: '25 CENTS', image: canadianCoinImages[3], width: 90, height: 90, x: 800, y: 452, accent: '#718494' },
      { name: 'Canadian 50 Cent Coin', slotName: '50 CENT COIN', value: '50 CENTS', image: canadianCoinImages[4], width: 95, height: 95, x: 440, y: 452, accent: '#8b969f' },
      { name: 'Loonie', slotName: 'LOONIE', value: '1 DOLLAR', image: canadianCoinImages[5], width: 100, height: 100, x: 580, y: 452, accent: '#b49149' },
      { name: 'Toonie', slotName: 'TOONIE', value: '2 DOLLARS', image: canadianCoinImages[6], width: 100, height: 100, x: 740, y: 452, accent: '#b97543' }
    ];
  }

  if (countryId === 'JP') {
    return [
      { name: 'One Yen Coin', slotName: '1 YEN COIN', value: '1 YEN', image: oneYenImage, width: 80, height: 80, x: 365, y: 457, accent: '#8b969f' },
      { name: 'Five Yen Coin', slotName: '5 YEN COIN', value: '5 YEN', image: fiveYenImage, width: 90, height: 90, x: 500, y: 452, accent: '#b49149' },
      { name: 'Ten Yen Coin', slotName: '10 YEN COIN', value: '10 YEN', image: tenYenImage, width: 90, height: 90, x: 645, y: 452, accent: '#b97543' },
      { name: 'Fifty Yen Coin', slotName: '50 YEN COIN', value: '50 YEN', image: fiftyYenImage, width: 90, height: 90, x: 800, y: 452, accent: '#98a4ad' },
      { name: 'One Hundred Yen Coin', slotName: '100 YEN COIN', value: '100 YEN', image: oneHundredYenImage, width: 100, height: 100, x: 440, y: 452, accent: '#8799a6' },
      { name: 'Five Hundred Yen Coin', slotName: '500 YEN COIN', value: '500 YEN', image: fiveHundredYenImage, width: 100, height: 100, x: 740, y: 452, accent: '#b49149' }
    ];
  }

  return [
    { name: 'Penny', slotName: 'PENNY', value: '1 CENT', image: pennyImage, width: 80, height: 80, x: 365, y: 457, accent: '#b95d38' },
    { name: 'Nickel', slotName: 'NICKEL', value: '5 CENTS', image: nickelImage, width: 90, height: 90, x: 500, y: 452, accent: '#98a4ad' },
    { name: 'Dime', slotName: 'DIME', value: '10 CENTS', image: dimeImage, width: 70, height: 70, x: 645, y: 462, accent: '#8799a6' },
    { name: 'Quarter', slotName: 'QUARTER', value: '25 CENTS', image: quarterImage, width: 110, height: 110, x: 800, y: 442, accent: '#718494' },
    { name: '50 Cent Coin', slotName: '50 CENT COIN', value: '50 CENTS', image: fiftyCentImage, width: 100, height: 100, x: 440, y: 452, accent: '#8b969f' },
    { name: '1 Dollar Coin', slotName: '1 DOLLAR COIN', value: '1 DOLLAR', image: dollarCoinImage, width: 100, height: 100, x: 740, y: 452, accent: '#b49149' }
  ];
}

function mousePressed() {
  userStartAudio();

  if (isMusicVolumeControlAt(mouseX, mouseY)) {
    musicSliderDragging = true;
    updateMusicVolume(mouseX);
    return;
  }

  startBackgroundMusic();

  if (screen === 'tutorial') {
    if (tutorialSolved && isPointInButton(mouseX, mouseY, 500, 548, 280, 56)) {
      screen = 'home';
    } else if (
      !tutorialSolved &&
      mouseX >= tutorialCoinX &&
      mouseX <= tutorialCoinX + tutorialCoinSize &&
      mouseY >= tutorialCoinY &&
      mouseY <= tutorialCoinY + tutorialCoinSize
    ) {
      tutorialCoinDragging = true;
      tutorialDragOffsetX = mouseX - tutorialCoinX;
      tutorialDragOffsetY = mouseY - tutorialCoinY;
    }
    return;
  }

  if (screen === 'home') {
    if (isPointInButton(mouseX, mouseY, 52, 29, 160, 38)) {
      exitCoinSortingGame();
    } else if (isPointInButton(mouseX, mouseY, 1084, 29, 144, 38)) {
      resetTutorial();
      screen = 'tutorial';
    } else if (isPointInButton(mouseX, mouseY, 235, 170, 810, 115)) {
      selectedCountries = selectedCountries[0] === 'US' ? [] : ['US'];
    } else if (isPointInButton(mouseX, mouseY, 235, 300, 810, 115)) {
      selectedCountries = selectedCountries[0] === 'JP' ? [] : ['JP'];
    } else if (isPointInButton(mouseX, mouseY, 235, 430, 810, 115)) {
      selectedCountries = selectedCountries[0] === 'CA' ? [] : ['CA'];
    } else if (
      isPointInButton(mouseX, mouseY, 470, 574, 340, 58) &&
      selectedCountries.length > 0
    ) {
      loadStage(1);
    }
    return;
  }

  if (isPointInButton(mouseX, mouseY, 1098, 38, 126, 40)) {
    exitCoinSortingGame();
    return;
  }

  if (isPointInButton(mouseX, mouseY, 1000, 38, 88, 40)) {
    returnToPreviousStage();
    return;
  }

  if (screen === 'victory') {
    for (let button of getVictoryButtons()) {
      if (isPointInButton(mouseX, mouseY, button.x, 378, button.width, 58)) {
        if (button.action === 'restart') {
          loadStage(stageNumber);
        } else if (button.action === 'back') {
          loadStage(stageNumber - 1);
        } else if (stageNumber < getCountryCoinSet(selectedCountries[0] || 'US').length - 3) {
          loadStage(stageNumber + 1);
        } else {
          screen = 'endOfStages';
        }
        break;
      }
    }
    return;
  }

  if (screen === 'endOfStages') {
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

function resetTutorial() {
  tutorialCoinX = 590;
  tutorialCoinY = 255;
  tutorialCoinDragging = false;
  tutorialSolved = false;
  tutorialTryAgain = false;
}

function returnToPreviousStage() {
  if (stageNumber === 1) {
    screen = 'home';
    draggedCoin = null;
  } else {
    loadStage(stageNumber - 1);
  }
}

function mouseDragged() {
  if (musicSliderDragging) {
    updateMusicVolume(mouseX);
    return;
  }

  if (tutorialCoinDragging && screen === 'tutorial') {
    tutorialCoinX = mouseX - tutorialDragOffsetX;
    tutorialCoinY = mouseY - tutorialDragOffsetY;
    return;
  }

  if (draggedCoin && screen === 'playing') {
    draggedCoin.x = mouseX - dragOffsetX;
    draggedCoin.y = mouseY - dragOffsetY;
  }
}

function mouseMoved() {
  updateCursor();
}

function mouseReleased() {
  if (musicSliderDragging) {
    updateMusicVolume(mouseX);
    musicSliderDragging = false;
    return;
  }

  if (tutorialCoinDragging && screen === 'tutorial') {
    tutorialCoinDragging = false;
    const coinCenterX = tutorialCoinX + tutorialCoinSize / 2;
    const coinCenterY = tutorialCoinY + tutorialCoinSize / 2;
    const correctSlotX = tutorialSlotXs[0];
    const droppedInCorrectBox =
      coinCenterX >= correctSlotX &&
      coinCenterX <= correctSlotX + tutorialSlotWidth &&
      coinCenterY >= tutorialSlotY &&
      coinCenterY <= tutorialSlotY + tutorialSlotHeight;

    if (droppedInCorrectBox) {
      tutorialSolved = true;
      tutorialTryAgain = false;
      dingSound.play();
      tutorialCoinX = correctSlotX + (tutorialSlotWidth - 64) / 2;
      tutorialCoinY = tutorialSlotY + (tutorialSlotHeight - 64) / 2;
    } else {
      tutorialCoinX = 590;
      tutorialCoinY = 255;
      tutorialTryAgain = true;
    }
    return;
  }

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
    dingSound.play();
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

function drawMusicVolumeControl(x, y, controlWidth, controlHeight) {
  const trackX = x + 42;
  const trackY = y + controlHeight / 2;
  const trackWidth = controlWidth - 80;
  const knobX = trackX + trackWidth * musicVolume;

  fill('#fffefa');
  stroke('#a0b1c5');
  strokeWeight(1);
  rect(x, y, controlWidth, controlHeight, 10);
  noStroke();

  fill('#53644f');
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(9);
  text('MUSIC', x + 5, trackY);

  stroke('#c3ccd5');
  strokeWeight(4);
  line(trackX, trackY, trackX + trackWidth, trackY);
  stroke('#3571b8');
  line(trackX, trackY, knobX, trackY);

  noStroke();
  fill('#3571b8');
  ellipse(knobX, trackY, 11, 11);

  fill('#53644f');
  textAlign(RIGHT, CENTER);
  textStyle(BOLD);
  textSize(9);
  text(Math.round(musicVolume * 100) + '%', x + controlWidth - 5, trackY);
}

function isMusicVolumeControlAt(x, y) {
  const isHomeScreen = screen === 'home' || screen === 'tutorial';
  return isHomeScreen
    ? isPointInButton(x, y, 916, 29, 154, 38)
    : isPointInButton(x, y, 780, 38, 130, 40);
}

function updateMusicVolume(x) {
  const isHomeScreen = screen === 'home' || screen === 'tutorial';
  const controlX = isHomeScreen ? 916 : 780;
  const controlWidth = isHomeScreen ? 154 : 130;
  const trackX = controlX + 42;
  const trackWidth = controlWidth - 80;
  musicVolume = constrain((x - trackX) / trackWidth, 0, 1);
  backgroundMusic.setVolume(musicVolume);
}

function startBackgroundMusic() {
  backgroundMusic.setVolume(musicVolume);
  if (!backgroundMusic.isPlaying()) {
    backgroundMusic.loop();
  }
}

function stopBackgroundMusic() {
  if (backgroundMusic && backgroundMusic.isPlaying()) {
    backgroundMusic.stop();
  }
}

function exitCoinSortingGame() {
  stopBackgroundMusic();
  window.location.assign('../index.html');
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
