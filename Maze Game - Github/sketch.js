let emojiX = 160;
let emojiY = 485;
let dragging = false;
const dragRadius = 20;
let dragPoint = null;
let walls = [];
let deathCounter = 0;
let firstDrag = false;
let death = false;
let exit = false;
let progress = 0;
let deathSoundPlayed = false;
let victorySoundPlayed = false;
let deathSound;
let victorySound;
let gameStarted = false;
let page = "game";
let Background;

function preload() {
  deathSound = loadSound("assets/Death.wav");
  victorySound = loadSound("assets/Victory.mp3");
  Background = loadSound("assets/Background.mp3");
}
function setup() {
  createCanvas(1280, 670).parent("game-frame");
  mazeLayout();
  Background.setVolume(0.25);
  
}

function draw() {
   if (page === "info") {
    infoScreen();
    return;
  }
  
   background(232, 240, 248);

  drawHeader();

  // =========================
  // MAIN BLUE BACKGROUND
  // =========================
  fill(244, 248, 252);
  stroke(210, 220, 230);
  strokeWeight(1);

  

  // Main rounded game area
  rect(35, 95, 1200, 570, 20);


  // =========================
  // TITLE
  // =========================
  fill(79, 73, 73);
  noStroke();
  rect(380, 15, 300, 60, 10);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(32);
  textStyle(BOLD);
  text("Maze Game", 530, 45);

  // =========================
  // MAZE BACKGROUND
  // =========================
  fill("#D6EAF8");
  stroke(90);        
  strokeWeight(3);
  rect(115, 140, 830, 390);
  noStroke();

stroke(130);       
strokeWeight(2);
fill(255, 255, 255, 35);
for (let x = 130; x < 940; x += 20) {
  for (let y = 155; y < 520; y += 20) {
    circle(x, y, 2);
  }
}

  // Maze layout
  
  fill(90);
  noStroke();
  // Draws array of walls
  drawingContext.shadowColor = "rgba(0, 0, 0, 0.12)";
  drawingContext.shadowBlur = 3;
  drawingContext.shadowOffsetX = 2;
  drawingContext.shadowOffsetY = 2;

  for (let i = 0; i < walls.length; i++) {
    rect(walls[i][0], walls[i][1], walls[i][2], walls[i][3]);
  }

  drawingContext.shadowColor = "transparent";
  drawingContext.shadowBlur = 0;
  drawingContext.shadowOffsetX = 0;
  drawingContext.shadowOffsetY = 0;
  
  fill(90);
  for (let i = 0; i < walls.length; i++) {
    rect(walls[i][0], walls[i][1], walls[i][2], walls[i][3]);
  }
  // =========================
  // EXIT
  // =========================
  // GOAL
fill(0, 200, 0);
stroke(0, 255, 0);
strokeWeight(3);

rect(836.5, 141.5, 107, 72);

  fill(0);
  textStyle(NORMAL);
  textSize(34);
  textAlign(CENTER, CENTER);
  text("Goal", 890, 177);


  // =========================
  // STARTING AREA
  // =========================
 // STARTING AREA
fill(200, 0, 0);
stroke(255, 0, 0);
strokeWeight(3);

rect(116.5, 441.5, 87, 87);

noStroke();

  
  if(dragging){
  firstDrag = true;
  wallCollision();
  }

  if(!firstDrag){
   push();

  translate(150, 425);
  rotate(-0.18);

  fill(70);
  noStroke();
  rect(-75, -22, 155, 45);

  fill(255, 0, 255);
  textSize(19);
  textStyle(NORMAL);
  textAlign(CENTER, CENTER);
  text("Drag the emoji", 0, 0);
  
  pop();
  
  }
  
  // =========================
  // EMOJI
  // =========================
  if(death){
    textSize(42);
    textAlign(CENTER, CENTER);
    text("😵", emojiX, emojiY);
    if(!deathSoundPlayed){
      deathSound.play();
      deathSoundPlayed = true;
    }
    lossScreen();
  }
  else{
    textSize(42);
    textAlign(CENTER, CENTER);
    text("🙂", emojiX, emojiY);
  }



// =========================
// PROGRESS
// =========================

// Progress title background
fill(90);
noStroke();
rect(1005, 150, 130, 45);

fill(255);
textSize(25);
textAlign(CENTER, CENTER);
text("Progress", 1070, 172);


// Progress bar background
fill(0, 120, 220);
stroke(70);
strokeWeight(2);
rect(965, 205, 230, 25, 5);


// Progress bar red portion
progressBar();
    
// =========================
// DEATH COUNTER
// =========================

// "Deaths" box
fill(90);
noStroke();
rect(1020, 290, 105, 45);

fill(255);
textSize(25);
textAlign(CENTER, CENTER);
text("Deaths", 1072, 312);


// Number box
fill(90);
rect(1040, 350, 65, 45);

fill(255);
textSize(25);
text("# " + deathCounter, 1072, 372);

// Victory logic
if(exit){
  victoryScreen();
  if(!victorySoundPlayed){
    victorySound.play();
    victorySoundPlayed = true;
  }
}
if(!gameStarted){
  startScreen();
}

fill(90);
stroke(0, 255, 0);          
strokeWeight(3);     
rect(1025, 550, 100, 50);
noStroke();

fill(0, 255, 0);
textAlign(CENTER, CENTER);
textSize(27);
text("Info", 1075, 575);
}

