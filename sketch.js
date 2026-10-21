function setup() {
  createCanvas(1280, 670);
}

function draw() {
  background(130, 130, 121);
  fill(94, 158, 227);
  rect(35,0,1200,84);
  rect(35,80,1200,670-90,84);
  fill(79, 73, 73);
  rect(475,10,300,60);

  textSize(20);
  text("Hello World", 0, 0);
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
  // MAZE WALLS
  // =========================
  fill(90);
  noStroke();

  // Upper-left wall
  rect(220, 195, 90, 25);
  rect(285, 195, 25, 80);

  // Left middle wall
  rect(225, 330, 165, 25);

  // Bottom-left small wall
  rect(310, 430, 25, 85);

  // Top middle wall
  rect(455, 190, 160, 25);

  // Bottom middle wall
  rect(405, 445, 330, 25);

  // Middle-right maze walls
  rect(720, 280, 95, 25);
  rect(790, 200, 25, 105);

  rect(720, 350, 100, 25);
  rect(720, 280, 25, 95);

  // Upper-right wall
  rect(790, 200, 240, 25);

  // Small vertical right wall
  rect(930, 240, 25, 80);

  // Right middle wall
  rect(950, 360, 90, 25);

  // Bottom-right wall
  rect(700, 430, 145, 25);
  rect(820, 430, 25, 85);


  // =========================
  // EMOJI
  // =========================
  textSize(42);
  textAlign(CENTER, CENTER);
  text("🙂", 265, 472);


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
  // RESTART ICON
  // =========================
  fill(255, 0, 0);
  ellipse(932, 620, 70);

  fill(0);
  ellipse(932, 620, 50);

  // Cover part of circle to create restart shape
  fill(255, 0, 0);
  rect(932, 585, 40, 35);

  // Arrow head
  triangle(
    960, 595,
    975, 610,
    960, 620
  );
}
}