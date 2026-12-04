export const templates = {

    PushA:[
        'Bench Press',
        'Incline Bench Press',
        'Lateral Raise',
        'Pushdown',
        'Overhead Extension'
    ],

    PushB:[
        'Dumbbell Bench Press',
        'Machine Chest Press',
        'Arnold Press',
        'Cable Fly',
        'Skull Crusher'
    ],

    PushC:[
        'Weighted Dip',
        'Incline Bench Press',
        'Machine Shoulder Press',
        'Lateral Raise',
        'Pushdown'
    ],

    PullA:[
        'Pull Up',
        'Barbell Row',
        'Lat Pulldown',
        'Hammer Curl',
        'Cable Curl'
    ],

    PullB:[
        'Chest Supported Row',
        'Cable Row',
        'Pull Up',
        'EZ Curl',
        'Hammer Curl'
    ],

    PullC:[
        'Rack Pull',
        'Lat Pulldown',
        'Cable Row',
        'Preacher Curl',
        'Incline Curl'
    ],

    LegsA:[
        'Squat',
        'Romanian Deadlift',
        'Leg Press',
        'Hamstring Curl',
        'Standing Calf Raise'
    ],

    LegsB:[
        'Front Squat',
        'Hack Squat',
        'Leg Extension',
        'Hamstring Curl',
        'Seated Calf Raise'
    ],

    LegsC:[
        'Bulgarian Split Squat',
        'Romanian Deadlift',
        'Leg Press',
        'Leg Extension',
        'Standing Calf Raise'
    ]
};

export function getTemplateRotation(lastTemplate){

    const order=[
        'PushA','PullA','LegsA',
        'PushB','PullB','LegsB',
        'PushC','PullC','LegsC'
    ];

    const index=
    order.indexOf(lastTemplate);

    if(index===-1){
        return order[0];
    }

    return order[
        (index+1)%order.length
    ];
}