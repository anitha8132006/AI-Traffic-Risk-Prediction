const API_URL = "http://127.0.0.1:8000";

let severityChart = null;
let causeChart = null;
let roadChart = null;

let currentData = null;


// =====================================================
// START
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    setupNavigation();

    setupStateSelector();

    loadStates();

});


// =====================================================
// NAVIGATION
// =====================================================

function setupNavigation() {

    const buttons =
        document.querySelectorAll(".nav-item");

    const pages =
        document.querySelectorAll(".page");


    buttons.forEach(button => {

        button.addEventListener("click", () => {

            const pageName =
                button.dataset.page;


            buttons.forEach(item => {
                item.classList.remove("active");
            });


            button.classList.add("active");


            pages.forEach(page => {
                page.classList.remove("active");
            });


            const page =
                document.getElementById(pageName);


            if (page) {
                page.classList.add("active");
            }


            window.location.hash = pageName;


            setTimeout(() => {

                if (severityChart) {
                    severityChart.resize();
                }

                if (causeChart) {
                    causeChart.resize();
                }

                if (roadChart) {
                    roadChart.resize();
                }

            }, 100);

        });

    });

}


// =====================================================
// STATE SELECTOR
// =====================================================

function setupStateSelector() {

    const select =
        document.getElementById("stateSelect");


    select.addEventListener("change", () => {

        if (select.value) {

            loadState(
                select.value
            );

        }

    });

}


// =====================================================
// LOAD STATES
// =====================================================

async function loadStates() {

    const select =
        document.getElementById("stateSelect");


    try {

        const response =
            await fetch(
                `${API_URL}/states`
            );


        if (!response.ok) {

            throw new Error(
                "States API failed"
            );

        }


        const data =
            await response.json();


        select.innerHTML = "";


        data.states.forEach(state => {

            const option =
                document.createElement("option");

            option.value = state;

            option.textContent = state;

            select.appendChild(option);

        });


        if (
            data.states.includes(
                "Tamil Nadu"
            )
        ) {

            select.value =
                "Tamil Nadu";

            loadState("Tamil Nadu");

        }
        else if (
            data.states.length > 0
        ) {

            select.value =
                data.states[0];

            loadState(
                data.states[0]
            );

        }

    }
    catch (error) {

        console.error(error);

        select.innerHTML =
            `<option>
                API connection failed
            </option>`;

    }

}


// =====================================================
// LOAD STATE
// =====================================================

async function loadState(state) {

    try {

        const response =
            await fetch(
                `${API_URL}/state/${encodeURIComponent(state)}`
            );


        if (!response.ok) {

            throw new Error(
                "State API failed"
            );

        }


        const data =
            await response.json();


        console.log(
            "State data:",
            data
        );


        currentData = data;


        updateDashboard(data);

    }
    catch (error) {

        console.error(error);

    }

}


// =====================================================
// UPDATE
// =====================================================

function updateDashboard(data) {

    updateOverview(data);

    updateSeverity(data);

    updateCauses(data);

    updateRoads(data);

    updatePrediction(data);

    updateInsights(data);

}


// =====================================================
// OVERVIEW
// =====================================================

function updateOverview(data) {

    text(
        "totalCases",
        number(data.total_cases)
    );


    text(
        "totalInjured",
        number(data.total_injured)
    );


    text(
        "totalDeaths",
        number(data.total_died)
    );


    text(
        "riskScore",
        decimal(data.risk_score)
    );


    text(
        "selectedStateName",
        data.state
    );


    text(
        "riskCategory",
        data.risk_category
    );


    text(
        "overviewRisk",
        data.risk_category
    );


    text(
        "majorCause",
        data.major_cause
    );


    text(
        "fatalityRate",
        percent(data.fatality_rate)
    );


    text(
        "injuryRate",
        percent(data.injury_rate)
    );


    text(
        "deathInjuryRatio",
        decimal(data.death_injury_ratio)
    );


    text(
        "highwayAccidentRate",
        percent(
            data.highway_accident_rate
        )
    );


    updateRiskBadge(
        data.risk_category
    );

}


// =====================================================
// RISK BADGE
// =====================================================

