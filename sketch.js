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
}
