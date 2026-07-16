// Station 4: Temperature - Interactive Webpage Logic

document.addEventListener('DOMContentLoaded', () => {
    initUnitExplorer();
    initTemperatureSimulator();
    initToolsCatalog();
    initQuiz();
});

// ==========================================
// 1. UNIT EXPLORER LOGIC
// ==========================================
function initUnitExplorer() {
    const slider = document.getElementById('unit-slider');
    const unitName = document.getElementById('unit-name');
    const unitScale = document.getElementById('unit-scale');
    const unitIcon = document.getElementById('unit-icon');
    const unitText = document.getElementById('unit-comparison-text');
    const labels = document.querySelectorAll('.slider-labels span');

    const unitData = {
        1: {
            name: "Celsius (°C)",
            scale: "Water freezes at 0°C, boils at 100°C",
            icon: "❄️",
            text: "Standard laboratory metric unit used globally. Highly practical."
        },
        2: {
            name: "Fahrenheit (°F)",
            scale: "Water freezes at 32°F, boils at 212°F",
            icon: "☀️",
            text: "Commonly used in daily life (weather, cooking) in some regions like the USA!"
        },
        3: {
            name: "Kelvin (K)",
            scale: "0 K = Absolute Zero (-273.15°C)",
            icon: "🌌",
            text: "The scientific standard unit. At 0 K, all thermal molecular movement stops completely!"
        }
    };

    function updateUnitDisplay(value) {
        const data = unitData[value];
        if (!data) return;

        // Update active label styling
        labels.forEach(label => {
            if (parseInt(label.getAttribute('data-val')) === parseInt(value)) {
                label.classList.add('active');
            } else {
                label.classList.remove('active');
            }
        });

        // Animate text changes
        unitName.style.opacity = 0;
        unitText.style.opacity = 0;

        setTimeout(() => {
            unitName.textContent = data.name;
            unitScale.textContent = data.scale;
            unitIcon.textContent = data.icon;
            unitText.textContent = data.text;

            unitName.style.opacity = 1;
            unitText.style.opacity = 1;
        }, 150);
    }

    slider.addEventListener('input', (e) => {
        updateUnitDisplay(e.target.value);
    });

    // Make labels clickable
    labels.forEach(label => {
        label.addEventListener('click', () => {
            const val = label.getAttribute('data-val');
            slider.value = val;
            updateUnitDisplay(val);
        });
    });
}

