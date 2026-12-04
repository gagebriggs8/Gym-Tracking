export function calculateRecovery(workouts, muscleMap){

    const recovery = {

        Chest:100,
        Back:100,
        Shoulders:100,
        Biceps:100,
        Triceps:100,
        Quads:100,
        Hamstrings:100,
        Calves:100

    };

    if(!workouts.length){
        return recovery;
    }

    const recentWorkouts =
    workouts.slice(-5);

    recentWorkouts.forEach(
        workout=>{

        workout.exercises.forEach(
            exercise=>{

            const muscles =
            muscleMap[
                exercise.name
            ];

            if(!muscles) return;

            muscles.forEach(
                muscle=>{

                recovery[muscle] =

                Math.max(
                    0,
                    recovery[muscle]-20
                );

                });

            });

        });

    return recovery;

}

export function recommendTrainingDay(
    recovery
){

    const chest =
    recovery.Chest;

    const back =
    recovery.Back;

    const legs = Math.min(
        recovery.Quads,
        recovery.Hamstrings
    );

    if(
        legs>=chest &&
        legs>=back
    ){
        return "Legs";
    }

    if(back>=chest){
        return "Pull";
    }

    return "Push";

}

export function recoveryColor(value){

    if(value>=80){
        return "green";
    }

    if(value>=50){
        return "orange";
    }

    return "red";

}