let workoutStartTime =
null;

let workoutTimer =
null;

let restTimer =
null;

export function startWorkoutTimer(
    callback
){

    workoutStartTime =
    Date.now();

    clearInterval(
        workoutTimer
    );

    workoutTimer =
    setInterval(()=>{

        const elapsed =

        Math.floor(

            (
                Date.now()
                -
                workoutStartTime
            ) / 1000

        );

        callback(
            formatTime(
                elapsed
            )
        );

    },1000);

}

export function stopWorkoutTimer(){

    clearInterval(
        workoutTimer
    );

}

export function startRestTimer(

    seconds,

    callback,

    finished

){

    let remaining =
    seconds;

    clearInterval(
        restTimer
    );

    restTimer =
    setInterval(()=>{

        callback(
            formatTime(
                remaining
            )
        );

        remaining--;

        if(
            remaining<0
        ){

            clearInterval(
                restTimer
            );

            if(
                finished
            ){

                finished();

            }

        }

    },1000);

}

export function stopRestTimer(){

    clearInterval(
        restTimer
    );

}

function formatTime(
    seconds
){

    const mins =

    Math.floor(
        seconds/60
    );

    const secs =

    seconds%60;

    return

    String(mins)
    .padStart(2,'0')

    +

    ':'

    +

    String(secs)
    .padStart(2,'0');

}