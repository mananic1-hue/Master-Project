function preload() {
  pennyImage = loadImage('images/1 cent.png');
  nickelImage = loadImage('images/nickel.png');
  dimeImage = loadImage('images/dime.png');
  quarterImage = loadImage('images/quarter.png');

  // =============================
  // coin location && size
  // =============================
  pennySize = [730, 250, 80, 80]; // x, y, width, height
  nickelSize = [730, 350, 90, 90];
  dimeSize = [850, 250, 70, 70];
  quarterSize = [850, 350, 110, 110];

  // =============================
  // dragging variables
  // =============================
  pennyDragging = false; //Is the object being dragged?
  nickelDragging = false;
  dimeDragging = false;
  quarterDragging = false;
  offsetX = 0; // Mouseclick offset X
  offsetY = 0; // Mouseclick offset Y

}


function setup() {
  createCanvas(1280, 670);
  
}

function draw() {
  background(130,130,121); // Background color
  fill(94, 158, 227); // Header color
  rect(35,0,1200,84); // Header rectangle
  rect(35,84,1200,670-84,84); // Main body rectangle
  fill(79,73,73); // Title background color
  rect(475,10,300,60); // Title background rectangle
  rect(1000, 200, 170, 50); // Progress title rectangle
  fill(255,0,0); //Progress bar color
  rect(1000, 270, 170 ,20, 10); //Progress bar

  image(pennyImage, pennySize[0], pennySize[1], pennySize[2], pennySize[3]); // (x, y, width height)
  image(nickelImage, nickelSize[0], nickelSize[1], nickelSize[2], nickelSize[3]);
  image(dimeImage, dimeSize[0], dimeSize[1], dimeSize[2], dimeSize[3]);
  image(quarterImage, quarterSize[0], quarterSize[1], quarterSize[2], quarterSize[3]);

  // =============================
  // TITLE
  // =============================
  textFont('Comic Sans Ms');
  textSize(35);
  fill(255,255,255);
  text('Sorting Coins', 510, 55);
  textSize(25);
  text('Progress', 1035, 235);

}

  function mousePressed() {
    //Did I click the penny?

  if (
    mouseX >= pennySize[0] && 
    mouseX <= pennySize[0] + pennySize[2] && 
    mouseY >= pennySize[1] && 
    mouseY <= pennySize[1] + pennySize[3]
  ) {
    pennyDragging = true;

    //This is supposed to remember where the penny was clicked
    offsetX = mouseX - pennySize[0];
    offsetY = mouseY - pennySize[1];
  } else if (
    mouseX >= nickelSize[0] && 
    mouseX <= nickelSize[0] + nickelSize[2] && 
    mouseY >= nickelSize[1] && 
    mouseY <= nickelSize[1] + nickelSize[3]
  ) {
    nickelDragging = true;

    //This is supposed to remember where the nickel was clicked
    offsetX = mouseX - nickelSize[0];
    offsetY = mouseY - nickelSize[1];
  } else if (
    mouseX >= dimeSize[0] && 
    mouseX <= dimeSize[0] + dimeSize[2] && 
    mouseY >= dimeSize[1] && 
    mouseY <= dimeSize[1] + dimeSize[3]
  ) {
    dimeDragging = true;

    //This is supposed to remember where the dime was clicked
    offsetX = mouseX - dimeSize[0];
    offsetY = mouseY - dimeSize[1];
  } else if (
    mouseX >= quarterSize[0] && 
    mouseX <= quarterSize[0] + quarterSize[2] && 
    mouseY >= quarterSize[1] && 
    mouseY <= quarterSize[1] + quarterSize[3]
  ) {
    quarterDragging = true;

    //This is supposed to remember where the quarter was clicked
    offsetX = mouseX - quarterSize[0];
    offsetY = mouseY - quarterSize[1];
  }
}

  function mouseDragged() {
    // Move the penny while dragging with mouse
    if (pennyDragging) {
      pennySize[0] = mouseX - offsetX;
      pennySize[1] = mouseY - offsetY;
    }
    if (nickelDragging) {
      nickelSize[0] = mouseX - offsetX;
      nickelSize[1] = mouseY - offsetY;
    }
    if (dimeDragging) {
      dimeSize[0] = mouseX - offsetX;
      dimeSize[1] = mouseY - offsetY;
    }
    if (quarterDragging) {
      quarterSize[0] = mouseX - offsetX;
      quarterSize[1] = mouseY - offsetY;
    }
  }

  function mouseReleased() {
    //Stop dragging the penny 
    pennyDragging = false;
    nickelDragging = false;
    dimeDragging = false;
    quarterDragging = false;
  }