function mouseInCircle(radius) {
  // Check how far the mouse is from the emoji
  let d = dist(mouseX, mouseY, emojiX, emojiY);
  return d < radius;
  // Only start dragging if we clicked the emoji
 
}

  function mousePressed() {

  // =========================
  // HOME BUTTON
  // =========================
  if (
    mouseX >= 1135 &&
    mouseX <= 1210 &&
    mouseY >= 8 &&
    mouseY <= 78
  ) {
    gameStarted = false;
    death = false;
    exit = false;
    dragging = false;
    deathCounter = 0;
    deathSoundPlayed = false;
    victorySoundPlayed = false;
    resetPosition();
    return;
  }

  if (
    mouseX >= 1025 &&
    mouseX <= 1125 &&
    mouseY >= 550 &&
    mouseY <= 600
  ) {
    page = "info";
    return;
  }
  // =========================
  // BACK BUTTON - INFO SCREEN
  // =========================
  if (
    page === "info" &&
    mouseX >= 75 &&
    mouseX <= 175 &&
    mouseY >= 550 &&
    mouseY <= 600
  ) {
    page = "game";
    return;
  }
  // Your existing code continues below
  if (death){
    let d = dist(mouseX, mouseY, 520, 410);
    if (d < 36) {
      death = false; 
      deathSoundPlayed = false;
      resetPosition(); 
    }
    return;
  }

  if (death){
    let d = dist(mouseX, mouseY, 520, 410);
    if (d < 36) {
      death = false; 
      deathSoundPlayed = false;
      resetPosition(); 
      
    }
    return;
  }

 if(exit){
    let d = dist(mouseX, mouseY, 530, 615);
    if (d < 27.5) {
      exit = false; 
      resetPosition(); 
      deathCounter = 0;
      victorySoundPlayed = false;
  }

  return;
}

if(!gameStarted) {
    let d = dist(mouseX, mouseY, 525, 350);
    if (d < 90) {
      gameStarted = true;
    }

    if (!Background.isPlaying()) {
      Background.loop();
    }
  
    return;
}

  if (mouseInCircle(dragRadius)) {
    dragging = true;
  }
} 
function mouseDragged() {
  if (dragging) {
    emojiX = mouseX;
    emojiY = mouseY;

  }
}

function mouseReleased() {
  dragging = false;
}

function wallCollision() {

  // Check walls first
  for (let i = 0; i < walls.length; i++) {

    if (
      collideRectCircle(
        walls[i][0],
        walls[i][1],
        walls[i][2],
        walls[i][3],
        emojiX,
        emojiY,
        dragRadius * 2
      ) ||
      emojiX - dragRadius < 115 ||
      emojiX + dragRadius > 945 ||
      emojiY - dragRadius < 140 ||
      emojiY + dragRadius > 530
    ) {

      // Player died
      death = true;
      exit = false;
      dragging = false;
      deathCounter++;

      return; // IMPORTANT: stop checking immediately
    }
  }

  // Only check goal if player did NOT die
  if (
    collideRectCircle(
      835,
      140,
      110,
      75,
      emojiX,
      emojiY,
      dragRadius * 2
    )
  ) {
    exit = true;
    death = false;
    dragging = false;

    return;
  }
}

