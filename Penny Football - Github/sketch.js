let pennies = [];
let state = 'flip'; // flip, play, touchdown
let turn = 'player';
let shooter = null;
let moving = false;
let passed = false;
let aiming = false;
let cpuTimer = 0;
let flipResult = '';
let flipTimer = 0;
let scorer = '';
let message = '';
const R = 12;
let sandPatches = [];
let turnsUntilSand = 0;
let fastForward = false;
const FF_SPEED = 5; // how many times faster the computer plays

function setup() {
  createCanvas(1280, 670).parent('game-frame');
  setFormation('player');
  makeSand();
}

function draw() {
  background(130, 130, 121);
  translate(240, 110); // center the 800x450 table
  drawTable();
  drawSand();
  for (let p of pennies) drawPenny(p);

  if (state === 'flip') drawFlip();
  if (state === 'play') {
    let steps = (turn === 'cpu' && fastForward) ? FF_SPEED : 1;
    for (let i = 0; i < steps && state === 'play'; i++) {
      updatePlay();
    }
    drawPlay();
    drawProgressMeter();
  }
  if (state === 'touchdown') drawTouchdown();
}

function makeSand() {
  sandPatches = [];
  let count = floor(random(2, 5)); // 2 to 4 patches
  while (sandPatches.length < count) {
    let patch = { x: random(170, 630), y: random(100, 380), r: random(35, 60) };
    // keep sand away from the starting pennies
    if (dist(patch.x, patch.y, 400, 240) > patch.r + 90) sandPatches.push(patch);
  }
  turnsUntilSand = floor(random(2, 6)); // 2 to 5 turns
}

function drawSand() {
  push();
  noStroke();
  fill(214, 188, 130);
  for (let s of sandPatches) circle(s.x, s.y, s.r * 2);
  pop();
}

function onSand(p) {
  for (let s of sandPatches) {
    if (dist(p.x, p.y, s.x, s.y) < s.r) return true;
  }
  return false;
}

function drawTable() {
  stroke(0);
  strokeWeight(1);
  fill(120, 80, 45);
  rect(0, 0, 800, 450);
  fill(40, 140, 60);
  rect(40, 60, 720, 360);
  fill(25, 105, 45);
  rect(40, 60, 70, 360);
  rect(690, 60, 70, 360);
}

function drawPenny(p) {
  push();
  if (turn === 'player') fill(40, 110, 220);
  else fill(215, 55, 50);
  if (state === 'play' && !moving && p === rearPenny()) {
    stroke(255, 215, 0);
    strokeWeight(3);
  } else {
    stroke(30);
    strokeWeight(2);
  }
  circle(p.x, p.y, R * 2);
  pop();
}

function setFormation(side) {
  let dir = side === 'player' ? 1 : -1;
  pennies = [
    { x: 400 - 40 * dir, y: 240 }, // back penny
    { x: 400 + 20 * dir, y: 210 }, // top front penny
    { x: 400 + 20 * dir, y: 270 }  // bottom front penny
  ];
}

function rearPenny() {
  let rear = pennies[0];
  for (let p of pennies) {
    if (turn === 'player' && p.x < rear.x) rear = p;
    if (turn === 'cpu' && p.x > rear.x) rear = p;
  }
  return rear;
}

function otherPennies(p) {
  return pennies.filter(q => q !== p);
}

