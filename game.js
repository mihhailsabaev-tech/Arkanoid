// Arkanoid – 1. etapp: mänguvälja ettevalmistamine

let game = {
    ctx: null,          // canvas'e 2D-kontekst, millele joonistame
    sprites: {          // mängu pildid
        background: null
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

    // Joonistame mänguvälja tausta
    render() {
        this.ctx.drawImage(this.sprites.background, 0, 0);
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
        this.preload(() => {
            this.run();
        });
    }
};

window.addEventListener("load", () => {
    game.start();
});
