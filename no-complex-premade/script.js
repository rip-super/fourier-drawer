let xValues = [];
let yValues = [];
let fourierCoefficientsX = [];
let fourierCoefficientsY = [];
let animationTime = 0;
let epicyclePath = [];
let isDrawingStarted = false;

function computeFourierTransform(values) {
    const coefficients = [];
    const N = values.length;
    for (let k = 0; k < N; k++) {
        let realPart = 0;
        let imaginaryPart = 0;
        for (let n = 0; n < N; n++) {
            const phi = (TWO_PI * k * n) / N;
            realPart += values[n] * cos(phi);
            imaginaryPart -= values[n] * sin(phi);
        }
        realPart = realPart / N;
        imaginaryPart = imaginaryPart / N;

        let freq = k;
        let amp = sqrt(realPart * realPart + imaginaryPart * imaginaryPart);
        let phase = atan2(imaginaryPart, realPart);
        coefficients[k] = { realPart, imaginaryPart, freq, amp, phase };
    }
    return coefficients;
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    background(0);
    fill(255);
    textAlign(CENTER);
    textSize(64);
    textFont('Poppins');
    textStyle(BOLD);
    text("Click to start!", width / 2, height / 2);
}

function mousePressed() {
    if (!isDrawingStarted) {
        isDrawingStarted = true;
        background(0);
        const skip = 8;
        for (let i = 0; i < drawing.length; i += skip) {
            xValues.push(drawing[i].x);
            yValues.push(drawing[i].y);
        }
        fourierCoefficientsX = computeFourierTransform(xValues);
        fourierCoefficientsY = computeFourierTransform(yValues);

        fourierCoefficientsX.sort((a, b) => b.amp - a.amp);
        fourierCoefficientsY.sort((a, b) => b.amp - a.amp);
        loop();
    }
}

function epicycles(x, y, rotation, fourierCoefficients) {
    for (let i = 0; i < fourierCoefficients.length; i++) {
        let prevX = x;
        let prevY = y;
        let freq = fourierCoefficients[i].freq;
        let radius = fourierCoefficients[i].amp;
        let phase = fourierCoefficients[i].phase;
        x += radius * cos(freq * animationTime + phase + rotation);
        y += radius * sin(freq * animationTime + phase + rotation);

        stroke(255, 100);
        noFill();
        ellipse(prevX, prevY, radius * 2);
        stroke(255);
        line(prevX, prevY, x, y);
    }
    return createVector(x, y);
}

function draw() {
    if (!isDrawingStarted) return;

    background(0);

    let vx = epicycles(width / 2 + 100, 100, 0, fourierCoefficientsX);
    let vy = epicycles(100, height / 2 + 100, HALF_PI, fourierCoefficientsY);
    let v = createVector(vx.x, vy.y);
    epicyclePath.unshift(v);
    line(vx.x, vx.y, v.x, v.y);
    line(vy.x, vy.y, v.x, v.y);

    beginShape();
    noFill();
    strokeWeight(2);
    stroke(5, 203, 252);
    for (let i = 0; i < epicyclePath.length; i++) {
        vertex(epicyclePath[i].x, epicyclePath[i].y);
    }
    endShape();

    const dt = TWO_PI / fourierCoefficientsX.length;
    animationTime += dt;

    if (animationTime > TWO_PI) {
        animationTime = 0;
        epicyclePath = [];
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    background(0);
    fill(255);
    textAlign(CENTER);
    textSize(64);
    textFont('Poppins');
    textStyle(BOLD);
    text("Click to start!", width / 2, height / 2);
}