function lineSide(a, b, p) {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

function flick(p, vx, vy) {
  shooter = p;
  shooter.vx = vx;
  shooter.vy = vy;
  moving = true;
  passed = false;
  message = '';
}

function updatePlay() {
  if (moving) {
    moveShooter();
  } else if (turn === 'cpu') {
    cpuTimer--;
    if (cpuTimer <= 0) cpuShot();
  }
}

function moveShooter() {
  let others = otherPennies(shooter);
  let a = others[0];
  let b = others[1];
  let before = lineSide(a, b, shooter);

  shooter.x += shooter.vx;
  shooter.y += shooter.vy;
  let friction = onSand(shooter) ? 0.93 : 0.98;
  shooter.vx *= friction;
  shooter.vy *= friction;

  let after = lineSide(a, b, shooter);
  if (before * after < 0) {
    let t = ((shooter.x - a.x) * (b.x - a.x) + (shooter.y - a.y) * (b.y - a.y)) / (dist(a.x, a.y, b.x, b.y) ** 2);
    if (t > 0 && t < 1) passed = true;
  }

  for (let q of others) {
    if (dist(shooter.x, shooter.y, q.x, q.y) < R * 2) {
      turnover('Hit another penny!');
      return;
    }
  }
  if (shooter.x < 40 || shooter.x > 760 || shooter.y < 60 || shooter.y > 420) {
    turnover('Out of bounds!');
    return;
  }

  if (dist(0, 0, shooter.vx, shooter.vy) < 0.1) {
    moving = false;
    if (!passed) {
      turnover('Missed the gap!');
    } else if ((turn === 'player' && shooter.x > 690) || (turn === 'cpu' && shooter.x < 110)) {
      scorer = turn;
      state = 'touchdown';
    } else {
      message = 'Clean pass! Go again.';
      cpuTimer = random(40, 90);
    }
  }
}

function turnover(reason) {
  moving = false;
  turn = turn === 'player' ? 'cpu' : 'player';
  turnsUntilSand--;
  if (turnsUntilSand <= 0) makeSand();
  setFormation(turn);
  message = reason + ' Turnover.';
  cpuTimer = random(70,120);
}

function cpuShot() {
  let p = rearPenny();
  let others = otherPennies(p);
  let midX = (others[0].x + others[1].x) / 2;
  let midY = (others[0].y + others[1].y) / 2;
  let d = dist(p.x, p.y, midX, midY);
  let angle = atan2(midY - p.y, midX - p.x) + random(-0.06, 0.06);
  let speed = (d + 70) / 50; // friction 0.98 means travel = speed * 50
  flick(p, cos(angle) * speed, sin(angle) * speed);
}

function drawPlay() {
  push();
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(22);
  text(turn === 'player' ? 'Your turn: drag back from the gold penny and release' : 'Computer turn', 400, 25);
  textSize(18);
  text(message, 400, 440);
  pop();

  if (aiming) {
    let p = rearPenny();
    stroke(255);
    strokeWeight(2);
    line(p.x, p.y, mouseX - 240, mouseY - 110);
  }

  if (turn === 'cpu') {
    drawButton(fastForward ? 'Speed: 5x' : 'Speed: 1x', 640, 8, 140, 44);
  }
}

function touchdownProgress() {
  // find the penny closest to the end zone
  let lead = pennies[0].x;
  for (let p of pennies) {
    if (turn === 'player' && p.x > lead) lead = p.x;
    if (turn === 'cpu' && p.x < lead) lead = p.x;
  }
  // 0 at the starting formation, 1 at the end zone line
  let progress = turn === 'player' ? map(lead, 420, 690, 0, 1) : map(lead, 380, 110, 0, 1);
  return constrain(progress, 0, 1);
}

function drawProgressMeter() {
  let progress = touchdownProgress();
  let barX = 40;
  let barY = 470;
  let barW = 720;
  let barH = 22;
  let center = barX + barW / 2;
  let fillW = (barW / 2) * progress;

  push();
  // empty track
  stroke(30);
  strokeWeight(2);
  fill(60);
  rect(barX, barY, barW, barH, 6);

  // fill grows out from midfield toward the end zone being attacked
  noStroke();
  let markerX;
  if (turn === 'player') {
    fill(40, 110, 220);
    rect(center, barY, fillW, barH);
    markerX = center + fillW;
  } else {
    fill(215, 55, 50);
    rect(center - fillW, barY, fillW, barH);
    markerX = center - fillW;
  }

  // midfield line
  stroke(255);
  strokeWeight(2);
  line(center, barY - 4, center, barY + barH + 4);

  // marker showing the lead penny's advance
  stroke(30);
  fill(255, 215, 0);
  circle(markerX, barY + barH / 2, barH + 6);

  // label
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(18);
  let who = turn === 'player' ? 'You' : 'Computer';
  text(who + ': ' + round(progress * 100) + '% to touchdown', center, barY + barH + 24);
  pop();
}

function drawButton(label, x, y, w, h) {
  push();
  stroke(30);
  fill(225);
  rect(x, y, w, h, 12);
  noStroke();
  fill(20);
  textAlign(CENTER, CENTER);
  textSize(22);
  text(label, x + w / 2, y + h / 2);
  pop();
}

function overButton(x, y, w, h) {
  let mx = mouseX - 240;
  let my = mouseY - 110;
  return mx > x && mx < x + w && my > y && my < y + h;
}

function drawFlip() {
  push();
  noStroke();
  fill(0, 0, 0, 170);
  rect(-240, -110, 1280, 670);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(40);
  text('Coin Flip', 400, 110);
  fill(184, 115, 51);
  circle(400, 190, 80);
  pop();

  if (flipResult === '') {
    push();
    noStroke();
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(22);
    text('Call it:', 400, 260);
    pop();
    drawButton('Heads', 260, 290, 130, 50);
    drawButton('Tails', 410, 290, 130, 50);
  } else {
    push();
    noStroke();
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(26);
    text(flipResult + '! ' + (turn === 'player' ? 'You go first.' : 'Computer goes first.'), 400, 290);
    pop();
    flipTimer--;
    if (flipTimer <= 0) {
      setFormation(turn);
      message = '';
      cpuTimer = random(50,90);
      state = 'play';
    }
  }
}

function callFlip(call) {
  flipResult = random() < 0.5 ? 'Heads' : 'Tails';
  turn = flipResult === call ? 'player' : 'cpu';
  flipTimer = 120;
}

function drawTouchdown() {
  push();
  noStroke();
  fill(0, 0, 0, 170);
  rect(-240, -110, 1280, 670);
  fill(255, 215, 0);
  textAlign(CENTER, CENTER);
  textSize(64);
  text('TOUCHDOWN!', 400, 170);
  fill(255);
  textSize(28);
  text(scorer === 'player' ? 'You scored!' : 'The computer scored!', 400, 235);
  pop();
  drawButton('Play Again', 310, 285, 180, 55);
}

function mousePressed() {
  if (state === 'play' && turn === 'cpu' && overButton(640, 8, 140, 44)) {
    fastForward = !fastForward;
    return;
  }
  if (state === 'flip' && flipResult === '') {
    if (overButton(260, 290, 130, 50)) callFlip('Heads');
    if (overButton(410, 290, 130, 50)) callFlip('Tails');
  } else if (state === 'play' && turn === 'player' && !moving) {
    let p = rearPenny();
    if (dist(mouseX - 240, mouseY - 110, p.x, p.y) < R + 8) aiming = true;
  } else if (state === 'touchdown' && overButton(310, 285, 180, 55)) {
    flipResult = '';
    message = '';
    state = 'flip';
    setFormation('player');
  }
}

function mouseReleased() {
  if (!aiming) return;
  aiming = false;
  let p = rearPenny();
  let vx = (p.x - (mouseX - 240)) * 0.06;
  let vy = (p.y - (mouseY - 110)) * 0.06;
  let speed = dist(0, 0, vx, vy);
  if (speed < 0.5) return; // too small a drag: cancel
  if (speed > 10) {
    vx = vx / speed * 10;
    vy = vy / speed * 10;
  }
  flick(p, vx, vy);
}
// things to add more randomness on computer turns and computer speed-up options as well as a first down system or progress meter 

//To really switch the field, I can treat it like Retro Bowl and add scaling within my game 

//Another implementation could be a start screen with my difficulty mapping inside of it 