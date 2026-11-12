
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

// =====================================
// RISK ALERT POP-UP AND SOUND
// =====================================

let alertMuted = false;
let alertAudioContext = null;
let activeAlertOscillators = [];

const alertMessages = {
    Normal: {
        title: "All Clear!",
        message: "The monitored parameters are within the prototype's normal demonstration range. Continue monitoring and check official weather updates.",
        icon: "✓",
        className: "normal"
    },

    Moderate: {
        title: "Weather Conditions Changing",
        message: "Some parameters are elevated. Stay attentive to changing conditions and keep an eye on official advisories.",
        icon: "!",
        className: "moderate"
    },

    High: {
        title: "High Risk Detected!",
        message: "The prototype has detected multiple elevated parameters or a high-wind override. Stay prepared and follow official advisories.",
        icon: "⚠",
        className: "high"
    },

    Severe: {
        title: "SEVERE WEATHER ALERT!",
        message: "The prototype assessment has reached its highest demonstration category. Check official warnings and follow instructions from authorised authorities.",
        icon: "⚠",
        className: "severe"
    }
};


// CREATE POP-UP AND STYLING

function createRiskAlert() {

    if (document.getElementById("riskAlertOverlay")) return;

    const style = document.createElement("style");

    style.id = "riskAlertStyles";

    style.textContent = `
        #riskAlertOverlay {
            position: fixed;
            inset: 0;
            z-index: 99999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(2, 8, 20, .78);
            backdrop-filter: blur(7px);
            opacity: 0;
            transition: opacity .25s ease;
        }
#riskAlertOverlay[hidden] {
    display: none !important;
}
        #riskAlertOverlay.show {
            opacity: 1;
        }

        #riskAlertBox {
            --alert-colour: #20c997;
            position: relative;
            width: min(100%, 440px);
            padding: 32px 28px 26px;
            text-align: center;
            color: #eef7ff;
            background: #101d31;
            border: 1px solid var(--alert-colour);
            border-top: 5px solid var(--alert-colour);
            border-radius: 18px;
            box-shadow: 0 18px 65px rgba(0,0,0,.5);
            transform: translateY(18px) scale(.96);
            transition: transform .25s ease;
            font-family: inherit;
        }

        #riskAlertOverlay.show #riskAlertBox {
            transform: translateY(0) scale(1);
        }

        #riskAlertBox.moderate {
            --alert-colour: #f0b429;
        }

        #riskAlertBox.high {
            --alert-colour: #ff7043;
        }

        #riskAlertBox.severe {
            --alert-colour: #ff3b55;
            animation: riskAlertPulse 1.2s ease-in-out 2;
        }

        #riskAlertIcon {
            display: grid;
            place-items: center;
            width: 66px;
            height: 66px;
            margin: 0 auto 17px;
            border-radius: 50%;
            color: var(--alert-colour);
            border: 2px solid var(--alert-colour);
            font-size: 34px;
            font-weight: 800;
            background: color-mix(in srgb, var(--alert-colour) 12%, transparent);
        }

        #riskAlertTitle {
            margin: 0 0 12px;
            color: var(--alert-colour);
            font-size: clamp(21px, 5vw, 27px);
        }

        #riskAlertMessage {
            margin: 0 auto 22px;
            max-width: 350px;
            color: #c7d4e5;
            line-height: 1.65;
            font-size: 14px;
        }

        #riskAlertNote {
            display: block;
            margin: 0 0 20px;
            color: #91a5bd;
            font-size: 11px;
            line-height: 1.5;
        }

        #riskAlertActions {
            display: flex;
            justify-content: center;
            gap: 11px;
            flex-wrap: wrap;
        }

        #riskAlertActions button {
            min-width: 125px;
            padding: 11px 18px;
            border-radius: 8px;
            border: 1px solid var(--alert-colour);
            cursor: pointer;
            font: inherit;
            font-size: 13px;
            font-weight: 700;
            transition: transform .2s ease, opacity .2s ease;
        }

        #riskAlertActions button:hover {
            transform: translateY(-2px);
        }

        #riskAlertMute {
            color: var(--alert-colour);
            background: transparent;
        }

        #riskAlertDismiss {
            color: #081321;
            background: var(--alert-colour);
        }

        @keyframes riskAlertPulse {
            0%, 100% {
                box-shadow: 0 18px 65px rgba(0,0,0,.5);
            }

            50% {
                box-shadow: 0 0 28px color-mix(in srgb, var(--alert-colour) 45%, transparent),
                0 18px 65px rgba(0,0,0,.5);
            }
        }

        @media (max-width: 480px) {
            #riskAlertBox {
                padding: 27px 19px 22px;
            }

            #riskAlertActions {
                flex-direction: column;
            }

            #riskAlertActions button {
                width: 100%;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #riskAlertOverlay,
            #riskAlertBox {
                transition: none;
            }

            #riskAlertBox.severe {
                animation: none;
            }
        }
    `;

    document.head.appendChild(style);

    const overlay = document.createElement("div");

    overlay.id = "riskAlertOverlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "presentation");

    overlay.innerHTML = `
        <section id="riskAlertBox"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="riskAlertTitle"
            aria-describedby="riskAlertMessage">

            <div id="riskAlertIcon" aria-hidden="true"></div>

            <h2 id="riskAlertTitle"></h2>

            <p id="riskAlertMessage"></p>

            <small id="riskAlertNote">
                TRINETRA prototype assessment — not an official weather warning.
            </small>

            <div id="riskAlertActions">

                <button type="button" id="riskAlertMute">
                    Mute Sound
                </button>

                <button type="button" id="riskAlertDismiss">
                    Dismiss
                </button>

            </div>
        </section>
    `;

    document.body.appendChild(overlay);

    document.getElementById("riskAlertDismiss")
        .addEventListener("click", closeRiskAlert);

    document.getElementById("riskAlertMute")
        .addEventListener("click", function () {

            alertMuted = !alertMuted;

            this.textContent = alertMuted
                ? "Unmute Sound"
                : "Mute Sound";

            if (alertMuted) {
                stopRiskSound();
            }
        });

    overlay.addEventListener("click", function (event) {

        if (event.target === overlay) {
            closeRiskAlert();
        }
    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && !overlay.hidden) {
            closeRiskAlert();
        }
    });
}


