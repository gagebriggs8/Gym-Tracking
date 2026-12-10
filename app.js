const APP_VERSION =
'11.0.0';


let db;
 
try{
 
    db=
    JSON.parse(
        localStorage.getItem(
            'fitness-db'
        )
    );
 
}catch{
 
    db=null;
 
}
 
db=db||{
workouts:[],
foods:[],
weights:[],
personalRecords:{},
volumePRs:{},
badges:[],
templates:[],
measurements:[],
favorites:[],
recentExercises:[],

settings:{
    goalMode:'hypertrophy',
    lastTemplate:null,
    calorieGoal:2500,
    proteinGoal:200
}
};

db.workouts ??= [];

db.foods ??= [];

db.weights ??= [];

db.personalRecords ??= {};

db.volumePRs ??= {};

db.badges ??= [];

db.templates ??= [];

db.measurements ??= [];

db.favorites ??= [];

db.recentExercises ??= [];

db.settings ??= {

    goalMode:'hypertrophy',

    lastTemplate:null,

    calorieGoal:2500,

    proteinGoal:200

};

let lastSaved =
null;


const exerciseStats = {
    personalRecords:{},
    volumeRecords:{},
    oneRMRecords:{}
};

let workoutStartTime = null;


function calculateLifetimeVolume(){

    let total=0;

    db.workouts.forEach(workout=>{

        workout.exercises.forEach(ex=>{

            total +=
            ex.volume || 0;

        });

    });

    return total;

}

function muscleGroupVolume(){

    const totals={};

    db.workouts.forEach(
        workout=>{

            workout.exercises.forEach(
                exercise=>{

                    const volume =
                    exercise.volume || 0;

                    const muscles =

                    exerciseMuscles[
                        exercise.name
                    ];

                    if(!muscles)
                        return;

                    muscles.forEach(
                        muscle=>{

                            if(
                                !totals[muscle]
                            ){

                                totals[muscle]=0;

                            }

                            totals[muscle]+=
                            volume;

                        }
                    );

                });

        });

    return totals;

}

function calculateWorkoutCount(){

    return db.workouts.length;

}

function estimateWorkoutOneRM(exercise){

    let best=0;

    db.workouts.forEach(workout=>{

        workout.exercises.forEach(ex=>{

            if(ex.name!==exercise)
                return;

            ex.sets.forEach(set=>{

                const rm=
                estimate1RM(
                    set.weight,
                    set.reps
                );

                best=Math.max(
                    best,
                    rm
                );

            });

        });

    });

    return best;

}

const exerciseDatabase = {

Chest:[
"Bench Press",
"Incline Bench Press",
"Decline Bench Press",
"Dumbbell Bench Press",
"Machine Chest Press",
"Cable Fly",
"Pec Deck",
"Dips"
],

Back:[
"Pull Up",
"Lat Pulldown",
"Barbell Row",
"Cable Row",
"T Bar Row",
"Rack Pull",
"Chest Supported Row"
],

Shoulders:[
"Military Press",
"Arnold Press",
"Lateral Raise",
"Front Raise",
"Rear Delt Fly"
],

Biceps:[
"Barbell Curl",
"Hammer Curl",
"Preacher Curl",
"Cable Curl",
"Incline Curl"
],

Triceps:[
"Pushdown",
"Skull Crusher",
"Dips",
"Overhead Extension"
],

Quads:[
"Squat",
"Front Squat",
"Leg Press",
"Leg Extension",
"Split Squat"
],

Hamstrings:[
"Romanian Deadlift",
"Ham Curl",
"Good Morning"
],

Calves:[
"Standing Calf Raise",
"Seated Calf Raise"
]

};

const exerciseMuscles = {

"Bench Press":["Chest","Triceps"],
"Incline Bench Press":["Chest","Shoulders"],
"Dumbbell Bench Press":["Chest","Triceps"],
"Machine Chest Press":["Chest"],

"Pull Up":["Back","Biceps"],
"Lat Pulldown":["Back","Biceps"],
"Barbell Row":["Back","Biceps"],

"Military Press":["Shoulders","Triceps"],
"Arnold Press":["Shoulders"],

"Squat":["Quads","Hamstrings"],
"Front Squat":["Quads"],
"Leg Press":["Quads"],
"Romanian Deadlift":["Hamstrings"]

};

function calculateRecovery(){

    const recovery={

        Chest:100,
        Back:100,
        Shoulders:100,
        Biceps:100,
        Triceps:100,
        Quads:100,
        Hamstrings:100,
        Calves:100

    };

    const recentWorkouts =
    db.workouts.slice(-5);

    recentWorkouts.forEach(
        workout=>{

            const daysAgo =

            Math.floor(

                (
                    Date.now()
                    -
                    new Date(
                        workout.date
                    )
                )
                /
                (1000*60*60*24)

            );

            workout.exercises.forEach(
                exercise=>{

                    const muscles=

                    exerciseMuscles[
                        exercise.name
                    ];

                    if(!muscles)
                        return;

                    muscles.forEach(
                        muscle=>{

                            const penalty=

                            Math.max(
                                0,
                                60-(daysAgo*20)
                            );

                            recovery[
                                muscle
                            ] -= penalty;

                        }
                    );

                }
            );

        }
    );

    Object.keys(
        recovery
    ).forEach(key=>{

        recovery[key]=

        Math.max(
            0,
            Math.min(
                100,
                recovery[key]
            )
        );

    });

    return recovery;

}

function recommendWorkout(){

    const recovery =
    calculateRecovery();

    const chest =
    recovery.Chest;

    const back =
    recovery.Back;

    const legs =
    Math.min(
      recovery.Quads,
      recovery.Hamstrings
    );

    if(legs>chest && legs>back){

        return "Legs";

    }

    if(back>chest){

        return "Pull";

    }

    return "Push";

}

function trainingAssistant(){

    const recovery =
    calculateRecovery();

    const recommendation =
    recommendWorkout();

    const weakest =

    Object.entries(
        recovery
    )

    .sort(
        (a,b)=>a[1]-b[1]
    )[0];

    return {

        recommendation,

        recovery,

        weakest

    };

}

function getNextTemplate(split){

    const last =

    db.settings
    .lastTemplate;

    const options =

    [
        split+'A',
        split+'B',
        split+'C'
    ];

    if(
        !last ||
        !options.includes(last)
    ){

        return options[0];

    }

    const index =
    options.indexOf(last);

    return options[
        (index+1)%options.length
    ];

}

document
.getElementById(
'saveNutritionGoals'
)
.onclick=()=>{

    db.settings.calorieGoal =

    Number(
        calorieGoal.value
    );

    db.settings.proteinGoal =

    Number(
        proteinGoal.value
    );

    save();

    renderNutritionGoals();

};

function dailyNutrition(){

    const today =

    new Date()
    .toDateString();

    const foods =

    db.foods.filter(
        food=>

        new Date(
            food.date
        )
        .toDateString()

        ===

        today

    );

    return {

        calories:

        foods.reduce(
            (a,b)=>
            a+b.calories,
            0
        ),

        protein:

        foods.reduce(
            (a,b)=>
            a+b.protein,
            0
        ),

        carbs:

        foods.reduce(
            (a,b)=>
            a+b.carbs,
            0
        ),

        fat:

        foods.reduce(
            (a,b)=>
            a+b.fat,
            0
        )

    };

}

