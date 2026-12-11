// Arkanoid – 17. etapp: teksti kuvamine ja täiendused

let game = {
    ctx: null,          // canvas'e 2D-kontekst, millele joonistame
    running: true,      // kas mäng käib (false = mäng on läbi)
    platform: null,     // platvormi objekt
    ball: null,         // palli objekt
    blocks: [],         // plokkide massiiv
    score: 0,           // hävitatud plokkide arv
    rows: 4,            // plokkide ridade arv
    cols: 8,            // plokkide veergude arv
    width: 640,         // mänguvälja laius (sama mis canvas'el)
    height: 360,        // mänguvälja kõrgus
    sounds: {           // mängu helid
        bump: null
    },
    sprites: {          // mängu pildid
        background: null,
        ball: null,
        platform: null,
        block: null
    },

    // Leiame canvas'e ja võtame selle joonistuskonteksti
    init() {
        this.ctx = document.getElementById("mycanvas").getContext("2d");
        this.setEvents();
    },

    // Klaviatuuri sündmused: nooleklahvid liigutavad platvormi
    setEvents() {
        window.addEventListener("keydown", (e) => {
            if (e.key === " ") {
                this.platform.fire();          // tühik – lase pall lendu
            } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                this.platform.start(e.key);
            }
        });
        window.addEventListener("keyup", (e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                this.platform.stop();
            }
        });
    },

    // Mängu loogika: igal kaadril uuendame objektide asukohti
    update() {
        this.platform.move();
        this.ball.move();
        this.ball.collideWorldBounds();
        this.collideBlocks();
        this.collidePlatform();
    },

    // Loeme hävitatud plokke; kui kõik on hävitatud – mängija võitis
    addScore() {
        ++this.score;
        if (this.score >= this.blocks.length) {
            this.end("Võitsid! Kõik plokid on hävitatud.");
        }
    },

    // Kui pall kukub platvormile, põrkab ta üles tagasi
    collidePlatform() {
        if (this.ball.dy > 0 && this.ball.collide(this.platform)) {
            this.ball.bumpPlatform(this.platform);
            this.playSound("bump");
        }
    },

    // Kontrollime iga ploki puhul, kas pall põrkab sellega kokku
    collideBlocks() {
        for (let block of this.blocks) {
            // hävitatud plokke enam ei kontrollita
            if (block.active && this.ball.collide(block)) {
                this.ball.bumpBlock(block);
                this.playSound("bump");
                this.addScore();
            }
        }
    },

    // Laadime helid (mängu algust nende laadimise taha ei oota)
    preloadSounds() {
        for (let key in this.sounds) {
            this.sounds[key] = new Audio("sounds/" + key + ".mp3");
        }
    },

    // Mängime heli algusest (ka siis, kui eelmine kord pole veel lõppenud)
    playSound(key) {
        let sound = this.sounds[key];
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(() => {});   // brauser võib heli enne esimest klahvivajutust keelata
        }
    },

    // Laadime kõik pildid; kui kõik on laetud, kutsume välja callback'i
    preload(callback) {
        let loaded = 0;
        const required = Object.keys(this.sprites).length;

        for (let key in this.sprites) {
            this.sprites[key] = new Image();
            this.sprites[key].src = "img/" + key + ".png";
            this.sprites[key].addEventListener("load", () => {
                ++loaded;
                if (loaded >= required) {
                    callback();
                }
            });
        }
    },

    // Paigutame objektid mänguvälja suuruse järgi
    create() {
        // platvorm – horisontaalselt keskel, alumisest servast 60 px kõrgemal
        this.platform.x = (this.width - this.platform.width) / 2;
        this.platform.y = this.height - 60;

        // pall – platvormi keskel ja selle peal
        this.ball.x = this.platform.x + (this.platform.width - this.ball.width) / 2;
        this.ball.y = this.platform.y - this.ball.height;

        // plokid – võrgustik rows x cols, kogu võrgustik on horisontaalselt keskel
        const blockWidth = 60;
        const blockHeight = 20;
        const gap = 4;                                     // vahe plokkide vahel
        const gridWidth = this.cols * (blockWidth + gap) - gap;
        const offsetX = (this.width - gridWidth) / 2;      // vasak serv
        const offsetY = 35;                                // ülemine serv

        this.blocks = [];
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                this.blocks.push({
                    active: true,                   // false = plokk on hävitatud
                    x: offsetX + col * (blockWidth + gap),
                    y: offsetY + row * (blockHeight + gap),
                    width: blockWidth,
                    height: blockHeight
                });
            }
        }
    },

    // Joonistame tausta, palli, platvormi ja plokid
    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.ctx.drawImage(this.sprites.background, 0, 0);
        // ball.png sisaldab mitut kaadrit (20x20); joonistame esimese kaadri
        this.ctx.drawImage(
            this.sprites.ball,
            0, 0, this.ball.width, this.ball.height,
            this.ball.x, this.ball.y, this.ball.width, this.ball.height
        );
        this.ctx.drawImage(this.sprites.platform, this.platform.x, this.platform.y);
        this.renderBlocks();
        this.renderText();
    },

    // Kuvame ekraanil skoori ja juhise
    renderText() {
        this.ctx.font = "16px Arial";
        this.ctx.fillStyle = "#FFFFFF";
        this.ctx.textAlign = "left";
        this.ctx.fillText("Skoor: " + this.score + " / " + this.blocks.length, 15, 22);

        // juhis, kuni pall on veel platvormi peal
        if (this.platform.ball) {
            this.ctx.textAlign = "center";
            this.ctx.fillText("← → liigu  |  tühik – lase pall lendu", this.width / 2, this.height - 15);
        }
    },

    // Joonistame kõik plokid
    renderBlocks() {
        for (let block of this.blocks) {
            // joonistame ainult aktiivseid (hävitamata) plokke
            if (block.active) {
                this.ctx.drawImage(this.sprites.block, block.x, block.y);
            }
        }
    },

    // Mängutsükkel: igal kaadril joonistame ekraani uuesti
    run() {
        if (this.running) {
            window.requestAnimationFrame(() => {
                this.update();
                this.render();
                this.run();
            });
        }
    },

    // Mängu lõpp: peatame mängutsükli, näitame teadet ja alustame uuesti
    end(message) {
        this.running = false;
        alert(message);
        window.location.reload();
    },

    // Juhuslik täisarv vahemikus [min, max]
    random(min, max) {
        return Math.floor(Math.random() * (max - min + 1) + min);
    },

    start() {
        this.init();
        this.platform = platform;
        this.ball = ball;
        this.platform.ball = this.ball;   // mängu alguses on pall platvormi peal
        this.preloadSounds();
        this.preload(() => {
            this.create();
            this.run();
        });
    }
};

