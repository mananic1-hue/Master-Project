let emojiX = 265;
let emojiY = 472;
let dragging = false;
const dragRadius = 20;
let dragPoint = null;
let walls = [];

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

  rect(220, 125, 820, 390);

  // Maze layout
  
  fill(90);
  noStroke();
  // Draws array of walls
  for (let i = 0; i < walls.length; i++) {
    rect(walls[i][0], walls[i][1], walls[i][2], walls[i][3]);
  }
if(dragging){
  wallCollision();
}
  // =========================
  // EXIT
  // =========================
  fill(255, 0, 0);
  noStroke();
  rect(930, 125, 110, 75);

  fill(0);
  textStyle(NORMAL);
  textSize(34);
  textAlign(CENTER, CENTER);
  text("Exit", 985, 162);


  // =========================
  // STARTING AREA
  // =========================
  fill(0, 255, 0);
  rect(220, 430, 90, 85);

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

  translate(135, 500);
  rotate(-0.22);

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
  // PLAY AGAIN BUTTON
  // =========================
  fill(79, 73, 73);
  noStroke();
  rect(850, 525, 165, 55, 10);

  fill(255);
  textSize(24);
  textAlign(CENTER, CENTER);
  text("Play Again", 932, 552);

// =========================
    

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
    death = collideRectCircle(walls[i][0], walls[i][1], walls[i][2], walls[i][3], emojiX, emojiY, dragRadius*2);
    if(death){
      resetPosition();
      dragging = false;
      break;
    }
  }
}


function resetPosition(){
  emojiX = 265;
  emojiY = 472;
}
function mazeLayout(){
    // =========================
  // MAZE WALLS
  // =========================
  
  // Upper-left wall
  walls.push([220, 195, 90, 25]);
  walls.push([285, 195, 25, 80]);

  // Left middle wall
  walls.push([220, 330, 190, 25]); // Edit

  // Bottom-left small wall
  walls.push([310, 430, 25, 85]);

  // Top middle wall
  walls.push([455, 190, 160, 25]);

  // Bottom middle wall
  walls.push([405, 445, 330, 25]);

  // Middle-right maze walls
  walls.push([720, 280, 95, 25]);
  walls.push([790, 200, 25, 105]);

  walls.push([720, 350, 100, 25]);
  walls.push([720, 280, 25, 95]);

  // Upper-right wall
  walls.push([790, 200, 250, 25]); // Edit

  // Small vertical right wall
  walls.push([930, 240, 25, 80]);

  // Right middle wall
  walls.push([920, 360, 90, 25]);

  // Bottom-right wall
  walls.push([700, 430, 145, 25]);
  walls.push([820, 430, 25, 85]);

}