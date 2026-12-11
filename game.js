// Arkanoid – 3. etapp: objektide paigutamine ekraanile

let game = {
    ctx: null,          // canvas'e 2D-kontekst, millele joonistame
    platform: null,     // platvormi objekt
    ball: null,         // palli objekt
    width: 640,         // mänguvälja laius (sama mis canvas'el)
    height: 360,        // mänguvälja kõrgus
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

    // Paigutame objektid mänguvälja suuruse järgi, mitte "käsitsi" valitud arvudega
    create() {
        // platvorm – horisontaalselt keskel, alumisest servast 60 px kõrgemal
        this.platform.x = (this.width - this.platform.width) / 2;
        this.platform.y = this.height - 60;

        // pall – platvormi keskel ja selle peal
        this.ball.x = this.platform.x + (this.platform.width - this.ball.width) / 2;
        this.ball.y = this.platform.y - this.ball.height;
    },

    // Joonistame tausta, palli ja platvormi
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
    height: 20
};

// Platvorm: suurus (asukoht arvutatakse create() meetodis)
let platform = {
    x: 0,
    y: 0,
    width: 100,
    height: 14
};

window.addEventListener("load", () => {
    game.start();
});
