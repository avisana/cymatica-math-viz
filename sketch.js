let mic, fft;
let isStarted = false;
let smoothBass = 0;
let smoothMid = 0;
let smoothTreble = 0;
let rotAngle = 0;

function setup() {
    createCanvas(windowWidth, windowHeight);
    colorMode(HSB, 360, 100, 100);
    noFill();
    
    // Initialize FFT
    fft = new p5.FFT(0.8, 1024);
}

function startVisualizer() {
    // Start Audio
    userStartAudio();
    mic = new p5.AudioIn();
    mic.start();
    fft.setInput(mic);
    
    // Hide UI
    document.getElementById('overlay').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('overlay').style.display = 'none';
        isStarted = true;
    }, 800);
}

function draw() {
    if (!isStarted) return;

    // Motion trails
    background(0, 15);

    let spectrum = fft.analyze();
    let bass = fft.getEnergy("bass");
    let mid = fft.getEnergy("mid");
    let treble = fft.getEnergy("treble");

    // Lerping for silky smooth movement
    smoothBass = lerp(smoothBass, bass, 0.1);
    smoothMid = lerp(smoothMid, mid, 0.1);
    smoothTreble = lerp(smoothTreble, treble, 0.1);

    translate(width / 2, height / 2);
    
    // Global rotation based on mid-range frequencies
    rotAngle += map(smoothMid, 0, 255, 0.001, 0.02);
    rotate(rotAngle);

    // Glow Effect
    drawingContext.shadowBlur = map(smoothBass, 0, 255, 5, 50);
    drawingContext.shadowColor = color(map(smoothTreble, 0, 255, 180, 300), 80, 100);

    // Draw 6-sided symmetry (Mandala)
    for (let i = 0; i < 6; i++) {
        push();
        rotate(i * TWO_PI / 6);
        drawGeometry(smoothBass, smoothMid, smoothTreble);
        pop();
    }
}

function drawGeometry(b, m, t) {
    beginShape();
    let hue = map(t, 0, 255, 160, 320); 
    stroke(hue, 80, 100);
    strokeWeight(map(b, 0, 255, 0.5, 3));

    // Parametric Math: A variation of a Rose Curve
    // r = cos(k * theta)
    let k = map(m, 0, 255, 1, 5);
    let radius = map(b, 0, 255, 50, height * 0.4);

    for (let a = 0; a < TWO_PI; a += 0.05) {
        let r = radius * cos(k * a);
        let x = r * cos(a);
        let y = r * sin(a);
        vertex(x, y);
    }
    endShape(CLOSE);
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}