// ==========================================
// 2. TEMPERATURE SIMULATOR LOGIC
// ==========================================
function initTemperatureSimulator() {
    const tempButtons = document.querySelectorAll('.obj-btn');
    const heatSlider = document.getElementById('t-slider');
    const redColumn = document.getElementById('red-liquid-column');
    
    // Flame elements
    const flameLow = document.getElementById('flame-low');
    const flameHigh = document.getElementById('flame-high');
    const flameInner = document.getElementById('flame-inner');
    
    // Physical state overlays
    const beakerLiquid = document.getElementById('liquid-beaker');
    const iceCubes = document.getElementById('ice-cubes');
    const steamWaves = document.getElementById('steam-waves');
    const boilingBubbles = document.getElementById('boiling-bubbles');
    
    // Display readouts
    const tempRead = document.getElementById('temp-read');
    const targetTempRead = document.getElementById('target-temp-read');
    const matchStatus = document.getElementById('match-status');
    const statusBox = document.getElementById('matching-status-box');
    const checkBtn = document.getElementById('btn-check-temp');
    const stageSVG = document.querySelector('.svg-thermo-lab');

    let targetTemp = 0; // default freezing

    // Switch Target Scenario
    tempButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetVal = parseInt(btn.getAttribute('data-temp'));
            
            // Toggle active classes
            tempButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Reset target
            targetTemp = targetVal;
            targetTempRead.textContent = `${targetTemp.toFixed(1)} °C`;

            resetStatusBox();
        });
    });

    function updateTemperature(val) {
        // --- 1. Thermometer fluid column math ---
        // 0°C is y=200, 100°C is y=60. Range is 140px (1.4px per °C)
        const y_red = 200 - (val * 1.4);
        redColumn.setAttribute('y2', y_red.toString());

        // --- 2. Update digital displays ---
        tempRead.textContent = `${val.toFixed(1)} °C`;

        // --- 3. Dynamic Beaker Visuals based on Temp ---
        // Ice state
        if (val <= 5) {
            iceCubes.style.opacity = "0.95";
            beakerLiquid.setAttribute('fill', 'rgba(59, 130, 246, 0.25)'); // Ice Blue liquid
        } else {
            iceCubes.style.opacity = "0";
        }

        // Steaming & Boiling state
        if (val >= 90) {
            steamWaves.style.opacity = "0.8";
            boilingBubbles.style.opacity = "0.85";
            beakerLiquid.setAttribute('fill', 'rgba(239, 68, 68, 0.25)'); // Boiling Hot Red liquid
        } else {
            steamWaves.style.opacity = "0";
            boilingBubbles.style.opacity = "0";
            
            // Intermediate temp colors
            if (val > 5 && val < 90) {
                // Shift from light blue-teal to mild orange depending on heat
                const ratio = (val - 5) / 85;
                const r = Math.round(6 + (239 - 6) * ratio);
                const g = Math.round(182 + (68 - 182) * ratio);
                const b = Math.round(212 + (68 - 212) * ratio);
                beakerLiquid.setAttribute('fill', `rgba(${r}, ${g}, ${b}, 0.2)`);
            }
        }

        // --- 4. Bunsen Burner Flame Control ---
        if (val <= 5) {
            // Flame off
            flameLow.style.opacity = "0";
            flameHigh.style.opacity = "0";
            flameInner.style.opacity = "0";
        } else if (val > 5 && val <= 50) {
            // Low heat orange flame
            flameLow.style.opacity = "0.85";
            flameHigh.style.opacity = "0";
            flameInner.style.opacity = "0";
        } else {
            // High heat blue flame
            flameLow.style.opacity = "0";
            flameHigh.style.opacity = "0.85";
            flameInner.style.opacity = "0.9";
        }

        // --- 5. Real-time Status Check ---
        const diff = Math.abs(val - targetTemp);
        statusBox.className = "result-box"; // Reset coloring

        if (diff === 0) {
            matchStatus.textContent = "Flame balanced! Press Check.";
            statusBox.classList.add('highlight-green');
        } else if (diff <= 1) { // Within 1°C margin
            matchStatus.textContent = "Close enough! Press Check.";
            statusBox.classList.add('highlight-green');
        } else if (val < targetTemp) {
            matchStatus.textContent = "Too cold! Increase the burner flame.";
        } else {
            matchStatus.textContent = "Too hot! Reduce the burner flame.";
        }
    }

    heatSlider.addEventListener('input', (e) => {
        updateTemperature(parseFloat(e.target.value));
    });

    function resetStatusBox() {
        statusBox.className = "result-box";
        matchStatus.textContent = "Adjust burner to match heat!";
    }

    // Check Temperature Button
    checkBtn.addEventListener('click', () => {
        const val = parseFloat(heatSlider.value);
        const diff = Math.abs(val - targetTemp);

        if (diff <= 1) {
            statusBox.className = "result-box highlight-green";
            matchStatus.textContent = `Correct! Measured exactly ${targetTemp} °C!`;
            triggerConfetti();
        } else {
            statusBox.className = "result-box highlight-red";
            matchStatus.textContent = "Keep adjusting! Align the liquid column with the target mark.";
            
            // Shake the beaker assembly SVG
            stageSVG.classList.add('shake');
            setTimeout(() => stageSVG.classList.remove('shake'), 500);
        }
    });

    // Initialize
    targetTempRead.textContent = `${targetTemp.toFixed(1)} °C`;
    updateTemperature(20); // starts at room temp 20°C
    heatSlider.value = 20;
}