// Pall: suurus (asukoht arvutatakse create() meetodis)
let ball = {
    x: 0,
    y: 0,
    width: 20,
    height: 20,
    velocity: 4,   // palli kiirus (px kaadri kohta) – täiendus: kiirem kui alguses (3)
    dx: 0,         // kiirus horisontaalselt
    dy: 0,         // kiirus vertikaalselt (< 0 üles)

    // Pall hakkab üles lendama juhusliku nurga all
    start() {
        this.dy = -this.velocity;
        // horisontaalne kiirus on juhuslik: -3 ... 3 → iga kord erinev nurk
        this.dx = game.random(-this.velocity, this.velocity);
    },

    // Liigutame palli praeguse kiiruse võrra
    move() {
        if (this.dx) {
            this.x += this.dx;
        }
        if (this.dy) {
            this.y += this.dy;
        }
    },

    // Pall põrkab mänguvälja vasakult, paremalt ja ülemiselt servalt.
    // Kui pall kukub alumisest servast välja, on mängija kaotanud.
    collideWorldBounds() {
        let x = this.x + this.dx;          // palli järgmine asukoht
        let y = this.y + this.dy;

        let ballLeft = x;
        let ballRight = ballLeft + this.width;
        let ballTop = y;
        let ballBottom = ballTop + this.height;

        let worldLeft = 0;
        let worldRight = game.width;
        let worldTop = 0;
        let worldBottom = game.height;

        if (ballLeft < worldLeft) {         // vasak serv
            this.x = 0;
            this.dx = Math.abs(this.dx);       // nüüd paremale, nurk säilib
        } else if (ballRight > worldRight) { // parem serv
            this.x = worldRight - this.width;
            this.dx = -Math.abs(this.dx);      // nüüd vasakule
        } else if (ballTop < worldTop) {     // ülemine serv
            this.y = 0;
            this.dy = Math.abs(this.dy);       // nüüd alla
        } else if (ballBottom > worldBottom) { // alumine serv – kaotus
            game.end("Kaotasid! Proovi uuesti.");
        }
    },

    // Kas pall puudutab järgmisel kaadril elementi (ristkülikut)?
    // Kontrollime palli JÄRGMIST asukohta (x + dx, y + dy), et reageerida enne,
    // kui pall ploki sisse "vajub".
    collide(element) {
        let x = this.x + this.dx;
        let y = this.y + this.dy;

        return x + this.width > element.x &&
               x < element.x + element.width &&
               y + this.height > element.y &&
               y < element.y + element.height;
    },

    // Pall põrkab plokilt tagasi – muudame vertikaalse suuna vastupidiseks
    // ja hävitame ploki
    bumpBlock(block) {
        this.dy *= -1;
        block.active = false;
    },

    // Pall põrkab platvormilt. Põrke nurk sõltub sellest, kuhu pall platvormi tabas:
    // keskele – peaaegu otse üles, servale – teravama nurga all samasse külge.
    bumpPlatform(platform) {
        this.dy = -this.velocity;
        let touchX = this.x + this.width / 2;                       // palli keskpunkt
        let offset = touchX - (platform.x + platform.width / 2);    // kaugus platvormi keskelt
        this.dx = this.velocity * offset / (platform.width / 2);    // -3 ... 3
    }
};

