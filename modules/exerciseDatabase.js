export const exerciseDatabase = {
    Chest:[
        'Bench Press',
        'Incline Bench Press',
        'Decline Bench Press',
        'Machine Chest Press',
        'Dumbbell Bench Press',
        'Cable Fly',
        'Pec Deck',
        'Push Up',
        'Weighted Dip'
    ],

    Back:[
        'Pull Up',
        'Chin Up',
        'Lat Pulldown',
        'Barbell Row',
        'Cable Row',
        'Chest Supported Row',
        'T Bar Row',
        'Rack Pull'
    ],

    Shoulders:[
        'Military Press',
        'Arnold Press',
        'Lateral Raise',
        'Front Raise',
        'Rear Delt Fly',
        'Machine Shoulder Press'
    ],

    Biceps:[
        'Barbell Curl',
        'EZ Curl',
        'Hammer Curl',
        'Cable Curl',
        'Preacher Curl',
        'Incline Curl'
    ],

    Triceps:[
        'Pushdown',
        'Overhead Extension',
        'Skull Crusher',
        'Close Grip Bench',
        'Dip'
    ],

    Quads:[
        'Squat',
        'Front Squat',
        'Hack Squat',
        'Leg Press',
        'Leg Extension',
        'Bulgarian Split Squat'
    ],

    Hamstrings:[
        'Romanian Deadlift',
        'Hamstring Curl',
        'Good Morning',
        'Glute Ham Raise'
    ],

    Calves:[
        'Standing Calf Raise',
        'Seated Calf Raise'
    ]
};

export const muscleMap = {
    'Bench Press':['Chest','Triceps'],
    'Incline Bench Press':['Chest','Shoulders'],
    'Pull Up':['Back','Biceps'],
    'Barbell Row':['Back','Biceps'],
    'Military Press':['Shoulders','Triceps'],
    'Squat':['Quads','Hamstrings'],
    'Romanian Deadlift':['Hamstrings']
};