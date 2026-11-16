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
  pennySize = [365, 457, 80, 80]; // x, y, width, height
  nickelSize = [500, 452, 90, 90];
  dimeSize = [645, 462, 70, 70];
  quarterSize = [800, 442, 110, 110];

  // =============================
  // coin slot locations
  // =============================
  pennySlot = [64, 270, 220, 145];
  nickelSlot = [354, 270, 220, 145];
  dimeSlot = [644, 270, 220, 145];
  quarterSlot = [934, 270, 220, 145];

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
  createCanvas(1280, 670).parent("game-frame");
  
}

function draw() {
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

  let progressWidth = (coinsInSlots / 4) * 640;

  background(234, 242, 250);
  noStroke();

  // Header
  fill(38, 58, 82);
  rect(31, 21, 1218, 74, 12);
  fill(190, 213, 240);
  rect(33, 23, 1214, 70, 10);
  fill(222, 234, 248);
  rect(35, 25, 1210, 12, 8, 8, 0, 0);

  fill(62, 82, 108);
  textFont('Arial');
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(17);
  text('COIN SORTING', 65, 58);
  fill(27, 52, 81);
  textAlign(CENTER, CENTER);
  textSize(28);
  text('Sorting Practice', 640, 58);
  fill(62, 82, 108);
  textAlign(RIGHT, CENTER);
  textSize(15);
  text('ROUND 1', 1215, 58);

  // Main practice card
  fill(255, 255, 255);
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

  drawCoinSlot(pennySlot, 'PENNY', '1 CENT', color(193, 111, 75));
  drawCoinSlot(nickelSlot, 'NICKEL', '5 CENTS', color(114, 132, 151));
  drawCoinSlot(dimeSlot, 'DIME', '10 CENTS', color(90, 145, 190));
  drawCoinSlot(quarterSlot, 'QUARTER', '25 CENTS', color(91, 159, 129));

  fill(91, 113, 139);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(13);
  text('YOUR COINS', 640, 439);

  image(pennyImage, pennySize[0], pennySize[1], pennySize[2], pennySize[3]);
  image(nickelImage, nickelSize[0], nickelSize[1], nickelSize[2], nickelSize[3]);
  image(dimeImage, dimeSize[0], dimeSize[1], dimeSize[2], dimeSize[3]);
  image(quarterImage, quarterSize[0], quarterSize[1], quarterSize[2], quarterSize[3]);

  // Progress
  fill(91, 113, 139);
  textAlign(CENTER, CENTER);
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
  text(coinsInSlots + ' / 4 coins in boxes     •     Missed drops: ' + losses, 640, 620);
}

function drawCoinSlot(slot, name, value, accent) {
  let centerX = slot[0] + slot[2] / 2;
  let centerY = slot[1] + slot[3] / 2;

  noStroke();
  fill(215, 225, 237, 110);
  rect(slot[0] + 3, slot[1] + 5, slot[2], slot[3], 12);
  fill(247, 250, 254);
  stroke(205, 217, 232);
  strokeWeight(1.5);
  rect(slot[0], slot[1], slot[2], slot[3], 12);

  noStroke();
  fill(accent);
  rect(slot[0] + 12, slot[1] + 11, 5, 26, 2);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(14);
  fill(49, 69, 94);
  text(name, slot[0] + 27, slot[1] + 24);
  textAlign(RIGHT, CENTER);
  textStyle(NORMAL);
  textSize(12);
  fill(103, 123, 149);
  text(value, slot[0] + slot[2] - 14, slot[1] + 24);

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
  text('DROP', centerX, centerY);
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