function renderNutritionGoals(){

    const panel =
    document.getElementById(
        'nutritionProgress'
    );

    if(!panel) return;

    const totals =
    dailyNutrition();

    const caloriePercent =
    Math.round(
        (
            totals.calories /
            db.settings.calorieGoal
        ) * 100
    );

    const proteinPercent =
    Math.round(
        (
            totals.protein /
            db.settings.proteinGoal
        ) * 100
    );

    panel.innerHTML = `

    Calories:
    ${totals.calories}
    /
    ${db.settings.calorieGoal}
    (${caloriePercent}%)

    <br><br>

    Protein:
    ${totals.protein}g
    /
    ${db.settings.proteinGoal}g
    (${proteinPercent}%)

    <br><br>

    Carbs:
    ${totals.carbs}g

    <br>

    Fat:
    ${totals.fat}g

    `;

}

function nutritionScore(){
 
    const totals =
    dailyNutrition();
 
    const calories =
    Math.min(
        100,
        Math.round(
            (
                totals.calories /
                db.settings.calorieGoal
            ) * 100
        )
    );
 
    const protein =
    Math.min(
        100,
        Math.round(
            (
                totals.protein /
                db.settings.proteinGoal
            ) * 100
        )
    );
 
    return Math.round(
        (
            calories +
            protein
        ) / 2
    );
 
}


const workouts={

Push:[
['Bench Press','Incline DB Press','Shoulder Press','Lateral Raise','Tricep Pushdown'],
['Incline Bench','Dumbbell Press','Arnold Press','Cable Fly','Overhead Extension']
],
Pull:[
['Deadlift','Barbell Row','Lat Pulldown','Face Pull','Hammer Curl'],
['Rack Pull','Cable Row','Pullups','Rear Delt Fly','EZ Curl']
],
Legs:[
['Squat','Leg Press','Romanian Deadlift','Leg Curl','Calf Raise'],
['Front Squat','Bulgarian Split Squat','Leg Extension','Ham Curl','Seated Calf Raise']
]
};

const workoutTemplates = {

PushA:[
"Bench Press",
"Incline Bench Press",
"Shoulder Press",
"Lateral Raise",
"Pushdown"
],

PushB:[
"Dumbbell Bench Press",
"Machine Chest Press",
"Arnold Press",
"Cable Fly",
"Skull Crusher"
],

PushC:[
"Weighted Dip",
"Incline Bench Press",
"Machine Shoulder Press",
"Lateral Raise",
"Overhead Extension"
],

PullA:[
"Pull Up",
"Barbell Row",
"Lat Pulldown",
"Hammer Curl",
"Cable Curl"
],

PullB:[
"Chest Supported Row",
"Cable Row",
"Pull Up",
"EZ Curl",
"Hammer Curl"
],

PullC:[
"Rack Pull",
"Lat Pulldown",
"Barbell Row",
"Preacher Curl",
"Incline Curl"
],

LegsA:[
"Squat",
"Romanian Deadlift",
"Leg Press",
"Hamstring Curl",
"Standing Calf Raise"
],

LegsB:[
"Front Squat",
"Hack Squat",
"Leg Extension",
"Ham Curl",
"Seated Calf Raise"
],

LegsC:[
"Bulgarian Split Squat",
"Romanian Deadlift",
"Leg Press",
"Leg Extension",
"Standing Calf Raise"
]

};

function save(){
    lastSaved =
    new Date()
    .toLocaleString();
    try{
 
        localStorage.setItem(
 
            'fitness-db',
 
            JSON.stringify(
                db
            )
 
        );
 
    }catch(error){
 
        console.error(
            error
        );
 
        alert(
            'Failed to save data'
        );
 
    }
 
}


function populateExerciseDatabase(){

    const selector =
    document.getElementById(
        'exerciseSelector'
    );

    selector.innerHTML='';

    Object.values(
        exerciseDatabase
    )
    .flat()
    .sort()
    .forEach(exercise=>{

        selector.innerHTML+=`

        <option>

        ${exercise}

        </option>

        `;

    });

}

function filterExercises(){

    const search =
    document.getElementById(
        'exerciseSearch'
    )
    .value
    .toLowerCase();

    const selector =
    document.getElementById(
        'exerciseSelector'
    );

    selector.innerHTML='';

    Object.values(
        exerciseDatabase
    )
    .flat()
    .filter(ex=>

        ex
        .toLowerCase()
        .includes(search)

    )
    .sort()
    .forEach(ex=>{

        selector.innerHTML += `

        <option>

            ${ex}

        </option>

        `;

    });

}

function nextSplit(){
const last=db.workouts.at(-1);
if(!last)return 'Push';
if(last.split==='Push')return 'Pull';
if(last.split==='Pull')return 'Legs';
return 'Push';
}

function estimate1RM(weight,reps){
    return Math.round(weight * (1 + reps/30));
}

function calculateVolume(sets){

    let volume = 0;

    sets.forEach(set=>{

        volume +=
        Number(set.weight || 0) *
        Number(set.reps || 0);

    });

    return volume;
}

function toggleFavorite(exercise){

    const index =

    db.favorites.indexOf(
        exercise
    );

    if(index===-1){

        db.favorites.push(
            exercise
        );

    }else{

        db.favorites.splice(
            index,
            1
        );

    }

    save();

    renderFavorites();

}

function lastExercisePerformance(exercise){

    for(let i=db.workouts.length-1;i>=0;i--){

        const found =
        db.workouts[i].exercises.find(
            e=>e.name===exercise
        );

        if(found){

            if(found.sets){

                return found.sets
                .map(
                    s=>`${s.weight}x${s.reps}`
                )
                .join(", ");

            }

        }

    }

    return "No previous workout";
}

function getLastExerciseSets(exercise){

    for(let i=db.workouts.length-1;i>=0;i--){

        const found =
        db.workouts[i].exercises.find(
            e=>e.name===exercise
        );

        if(found && found.sets){

            return found.sets;

        }

    }

    return null;

}

