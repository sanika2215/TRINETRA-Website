
// =====================================
// TRINETRA RISK SIMULATOR
// Prototype demonstration risk model
// =====================================


// PRESET SCENARIOS

const presets = {
    normal: {
        windSpeed: 20,
        pressureDrop: 0.5,
        rainfall: 1,
        waterRise: 2,
        lightning: 0,
        temperature: 28,
        humidity: 55,
        windDirection: 90,
        dust: 20,
        currentPressure: 1012
    },

    moderate: {
        windSpeed: 45,
        pressureDrop: 1.5,
        rainfall: 5,
        waterRise: 8,
        lightning: 2,
        temperature: 33,
        humidity: 75,
        windDirection: 180,
        dust: 45,
        currentPressure: 1008
    },

    high: {
        windSpeed: 75,
        pressureDrop: 3,
        rainfall: 20,
        waterRise: 20,
        lightning: 5,
        temperature: 36,
        humidity: 85,
        windDirection: 225,
        dust: 90,
        currentPressure: 1002
    },

    severe: {
        windSpeed: 110,
        pressureDrop: 5,
        rainfall: 45,
        waterRise: 35,
        lightning: 10,
        temperature: 39,
        humidity: 95,
        windDirection: 270,
        dust: 160,
        currentPressure: 995
    }
};


// GET HTML ELEMENTS

const riskForm = document.getElementById("riskForm");
const formError = document.getElementById("formError");

const emptyResult = document.getElementById("emptyResult");
const resultContent = document.getElementById("resultContent");

const riskLevel = document.getElementById("riskLevel");
const riskScore = document.getElementById("riskScore");
const scoreFill = document.getElementById("scoreFill");

const riskDescription = document.getElementById("riskDescription");
const observationsList = document.getElementById("observationsList");
const riskAdvice = document.getElementById("riskAdvice");


// INPUT FIELD IDS

const inputIds = [
    "windSpeed",
    "pressureDrop",
    "rainfall",
    "waterRise",
    "lightning",
    "temperature",
    "humidity",
    "windDirection",
    "dust",
    "currentPressure"
];


// READ ALL INPUT VALUES

function getInputValues() {

    const values = {};

    inputIds.forEach(id => {
        const input = document.getElementById(id);
        values[id] = input.value.trim() === ""
            ? NaN
            : Number(input.value);
    });

    return values;
}


// VALIDATE INPUTS

function validateInputs(values) {

    const rules = {
        windSpeed: [0, 300],
        pressureDrop: [-20, 30],
        rainfall: [0, 500],
        waterRise: [0, 500],
        lightning: [0, 1000],
        temperature: [-20, 60],
        humidity: [0, 100],
        windDirection: [0, 360],
        dust: [0, 1000],
        currentPressure: [800, 1100]
    };

    for (const id of inputIds) {

        const value = values[id];
        const [minimum, maximum] = rules[id];

        if (!Number.isFinite(value)) {
            return "Please enter all ten sensor parameters.";
        }

        if (value < minimum || value > maximum) {
            return `Please enter a valid value for ${id}. Allowed range: ${minimum} to ${maximum}.`;
        }
    }

    if (!Number.isInteger(values.lightning)) {
        return "Lightning detections must be a whole number.";
    }

    if (!Number.isInteger(values.windDirection)) {
        return "Wind direction must be a whole number between 0 and 360.";
    }

    return "";
}


// CONVERT PARAMETER VALUES INTO SEVERITY LEVELS
// 0 = Normal
// 1 = Moderate
// 2 = High
// 3 = Severe

function getWindSeverity(value) {
    if (value >= 89) return 3;
    if (value >= 62) return 2;
    if (value >= 31) return 1;
    return 0;
}

function getPressureSeverity(value) {
    if (value >= 4) return 3;
    if (value >= 2) return 2;
    if (value >= 1) return 1;
    return 0;
}

function getRainSeverity(value) {
    if (value >= 35) return 3;
    if (value >= 7.5) return 2;
    if (value >= 2) return 1;
    return 0;
}

function getWaterSeverity(value) {
    if (value >= 30) return 3;
    if (value >= 15) return 2;
    if (value >= 5) return 1;
    return 0;
}

function getLightningSeverity(value) {
    if (value >= 9) return 3;
    if (value >= 4) return 2;
    if (value >= 1) return 1;
    return 0;
}


// CALCULATE WEIGHTED RISK SCORE