// Platvorm: suurus (asukoht arvutatakse create() meetodis)
let platform = {
    x: 0,
    y: 0,
    width: 100,
    height: 14,
    velocity: 6,   // maksimaalne kiirus (px kaadri kohta)
    dx: 0,         // praegune kiirus: < 0 vasakule, > 0 paremale, 0 seisab
    ball: null,    // pall, mis on platvormi peal (null, kui pall lendab)

    // Alustame liikumist vajutatud noole suunas
    start(key) {
        if (key === "ArrowLeft") {
            this.dx = -this.velocity;
        } else if (key === "ArrowRight") {
            this.dx = this.velocity;
        }
    },

    // Lase pall platvormilt lendu (ainult siis, kui pall on platvormi peal)
    fire() {
        if (this.ball) {
            this.ball.start();
            this.ball = null;   // pall ei ole enam platvormi peal
        }
    },

    // Klahv lasti lahti – platvorm peatub
    stop() {
        this.dx = 0;
    },

    // Liigutame platvormi praeguse kiiruse võrra
    move() {
        if (this.dx) {
            let step = this.getStep();
            this.x += step;
            // kui pall on platvormi peal, liigub ta koos platvormiga
            if (this.ball) {
                this.ball.x += step;
            }
        }
    },

    // Kui palju tohib platvorm sel kaadril liikuda, et mitte välja minna mänguväljalt.
    // Kui täis samm (dx) viiks üle serva, liigutame ainult serva välja.
    getStep() {
        let nextX = this.x + this.dx;
        if (nextX < 0) {
            return -this.x;                                   // vasakusse serva
        }
        if (nextX + this.width > game.width) {
            return game.width - this.width - this.x;          // paremasse serva
        }
        return this.dx;
    }
};

// Brauseris käivitame mängu; Node.js-is (testides) ainult ekspordime objektid
if (typeof window !== "undefined") {
    window.addEventListener("load", () => {
        game.start();
    });
}
if (typeof module !== "undefined") {
    module.exports = { game, ball, platform };
}