function generateWorkout(){

    if(!workoutStartTime){

        workoutStartTime =
        Date.now();

    }

    const split = nextSplit();

    const templateName =
    getNextTemplate(
        split
    );

    const template =
    workoutTemplates[
        templateName
    ];

    db.settings.lastTemplate =
    templateName;

    save();

    const container =
    document.getElementById(
        'workoutContainer'
    );

    container.innerHTML='';

    container.dataset.split=split;

    template.forEach(exercise=>{

        const history =
        lastExercisePerformance(exercise);

        const suggestion =
        suggestedWeight(exercise);

        const status =
        progressionIndicator(
            exercise
        );

        const previousSets =
        getLastExerciseSets(exercise);

        const card =
        document.createElement('div');

        card.className='exercise-card';

        card.innerHTML=`

        <div
        class="exercise-header"
        >

        <h3>${exercise}</h3>

        <button
        class="toggleExercise"
        type="button"
        >

        ▼

        </button>

        </div>
        <button class="removeExerciseBtn">
        Remove Exercise
        </button>

        <div class="previous-performance">

            Previous:
            ${history}

        </div>

        <div
        class="previous-performance"
        >

        Status:

        ${status}

        </div>

        <div class="previous-performance">

            Suggested:
            ${
                suggestion
                ? suggestion + ' lbs'
                : 'Use a comfortable weight'
            }

        </div>
        
        <div class="set-row-header">

            <span>Set</span>

            <span>Weight</span>

            <span>Reps</span>

        </div>

        <div class="sets">

            <div class="set-row">
                <span>1</span>

                <input
                    class="weight"
                    placeholder="Weight"
                    value="${previousSets?.[0]?.weight || ''}"
                >

                <input
                    class="reps"
                    placeholder="Reps"
                    value="${previousSets?.[0]?.reps || ''}"
                >
            </div>

            <div class="set-row">
                <span>2</span>

                <input
                    class="weight"
                    placeholder="Weight"
                    value="${previousSets?.[1]?.weight || ''}"
                >

                <input
                    class="reps"
                    placeholder="Reps"
                    value="${previousSets?.[1]?.reps || ''}"
                >
            </div>

            <div class="set-row">
                <span>3</span>

                <input
                    class="weight"
                    placeholder="Weight"
                    value="${previousSets?.[2]?.weight || ''}"
                >

                <input
                    class="reps"
                    placeholder="Reps"
                    value="${previousSets?.[2]?.reps || ''}"
                >
            </div>
        </div>

        <textarea
        class="exercise-note"
        placeholder="Exercise Notes"
        ></textarea>

        <button class="add-set-btn">
            + Add Set
        </button>

        `;

        container.appendChild(card);

    });

    document
      .querySelectorAll('.add-set-btn')
      .forEach(btn=>{

        btn.onclick=()=>{

            const setsContainer =

            btn.parentElement
            .querySelector('.sets');

            const count =
                setsContainer
                .querySelectorAll('.set-row')
                .length + 1;

            const row =
            document.createElement('div');

            row.className='set-row';

           row.innerHTML=`

            <span>${count}</span>

            <input
                class="weight"
                placeholder="Weight"
            >

            <input
                class="reps"
                placeholder="Reps"
            >

            <button
                class="remove-set-btn"
                type="button"
            >
            ×
            </button>

            `;

            setsContainer
            .appendChild(row);

            initializeRemoveSetButtons();
        };
        document
        .querySelectorAll(
        '.removeExerciseBtn'
        )
        .forEach(btn=>{

            btn.onclick=()=>{

                btn
                .closest(
                '.exercise-card'
                )
                .remove();

            };

        });

    });

    initializeRemoveSetButtons();
    initializeReplaceButtons();
    initializeExerciseCollapse();
}

function markExerciseComplete(card){

    card.classList.add(
        'completed-exercise'
    );

}

function initializeRemoveSetButtons(){

    document
    .querySelectorAll(
        '.remove-set-btn'
    )
    .forEach(btn=>{

        btn.onclick=()=>{

            const row =
            btn.closest(
                '.set-row'
            );

            row.remove();

            renumberSets(
                btn.closest('.sets')
            );

        };

    });

}

function initializeReplaceButtons(){

    document
    .querySelectorAll(
        '.replaceExerciseBtn'
    )
    .forEach(btn=>{

        btn.onclick=()=>{

            const selected =

            prompt(
            'Exercise name'
            );

            if(
            !selected
            ) return;

            const title =

            btn
            .closest(
             '.exercise-card'
            )
            .querySelector(
             'h3'
            );

            title.textContent =
            selected;

        };

    });

}

function initializeExerciseCollapse(){

    document
    .querySelectorAll(
        '.toggleExercise'
    )
    .forEach(btn=>{

        btn.onclick=()=>{

            const card =

            btn.closest(
                '.exercise-card'
            );

            const content =

            card.querySelector(
                '.sets'
            );

            content.classList.toggle(
                'collapsed'
            );

        };

    });

}


function renumberSets(container){

    container
    .querySelectorAll(
        '.set-row'
    )
    .forEach((row,index)=>{

        row.querySelector(
            'span'
        ).textContent =
        index + 1;

    });

}

function renderSavedWorkouts(){

    const container =
    document.getElementById(
        'savedWorkouts'
    );

    if(!container) return;

    container.innerHTML='';

    db.workouts
    .slice()
    .reverse()
    .forEach((workout,index)=>{

        container.innerHTML += `

        <div class="history-card">

            <strong>

            ${new Date(
                workout.date
            ).toLocaleDateString()}

            </strong>

            <br>

            ${workout.split}

            <br><br>

            <button
                onclick="deleteWorkout(${db.workouts.length-1-index})"
            >

                Delete Workout

            </button>
            <button
            onclick="editWorkout(${db.workouts.length-1-index})"
            >
            Edit
            </button>


        </div>

        `;

    });

}

function editWorkout(index){

    const workout =
    db.workouts[index];

    document
    .querySelectorAll(
    '.page'
    )
    .forEach(
        p=>p.classList.remove(
            'active'
        )
    );

    document
    .getElementById(
        'workout'
    )
    .classList.add(
        'active'
    );

    const container =
    document.getElementById(
        'workoutContainer'
    );

    container.innerHTML='';

    workout.exercises.forEach(
        exercise=>{

            addExerciseCard(
                exercise.name
            );

        }
    );

}

function deleteWorkout(index){

    const confirmed =
    confirm(
        'Delete workout?'
    );

    if(!confirmed) return;

    db.workouts.splice(
        index,
        1
    );

    save();

    refreshDashboard();

    renderCalendar();

    renderSavedWorkouts();

}

function findHistory(exercise){
for(let i=db.workouts.length-1;i>=0;i--){
 const hit=db.workouts[i].exercises.find(e=>e.name===exercise);
 if(hit)return `${hit.weight} x ${hit.reps}`;
}
return 'No History';
}

document.getElementById('generateWorkout').onclick=generateWorkout;

document.getElementById(
'saveWorkout'
).onclick=()=>{

    const exercises=[];

    document
    .querySelectorAll(
        '.exercise-card'
    )
    .forEach(card=>{

        const name =
        card.querySelector(
            'h3'
        ).innerText;

        const sets=[];

        card.querySelectorAll(
            '.set-row'
        )
        .forEach(row=>{

            const weight =
            Number(
            row.querySelector(
                '.weight'
            ).value || 0
            );

            const reps =
            Number(
            row.querySelector(
                '.reps'
            ).value || 0
            );

            sets.push({
                weight,
                reps
            });

        });

        const volume =
        calculateVolume(sets);

        if(!db.volumePRs){
            db.volumePRs = {};
        }

        if(
            !db.volumePRs[name] ||
            volume > db.volumePRs[name]
        ){
            db.volumePRs[name] = volume;
        }

        let exercisePR = false;

        sets.forEach(set=>{

            if(
            !db.personalRecords[name] ||
            set.weight >
            db.personalRecords[name]
            ){

                db.personalRecords[name] =
                set.weight;

                exercisePR=true;
                showPRPopup(

                `🏆 New PR:
                ${name}
                ${set.weight} lbs`

                );

            }

        });

        exercises.push({

            name,

            sets,

            volume,

            exercisePR

        });

        if(
            !db.recentExercises.includes(
                name
            )
        ){

            db.recentExercises.unshift(
                name
            );

        }

        db.recentExercises =

        db.recentExercises
        .slice(0,20);

        markExerciseComplete(
            card
        );


    });

    const workout = {

    date:new Date().toISOString(),

    duration:
    calculateWorkoutDuration(),

    split:
    workoutContainer.dataset.split,

    exercises

    };

    db.workouts.push(
        workout
    );

    save();

    refreshDashboard();

    renderAnalytics();

    renderCalendar();

    showWorkoutSummary(
        workout
    );    
    renderCalendar();
    alert(
      'Workout Saved'
    );

};