function calculateRisk(values) {

    const parameters = [
        {
            name: "Wind speed",
            severity: getWindSeverity(values.windSpeed),
            weight: 35
        },
        {
            name: "Pressure drop",
            severity: getPressureSeverity(values.pressureDrop),
            weight: 25
        },
        {
            name: "Rainfall",
            severity: getRainSeverity(values.rainfall),
            weight: 20
        },
        {
            name: "Water-level rise",
            severity: getWaterSeverity(values.waterRise),
            weight: 15
        },
        {
            name: "Lightning activity",
            severity: getLightningSeverity(values.lightning),
            weight: 5
        }
    ];

    let score = 0;

    parameters.forEach(parameter => {
        score += parameter.weight *
            parameter.severity / 3;
    });

    score = Math.round(score);

    // Classify the weighted score

    let category;

    if (score >= 75) {
        category = "Severe";
    } else if (score >= 50) {
        category = "High";
    } else if (score >= 25) {
        category = "Moderate";
    } else {
        category = "Normal";
    }

    // Conservative demonstration override:
    // Wind speed of 89 km/h or above means at least High.

    if (values.windSpeed >= 89 &&
        (category === "Normal" || category === "Moderate")) {
        category = "High";
    }

    return {
        score,
        category,
        parameters
    };
}


// ADD OBSERVATIONS

function getObservations(values, parameters) {

    const observations = [];

    parameters.forEach(parameter => {

        const levels = ["Normal", "Moderate", "High", "Severe"];

        observations.push(
            `${parameter.name}: ${levels[parameter.severity]}`
        );
    });

    // Context-only parameters

    if (values.temperature >= 38) {
        observations.push("Temperature: Very high contextual reading");
    } else if (values.temperature >= 32) {
        observations.push("Temperature: Elevated contextual reading");
    }

    if (values.humidity >= 90) {
        observations.push("Humidity: Very high");
    } else if (values.humidity >= 80) {
        observations.push("Humidity: High");
    } else if (values.humidity >= 70) {
        observations.push("Humidity: Elevated");
    }

    if (values.dust >= 150) {
        observations.push("PM2.5: Very high contextual reading");
    } else if (values.dust >= 60) {
        observations.push("PM2.5: Elevated contextual reading");
    }

    observations.push(
        `Wind direction: ${values.windDirection}°`
    );

    observations.push(
        `Current atmospheric pressure: ${values.currentPressure} hPa`
    );

    return observations;
}


// RESULT DESCRIPTIONS

const resultInformation = {
    Normal: {
        description:
            "The weighted parameters are currently within the prototype's normal demonstration range.",
        advice:
            "Continue monitoring environmental readings. Always refer to official weather updates.",
        cssClass: "normal-result"
    },

    Moderate: {
        description:
            "Some monitored parameters show elevated conditions in the prototype risk assessment.",
        advice:
            "Monitor changing weather conditions and remain aware of official advisories.",
        cssClass: "moderate-result"
    },

    High: {
        description:
            "The assessment indicates multiple elevated parameters or a high-wind override.",
        advice:
            "Review local conditions, remain prepared and follow official weather and disaster-management advisories.",
        cssClass: "high-result"
    },

    Severe: {
        description:
            "The weighted prototype assessment has reached its highest demonstration category.",
        advice:
            "Check official warnings and follow instructions from authorised emergency and disaster-management authorities.",
        cssClass: "severe-result"
    }
};


// DISPLAY RESULT

function displayResult(result, values) {

    const information = resultInformation[result.category];

    emptyResult.hidden = true;
    resultContent.hidden = false;

    resultContent.className =
        "result-content " + information.cssClass;

    riskLevel.textContent = result.category;
    riskScore.textContent = result.score;

    scoreFill.style.width = result.score + "%";

    riskDescription.textContent =
        information.description;

    riskAdvice.textContent =
        information.advice;

    observationsList.innerHTML = "";

    const observations = getObservations(
        values,
        result.parameters
    );

    observations.forEach(observation => {

        const item = document.createElement("li");

        item.textContent = observation;

        observationsList.appendChild(item);
    });
}


// FORM SUBMISSION

riskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const values = getInputValues();

    const error = validateInputs(values);

    if (error) {

        formError.textContent = error;
        formError.classList.add("show");

        return;
    }

    formError.textContent = "";
    formError.classList.remove("show");

    const result = calculateRisk(values);

    displayResult(result, values);

    document.getElementById("resultPanel")
        .scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
});


// PRESET BUTTONS

document.querySelectorAll(".preset-btn").forEach(button => {

    button.addEventListener("click", function() {

        const selectedPreset = this.dataset.preset;
        const presetValues = presets[selectedPreset];

        inputIds.forEach(id => {

            document.getElementById(id).value =
                presetValues[id];
        });

        formError.textContent = "";
        formError.classList.remove("show");

        // Highlight the selected preset

        document.querySelectorAll(".preset-btn").forEach(btn => {
            btn.classList.remove("selected");
        });

        this.classList.add("selected");
    });
});


// RESET FORM

riskForm.addEventListener("reset", function() {

    formError.textContent = "";
    formError.classList.remove("show");

    emptyResult.hidden = false;
    resultContent.hidden = true;

    resultContent.className = "result-content";

    riskScore.textContent = "0";
    scoreFill.style.width = "0%";

    document.querySelectorAll(".preset-btn").forEach(button => {
        button.classList.remove("selected");
    });
});