function updateRiskBadge(category) {

    const badge =
        document.getElementById(
            "riskCategory"
        );


    if (!badge) {
        return;
    }


    badge.textContent =
        category || "--";


    if (category === "High") {

        badge.style.background =
            "#fef2f2";

        badge.style.color =
            "#dc2626";

    }
    else if (category === "Medium") {

        badge.style.background =
            "#fffbeb";

        badge.style.color =
            "#d97706";

    }
    else {

        badge.style.background =
            "#f0fdf4";

        badge.style.color =
            "#16a34a";

    }

}


// =====================================================
// SEVERITY
// =====================================================

function updateSeverity(data) {

    text(
        "fatalityRateSeverity",
        percent(data.fatality_rate)
    );


    text(
        "injuryRateSeverity",
        percent(data.injury_rate)
    );


    text(
        "deathsSeverity",
        number(data.total_died)
    );


    text(
        "injuredSeverity",
        number(data.total_injured)
    );


    createSeverityChart(data);

}


// =====================================================
// CAUSES
// =====================================================

function updateCauses(data) {

    progress(
        "overspeedingBar",
        "overspeedingValue",
        data.overspeeding_rate
    );


    progress(
        "dangerousDrivingBar",
        "dangerousDrivingValue",
        data.dangerous_driving_rate
    );


    progress(
        "drunkDrivingBar",
        "drunkDrivingValue",
        data.drunk_driving_rate
    );


    progress(
        "fatigueBar",
        "fatigueValue",
        data.fatigue_rate
    );


    progress(
        "mechanicalDefectBar",
        "mechanicalDefectValue",
        data.mechanical_defect_rate
    );


    progress(
        "animalCrossingBar",
        "animalCrossingValue",
        data.animal_crossing_rate
    );


    progress(
        "roadInfrastructureBar",
        "roadInfrastructureValue",
        data.road_infrastructure_rate
    );


    createCauseChart(data);

}


// =====================================================
// ROADS
// =====================================================

function updateRoads(data) {

    text(
        "nationalHighwayCases",
        number(
            data.national_highways_cases
        )
    );


    text(
        "stateHighwayCases",
        number(
            data.state_highways_cases
        )
    );


    text(
        "expresswayCases",
        number(
            data.expressways_cases
        )
    );


    text(
        "otherRoadCases",
        number(
            data.other_roads_cases
        )
    );


    createRoadChart(data);

}


// =====================================================
// PREDICTION
// =====================================================

function updatePrediction(data) {

    text(
        "predictionState",
        data.state
    );


    text(
        "predictionRisk",
        data.risk_category
    );


    text(
        "predictionScore",
        decimal(data.risk_score)
    );

}


// =====================================================
// INSIGHTS
// =====================================================

function updateInsights(data) {

    text(
        "insightState",
        data.state
    );


    text(
        "insightMajorCause",
        data.major_cause
    );


    text(
        "insightRiskCategory",
        data.risk_category
    );


    let message;


    if (data.risk_category === "High") {

        message =
            `${data.state} is classified as High traffic risk ` +
            `based on the project-defined risk score. ` +
            `The major contributing factor identified in ` +
            `the available data is ${data.major_cause}.`;

    }
    else if (
        data.risk_category === "Medium"
    ) {

        message =
            `${data.state} is classified as Medium traffic risk ` +
            `based on the project-defined risk score. ` +
            `The major contributing factor identified in ` +
            `the available data is ${data.major_cause}.`;

    }
    else {

        message =
            `${data.state} is classified as Low traffic risk ` +
            `based on the project-defined risk score. ` +
            `The major contributing factor identified in ` +
            `the available data is ${data.major_cause}.`;

    }


    text(
        "insightText",
        message
    );

}


// =====================================================
// PROGRESS
// =====================================================

function progress(
    barId,
    valueId,
    value
) {

    const bar =
        document.getElementById(barId);

    const valueElement =
        document.getElementById(valueId);


    if (!bar || !valueElement) {
        return;
    }


    const n =
        Number(value) || 0;


    valueElement.textContent =
        `${n.toFixed(2)}%`;


    const width =
        Math.max(
            0,
            Math.min(
                100,
                n
            )
        );


    bar.style.width =
        `${width}%`;

}


// =====================================================
// SEVERITY CHART
// =====================================================

