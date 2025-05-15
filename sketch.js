let cols, rows, scale = 10, noiseZoom = 0.1, zOffset = 0;
let osc, volume = 0, freq = 0, trails = [], textLayer, ballLayer;
let lineActive = false;  // Control line visibility

function setup() {
  createCanvas(450, 634.5);
  cols = floor(width / scale);
  rows = floor(height / scale);
  noFill();
  frameRate(30);
  textFont("Helvetica");

  for (let y = 0; y < rows; y++) {
    trails[y] = [];
  }

  osc = new p5.Oscillator('sine');
  osc.start();
  osc.amp(0);

  setInterval(playRandomNote, 400);

  textLayer = createGraphics(width, height);
  drawTextOnce(textLayer);

  ballLayer = createGraphics(width, height);
}

function draw() {
  background(0);

  // Draw animated waveform lines
  for (let y = 0; y < rows; y++) {
    let newLine = [];
    strokeWeight(4);
    beginShape();
    for (let x = 0; x < cols; x++) {
      let nx = x * noiseZoom;
      let ny = y * noiseZoom;
      let v = noise(nx, ny, zOffset);
      let h = map(v, 0, 1, -50, 50);
      let px = x * scale;
      let py = y * scale + h;
      newLine.push({ x: px, y: py, v: v });

      stroke(v > 0.5 ? color(255, 255, 255, 80) : color(0, 0, 0, 60)); // white lines
      curveVertex(px, py);
    }
    endShape();

    trails[y].push(newLine);
    if (trails[y].length > 8) trails[y].shift();

    for (let t = 0; t < trails[y].length - 1; t++) {
      beginShape();
      for (let pt of trails[y][t]) {
        stroke(
          pt.v > 0.5
            ? color(255, 255, 255, map(t, 0, trails[y].length - 1, 10, 2))
            : color(0, 0, 0, map(t, 0, trails[y].length - 1, 10, 2))
        );
        curveVertex(pt.x, pt.y);
      }
      endShape();
    }
  }

  zOffset += 0.01 + volume * 0.2;
  noiseZoom = 0.1 + freq / 5000;

  // Draw jumping ball (white)
  ballLayer.clear();
  let jump = map(volume, 0, 0.3, 0, 100);
  ballLayer.push();
  ballLayer.noStroke();
  ballLayer.fill('#FFFFFF');  // white ball
  ballLayer.ellipse(width / 2 + 130, height / 2 - 80 - jump, 100, 100);
  ballLayer.pop();

  image(textLayer, 0, 0); 
  image(ballLayer, 0, 0); 

  // White glowing line
  if (lineActive) {
    push();
    stroke('#FFFFFF');  // white line
    strokeWeight(4);
    line(200, 408, 310, 465);
    pop();
  }
}

function drawTextOnce(pg) {
  pg.clear();
  pg.fill('#FFFFFF');  // white text
  pg.noStroke();
  pg.textAlign(LEFT, TOP);
  pg.textSize(75);

  ["WHAT", "YOU", "HEAR", "MIGHT", "NOT", "BE", "COMPLETE"].forEach((t, i) =>
    pg.text(t, 20, 27 + i * 85)
  );

  pg.textAlign(RIGHT, BOTTOM);
  pg.textSize(28);
  pg.text("CHLOE", width - 20, height - 140);
  pg.text("2025", width - 20, height - 110);

  // Circles inside the "O"s (black center)
  pg.fill(0);
  pg.noStroke();
  pg.ellipse(99, 150, 10, 10);   // YOU
  pg.ellipse(103, 405, 10, 10);  // NOT
  pg.ellipse(104, 575, 10, 10);  // COMPLETE
}

function playRandomNote() {
  let notes = [220, 261.63, 293.66, 329.63, 349.23, 392, 440];
  freq = random(notes);
  volume = random(0.05, 0.3);
  osc.freq(freq);
  osc.amp(volume, 0.1);

  lineActive = freq > 300;

  setTimeout(() => osc.amp(0, 0.2), 300);
}

function mousePressed() {
  userStartAudio(); 
}