// ==========================================
// 3. TOOLS CATALOG LOGIC
// ==========================================
function initToolsCatalog() {
    const cards = document.querySelectorAll('.tool-card');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
        });
    });
}

// ==========================================
// 4. QUIZ LOGIC
// ==========================================
function initQuiz() {
    const optionBtns = document.querySelectorAll('.quiz-option-btn');
    const feedbackBox = document.getElementById('quiz-feedback');
    const feedbackIcon = document.getElementById('feedback-icon');
    const feedbackTitle = document.getElementById('feedback-title');
    const feedbackDesc = document.getElementById('feedback-desc');

    const explanations = {
        true: {
            title: "Superb answer! 🌡️",
            icon: "🌡️",
            desc: "Because the bottom of the beaker rests directly on the heating mesh or hotplate, it conduction-heats to a much higher temperature than the liquid inside. If the bulb rests on the glass bottom, it will read that high glass temperature instead of the average fluid temperature!"
        },
        false: {
            react: "Thermometer glass bulbs are made of highly inert glass that does not chemically react with typical borosilicate beaker bottoms.",
            shatter: "While thermometers are fragile, resting them gently on the beaker bottom will not shatter them. Conduction heat error is the scientific concern.",
            tripod: "Metal tripods do not conduct 'cold energy' up the glass. In fact, if the burner is active, the metal tripod is scorching hot!"
        }
    };

    optionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const isCorrect = btn.getAttribute('data-correct') === 'true';

            if (isCorrect) {
                // Clear any previous incorrect styles
                optionBtns.forEach(b => {
                    b.classList.remove('correct', 'incorrect');
                    b.disabled = true; // Lock choices
                });

                btn.classList.add('correct');
                
                // Show Correct Feedback
                feedbackBox.className = "quiz-feedback-box";
                feedbackIcon.textContent = explanations.true.icon;
                feedbackTitle.textContent = explanations.true.title;
                feedbackDesc.textContent = explanations.true.desc;
                feedbackBox.classList.remove('hidden');

                triggerConfetti();
            } else {
                // Mark this button as incorrect
                btn.classList.add('incorrect');
                btn.classList.add('shake');
                setTimeout(() => btn.classList.remove('shake'), 400);

                // Find explanation key
                const textContent = btn.querySelector('.option-text').textContent;
                let explKey = 'react';
                if (textContent.includes("crack")) explKey = "shatter";
                if (textContent.includes("cold energy")) explKey = "tripod";

                // Show Incorrect Feedback
                feedbackBox.className = "quiz-feedback-box incorrect-feedback";
                feedbackIcon.textContent = "❌";
                feedbackTitle.textContent = "Try again!";
                feedbackDesc.textContent = explanations.false[explKey];
                feedbackBox.classList.remove('hidden');
            }
        });
    });
}

// ==========================================
// 5. CONFETTI FX GENERATOR
// ==========================================
function triggerConfetti() {
    const container = document.getElementById('confetti-container');
    const colors = ['#06b6d4', '#6366f1', '#ec4899', '#10b981', '#f4d068'];
    
    for (let i = 0; i < 45; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        
        const startX = Math.random() * 100; // vw %
        const size = Math.random() * 8 + 4; // 4px to 12px
        const color = colors[Math.floor(Math.random() * colors.length)];
        const delay = Math.random() * 0.5; // up to 0.5s delay
        const duration = Math.random() * 1.5 + 1.5; // 1.5s to 3s
        
        confetti.style.left = `${startX}vw`;
        confetti.style.width = `${size}px`;
        confetti.style.height = `${size}px`;
        confetti.style.backgroundColor = color;
        confetti.style.animationDelay = `${delay}s`;
        confetti.style.animationDuration = `${duration}s`;
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%';

        container.appendChild(confetti);

        setTimeout(() => {
            confetti.remove();
        }, (duration + delay) * 1000);
    }
}