function createSeverityChart(data) {

    const canvas =
        document.getElementById(
            "severityChart"
        );


    if (!canvas) {
        return;
    }


    if (severityChart) {

        severityChart.destroy();

    }


    severityChart =
        new Chart(
            canvas,
            {

                type: "doughnut",

                data: {

                    labels: [
                        "Accidents",
                        "Injured",
                        "Deaths"
                    ],

                    datasets: [{

                        data: [

                            Number(
                                data.total_cases
                            ) || 0,

                            Number(
                                data.total_injured
                            ) || 0,

                            Number(
                                data.total_died
                            ) || 0

                        ],

                        backgroundColor: [
                            "#2563eb",
                            "#f59e0b",
                            "#ef4444"
                        ],

                        borderWidth: 0

                    }]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    cutout: "68%",

                    plugins: {

                        legend: {

                            position: "bottom",

                            labels: {

                                usePointStyle: true,

                                padding: 18,

                                font: {
                                    size: 10
                                }

                            }

                        }

                    }

                }

            }
        );

}


// =====================================================
// CAUSE CHART
// =====================================================

function createCauseChart(data) {

    const canvas =
        document.getElementById(
            "causeChart"
        );


    if (!canvas) {
        return;
    }


    if (causeChart) {

        causeChart.destroy();

    }


    causeChart =
        new Chart(
            canvas,
            {

                type: "bar",

                data: {

                    labels: [

                        "Overspeeding",

                        "Dangerous Driving",

                        "Drunk Driving",

                        "Fatigue",

                        "Mechanical Defect",

                        "Animal Crossing",

                        "Road Infrastructure"

                    ],

                    datasets: [{

                        label: "Rate (%)",

                        data: [

                            Number(
                                data.overspeeding_rate
                            ) || 0,

                            Number(
                                data.dangerous_driving_rate
                            ) || 0,

                            Number(
                                data.drunk_driving_rate
                            ) || 0,

                            Number(
                                data.fatigue_rate
                            ) || 0,

                            Number(
                                data.mechanical_defect_rate
                            ) || 0,

                            Number(
                                data.animal_crossing_rate
                            ) || 0,

                            Number(
                                data.road_infrastructure_rate
                            ) || 0

                        ],

                        backgroundColor:
                            "#2563eb",

                        borderRadius: 5,

                        borderSkipped: false

                    }]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            display: false
                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: true,

                            grid: {
                                color: "#eef1f5"
                            }

                        },

                        x: {

                            grid: {
                                display: false
                            },

                            ticks: {

                                font: {
                                    size: 8
                                },

                                maxRotation: 35,

                                minRotation: 20

                            }

                        }

                    }

                }

            }
        );

}


// =====================================================
// ROAD CHART
// =====================================================

function createRoadChart(data) {

    const canvas =
        document.getElementById(
            "roadChart"
        );


    if (!canvas) {
        return;
    }


    if (roadChart) {

        roadChart.destroy();

    }


    roadChart =
        new Chart(
            canvas,
            {

                type: "bar",

                data: {

                    labels: [

                        "National Highways",

                        "State Highways",

                        "Expressways",

                        "Other Roads"

                    ],

                    datasets: [{

                        label: "Accident Cases",

                        data: [

                            Number(
                                data.national_highways_cases
                            ) || 0,

                            Number(
                                data.state_highways_cases
                            ) || 0,

                            Number(
                                data.expressways_cases
                            ) || 0,

                            Number(
                                data.other_roads_cases
                            ) || 0

                        ],

                        backgroundColor:
                            "#7c3aed",

                        borderRadius: 6,

                        borderSkipped: false

                    }]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            display: false
                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: true,

                            grid: {
                                color: "#eef1f5"
                            }

                        },

                        x: {

                            grid: {
                                display: false
                            }

                        }

                    }

                }

            }
        );

}


// =====================================================
// HELPERS
// =====================================================

function text(id, value) {

    const element =
        document.getElementById(id);


    if (element) {

        element.textContent =
            value;

    }

}


function number(value) {

    const n =
        Number(value);


    if (!Number.isFinite(n)) {

        return "--";

    }


    return n.toLocaleString("en-IN");

}


function decimal(value) {

    const n =
        Number(value);


    if (!Number.isFinite(n)) {

        return "--";

    }


    return n.toFixed(3);

}


function percent(value) {

    const n =
        Number(value);


    if (!Number.isFinite(n)) {

        return "--";

    }


    return `${n.toFixed(2)}%`;

}