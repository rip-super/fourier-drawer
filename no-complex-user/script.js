const USER_DRAWING = 0;
const FOURIER_DRAWING = 1;

let xValues = [];
let yValues = [];
let fourierCoefficientsX;
let fourierCoefficientsY;
let animationTime = 0;
let epicyclePath = [];
let drawing = [];
let currentState = -1;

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

function mousePressed() {
    currentState = USER_DRAWING;
    drawing = [];
    xValues = [];
    yValues = [];
    animationTime = 0;
    epicyclePath = [];
}

function mouseReleased() {
    currentState = FOURIER_DRAWING;
    const skip = 1;
    for (let i = 0; i < drawing.length; i += skip) {
        xValues.push(drawing[i].x);
        yValues.push(drawing[i].y);
    }
    fourierCoefficientsX = computeFourierTransform(xValues);
    fourierCoefficientsY = computeFourierTransform(yValues);

    fourierCoefficientsX.sort((coefA, coefB) => coefB.amp - coefA.amp);
    fourierCoefficientsY.sort((coefA, coefB) => coefB.amp - coefA.amp);
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    background(0);
    fill(255);
    textAlign(CENTER);
    textSize(64);
    textFont('Poppins');
    textStyle(BOLD);
    text("Draw Something!", width / 2, height / 2);
    textSize(32);
    text("(In one continuous motion)", width / 2, height / 2 + 50);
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
    if (currentState == USER_DRAWING) {
        background(0);
        let point = createVector(mouseX - width / 2, mouseY - height / 2);
        drawing.push(point);
        stroke(255);
        noFill();
        strokeWeight(2);
        beginShape();
        for (let currentPoint of drawing) {
            vertex(currentPoint.x + width / 2, currentPoint.y + height / 2);
        }
        endShape();
    } else if (currentState == FOURIER_DRAWING) {
        background(0);
        let vx = epicycles(width / 2, 100, 0, fourierCoefficientsX);
        let vy = epicycles(100, height / 2, HALF_PI, fourierCoefficientsY);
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

        const deltaTime = TWO_PI / fourierCoefficientsY.length;
        animationTime += deltaTime;

        if (animationTime > TWO_PI) {
            animationTime = 0;
            epicyclePath = [];
        }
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
    text("Draw Something!", width / 2, height / 2);
    textSize(32);
    text("(In one continuous motion)", width / 2, height / 2 + 50);
}