document
.getElementById(
'calculatePlates'
)
.onclick=()=>{

    const weight =

    Number(
        targetWeight.value
    );

    const perSide =

    (weight-45)/2;

    plateResults.innerHTML =

    `Load

    ${perSide}

    lbs

    per side`;

};

function renderLastWorkoutComparison(){

    const panel =

    document.getElementById(
        'lastWorkoutComparison'
    );

    if(!panel)
        return;

    const last =

    db.workouts.at(-1);

    if(!last){

        panel.innerHTML =
        'No Workouts Yet';

        return;

    }

    panel.innerHTML = `

        ${last.split}

        <br>

        Exercises:

        ${last.exercises.length}

        <br>

        Duration:

        ${last.duration || 0}

        min

    `;

}

function renderRecentExercises(){

    const panel =

    document.getElementById(
        'recentExercisesPanel'
    );

    if(!panel)
        return;

    panel.innerHTML='';

    db.recentExercises.forEach(
        exercise=>{

        panel.innerHTML += `

        <span
        class="quick-exercise"
        onclick="
        addExerciseCard(
            '${exercise}'
        )
        "
        >

        ${exercise}

        </span>

        `;

    });

}

function renderHeatMap(){

    const panel =

    document.getElementById(
        'muscleHeatMap'
    );

    if(!panel)
        return;

    const recovery =
    calculateRecovery();

    panel.innerHTML='';

    Object.entries(
        recovery
    ).forEach(entry=>{

        let className =

        'heat-good';

        if(entry[1]<80){

            className='heat-medium';

        }

        if(entry[1]<50){

            className='heat-bad';

        }

        panel.innerHTML += `

        <div
        class="
        history-card
        ${className}
        "
        >

        ${entry[0]}

        <br>

        ${entry[1]}%

        </div>

        `;

    });

}

document.getElementById('addFood').onclick=()=>{
const item={
name:foodName.value,
calories:+foodCalories.value,
protein:+foodProtein.value,
carbs:+foodCarbs.value,
fat:+foodFat.value,
date:new Date().toISOString()
};

db.foods.push(item);
save();
refreshDashboard();
};

document.getElementById('saveWeight').onclick=()=>{
 db.weights.push({
 date:new Date().toISOString(),
 weight:+bodyWeight.value
 });
 save();
 drawCharts();
 refreshDashboard();
};

function awardBadges(){
if(db.workouts.length===10 && !db.badges.includes('10 Workouts')){
 db.badges.push('10 Workouts');
}
}

function calculateCurrentStreak(){

    if(db.workouts.length === 0){
        return 0;
    }

    const workoutDays = [...new Set(
        db.workouts.map(w =>
            new Date(w.date)
            .toDateString()
        )
    )];

    workoutDays.sort(
        (a,b)=> new Date(b)-new Date(a)
    );

    let streak = 1;

    for(let i=1;i<workoutDays.length;i++){

        const current =
        new Date(workoutDays[i-1]);

        const previous =
        new Date(workoutDays[i]);

        const diff =
        (current - previous) /
        (1000*60*60*24);

        if(diff===1){
            streak++;
        }else{
            break;
        }
    }

    return streak;
}

function longestStreak(){

    if(db.workouts.length===0){
        return 0;
    }

    const days = [...new Set(
        db.workouts.map(w =>
            new Date(w.date)
            .toDateString()
        )
    )];

    days.sort(
        (a,b)=>new Date(a)-new Date(b)
    );

    let longest=1;
    let current=1;

    for(let i=1;i<days.length;i++){

        const diff=
        (new Date(days[i])-
         new Date(days[i-1]))
        /(1000*60*60*24);

        if(diff===1){

            current++;

            longest=Math.max(
                longest,
                current
            );

        }else{

            current=1;

        }

    }

    return longest;
}

function checkAchievements(){

    const earned=[];

    if(db.workouts.length>=10){

        earned.push(
        '🥉 10 Workouts'
        );

    }

    if(db.workouts.length>=50){

        earned.push(
        '🥈 50 Workouts'
        );

    }

    if(db.workouts.length>=100){

        earned.push(
        '🥇 100 Workouts'
        );

    }

    if(calculateCurrentStreak()>=7){

        earned.push(
        '🔥 7 Day Streak'
        );

    }

    if(calculateCurrentStreak()>=30){

        earned.push(
        '🔥 30 Day Streak'
        );

    }

    db.badges = earned;

}

function renderBadges(){

    const container =
    document.getElementById(
        'badgeContainer'
    );

    if(!container) return;

    container.innerHTML='';

    db.badges.forEach(badge=>{

        container.innerHTML += `

        <div class="history-card">

            ${badge}

        </div>

        `;

    });

}

function estimateDifficulty(workout){

    let score =

    calculateWorkoutScore(
        workout
    );

    if(score>100){

        return 'Very Hard';

    }

    if(score>60){

        return 'Moderate';

    }

    return 'Easy';

}

function weightForecast(){
 
    if(
        db.weights.length < 2
    ){
        return null;
    }
 
    const first =
    db.weights[0].weight;
 
    const latest =
    db.weights.at(-1).weight;
 
    return latest - first;
 
}


function refreshDashboard(){
    document
    .getElementById(
    'lastSavedDisplay'
    )
    .textContent =
    
    lastSaved ||
    
    'Never';

    document
    .getElementById(
    'nutritionScore'
    ).innerHTML =

    nutritionScore()

    +
    '%';

    const modifier =
    getGoalWorkoutModifier();

    document
    .getElementById(
    'deloadWarning'
    )
    .innerHTML =

    needsDeload()

    ?

    `
    <div class="history-card">

    ⚠️ Deload Recommended

    Reduce volume
    for 3-5 days

    </div>
    `

    :

    '';

    document
    .getElementById(
    'goalProgramming'
    )
    .innerHTML = `

    Rep Range:

    ${modifier.repRange}

    <br>

    Rest:

    ${modifier.rest}
    sec

    <br>

    Focus:

    ${modifier.emphasis}

    `;

    const lastWorkout =
    db.workouts.at(-1);

    if(lastWorkout){

        document
        .getElementById(
            'workoutDuration'
        )
        .textContent =

        `Duration:
        ${lastWorkout.duration || 0}
        min`;

    }

    const assistant =
    trainingAssistant();

    document
    .getElementById(
    'goalRecommendation'
    )
    .textContent =

    goalRecommendation();

    const targets =
    weeklyVolumeTargets();

    document
    .getElementById(
    'volumeTargets'
    )
    .innerHTML = `

    Chest:
    ${targets.Chest}

    <br>

    Back:
    ${targets.Back}

    <br>

    Legs:
    ${targets.Legs}

    `;

    document
    .getElementById(
    'trainingAssistant'
    )
    .innerHTML = `

    Train:

    <strong>

    ${assistant.recommendation}

    </strong>

    <br>

    Lowest Recovery:

    ${assistant.weakest[0]}

    (${assistant.weakest[1]}%)

    `;
    currentWeight.textContent=db.weights.at(-1)?.weight||0;
    workoutCount.textContent=db.workouts.length;
    streak.textContent=
    calculateCurrentStreak();

    monthlyVolume.textContent =
    monthlyVolume();

    estimatedTime.textContent =
    estimateWorkoutTime();

    bestStreak.textContent=
    longestStreak();

    const today=new Date().toDateString();
    const calories=db.foods
    .filter(x=>new Date(x.date).toDateString()===today)
    .reduce((a,b)=>a+b.calories,0);

    caloriesToday.textContent=calories;
    const nextSplitType =
    recommendWorkout();

    const templateName =
    getNextTemplate(
        nextSplitType
    );

    recommendedWorkout.innerHTML = `

    <h3>

    Recommended:

    ${nextSplitType}

    </h3>

    <div
    class="templateBadge"
    >

    ${templateName}

    </div>

    `;

    const recovery =
    calculateRecovery();

    recoveryStatus.innerHTML=`

    Chest:
    ${recovery.Chest}%

    <br>

    Back:
    ${recovery.Back}%

    <br>

    Shoulders:
    ${recovery.Shoulders}%

    <br>

    Quads:
    ${recovery.Quads}%

    <br>

    Hamstrings:
    ${recovery.Hamstrings}%

    `;

    renderReports();
    renderPRs();
    checkAchievements();
    renderBadges();
    renderFavorites();
    renderRecentExercises();
    renderHeatMap();
    renderLastWorkoutComparison();
}

