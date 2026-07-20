/*
====================================================
particles.js
Фоновые светящиеся частицы (ULTRA EDITION)
Максимальная заметность, объём и магия
====================================================
*/

const Particles = {

    canvas: null,
    ctx: null,

    width: 0,
    height: 0,

    particles: [],

    // ТРИ СЛОЯ ЧАСТИЦ: крупные (передний план), средние, мелкие (фон)
    layers: {
        front:  { amount: 25, minRadius: 8,  maxRadius: 18, minSpeed: 0.6, maxSpeed: 1.2, glowMultiplier: 1.5 },
        middle: { amount: 35, minRadius: 4,  maxRadius: 10, minSpeed: 0.3, maxSpeed: 0.7, glowMultiplier: 1.0 },
        back:   { amount: 50, minRadius: 1.5, maxRadius: 4,  minSpeed: 0.1, maxSpeed: 0.3, glowMultiplier: 0.6 }
    },

    colors: [
        "#f2b5c5", // пыльная роза
        "#efd3dc", // светлая роза
        "#fae3df", // шампанское
        "#ffffff", // белые искры
        "#ffd0dc", // нежно-розовый
        "#e8c4d0", // пепельная роза
        "#fbe8ef", // кремовый
        "#d4c3d7"  // лаванда
    ],

    // Для эффекта параллакса (частицы реагируют на положение курсора)
    mouseX: -1000,
    mouseY: -1000,
    targetMouseX: -1000,
    targetMouseY: -1000,

    init() {

        this.canvas = document.getElementById("particles");
        this.ctx = this.canvas.getContext("2d");

        this.resize();

        window.addEventListener("resize", () => {
            this.resize();
        });

        // Отслеживаем мышь для параллакса
        document.addEventListener("mousemove", (e) => {
            this.targetMouseX = e.clientX;
            this.targetMouseY = e.clientY;
        });

        document.addEventListener("mouseleave", () => {
            this.targetMouseX = -1000;
            this.targetMouseY = -1000;
        });

        this.create();

        requestAnimationFrame(() => this.animate());

    },

    resize() {

        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = this.width;
        this.canvas.height = this.height;

    },

    random(min, max) {
        return Math.random() * (max - min) + min;
    },

    color() {
        return this.colors[
            Math.floor(Math.random() * this.colors.length)
        ];
    },

    create() {

        this.particles = [];

        // Создаём частицы для каждого слоя
        for (const [layerName, config] of Object.entries(this.layers)) {

            for (let i = 0; i < config.amount; i++) {

                const radius = this.random(config.minRadius, config.maxRadius);
                const speed = this.random(config.minSpeed, config.maxSpeed);

                // Случайный угол движения
                const angle = this.random(0, Math.PI * 2);

                this.particles.push({

                    layer: layerName,

                    x: this.random(0, this.width),
                    y: this.random(0, this.height),

                    radius: radius,

                    // Базовый вектор скорости
                    baseSpeedX: Math.cos(angle) * speed,
                    baseSpeedY: Math.sin(angle) * speed,

                    // Текущая скорость (будет меняться от мыши)
                    speedX: Math.cos(angle) * speed,
                    speedY: Math.sin(angle) * speed,

                    alpha: this.random(0.5, 1),

                    color: this.color(),

                    pulse: this.random(0, Math.PI * 2),
                    pulseSpeed: this.random(0.015, 0.05),

                    glowMultiplier: config.glowMultiplier,

                    // Для шлейфа
                    trail: [],
                    maxTrailLength: Math.floor(radius / 2)

                });

            }

        }

    },

    update(p) {

        // --- ЭФФЕКТ ПАРАЛЛАКСА ---
        // Частицы переднего плана сильнее реагируют на мышь
        const parallaxStrength = p.layer === 'front' ? 0.015 :
                                  p.layer === 'middle' ? 0.007 : 0.002;

        if (this.targetMouseX > -100) {
            // Мышь на экране — частицы мягко отталкиваются
            const dx = p.x - this.targetMouseX;
            const dy = p.y - this.targetMouseY;
            const dist = Math.sqrt(dx * dx + dy * dy) + 1;

            // Сила отталкивания обратно пропорциональна расстоянию
            const force = Math.min(200 / dist, 2);

            p.speedX += (dx / dist) * force * parallaxStrength;
            p.speedY += (dy / dist) * force * parallaxStrength;
        }

        // Возвращаемся к базовой скорости (инерция)
        p.speedX += (p.baseSpeedX - p.speedX) * 0.02;
        p.speedY += (p.baseSpeedY - p.speedY) * 0.02;

        // Движение
        p.x += p.speedX;
        p.y += p.speedY;

        // Плавное зацикливание
        const margin = p.radius * 3;
        if (p.x < -margin) p.x = this.width + margin;
        if (p.x > this.width + margin) p.x = -margin;
        if (p.y < -margin) p.y = this.height + margin;
        if (p.y > this.height + margin) p.y = -margin;

        // Пульсация
        p.pulse += p.pulseSpeed;

        // --- ШЛЕЙФ (TRAIL) ---
        p.trail.push({ x: p.x, y: p.y, age: 0 });
        if (p.trail.length > p.maxTrailLength) {
            p.trail.shift();
        }
        // Старим следы
        for (const t of p.trail) {
            t.age++;
        }

    },

    draw(p) {

        const pulseValue = Math.sin(p.pulse);

        // --- РИСУЕМ ШЛЕЙФ ---
        if (p.trail.length > 1 && (p.layer === 'front' || p.layer === 'middle')) {
            this.ctx.beginPath();
            this.ctx.moveTo(p.trail[0].x, p.trail[0].y);

            for (let i = 1; i < p.trail.length; i++) {
                this.ctx.lineTo(p.trail[i].x, p.trail[i].y);
            }

            const trailAlpha = p.alpha * 0.2;
            this.ctx.globalAlpha = trailAlpha;
            this.ctx.strokeStyle = p.color;
            this.ctx.lineWidth = p.radius * 0.5;
            this.ctx.shadowBlur = p.radius * p.glowMultiplier * 0.5;
            this.ctx.shadowColor = p.color;
            this.ctx.stroke();
        }

        // --- ОСНОВНОЕ СВЕЧЕНИЕ (ВНЕШНЕЕ) ---
        const outerGlow = p.radius * 4 * p.glowMultiplier + pulseValue * p.radius * 3;

        this.ctx.beginPath();
        this.ctx.globalAlpha = p.alpha * (0.3 + Math.abs(pulseValue) * 0.3);
        this.ctx.shadowBlur = outerGlow;
        this.ctx.shadowColor = p.color;

        // Внешний ореол — крупнее и прозрачнее
        const outerGradient = this.ctx.createRadialGradient(
            p.x, p.y, p.radius * 0.2,
            p.x, p.y, p.radius * 2.5
        );
        outerGradient.addColorStop(0, p.color);
        outerGradient.addColorStop(1, 'transparent');

        this.ctx.fillStyle = outerGradient;
        this.ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
        this.ctx.fill();

        // --- ЯДРО ЧАСТИЦЫ (ЯРКОЕ) ---
        const coreGlow = p.radius * 2 * p.glowMultiplier + pulseValue * p.radius;

        this.ctx.beginPath();
        this.ctx.globalAlpha = p.alpha * (0.7 + Math.abs(pulseValue) * 0.3);
        this.ctx.shadowBlur = coreGlow;
        this.ctx.shadowColor = "#ffffff";

        // Градиент: белая сердцевина → цвет → прозрачность
        const coreGradient = this.ctx.createRadialGradient(
            p.x, p.y, 0,
            p.x, p.y, p.radius
        );
        coreGradient.addColorStop(0, '#ffffff');
        coreGradient.addColorStop(0.2, '#ffffff');
        coreGradient.addColorStop(0.5, p.color);
        coreGradient.addColorStop(1, 'transparent');

        this.ctx.fillStyle = coreGradient;
        this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        this.ctx.fill();

        // --- БЛИК (МАЛЕНЬКАЯ БЕЛАЯ ТОЧКА В ЦЕНТРЕ) ---
        if (p.layer === 'front') {
            this.ctx.beginPath();
            this.ctx.globalAlpha = p.alpha * (0.8 + pulseValue * 0.2);
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.arc(p.x, p.y, p.radius * 0.25, 0, Math.PI * 2);
            this.ctx.fill();
        }

    },

    animate() {

        // Плавное движение мыши (интерполяция)
        this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
        this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

        this.ctx.clearRect(0, 0, this.width, this.height);

        // Сортируем по слоям: сначала дальние, потом ближние
        const sorted = [...this.particles].sort((a, b) => {
            const order = { back: 0, middle: 1, front: 2 };
            return order[a.layer] - order[b.layer];
        });

        for (const particle of sorted) {
            this.update(particle);
            this.draw(particle);
        }

        this.connect();

        requestAnimationFrame(() => this.animate());

    },

    connect() {

        // Соединяем только частицы одного слоя
        const maxDistances = { front: 220, middle: 180, back: 120 };

        for (const [layerName, maxDistance] of Object.entries(maxDistances)) {

            const layerParticles = this.particles.filter(p => p.layer === layerName);

            for (let a = 0; a < layerParticles.length; a++) {

                for (let b = a + 1; b < layerParticles.length; b++) {

                    const p1 = layerParticles[a];
                    const p2 = layerParticles[b];

                    const dx = p1.x - p2.x;
                    const dy = p1.y - p2.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance > maxDistance) continue;

                    const opacity = (1 - distance / maxDistance) * 0.3;

                    this.ctx.globalAlpha = opacity;
                    this.ctx.strokeStyle = "#f2b5c5";
                    this.ctx.lineWidth = layerName === 'front' ? 1.5 : 
                                          layerName === 'middle' ? 1 : 0.5;

                    this.ctx.shadowBlur = layerName === 'front' ? 12 : 6;
                    this.ctx.shadowColor = "#f2b5c5";

                    this.ctx.beginPath();
                    this.ctx.moveTo(p1.x, p1.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();

                }

            }

        }

        this.ctx.globalAlpha = 1;
        this.ctx.shadowBlur = 0;

    }

};