function lossScreen(){
  // =========================
// TRY AGAIN BOX
// =========================
fill(0);                  // Black background
stroke(0, 255, 0);        // Green border
strokeWeight(3);
rect(435, 280, 170, 58);

fill(0, 255, 0);          // Green text
noStroke();
textAlign(CENTER, CENTER);
textSize(34);
textStyle(NORMAL);
text("Try Again", 520, 310);


// =========================
// RESTART BUTTON
// =========================

// Black circular button with red border
fill(0);
stroke(255, 0, 0);
strokeWeight(9);
circle(520, 410, 72);

// Restart icon
push();
noStroke();
fill(255, 0, 0);
textAlign(CENTER, CENTER);
textSize(58);
textStyle(BOLD);
translate(517, 407);
rotate(65);
text("↻", 0, 0);
pop();
}
function victoryScreen(){
  
  progress = 8;
  // =========================
  // VICTORY BOX
  // =========================
  fill(0);
  stroke(80);
  strokeWeight(2);
  rect(280, 190, 500, 150);

  fill(0, 255, 0);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(70);
  textStyle(NORMAL);
  text("Victory!", 530, 265);


  // =========================
  // RESULTS BOX
  // =========================
  fill(0);
  stroke(80);
  strokeWeight(2);
  rect(330, 360, 400, 130);

  fill(0, 255, 0);
  noStroke();
  textAlign(CENTER, CENTER);

  textSize(26);
  text("Deaths: " + deathCounter, 530, 405);

  textSize(25);
  text("Nice!", 530, 445);


  // =========================
  // PLAY AGAIN BOX
  // =========================
  fill(90);
  noStroke();
  rect(445, 532, 170, 50, 10);

  fill(255);
  textSize(28);
  textAlign(CENTER, CENTER);
  text("Play Again", 530, 557);


  // =========================
  // RESTART BUTTON
  // =========================
  fill(0);
  stroke(255, 0, 0);
  strokeWeight(9);
  circle(530, 615, 55);


  // =========================
  // RESTART SYMBOL
  // =========================
  push();

  translate(527, 615);
  rotate(65);

  fill(255, 0, 0);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(50);
  text("↻", 0, 0);

  pop();
}

function resetPosition(){
  emojiX = 160;
  emojiY = 485;
  progress = 0;
}

function progressBar(){
  

  switch(progress){
    case 1:
      fill(200, 0, 0);
      noStroke();
      rect(965, 205, 28, 25, 5);
      break;
    case 2:
      fill(200, 0, 0);
      noStroke();
      rect(965, 205, 56, 25, 5);
      break;
    case 3:
      fill(200, 0, 0);
      noStroke();
      rect(965, 205, 84, 25, 5);
      break;
    case 4:
      fill(200, 0, 0);
      noStroke();
      rect(965, 205, 112, 25, 5);
      break;
    case 5:
      fill(200, 0, 0);
      noStroke();
      rect(965, 205, 140, 25, 5);
      break;
    case 6:
      fill(200, 0, 0);
      noStroke();
      rect(965, 205, 168, 25, 5);
      break;
    case 7:
      fill(200, 0, 0);
      noStroke();
      rect(965, 205, 196, 25, 5);
      break;
    case 8:
      fill(200, 0, 0);
      noStroke();
      rect(965, 205, 230, 25, 5);
      break;

  }
  // CHECKPOINT 1
  // After leaving the starting area
  if(collideRectCircle(205, 375, 100, 65, emojiX, emojiY, dragRadius*2)){
    progress = 1;
  }

  // CHECKPOINT 2
  // Left-middle passage
  if(collideRectCircle(285, 295, 110, 55, emojiX, emojiY, dragRadius*2)){
   progress = 2;
  }
  // CHECKPOINT 6
    // Above the top-middle horizontal wall
    if(collideRectCircle(350, 140, 165, 75, emojiX, emojiY, dragRadius*2)){
      progress = 3;
    }
  // CHECKPOINT 3
  // Middle passage
  if(collideRectCircle(515, 300, 115, 70, emojiX, emojiY, dragRadius*2)){
    progress = 4;
  } 

  // CHECKPOINT 4
  // Lower-right passage
  if(collideRectCircle(630, 375, 105, 65, emojiX, emojiY, dragRadius*2)){
    progress = 5;
  }
// CHECKPOINT 7
  // Bottom-right area
  if(collideRectCircle(860, 430, 85, 100, emojiX, emojiY, dragRadius*2)){
    progress = 6;
  }
  
  // CHECKPOINT 5
  // Final passage toward Exit
  if(collideRectCircle(735, 240, 100, 110, emojiX, emojiY, dragRadius*2)){
    progress = 7;
  }

  
}