function goalRecommendation(){

    const goal =
    db.settings?.goalMode ||
    'hypertrophy';

    const recommendations = {

        strength:
        'Focus on compound lifts, 3-6 reps, add weight frequently.',

        hypertrophy:
        'Aim for 8-12 reps and moderate volume.',

        fatloss:
        'Maintain strength, increase activity, prioritize protein.',

        maintenance:
        'Train consistently and retain current performance.'

    };

    return recommendations[
        goal
    ];

}

function getGoalWorkoutModifier(){

    const goal =
    db.settings.goalMode;

    const modifiers = {

        strength:{

            repRange:'3-6',

            volumeMultiplier:0.8,

            rest:180,

            emphasis:'Compound'

        },

        hypertrophy:{

            repRange:'8-12',

            volumeMultiplier:1.0,

            rest:90,

            emphasis:'Balanced'

        },

        fatloss:{

            repRange:'10-15',

            volumeMultiplier:1.2,

            rest:60,

            emphasis:'Calories'

        },

        maintenance:{

            repRange:'6-10',

            volumeMultiplier:0.9,

            rest:90,

            emphasis:'Recovery'

        }

    };

    return modifiers[
        goal
    ];

}

function weeklyVolumeTargets(){

    const goal =
    db.settings?.goalMode ||
    'hypertrophy';

    if(goal==='strength'){

        return {
            Chest:10000,
            Back:12000,
            Legs:14000
        };

    }

    if(goal==='fatloss'){

        return {
            Chest:8000,
            Back:10000,
            Legs:12000
        };

    }

    return {

        Chest:12000,
        Back:14000,
        Legs:16000

    };

}

function adaptiveVolumeTarget(){

    const base =
    weeklyVolumeTargets();

    const recovery =
    calculateRecovery();

    const result={};

    Object.keys(base)
    .forEach(group=>{

        const score =

        recovery[group] ||
        100;

        result[group] =

        Math.round(

            base[group]

            *

            (score/100)

        );

    });

    return result;

}

function renderAdaptiveTargets(){

    const panel =

    document.getElementById(
        'adaptiveTargets'
    );

    if(!panel) return;

    const targets =
    adaptiveVolumeTarget();

    panel.innerHTML='';

    Object.entries(
        targets
    )
    .forEach(entry=>{

        panel.innerHTML += `

        <div
        class="history-card"
        >

            <strong>

            ${entry[0]}

            </strong>

            <br>

            Target:

            ${entry[1]}

        </div>

        `;

    });

}

function needsDeload(){

    const recovery =
    calculateRecovery();

    const lowCount =

    Object.values(
        recovery
    )

    .filter(
        value=>value<40
    )
    .length;

    return lowCount >= 3;

}

function calculateWorkoutScore(workout){

    let score = 0;

    workout.exercises
    .forEach(ex=>{

        score +=
        ex.sets.length * 5;

        score +=
        Math.floor(
            ex.volume/500
        );

    });

    return score;

}

function calculateWorkoutDuration(){

    if(!workoutStartTime){

        return 0;

    }

    return Math.floor(

        (
            Date.now()
            -
            workoutStartTime
        )

        /

        60000

    );

}

function renderPRs(){

    const list =
    document.getElementById(
        'prList'
    );

    list.innerHTML='';

    Object.entries(
        db.personalRecords
    )
    .forEach(([name,pr])=>{

        list.innerHTML += `

        <div class="history-card">

            <h3>${name}</h3>

            <p>

            Weight PR:

            ${pr} lbs

            </p>

        </div>

        `;

    });

}

function generateWeeklyReport(){

    const oneWeekAgo =

    Date.now()

    -

    (7*24*60*60*1000);

    const workouts =

    db.workouts.filter(

        workout=>

        new Date(
            workout.date
        ).getTime()

        >=

        oneWeekAgo

    );

    let volume=0;

    workouts.forEach(
        workout=>{

            workout.exercises.forEach(
                exercise=>{

                    volume +=
                    exercise.volume || 0;

                });

        });

    return {

        workouts:
        workouts.length,

        volume

    };

}

function generateMonthlyReport(){

    const currentMonth =

    new Date()
    .getMonth();

    const workouts =

    db.workouts.filter(

        workout=>

        new Date(
            workout.date
        ).getMonth()

        ===

        currentMonth

    );

    let volume=0;

    workouts.forEach(
        workout=>{

            workout.exercises.forEach(
                exercise=>{

                    volume +=
                    exercise.volume || 0;

                });

        });

    return {

        workouts:
        workouts.length,

        volume

    };

}

function consistencyScore(){

    const days =

    new Set();

    db.workouts.forEach(
        workout=>{

            days.add(

                new Date(
                    workout.date
                )
                .toDateString()

            );

        });

    return Math.min(

        100,

        days.size*5

    );

}

function muscleImbalances(){

    const volume =
    muscleGroupVolume();

    const values =
    Object.values(volume);

    if(values.length===0){

        return [];

    }

    const average =

    values.reduce(
        (a,b)=>a+b,
        0
    )

    /

    values.length;

    return Object.entries(
        volume
    )

    .filter(
        entry=>

        entry[1]

        <

        average*0.6

    );

}

function renderPRDashboard(){

    const panel =

    document.getElementById(
        'prDashboard'
    );

    if(!panel)
        return;

    panel.innerHTML='';

    Object.entries(
        db.personalRecords
    )

    .sort(
        (a,b)=>b[1]-a[1]
    )

    .slice(0,10)

    .forEach(entry=>{

        panel.innerHTML += `

        <div
        class="history-card"
        >

            ${entry[0]}

            <br>

            ${entry[1]} lbs

        </div>

        `;

    });

}

function initializeCollapsibles(){

    document
    .querySelectorAll(
        '.collapsible-header'
    )
    .forEach(header=>{

        header.addEventListener(
            'click',
            ()=>{

                const content =
                header.nextElementSibling;

                if(!content){
                    return;
                }

                content.classList.toggle(
                    'hidden'
                );

            }
        );

    });

}

