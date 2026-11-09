let wins = 0;
let losses = 0;

let pennyInSlot = false;
let nickelInSlot = false;
let dimeInSlot = false;
let quarterInSlot = false;

let pennyCorrect = false;
let nickelCorrect = false;
let dimeCorrect = false;
let quarterCorrect = false;

let pennyDragging = false;
let nickelDragging = false;
let dimeDragging = false;
let quarterDragging = false;

let offsetX = 0;
let offsetY = 0;

function preload() {

  // =============================
  // coin images
  // =============================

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
  // coin slot locations
  // =============================
  pennySlot = [250, 200, 150, 120];
  nickelSlot = [400, 200, 150, 120];
  dimeSlot = [250, 320, 150, 120];
  quarterSlot = [400, 320, 150, 120];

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

  // =============================
  // PROGRESS BAR
  // =============================
  
  let coinsInSlots = 0;
  if (pennyInSlot) {
    coinsInSlots++;
  }
  if (nickelInSlot) {
    coinsInSlots++;
  }
  if (dimeInSlot) {
    coinsInSlots++;
  }
  if (quarterInSlot) {
    coinsInSlots++;
  }

  let progressWidth = (coinsInSlots / 4) * 170; // Calculate width of progress bar based on coins in slots
  
  // filled progress bar
  fill(255,0,0); // Progress bar color
  rect(1000, 260, 170 ,20, 10); // Filled progress bar

  fill(0,200,0);
  rect(1000, 260, progressWidth ,20, 10); // Filled progress bar

  

  // =============================
  // COIN SLOTS
  // =============================
  fill(255, 200, 50);
  stroke(0);
  strokeWeight(2);

  // penny slot
  rect(pennySlot[0], pennySlot[1], pennySlot[2], pennySlot[3]);
  // nickel slot
  rect(nickelSlot[0], nickelSlot[1], nickelSlot[2], nickelSlot[3]);
  // dime slot
  rect(dimeSlot[0], dimeSlot[1], dimeSlot[2], dimeSlot[3]);
  // quarter slot
  rect(quarterSlot[0], quarterSlot[1], quarterSlot[2], quarterSlot[3]);

  fill(0);
  textSize(20);
  strokeWeight(1); 
  text("0.01", pennySlot[0]+30, pennySlot[1]+70);
  text("0.05", nickelSlot[0]+30, nickelSlot[1]+70);
  text("0.10", dimeSlot[0]+30, dimeSlot[1]+70);
  text("0.25", quarterSlot[0]+30, quarterSlot[1]+70);

  image(pennyImage, pennySize[0], pennySize[1], pennySize[2], pennySize[3]); // (x, y, width height)
  image(nickelImage, nickelSize[0], nickelSize[1], nickelSize[2], nickelSize[3]);
  image(dimeImage, dimeSize[0], dimeSize[1], dimeSize[2], dimeSize[3]);
  image(quarterImage, quarterSize[0], quarterSize[1], quarterSize[2], quarterSize[3]);

  // =============================
  // TITLE
  // =============================
  strokeWeight(3);
  textFont('Comic Sans Ms');
  textSize(35);
  fill(255,255,255);
  text('Sorting Coins', 510, 55);
  textSize(25);
  text('Progress', 1035, 235);
  text('Losses', 1045, 435)

  text("#  " + losses, 1050, 480);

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

function snapToSlot(coinSize) {

  // Find the center of the coin
  let coinCenterX = coinSize[0] + coinSize[2] / 2;
  let coinCenterY = coinSize[1] + coinSize[3] / 2;

  // Put all four slots into one array
  let slots = [
    pennySlot,
    nickelSlot,
    dimeSlot,
    quarterSlot
  ];

  // Check each slot
  for (let i = 0; i < slots.length; i++) {

    let slot = slots[i];
    
     if (
      coinCenterX >= slot[0] &&
      coinCenterX <= slot[0] + slot[2] &&
      coinCenterY >= slot[1] &&
      coinCenterY <= slot[1] + slot[3]
    ) {

      // Snap coin to center of this slot
      coinSize[0] =
        slot[0] + slot[2] / 2 - coinSize[2] / 2;

      coinSize[1] =
        slot[1] + slot[3] / 2 - coinSize[3] / 2;

      return i;
    }
  }
  return -1;
}

  function mouseReleased() {

  // =============================
  // PENNY
  // =============================
  if (pennyDragging) {

    let slot = snapToSlot(pennySize);

    // Penny belongs in slot 0
    if (slot !== -1) {
      pennyInSlot = true;
    } else {
      pennyInSlot = false;
    }

    if (slot == 0) {
      if (!pennyCorrect == false) {
        wins++;
        pennyCorrect = true;
      }
    } else if (slot !== -1) {
      losses++;
    }
  }

  if (nickelDragging) {

    let slot = snapToSlot(nickelSize);

    // Nickel belongs in slot 1
    if (slot !== -1) {
      nickelInSlot = true;
    } else {
      nickelInSlot = false;
    }

    if (slot == 1) {
      if (!nickelCorrect == false) {
        wins++;
        nickelCorrect = true;
      }
    } else if (slot !== -1) {
      losses++;
    }
  }

  if (dimeDragging) {

    let slot = snapToSlot(dimeSize);

    // Dime belongs in slot 2
    if (slot !== -1) {
      dimeInSlot = true;
    } else {
      dimeInSlot = false;
    }

    if (slot == 2) {
      if (!dimeCorrect == false) {
        wins++;
        dimeCorrect = true;
      }
    } else if (slot !== -1) {
      losses++;
    }
  }

  if (quarterDragging) {

    let slot = snapToSlot(quarterSize);

    // Quarter belongs in slot 3
    if (slot !== -1) {
      quarterInSlot = true;
    } else {
      quarterInSlot = false;
    }

    if (slot == 3) {
      if (!quarterCorrect == false) {
        wins++;
        quarterCorrect = true;
      }
    } else if (slot !== -1) {
      losses++;
    }
  }


  // Stop dragging
  pennyDragging = false;
  nickelDragging = false;
  dimeDragging = false;
  quarterDragging = false;
}