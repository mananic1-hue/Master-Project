let emojiX = 160;
let emojiY = 485;
let dragging = false;
const dragRadius = 20;
let dragPoint = null;
let walls = [];
let deathCounter = 0;
let firstDrag = false;

function setup() {
  createCanvas(1280, 670);
  mazeLayout();
  
}

function draw() {
  background(130, 130, 121);

  // =========================
  // MAIN BLUE BACKGROUND
  // =========================
  fill(94, 158, 227);
  stroke(70);
  strokeWeight(1);

  // Top header
  rect(35, 0, 1200, 84);

  // Main rounded game area
  rect(35, 80, 1200, 570, 84);


  // =========================
  // TITLE
  // =========================
  fill(79, 73, 73);
  noStroke();
  rect(475, 10, 300, 60, 10);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(32);
  textStyle(BOLD);
  text("Maze Game", 625, 40);


  // =========================
  // HOME BUTTON
  // =========================
  fill(150, 195, 230);
  stroke(0);
  strokeWeight(2);
  rect(1135, 8, 75, 70);

  // Roof
  fill(150, 195, 230);
  triangle(
    1147, 45,
    1172, 20,
    1197, 45
  );

  // House
  rect(1153, 45, 38, 28);

  // Door
  fill(150, 195, 230);
  rect(1167, 58, 10, 15);


  // =========================
  // MAZE BACKGROUND
  // =========================
  fill(255);
  stroke(100);
  strokeWeight(1);

  rect(115, 140, 830, 390);

  // Maze layout
  
  fill(90);
  noStroke();
  // Draws array of walls
  for (let i = 0; i < walls.length; i++) {
    rect(walls[i][0], walls[i][1], walls[i][2], walls[i][3]);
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
if(dragging){
  firstDrag = true;
  wallCollision();
}
  // =========================
  // EXIT
  // =========================
  fill(255, 0, 0);
  noStroke();
  rect(835, 140, 110, 75);

  fill(0);
  textStyle(NORMAL);
  textSize(34);
  textAlign(CENTER, CENTER);
  text("Exit", 890, 177);


  // =========================
  // STARTING AREA
  // =========================
  fill(0, 255, 0);
  rect(115, 440, 90, 90);

  // =========================
  // EMOJI
  // =========================
  textSize(42);
  textAlign(CENTER, CENTER);
  text("🙂", emojiX, emojiY);


  // =========================
  // INSTRUCTION
  // =========================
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
fill(200, 0, 0);
noStroke();
rect(965, 205, 90, 25, 5);
    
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
// DRAGGING LOGIC

}

function mouseInCircle(radius) {
  // Check how far the mouse is from the emoji
  let d = dist(mouseX, mouseY, emojiX, emojiY);
  return d < radius;
  // Only start dragging if we clicked the emoji
 
}
function mousePressed() {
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

function wallCollision(){
  let death = false;

  for (let i = 0; i < walls.length; i++) {
    if(collideRectCircle(walls[i][0], walls[i][1], walls[i][2], walls[i][3], emojiX, emojiY, dragRadius*2) || emojiX - dragRadius < 115 || emojiX + dragRadius > 945 || emojiY - dragRadius < 140 || emojiY + dragRadius > 530){
      death = true;
    }
    if(death){
      resetPosition();
      dragging = false;
      break;
    }
  }
}


function resetPosition(){
  emojiX = 160;
  emojiY = 485;
  deathCounter++;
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

  walls.push([355, 205, 165, 25]);

  // Long vertical wall
  walls.push([490, 205, 25, 255]);

  // Middle branch
  walls.push([395, 295, 120, 25]);

  // Vertical branch
  walls.push([395, 295, 25, 105]);


  // =========================
  // BOTTOM
  // =========================

  walls.push([305, 455, 345, 25]);

  // Additional bottom horizontal
  walls.push([615, 440, 145, 25]);

  // Bottom-right vertical
  walls.push([735, 440, 25, 90]);


  // =========================
  // RIGHT MIDDLE
  // =========================

  // Upper-right vertical
  walls.push([710, 215, 25, 105]);

  // Upper-right horizontal
  walls.push([710, 215, 235, 25]);

  // Middle horizontal
  walls.push([630, 300, 105, 25]);

  // Middle vertical
  walls.push([630, 300, 25, 105]);

  // Lower middle horizontal
  walls.push([630, 380, 100, 25]);


  // =========================
  // SMALL RIGHT WALLS
  // =========================

  walls.push([850, 255, 25, 80]);

  walls.push([865, 380, 80, 25]);
}