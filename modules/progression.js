export function estimate1RM(weight,reps){

    return Math.round(
        weight*(1+reps/30)
    );

}

export function calculateVolume(sets){

    return sets.reduce(
        (total,set)=>{

            return total +

            (Number(set.weight)||0) *

            (Number(set.reps)||0);

        },
        0
    );

}

export function suggestWeight(previousSets){

    if(
        !previousSets ||
        !previousSets.length
    ){
        return null;
    }

    const averageReps=

    previousSets.reduce(
        (sum,set)=>

        sum+Number(set.reps),

        0
    )

    /

    previousSets.length;

    const weight=

    Number(
        previousSets[0].weight
    );

    if(averageReps>=10){

        return weight+10;

    }

    if(averageReps>=8){

        return weight+5;

    }

    if(averageReps<5){

        return Math.max(
            0,
            weight-5
        );

    }

    return weight;

}

export function progressionStatus(previousSets){

    const suggested=
    suggestWeight(
        previousSets
    );

    if(!previousSets){

        return 'NEW';

    }

    const current=

    Number(
        previousSets[0].weight
    );

    if(suggested>current){

        return 'INCREASE';

    }

    if(suggested<current){

        return 'DELOAD';

    }

    return 'MAINTAIN';

}