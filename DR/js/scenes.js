/*
==========================================================
scenes.js

Движок переключения сцен.

Отвечает за:
- переход между сценами
- анимации
- запуск событий при входе в сцену
- блокировку двойных кликов

Все остальные модули (player, cake и т.д.)
слушают события sceneChanged.

==========================================================
*/

const Scenes = {

    current: 0,

    locked: false,

    duration: 800,

    list: [],

    init() {

        this.list = [...document.querySelectorAll(".scene")];

        this.list.forEach((scene, index) => {

            scene.classList.remove("active", "exit");

            if (index === 0)
                scene.classList.add("active");

        });

        this.bindButtons();

        this.emit();

    },

    bindButtons() {

        document.querySelectorAll(".next-btn").forEach(btn => {

            btn.addEventListener("click", () => {

                this.next();

            });

        });

    },

    next() {

        if (this.locked) return;

        if (this.current >= this.list.length - 1) return;

        this.go(this.current + 1);

    },

    previous() {

        if (this.locked) return;

        if (this.current <= 0) return;

        this.go(this.current - 1);

    },

    go(index) {

        if (index === this.current) return;

        this.locked = true;

        const currentScene = this.list[this.current];
        const nextScene = this.list[index];

        currentScene.classList.add("exit");

        nextScene.classList.add("active");

        setTimeout(() => {

            currentScene.classList.remove("active");
            currentScene.classList.remove("exit");

            this.current = index;

            this.locked = false;

            this.emit();

        }, this.duration);

    },

    emit() {

        document.dispatchEvent(

            new CustomEvent("sceneChanged", {

                detail: {

                    index: this.current,

                    scene: this.list[this.current]

                }

            })

        );

    }

};


/* ------------------------------------------ */

window.addEventListener("DOMContentLoaded", () => {

    Scenes.init();

});