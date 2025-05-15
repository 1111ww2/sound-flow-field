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

  // Initialize trail arrays for each row
  for (let y = 0; y < rows; y++) {
    trails[y] = [];
  }

  // Setup oscillator
  osc = new p5.Oscillator('sine');
  osc.start();
  osc.amp(0);

  // Play new random note every 400ms
  setInterval(playRandomNote, 400);

  // Create text and ball layers
  textLayer = createGraphics(width, height);
  drawTextOnce(textLayer);

  ballLayer = createGraphics(width, height);
}

function draw() {
  background(0);

  // Draw animated waveform lines
  for (let y = 0; y < rows; y++) {
    let newLine = [];
    strokeWeight(4);  // Make lines thicker (adjust as needed)
    beginShape();
    for (let x = 0; x < cols; x++) {
      let nx = x * noiseZoom;
      let ny = y * noiseZoom;
      let v = noise(nx, ny, zOffset);
      let h = map(v, 0, 1, -50, 50);
      let px = x * scale;
      let py = y * scale + h;
      newLine.push({ x: px, y: py, v: v });

      stroke(v > 0.5 ? color(20, 150, 50, 80) : color(0, 0, 0, 60));
      curveVertex(px, py);
    }
    endShape();

    // Add to trail history
    trails[y].push(newLine);
    if (trails[y].length > 8) trails[y].shift();

    // Draw fading trail lines
    for (let t = 0; t < trails[y].length - 1; t++) {
      beginShape();
      for (let pt of trails[y][t]) {
        stroke(
          pt.v > 0.5
            ? color(20, 150, 50, map(t, 0, trails[y].length - 1, 10, 2))
            : color(0, 0, 0, map(t, 0, trails[y].length - 1, 10, 2))
        );
        curveVertex(pt.x, pt.y);
      }
      endShape();
    }
  }

  // Update wave offset and zoom
  zOffset += 0.01 + volume * 0.2;
  noiseZoom = 0.1 + freq / 5000;

  // Draw jumping ball based on volume
  ballLayer.clear();
  let jump = map(volume, 0, 0.3, 0, 100);
  ballLayer.push();
  ballLayer.noStroke();
  ballLayer.fill('#39FF14');
  ballLayer.ellipse(width / 2 + 130, height / 2 - 80 - jump, 100, 100);
  ballLayer.pop();

  // Composite text and ball layers
  image(textLayer, 0, 0); 
  image(ballLayer, 0, 0); 

  // Conditional glowing line (activated by high frequency)
  if (lineActive) {
    push();
    stroke('#39FF14');
    strokeWeight(4);
    line(200, 408, 310, 465);
    pop();
  }
}

function drawTextOnce(pg) {
  pg.clear();
  pg.fill('#39FF14');
  pg.noStroke();
  pg.textAlign(LEFT, TOP);
  pg.textSize(75);

  // Draw vertical title text
  ["WHAT", "YOU", "HEAR", "MIGHT", "NOT", "BE", "COMPLETE"].forEach((t, i) =>
    pg.text(t, 20, 27 + i * 85)
  );

  // Footer signature
  pg.textAlign(RIGHT, BOTTOM);
  pg.textSize(28);
  pg.text("CHLOE", width - 20, height - 140);
  pg.text("2025", width - 20, height - 110);

  // Decorative circles in the center of "O"s
  pg.fill('#39FF14');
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

  // Control whether the line appears
  if (freq > 300) {
    lineActive = true;
  } else {
    lineActive = false;
  }

  // Stop sound shortly after
  setTimeout(() => osc.amp(0, 0.2), 300);
}

function mousePressed() {
  userStartAudio(); 
}