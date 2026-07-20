/*
==========================================================
cake.js – ИСПРАВЛЕННАЯ ВЕРСИЯ
==========================================================
*/

const Cake = {
    button: null,
    flames: [],
    message: null,
    blown: false,
    audioCtx: null,

    init() {
        this.button = document.getElementById("blowBtn");
        this.message = document.getElementById("finalMessage");
        this.flames = [...document.querySelectorAll(".flame")];

        try {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log("Web Audio не поддерживается");
        }

        if (!this.button) return;

        this.button.addEventListener("click", () => this.toggle());

        // Клик по отдельной свече
        document.querySelectorAll(".candle").forEach(candle => {
            candle.addEventListener("click", (e) => {
                e.stopPropagation();
                const flame = candle.querySelector(".flame");
                if (!flame) return;
                
                if (flame.classList.contains("out")) {
                    // Зажигаем одну
                    this.lightFlame(flame);
                } else {
                    // Задуваем одну
                    this.blowFlame(flame);
                    this.spark(flame);
                    this.playSound("blow");
                    this.spawnConfetti(8); // немного конфетти
                }
                
                // Проверяем, все ли свечи потушены
                this.updateBlownState();
            });
        });

        this.button.classList.add("pulse-btn");
    },

    /*==============================================*/
    toggle() {
        if (this.blown) {
            this.light();
        } else {
            this.blow();
        }
    },

    /*==============================================*/
    blow() {
        this.blown = true;
        this.button.textContent = "Зажечь снова";
        this.shakeCake();
        this.playSound("blow");

        // Гасим все свечи разом
        this.flames.forEach(flame => {
            if (!flame.classList.contains("out")) {
                flame.classList.add("out");
                this.spark(flame);
            }
        });

        this.spawnConfetti();
        this.message.classList.add("show");
    },

    /*==============================================*/
    light() {
        this.blown = false;
        this.button.textContent = "Задуть";
        this.playSound("light");

        this.flames.forEach((flame, i) => {
            setTimeout(() => {
                flame.classList.remove("out");
                flame.style.transition = "none";
                flame.style.transform = "translateX(-50%) scale(1.2)";
                flame.style.filter = "brightness(1.6)";
                setTimeout(() => {
                    flame.style.transition = "";
                    flame.style.transform = "";
                    flame.style.filter = "";
                }, 100);
            }, i * 80);
        });

        this.message.classList.remove("show");
    },

    /*==============================================*/
    blowFlame(flame) {
        flame.classList.add("out");
        // Визуальная вспышка при затухании
        flame.style.transition = "none";
        flame.style.transform = "translateX(-50%) scale(1.15)";
        flame.style.filter = "brightness(1.5)";
        setTimeout(() => {
            flame.style.transition = "";
            flame.style.transform = "";
            flame.style.filter = "";
            flame.classList.add("out");
        }, 50);
    },

    lightFlame(flame) {
        flame.classList.remove("out");
        flame.style.transition = "none";
        flame.style.transform = "translateX(-50%) scale(1.25)";
        flame.style.filter = "brightness(1.8)";
        setTimeout(() => {
            flame.style.transition = "";
            flame.style.transform = "";
            flame.style.filter = "";
        }, 100);
    },

    updateBlownState() {
        const allOut = this.flames.every(f => f.classList.contains("out"));
        const anyLit = this.flames.some(f => !f.classList.contains("out"));
        
        if (allOut) {
            this.blown = true;
            this.button.textContent = "Зажечь снова";
            this.message.classList.add("show");
            // Если погасли все по одной — тоже тряхнём торт
            this.shakeCake();
            this.spawnConfetti(25);
        } else if (anyLit) {
            this.blown = false;
            this.button.textContent = "Задуть";
            this.message.classList.remove("show");
        }
    },

    /*==============================================*/
    spark(element) {
        const rect = element.getBoundingClientRect();
        const colors = [
            "#fff", "#ffe39d", "#ffb14a", "#ff6a00",
            "#ff9b55", "#ffd35d", "#ffe08a", "#ffffff",
            "#ffaa00", "#ff7700"
        ];
        for (let i = 0; i < 24; i++) {
            const spark = document.createElement("div");
            spark.className = "spark-particle";
            spark.style.left = rect.left + rect.width / 2 + "px";
            spark.style.top = rect.top + rect.height / 2 + "px";

            const angle = Math.random() * Math.PI * 2;
            const distance = 25 + Math.random() * 100;
            spark.style.setProperty("--x", Math.cos(angle) * distance + "px");
            spark.style.setProperty("--y", Math.sin(angle) * distance + "px");
            spark.style.background = `radial-gradient(circle, ${colors[Math.floor(Math.random() * colors.length)]}, transparent)`;
            spark.style.animationDelay = Math.random() * 0.15 + "s";
            spark.style.width = 3 + Math.random() * 8 + "px";
            spark.style.height = spark.style.width;

            document.body.appendChild(spark);
            spark.addEventListener("animationend", () => spark.remove());
        }
    },

    /*==============================================*/
    spawnConfetti(count = 50) {
        const cakeEl = document.querySelector(".cake");
        if (!cakeEl) return;
        const rect = cakeEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const topY = rect.top;

        for (let i = 0; i < count; i++) {
            const confetti = document.createElement("div");
            confetti.className = "confetti-piece";
            confetti.style.position = "fixed";
            confetti.style.left = centerX + (Math.random() - 0.5) * 180 + "px";
            confetti.style.top = topY + Math.random() * 30 + "px";
            confetti.style.width = 6 + Math.random() * 10 + "px";
            confetti.style.height = 5 + Math.random() * 8 + "px";
            confetti.style.background = `hsl(${Math.random() * 360}, 85%, 65%)`;
            confetti.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
            confetti.style.pointerEvents = "none";
            confetti.style.zIndex = 9999;
            confetti.style.opacity = 1;
            confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
            confetti.style.transition = "all 1.0s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
            document.body.appendChild(confetti);

            requestAnimationFrame(() => {
                confetti.style.top = topY + 220 + Math.random() * 130 + "px";
                confetti.style.left = centerX + (Math.random() - 0.5) * 280 + "px";
                confetti.style.opacity = 0;
                confetti.style.transform = `rotate(${Math.random() * 720}deg)`;
            });

            confetti.addEventListener("transitionend", () => confetti.remove());
            setTimeout(() => confetti.remove(), 1200);
        }
    },

    /*==============================================*/
    shakeCake() {
        const cake = document.querySelector(".cake");
        if (!cake) return;
        const originalAnimation = cake.style.animation;
        cake.style.animation = "cakeFloat 4s ease-in-out infinite, cakeShake 0.35s ease-out";
        setTimeout(() => {
            cake.style.animation = originalAnimation;
        }, 350);
    },

    /*==============================================*/
    playSound(type) {
        if (!this.audioCtx) return;
        const ctx = this.audioCtx;
        if (ctx.state === "suspended") ctx.resume();

        const now = ctx.currentTime;
        const gainNode = ctx.createGain();
        gainNode.connect(ctx.destination);

        if (type === "blow") {
            const bufferSize = ctx.sampleRate * 0.25;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.value = 1600;
            noise.connect(filter);
            filter.connect(gainNode);
            gainNode.gain.setValueAtTime(0.35, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
            noise.start(now);
            noise.stop(now + 0.25);
        } else if (type === "light") {
            const osc = ctx.createOscillator();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(750, now);
            osc.frequency.exponentialRampToValueAtTime(180, now + 0.12);
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.12);
        }
    },

    /*==============================================*/
    show() {
        // При открытии сцены — всё горит
        this.flames.forEach(f => f.classList.remove("out"));
        this.blown = false;
        this.button.textContent = "Задуть";
        this.message.classList.remove("show");
    }
};

// CSS анимации
const style = document.createElement("style");
style.textContent = `
  @keyframes cakeShake {
    0% { transform: translateX(0); }
    25% { transform: translateX(-6px) rotate(-1.2deg); }
    50% { transform: translateX(5px) rotate(1.2deg); }
    75% { transform: translateX(-3px); }
    100% { transform: translateX(0); }
  }
  .pulse-btn {
    animation: btnPulse 1.8s infinite;
  }
  @keyframes btnPulse {
    0% { box-shadow: 0 0 0 0 rgba(255, 105, 135, 0.7); }
    50% { box-shadow: 0 0 0 10px rgba(255, 105, 135, 0); }
    100% { box-shadow: 0 0 0 0 rgba(255, 105, 135, 0); }
  }
`;
document.head.appendChild(style);

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => Cake.init());
} else {
    Cake.init();
}