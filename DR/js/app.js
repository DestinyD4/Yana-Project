/*
==================================================
app.js

Главный файл.

Инициализирует остальные модули.

==================================================
*/

window.addEventListener("DOMContentLoaded", () => {

    // Частицы
    Particles.init();

    // Плеер
    Player.init();

    // Торт
    Cake.init();


});

/*
==================================================
Сцена 3
Показ скрытых фотографий
==================================================
*/

window.addEventListener("DOMContentLoaded",()=>{


    const smellBtn = document.getElementById("showSmell");

    const gallery = document.querySelector(".hidden-gallery");


    if(!smellBtn || !gallery) return;


    smellBtn.addEventListener("click",()=>{


        gallery.classList.add("show");


        smellBtn.textContent = "Все это ты, мое солнышко ❤️";


    });


});
/*
==================================================
Сцена 5
Построчное появление текста "Моё счастье"
==================================================
*/

function startTypingHappy(){

    const text = document.querySelectorAll("#happyText p");

    if(!text.length) return;


    text.forEach((line, index)=>{

        line.classList.remove("show");


        setTimeout(()=>{

            line.classList.add("show");

        }, index * 1200);


    });

}


/*
==================================================
Обработка смены сцен

Все события проекта находятся здесь.

==================================================
*/

document.addEventListener("sceneChanged", e => {

    const scene = e.detail.index;

    switch (scene) {

        case 1:

            // Появление фотографии

            break;

        case 2:

            // Кнопка "Продолжение"

            break;

        case 4:

            startTypingHappy();

            break;

        case 5:

            Player.reset();

            break;

        case 6:

            startTypingLove();

            break;

        case 9:

            Cake.show();

            break;

    }

});