// STOP SOUND

function stopRiskSound() {

    activeAlertOscillators.forEach(oscillator => {

        try {
            oscillator.stop();
        } catch (error) {
            // Oscillator may already have stopped.
        }
    });

    activeAlertOscillators = [];
}


// PLAY DIFFERENT SOUNDS FOR EACH RISK LEVEL

async function playRiskSound(category) {

    if (alertMuted) return;

    const soundPatterns = {

        Normal: [
            { frequency: 660, duration: 0.16, gap: 0.04 }
        ],

        Moderate: [
            { frequency: 540, duration: 0.16, gap: 0.10 },
            { frequency: 540, duration: 0.16, gap: 0.04 }
        ],

        High: [
            { frequency: 780, duration: 0.13, gap: 0.08 },
            { frequency: 780, duration: 0.13, gap: 0.08 },
            { frequency: 780, duration: 0.13, gap: 0.04 }
        ],

        Severe: [
            { frequency: 920, duration: 0.18, gap: 0.08 },
            { frequency: 620, duration: 0.18, gap: 0.08 },
            { frequency: 920, duration: 0.18, gap: 0.08 },
            { frequency: 620, duration: 0.18, gap: 0.08 },
            { frequency: 920, duration: 0.18, gap: 0.04 }
        ]
    };

    const pattern = soundPatterns[category];

    if (!pattern) return;

    try {

        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        if (!alertAudioContext) {
            alertAudioContext = new AudioContextClass();
        }

        if (alertAudioContext.state === "suspended") {
            await alertAudioContext.resume();
        }

        stopRiskSound();

        let startAt = alertAudioContext.currentTime + 0.03;

        pattern.forEach(note => {

            const oscillator = alertAudioContext.createOscillator();
            const gain = alertAudioContext.createGain();

            oscillator.type = "sine";

            oscillator.frequency.setValueAtTime(
                note.frequency,
                startAt
            );

            gain.gain.setValueAtTime(0.0001, startAt);

            gain.gain.exponentialRampToValueAtTime(
                0.16,
                startAt + 0.02
            );

            gain.gain.exponentialRampToValueAtTime(
                0.0001,
                startAt + note.duration
            );

            oscillator.connect(gain);
            gain.connect(alertAudioContext.destination);

            oscillator.start(startAt);

            oscillator.stop(startAt + note.duration + 0.02);

            activeAlertOscillators.push(oscillator);

            startAt += note.duration + note.gap;
        });

    } catch (error) {

        console.warn(
            "TRINETRA alert sound could not be played:",
            error
        );
    }
}


// SHOW POP-UP

function showRiskAlert(category) {

    createRiskAlert();

    const message = alertMessages[category];

    if (!message) return;

    const overlay = document.getElementById("riskAlertOverlay");
    const box = document.getElementById("riskAlertBox");

    box.className = message.className;

    document.getElementById("riskAlertIcon").textContent =
        message.icon;

    document.getElementById("riskAlertTitle").textContent =
        message.title;

    document.getElementById("riskAlertMessage").textContent =
        message.message;

    document.getElementById("riskAlertMute").textContent =
        alertMuted ? "Unmute Sound" : "Mute Sound";

    overlay.hidden = false;

    requestAnimationFrame(() => {
        overlay.classList.add("show");
    });

    playRiskSound(category);

    document.getElementById("riskAlertDismiss").focus();
}


// CLOSE POP-UP

function closeRiskAlert() {

    const overlay = document.getElementById("riskAlertOverlay");

    if (!overlay || overlay.hidden) return;

    overlay.classList.remove("show");

    stopRiskSound();

    window.setTimeout(() => {
        overlay.hidden = true;
    }, 260);
}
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

showRiskAlert(result.category);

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
closeRiskAlert();
    emptyResult.hidden = false;
    resultContent.hidden = true;

    resultContent.className = "result-content";

    riskScore.textContent = "0";
    scoreFill.style.width = "0%";

    document.querySelectorAll(".preset-btn").forEach(button => {
        button.classList.remove("selected");
    });
});