function renderReports(){

    const trend =
    weightForecast();

    weightForecastPanel.innerHTML = `

    <div class="card">

    Weight Trend:

    ${trend ?? 0}

    lbs

    </div>

    `;

    const weekly =
    generateWeeklyReport();

    const monthly =
    generateMonthlyReport();

    weeklyReport.innerHTML = `

    <div class="card">

        <h3>
        Weekly Report
        </h3>

        Workouts:

        ${weekly.workouts}

        <br>

        Volume:

        ${weekly.volume
        .toLocaleString()}

    </div>

    `;

    monthlyReport.innerHTML = `

    <div class="card">

        <h3>
        Monthly Report
        </h3>

        Workouts:

        ${monthly.workouts}

        <br>

        Volume:

        ${monthly.volume
        .toLocaleString()}

    </div>

    `;

    consistencyReport.innerHTML = `

    <div class="card">

        Consistency Score:

        ${consistencyScore()}%

    </div>

    `;

    const imbalances =
    muscleImbalances();

    imbalanceReport.innerHTML = `

    <div class="card">

        <h3>

        Undertrained Muscles

        </h3>

        ${
            imbalances
            .map(
                m=>m[0]
            )
            .join('<br>')
        }

    </div>

    `;

    renderPRDashboard();

}

function renderAnalytics(){

    const panel =
    document.getElementById(
        'analyticsPanel'
    );

    if(!panel) return;

    panel.innerHTML=`

    <div class="analytics-grid">

        <div class="analytics-card">

            <h4>
            Total Workouts
            </h4>

            <div class="summaryStat">

            ${calculateWorkoutCount()}

            </div>

        </div>

        <div class="analytics-card">

            <h4>
            Lifetime Volume
            </h4>

            <div class="summaryStat">

            ${calculateLifetimeVolume()
              .toLocaleString()}

            </div>

        </div>

        <div class="analytics-card">

            <h4>
            Exercises Logged
            </h4>

            <div class="summaryStat">

            ${Object.keys(
                db.personalRecords
            ).length}

            </div>

        </div>

    </div>

    `;

}

function renderMuscleVolume(){

    const panel=
    document.getElementById(
        'muscleVolumePanel'
    );

    if(!panel)
        return;

    const volume=
    muscleGroupVolume();

    let html='';

    Object.entries(
        volume
    )
    .sort(
        (a,b)=>
        b[1]-a[1]
    )
    .forEach(
        entry=>{

        html += `

        <div class="history-card">

            <strong>

            ${entry[0]}

            </strong>

            <br>

            ${Math.round(
                entry[1]
            ).toLocaleString()}

            lbs

        </div>

        `;

    });

    panel.innerHTML=html;

}

function renderProgressionStats(){

    const panel =

    document.getElementById(
        'analyticsPanel'
    );

    if(!panel) return;

    let increase=0;

    let maintain=0;

    let deload=0;

    Object.keys(
        db.personalRecords
    )
    .forEach(exercise=>{

        const state =

        progressionIndicator(
            exercise
        );

        if(
            state.includes(
                'Increase'
            )
        ) increase++;

        if(
            state.includes(
                'Maintain'
            )
        ) maintain++;

        if(
            state.includes(
                'Deload'
            )
        ) deload++;

    });

    panel.innerHTML += `

    <div class="analytics-card">

        <h4>
        Progression
        </h4>

        <p>
        Increase:
        ${increase}
        </p>

        <p>
        Maintain:
        ${maintain}
        </p>

        <p>
        Deload:
        ${deload}
        </p>

    </div>

    `;

}

function renderExerciseStats(exercise){

    const panel =
    document.getElementById(
        'exerciseStatsPanel'
    );

    if(!panel) return;

    const weightPR =
    db.personalRecords[
        exercise
    ] || 0;

    const volumePR =
    db.volumePRs?.[
        exercise
    ] || 0;

    const oneRM =
    estimateWorkoutOneRM(
        exercise
    );

    panel.innerHTML=`

    <div class="card">

        <h3>

        ${exercise}

        Stats

        </h3>

        <p>

        Weight PR:

        ${weightPR}

        </p>

        <p>

        Volume PR:

        ${volumePR}

        </p>

        <p>

        Estimated 1RM:

        ${oneRM}

        </p>

    </div>

    `;

}

function renderCalendar(){

    const grid =
    document.getElementById(
        'calendarGrid'
    );

    if(!grid) return;

    grid.innerHTML='';

    db.workouts.forEach(workout=>{

        let color='#999';

        if(workout.split==='Push'){
            color='#ef4444';
        }

        if(workout.split==='Pull'){
            color='#3b82f6';
        }

        if(workout.split==='Legs'){
            color='#22c55e';
        }

        grid.innerHTML += `

        <div
            class="calendar-day"
            style="
                background:${color};
                color:white;
                padding:10px;
                margin:5px;
                border-radius:10px;
            "
        >

        ${new Date(
          workout.date
        ).toLocaleDateString()}

        <br>

        ${workout.split}

        </div>

        `;

    });

}

function drawCharts(){
 
    if(!db.weights.length){
        return;
    }
 
    const ctx =
    document.getElementById(
        'weightChart'
    );
 
    if(!ctx){
        return;
    }
 
    if(window.weightChartInstance){

        window.weightChartInstance.destroy();

    }

    window.weightChartInstance =
    new Chart(
        ctx,
        {
            type:'line',
 
            data:{
                labels:db.weights.map(
                    x=>x.date.slice(0,10)
                ),
 
                datasets:[
                    {
                        label:'Weight',
 
                        data:db.weights.map(
                            x=>x.weight
                        ),
 
                        borderWidth:3,
 
                        tension:.3
                    }
                ]
            }
        }
    );
 
}


function drawStrengthChart(){
 
    const canvas =
    document.getElementById(
        'strengthChart'
    );
 
    if(!canvas){
        return;
    }
 
    const labels = [];
 
    const values = [];
 
    (db.workouts || []).forEach(        workout=>{
 
            let max = 0;

            if(
                !workout.exercises ||
                !Array.isArray(workout.exercises)
            ){
                return;
            }
 
            workout.exercises.forEach(
            exercise=>{

                if(
                    !exercise.sets ||
                    !Array.isArray(exercise.sets)
                ){
                    return;
                }

                exercise.sets.forEach(
                    set=>{

                        max = Math.max(
                            max,
                            estimate1RM(
                                Number(set.weight || 0),
                                Number(set.reps || 0)
                            )
                        );

                    }
                );

            }
        );
 
            labels.push(
 
                new Date(
                    workout.date
                ).toLocaleDateString()
 
            );
 
            values.push(max);
 
        }
    );
 
    if(window.strengthChartInstance){

        window.strengthChartInstance.destroy();

    }

    window.strengthChartInstance =
    new Chart(
        canvas,
        {
 
            type:'line',
 
            data:{
 
                labels,
 
                datasets:[
                    {
 
                        label:'Strength Trend',
 
                        data:values,
 
                        borderWidth:3,
 
                        tension:.3
 
                    }
                ]
 
            }
 
        }
    );
 
}