function startScreen(){

  // Play button circle
  fill(180);
  stroke(100);
  strokeWeight(2);
  circle(525, 350, 180);

  // Play symbol
  fill(255);
  stroke(100);
  strokeWeight(1);

  triangle(
    500, 305,  // top-left
    500, 395,  // bottom-left
    565, 350   // right point
  );
}
function mazeLayout() {

  // =========================
  // MAZE WALLS
  // =========================

  // Upper-left corner
  walls.push([115, 215, 90, 25]);
  walls.push([180, 215, 25, 80]);

  // Left middle
  walls.push([115, 350, 170, 25]);

  // Bottom-left vertical
  walls.push([205, 440, 25, 90]);


  // =========================
  // TOP MIDDLE
  // =========================

  walls.push([350, 215, 165, 25]);

  // Long vertical wall
  walls.push([490, 215, 25, 240]);

  // Middle branch
  walls.push([395, 295, 120, 25]);

  // Vertical branch
  walls.push([395, 295, 25, 80]);


  // =========================
  // BOTTOM
  // =========================

  walls.push([305, 440, 345, 25]);

  // Additional bottom horizontal
  walls.push([615, 440, 145, 25]);

  // Bottom-right vertical
  walls.push([735, 440, 25, 90]);

  // Middle-right L-shaped wall
  walls.push([710, 325, 25, 50]);   // vertical part
  walls.push([710, 350, 70, 25]);  // horizontal part
  // =========================
  // RIGHT MIDDLE
  // =========================

  // Upper-right vertical
  walls.push([710, 215, 25, 105]);

  // Upper-right horizontal
  walls.push([835, 215, 110, 25]);

  // Middle horizontal
  walls.push([630, 300, 105, 25]);

  // Middle vertical
  walls.push([630, 300, 25, 75]);

 
  // =========================
  // SMALL RIGHT WALLS
  // =========================

  walls.push([840, 350, 25, 80]);

  walls.push([780, 350, 70, 25]);

  // Upper Right wall near exit
  walls.push([710, 140, 25, 75]);

}

function drawHeader() {
  let x = 5;
  let y = 5;
  let w = 1265;
  let h = 80;

  // Gradient
  for (let i = 0; i < w; i++) {
    let amount = i / w;

    let leftColor = color(210, 225, 243);
    let rightColor = color(140, 180, 225);

    let c = lerpColor(leftColor, rightColor, amount);

    stroke(c);
    line(x + i, y, x + i, y + h);
  }

  // Border
  noFill();
  stroke(50);
  strokeWeight(2);
  rect(x, y, w, h);
}

function infoScreen() {
  background(232, 240, 248);

  // =========================
  // HEADER
  // =========================
  drawHeader();

  // =========================
  // TITLE
  // =========================
  fill(79, 73, 73);
  noStroke();
  rect(475, 95, 300, 60);

  fill(255);
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(32);
  text("Information", 625, 125);


  // =====================================
  // LEFT BOX - HOW TO PLAY
  // =====================================
  fill(90);
  noStroke();
  rect(120, 200, 480, 300, 10);

  // Left title
  fill(100, 200, 230);
  textSize(30);
  text("How to Play", 360, 245);

  // Instructions
  fill(255);
  textSize(21);
  text("Drag the emoji through the maze.", 360, 305);
  text("Avoid touching the walls.", 360, 355);
  text("Reach the red exit to win!", 360, 405);


  // =====================================
  // RIGHT BOX - WHAT THIS PRACTICES
  // =====================================
  fill(90);
  noStroke();
  rect(650, 200, 480, 300, 10);

  // Right title
  fill(100, 200, 230);
  textSize(30);
  text("Stroke Rehabilitation", 890, 245);

  fill(255);
  textSize(21);
  textAlign(LEFT, CENTER);

  // Heading
  text("Works:", 700, 305);

  // List underneath
  text("• Hand-Eye Coordination", 740, 345);
  text("• Fine Motor Control", 740, 385);
  text("• Spatial Awareness", 740, 425);



  // =========================
  // BACK BUTTON
  // =========================
  fill(90);
  stroke(0, 255, 0);          
  strokeWeight(3);     
  rect(75, 570, 100, 50);
  noStroke();

  fill(0, 255, 0);
  textSize(27);
  text("Back", 95, 595);
}

