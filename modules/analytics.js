export function totalVolume(
    workouts
){

    let volume = 0;

    workouts.forEach(
        workout=>{

        workout.exercises.forEach(
            exercise=>{

            volume +=
            exercise.volume || 0;

        });

    });

    return volume;

}

export function monthlyVolume(
    workouts
){

    const month =
    new Date().getMonth();

    let volume = 0;

    workouts.forEach(
        workout=>{

        const date =
        new Date(
            workout.date
        );

        if(
            date.getMonth()
            === month
        ){

            workout.exercises
            .forEach(
            exercise=>{

                volume +=
                exercise.volume || 0;

            });

        }

    });

    return volume;

}

export function totalSets(
    workouts
){

    let sets = 0;

    workouts.forEach(
        workout=>{

        workout.exercises.forEach(
            exercise=>{

            sets +=
            exercise.sets.length;

        });

    });

    return sets;

}

export function workoutFrequency(
    workouts
){

    if(
        workouts.length===0
    ){
        return 0;
    }

    const days = new Set();

    workouts.forEach(
        workout=>{

        days.add(
            new Date(
                workout.date
            ).toDateString()
        );

    });

    return days.size;

}

export function lifetimeStats(
    workouts
){

    return {

        workouts:
        workouts.length,

        volume:
        totalVolume(
            workouts
        ),

        sets:
        totalSets(
            workouts
        ),

        frequency:
        workoutFrequency(
            workouts
        )

    };

}