function runDiagnostics(){
 
    const messages=[];
 
    if(
        db.workouts.length===0
    ){
 
        messages.push(
            'No workouts logged'
        );
 
    }
 
    if(
        !db.personalRecords
    ){
 
        messages.push(
            'PR database missing'
        );
 
    }
 
    document
    .getElementById(
        'diagnostics'
    )
    .innerHTML =
    messages.length
 
    ?
 
    messages.join('<br>')
 
    :
 
    'All systems operational';
 
}


function populateHistoryDropdown(){

    const dropdown =
    document.getElementById(
        'historyExercise'
    );

    const exercises =
    new Set();

    db.workouts.forEach(workout=>{

        workout.exercises.forEach(ex=>{

            exercises.add(ex.name);

        });

    });

    dropdown.innerHTML='';

    [...exercises]
    .sort()
    .forEach(ex=>{

        dropdown.innerHTML += `
        <option>${ex}</option>
        `;

    });

}

function addExerciseCard(exercise){

    const container =
    document.getElementById(
        'workoutContainer'
    );

    const card =
    document.createElement(
        'div'
    );

    card.className =
    'exercise-card';

    card.innerHTML=`

    <div
    class="exercise-title-row"
    >

    <h3>

    ${exercise}

    <button
    type="button"
    onclick="
    toggleFavorite(
    '${exercise}'
    )
    "
    >

    ⭐

    </button>

    </h3>
    <button
    class="replaceExerciseBtn"
    type="button"
    >

    Replace

    </button>

    </div>

    <button
       class="removeExercise"
    >
       Remove
    </button>

    <div class="sets">

      <div class="set-row">

         <span>1</span>

         <input
          class="weight"
          placeholder="Weight"
         >

         <input
          class="reps"
          placeholder="Reps"
         >

      </div>

      <div class="set-row">

         <span>2</span>

         <input
          class="weight"
          placeholder="Weight"
         >

         <input
          class="reps"
          placeholder="Reps"
         >

      </div>

      <div class="set-row">

         <span>3</span>

         <input
          class="weight"
          placeholder="Weight"
         >

         <input
          class="reps"
          placeholder="Reps"
         >

      </div>

    </div>

    <button class="add-set-btn">

       + Add Set
       startRestTimer(90);

    </button>

    `;

    container.appendChild(
      card
    );

    initializeReplaceButtons();
    initializeRemoveSetButtons();


}

function renderFavorites(){

    const panel =

    document.getElementById(
        'favoriteExercises'
    );

    if(!panel)
        return;

    panel.innerHTML='';

    db.favorites.forEach(
        exercise=>{

        panel.innerHTML += `

        <span
        class="quick-exercise"
        onclick="
        addExerciseCard(
            '${exercise}'
        )
        "
        >

        ${exercise}

        </span>

        `;

    });

}

function estimateWorkoutTime(){

    const last =
    db.workouts.at(-1);

    if(!last){

        return "45 min";

    }

    const exerciseCount =
    last.exercises.length;

    const estimated =
    (exerciseCount * 8);

    return estimated
    + " min";

}

function monthlyVolume(){

    const month =
    new Date().getMonth();

    let volume=0;

    db.workouts.forEach(
        workout=>{

            const date=
            new Date(
            workout.date
            );

            if(
             date.getMonth()
             === month
            ){

                workout.exercises
                .forEach(ex=>{

                    volume +=
                    ex.volume || 0;

                });

            }

        }
    );

    return volume;

}

function showExerciseHistory(){

    const exercise=
    historyExercise.value;

    const results =
    document.getElementById(
        'historyResults'
    );

    results.innerHTML='';

    db.workouts
    .slice()
    .reverse()
    .forEach(workout=>{

        const found=
        workout.exercises.find(
            e=>e.name===exercise
        );

        if(!found) return;

        results.innerHTML += `

        <div class="history-card">

            <strong>
            ${new Date(workout.date)
              .toLocaleDateString()}
            </strong>

            <br>

            ${
              found.sets
              .map(
                s=>`${s.weight} × ${s.reps}`
              )
              .join('<br>')
            }

            <br><br>

            Volume:

            ${found.volume}

        </div>

        `;

    });

    renderExerciseStats(
        exercise
    );
}

function showWorkoutSummary(workout){

    const difficulty =
    estimateDifficulty(
        workout
    );

    let volume=0;
    let sets=0;

    workout.exercises.forEach(ex=>{

        volume +=
        ex.volume || 0;

        sets +=
        ex.sets.length;

    });

    const score =
    calculateWorkoutScore(
        workout
    );

    summaryContent.innerHTML=`

        <div class="summaryStat">

        ${workout.split}

        Day Complete

        </div>

        <p>

        Exercises:

        ${workout.exercises.length}

        </p>

        <p>

        Total Sets:

        ${sets}

        </p>

        <p>

        Total Volume:

        ${volume}

        </p>

        <p>

        Difficulty:

        ${difficulty}

        </p>

        <p>

        Workout Score:

        ${score}

        </p>

    `;
    
    summaryDialog.showModal();

}

document
.getElementById(
'addExerciseBtn'
)
.onclick=()=>{

    const exercise =
    exerciseSelector.value;

    addExerciseCard(
        exercise
    );

};

document.getElementById(
    'historyExercise'
).addEventListener(
    'change',
    showExerciseHistory
);

function suggestedWeight(exercise){

    const previous =
    getLastExerciseSets(exercise);

    if(!previous)
        return null;

    let lastWeight =
    previous[0].weight;

    let averageReps =

    previous.reduce(
        (sum,set)=>
        sum+Number(set.reps),
        0
    ) /
    previous.length;

    if(averageReps >= 8){

        return lastWeight + 5;

    }

    return lastWeight;

}

function progressionIndicator(
exercise
){

    const previous =
    getLastExerciseSets(
        exercise
    );

    if(!previous){

        return "🆕 New";

    }

    const avg =

    previous.reduce(
        (sum,set)=>

        sum+
        Number(set.reps),

        0
    )

    /

    previous.length;

    if(avg>=10){

        return "🟢 Increase";

    }

    if(avg>=8){

        return "🟡 Maintain";

    }

    return "🔴 Deload";

}

document.querySelectorAll('nav button').forEach(btn=>{
btn.addEventListener('click',()=>{
 document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
 document.getElementById(btn.dataset.page).classList.add('active');
});
});

document.getElementById('themeToggle').onclick=()=>{
 document.body.classList.toggle('dark');
};

document.getElementById('exportData').onclick=()=>{
const blob=new Blob([JSON.stringify(db)],{type:'application/json'});
const a=document.createElement('a');
a.href=URL.createObjectURL(blob);
a.download='fitness-backup.json';
a.click();
};

if('serviceWorker' in navigator){
navigator.serviceWorker.register('service-worker.js');
}

document
.getElementById(
'exerciseSearch'
)
.addEventListener(
'input',
filterExercises
);

document
.getElementById(
'addCustomExercise'
)
.onclick=()=>{

    const exercise=

    document
    .getElementById(
    'customExercise'
    )
    .value;

    if(!exercise) return;

    addExerciseCard(
        exercise
    );

};

let workoutTimer;

let workoutStart;

