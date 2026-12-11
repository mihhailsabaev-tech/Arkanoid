// Arkanoid – testid. Käivitamine: node game.test.js
const assert = require("assert");
const { game, ball, platform } = require("./game.js");

let passed = 0;
function test(name, fn) {
    try {
        fn();
        console.log("✓ " + name);
        passed++;
    } catch (e) {
        console.log("✗ " + name + "\n   " + e.message);
        process.exitCode = 1;
    }
}

// Abifunktsioon: paigutame objektid nagu mängu alguses
function reset() {
    game.platform = platform;
    game.ball = ball;
    platform.ball = ball;
    platform.dx = 0;
    ball.dx = 0;
    ball.dy = 0;
    game.score = 0;
    game.create();
}

test("random() annab väärtused ainult vahemikus [min, max]", () => {
    for (let i = 0; i < 1000; i++) {
        const r = game.random(-3, 3);
        assert.ok(r >= -3 && r <= 3 && Number.isInteger(r));
    }
});

test("create() loob rows × cols plokki", () => {
    reset();
    assert.strictEqual(game.blocks.length, game.rows * game.cols);
    assert.ok(game.blocks.every(b => b.active));
});

test("platvorm on mängu alguses horisontaalselt keskel", () => {
    reset();
    assert.strictEqual(platform.x + platform.width / 2, game.width / 2);
});

test("pall on mängu alguses platvormi peal ja keskel", () => {
    reset();
    assert.strictEqual(ball.y + ball.height, platform.y);
    assert.strictEqual(ball.x + ball.width / 2, platform.x + platform.width / 2);
});

test("fire() laseb palli üles ja eraldab selle platvormist", () => {
    reset();
    platform.fire();
    assert.ok(ball.dy < 0);
    assert.strictEqual(platform.ball, null);
});

test("collide() tuvastab kokkupõrke ja selle puudumise", () => {
    ball.x = 100; ball.y = 100; ball.dx = 0; ball.dy = -4;
    assert.strictEqual(ball.collide({ x: 90, y: 78, width: 60, height: 20 }), true);
    assert.strictEqual(ball.collide({ x: 300, y: 78, width: 60, height: 20 }), false);
});

test("bumpBlock() pöörab palli suuna ja hävitab ploki", () => {
    const block = { active: true };
    ball.dy = -4;
    ball.bumpBlock(block);
    assert.strictEqual(ball.dy, 4);
    assert.strictEqual(block.active, false);
});

test("bumpPlatform(): põrke nurk sõltub tabamiskohast", () => {
    reset();
    ball.x = platform.x + platform.width / 2 - ball.width / 2;   // keskele
    ball.bumpPlatform(platform);
    assert.strictEqual(ball.dx, 0);
    assert.ok(ball.dy < 0);
    ball.x = platform.x + platform.width - ball.width / 2;       // paremale servale
    ball.bumpPlatform(platform);
    assert.ok(ball.dx > 0);
});

test("platvorm ei välju vasakust ega paremast servast", () => {
    platform.x = 3; platform.dx = -platform.velocity;
    assert.strictEqual(platform.getStep(), -3);
    platform.x = game.width - platform.width - 2; platform.dx = platform.velocity;
    assert.strictEqual(platform.getStep(), 2);
});

test("pall põrkab vasakult seinalt paremale", () => {
    ball.x = 1; ball.y = 100; ball.dx = -4; ball.dy = -4;
    ball.collideWorldBounds();
    assert.strictEqual(ball.x, 0);
    assert.ok(ball.dx > 0);
});

console.log(`\n${passed} testi läbitud`);
