// Arkanoid – 2. etapp: platvormi ja palli kuvamine ekraanil

let game = {
    ctx: null,          // canvas'e 2D-kontekst, millele joonistame
    platform: null,     // platvormi objekt
    ball: null,         // palli objekt
    sprites: {          // mängu pildid
        background: null,
        ball: null,
        platform: null
    },

    // Leiame canvas'e ja võtame selle joonistuskonteksti
    init() {
        this.ctx = document.getElementById("mycanvas").getContext("2d");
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

    // Joonistame tausta, palli ja platvormi
    render() {
        this.ctx.drawImage(this.sprites.background, 0, 0);
        // ball.png sisaldab mitut kaadrit (20x20); joonistame esimese kaadri
        this.ctx.drawImage(
            this.sprites.ball,
            0, 0, this.ball.width, this.ball.height,           // millist osa pildist võtame
            this.ball.x, this.ball.y, this.ball.width, this.ball.height  // kuhu joonistame
        );
        this.ctx.drawImage(this.sprites.platform, this.platform.x, this.platform.y);
    },

    // Mängutsükkel: igal kaadril joonistame ekraani uuesti
    run() {
        window.requestAnimationFrame(() => {
            this.render();
            this.run();
        });
    },

    start() {
        this.init();
        this.platform = platform;
        this.ball = ball;
        this.preload(() => {
            this.run();
        });
    }
};

// Pall: asukoht ja suurus
let ball = {
    x: 310,   // platvormi keskel: 280 + 100/2 - 20/2
    y: 280,   // platvormi peal: 300 - 20
    width: 20,
    height: 20
};

// Platvorm: asukoht
let platform = {
    x: 280,
    y: 300
};

window.addEventListener("load", () => {
    game.start();
});