function startWorkoutTimer(){

    workoutStart =
    Date.now();

    clearInterval(
        workoutTimer
    );

    workoutTimer =
    setInterval(()=>{

        const seconds =

        Math.floor(

            (
                Date.now()
                -
                workoutStart
            ) / 1000

        );

        const mins =
        Math.floor(
            seconds/60
        );

        const secs =
        seconds%60;

        document
        .getElementById(
            'workoutTimerDisplay'
        )
        .textContent =

        String(mins)
        .padStart(2,'0')

        +

        ':'

        +

        String(secs)
        .padStart(2,'0');

    },1000);

}

function startRestTimer(seconds){

    let remaining =
    seconds;

    const display =
    document.getElementById(
        'restTimerDisplay'
    );

    const interval =
    setInterval(()=>{

        const mins =
        Math.floor(
            remaining/60
        );

        const secs =
        remaining%60;

        display.textContent=

        String(mins)
        .padStart(2,'0')

        +

        ':'

        +

        String(secs)
        .padStart(2,'0');

        remaining--;

        if(remaining<0){

            clearInterval(
                interval
            );

            alert(
                'Rest Complete'
            );

        }

    },1000);

}

document
.getElementById(
'startWorkoutTimer'
)
.onclick=
startWorkoutTimer;

document
.getElementById(
'startRest60'
)
.onclick=()=>{

    startRestTimer(60);

};

document
.getElementById(
'startRest90'
)
.onclick=()=>{

    startRestTimer(90);

};

document
.getElementById(
'startRest120'
)
.onclick=()=>{

    startRestTimer(120);

};

document
.getElementById(
'saveGoalMode'
)
.onclick=()=>{

    db.settings.goalMode =

    document
    .getElementById(
        'goalMode'
    )
    .value;

    save();

};

document
.getElementById(
'saveMeasurements'
)
.onclick=()=>{

    db.measurements.push({

        date:
        new Date()
        .toISOString(),

        waist:
        Number(
        waistMeasurement.value
        ),

        chest:
        Number(
        chestMeasurement.value
        ),

        arms:
        Number(
        armMeasurement.value
        ),

        thighs:
        Number(
        thighMeasurement.value
        ),

        bodyFat:
        Number(
        bodyFat.value
        )

    });

    save();

    renderMeasurements();

};

function renderMeasurements(){

    const container =

    document.getElementById(
        'measurementHistory'
    );

    if(!container) return;

    container.innerHTML='';

    db.measurements
    .slice()
    .reverse()
    .forEach(measurement=>{

        container.innerHTML += `

        <div class="history-card">

            <strong>

            ${new Date(
                measurement.date
            ).toLocaleDateString()}

            </strong>

            <br>

            Waist:
            ${measurement.waist}

            <br>

            Chest:
            ${measurement.chest}

            <br>

            Arms:
            ${measurement.arms}

            <br>

            Thighs:
            ${measurement.thighs}

            <br>

            Body Fat:
            ${measurement.bodyFat}%

        </div>

        `;

    });

}

document
.getElementById(
'saveTemplate'
)
.onclick=()=>{

    const name=

    templateName.value
    .trim();

    const exercises=

    templateExercises.value
    .split('\n')
    .map(x=>x.trim())
    .filter(Boolean);

    if(
        !name ||
        exercises.length===0
    ){
        return;
    }

    db.templates.push({

        id:
        Date.now(),

        name,

        exercises

    });

    save();

    renderTemplates();

    templateName.value='';

    templateExercises.value='';

};

function renderTemplates(){

    const container=

    document.getElementById(
        'templateList'
    );

    if(!container)
        return;

    container.innerHTML='';

    db.templates.forEach(
        template=>{

        container.innerHTML += `

        <div
        class="template-card"
        >

            <h3>

            ${template.name}

            </h3>

            <pre>

${template.exercises.join('\n')}

            </pre>

            <div
            class="template-actions"
            >

                <button
                onclick="
                loadTemplate(
                    ${template.id}
                )
                "
                >

                Use

                </button>

                <button
                onclick="
                deleteTemplate(
                    ${template.id}
                )
                "
                >

                Delete

                </button>

            </div>

        </div>

        `;

    });

}

function installDefaults(){

    if(
        db.templates.length
    ){
        return;
    }

    db.templates.push(

        {

            id:1,

            name:'Upper A',

            exercises:[

                'Bench Press',

                'Barbell Row',

                'Military Press',

                'Lat Pulldown',

                'Barbell Curl'

            ]

        },

        {

            id:2,

            name:'Lower A',

            exercises:[

                'Squat',

                'Romanian Deadlift',

                'Leg Press',

                'Ham Curl',

                'Standing Calf Raise'

            ]

        },

        {

            id:3,

            name:'Powerlifting',

            exercises:[

                'Squat',

                'Bench Press',

                'Deadlift'

            ]

        }

    );

    save();

}

function loadTemplate(id){

    const template=

    db.templates.find(
        t=>t.id===id
    );

    if(!template)
        return;

    workoutContainer.innerHTML='';

    template.exercises
    .forEach(
        exercise=>{

        addExerciseCard(
            exercise
        );

    });

    document
    .querySelectorAll(
        '.page'
    )
    .forEach(
        p=>p.classList.remove(
            'active'
        )
    );

    document
    .getElementById(
        'workout'
    )
    .classList.add(
        'active'
    );

}

function deleteTemplate(id){

    if(
        !confirm(
            'Delete Template?'
        )
    ){
        return;
    }

    db.templates=

    db.templates.filter(
        t=>t.id!==id
    );

    save();

    renderTemplates();

}

document
.getElementById(
'importData'
)
.onclick=()=>{
 
    const file =
 
    document
    .getElementById(
        'importDataFile'
    )
    .files[0];
 
    if(!file){
 
        alert(
            'Select a file'
        );
 
        return;
 
    }
 
    const reader =
    new FileReader();
 
    reader.onload=(e)=>{
 
        try{
 
            db=
            JSON.parse(
                e.target.result
            );
 
            save();
 
            location.reload();
 
        }catch{
 
            alert(
                'Invalid backup file'
            );
 
        }
 
    };
 
    reader.readAsText(
        file
    );
 
};


function showPRPopup(message){

    const popup =
    document.createElement('div');

    popup.className =
    'pr-popup';

    popup.textContent =
    message;

    document.body.appendChild(
        popup
    );

    setTimeout(()=>{

        popup.remove();

    },3000);

}

document
.getElementById(
'resetApp'
)
.onclick=()=>{

    const confirmed=

    confirm(

        'Delete ALL app data?'

    );

    if(!confirmed)
        return;

    localStorage.removeItem(
        'fitness-db'
    );

    location.reload();

};

function initializeAccordions(){

    document
    .querySelectorAll(
        '.accordion-header'
    )
    .forEach(header=>{

        header.onclick=()=>{

            const content =

            header.nextElementSibling;

            content.classList.toggle(
                'hidden'
            );

        };

    });

}


document
.getElementById(
'versionDisplay'
)
.textContent =
 
APP_VERSION;


renderMeasurements();
refreshDashboard();

populateHistoryDropdown();

drawCharts();

//drawStrengthChart();
renderCalendar();

renderSavedWorkouts();

renderAnalytics();

renderMuscleVolume();
renderProgressionStats();
populateExerciseDatabase();
installDefaults();

renderTemplates();
renderFavorites();

renderRecentExercises();

renderHeatMap();

renderAdaptiveTargets();
runDiagnostics();
initializeCollapsibles();
initializeAccordions();