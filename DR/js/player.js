/*
==========================================================

player.js

Кастомный неоновый аудиоплеер.

Функции:

✔ Play / Pause
✔ Обновление прогресса
✔ Перемотка
✔ Отображение времени
✔ Сброс при смене сцены
✔ Автоматическая смена иконки
✔ Мини-плейлист

==========================================================
*/


const Player = {


    audio:null,

    playBtn:null,

    progress:null,

    progressFill:null,

    currentTime:null,

    duration:null,

    title:null,


    isPlaying:false,



    init(){


        this.audio =
            document.getElementById("audio");


        this.playBtn =
            document.getElementById("playBtn");


        this.progress =
            document.querySelector(".progress");


        this.progressFill =
            document.querySelector(".progress-fill");


        this.currentTime =
            document.getElementById("currentTime");


        this.duration =
            document.getElementById("duration");


        this.title =
            document.getElementById("trackName")
            ||
            document.querySelector(".track-name");



        if(!this.audio)
            return;



        this.bind();


        this.tracks();


    },



/*================================================*/

    bind(){


        if(this.playBtn){

            this.playBtn.addEventListener(
                "click",
                ()=>{
                    this.toggle();
                }
            );

        }



        this.audio.addEventListener(
            "loadedmetadata",
            ()=>{

                this.updateDuration();

            }
        );



        this.audio.addEventListener(
            "timeupdate",
            ()=>{

                this.updateProgress();

            }
        );



        this.audio.addEventListener(
            "ended",
            ()=>{

                this.stop();

            }
        );



        if(this.progress){

            this.progress.addEventListener(
                "click",
                e=>{

                    this.seek(e);

                }
            );

        }


    },



/*================================================*/

    toggle(){


        if(this.audio.paused){

            this.play();

        }

        else{

            this.pause();

        }


    },



/*================================================*/

    play(){


        this.audio.play();


        this.isPlaying = true;


        if(this.playBtn)
            this.playBtn.innerHTML = "❚❚";



        const player =
            document.querySelector(".player");


        if(player)
            player.classList.add("playing");


    },



/*================================================*/

    pause(){


        this.audio.pause();


        this.isPlaying = false;


        if(this.playBtn)
            this.playBtn.innerHTML = "▶";



        const player =
            document.querySelector(".player");


        if(player)
            player.classList.remove("playing");


    },



/*================================================*/

    stop(){


        this.audio.pause();


        this.audio.currentTime = 0;


        this.isPlaying = false;



        if(this.playBtn)
            this.playBtn.innerHTML = "▶";



        if(this.progressFill)
            this.progressFill.style.width = "0%";



        const player =
            document.querySelector(".player");


        if(player)
            player.classList.remove("playing");



        this.updateCurrent();


    },



/*================================================*/

    reset(){


        this.stop();


    },



/*================================================*/

    updateProgress(){


        if(!this.audio.duration)
            return;



        const percent =

            this.audio.currentTime /
            this.audio.duration *
            100;



        if(this.progressFill)

            this.progressFill.style.width =
                percent + "%";



        this.updateCurrent();


    },



/*================================================*/

    seek(event){


        const rect =
            this.progress.getBoundingClientRect();



        const x =
            event.clientX - rect.left;



        const percent =
            x / rect.width;



        this.audio.currentTime =

            percent *
            this.audio.duration;


    },



/*================================================*/

    updateCurrent(){


        if(!this.currentTime)
            return;



        this.currentTime.textContent =

            this.format(
                this.audio.currentTime
            );


    },



/*================================================*/

    updateDuration(){


        if(!this.duration)
            return;



        this.duration.textContent =

            this.format(
                this.audio.duration
            );


    },



/*================================================*/

    format(seconds){


        if(isNaN(seconds))
            return "00:00";



        const min =
            Math.floor(seconds / 60);



        const sec =
            Math.floor(seconds % 60);



        return (

            String(min).padStart(2,"0")
            +
            ":"
            +
            String(sec).padStart(2,"0")

        );


    },



/*================================================*/
/*
    Мини-плейлист
*/
/*================================================*/


    tracks(){


        const items =

            document.querySelectorAll(
                ".playlist-item"
            );



        items.forEach(item=>{


            item.addEventListener(
                "click",
                ()=>{


                    const src =
                        item.dataset.src;



                    if(!src)
                        return;



                    this.audio.pause();



                    this.audio.src =
                        src;



                    this.audio.currentTime = 0;



                    if(this.progressFill)

                        this.progressFill.style.width =
                            "0%";



                    if(this.currentTime)

                        this.currentTime.textContent =
                            "00:00";



                    items.forEach(i=>{

                        i.classList.remove(
                            "active"
                        );

                    });



                    item.classList.add(
                        "active"
                    );



                    if(this.title)

                        this.title.textContent =
                            item.textContent.trim();



                    this.audio.play();



                    this.isPlaying = true;



                    if(this.playBtn)

                        this.playBtn.innerHTML =
                            "❚❚";



                    const player =
                        document.querySelector(".player");


                    if(player)

                        player.classList.add(
                            "playing"
                        );


                }
            );


        });


    }


};