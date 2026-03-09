const questions = [
    // 1. 비과적 증상 (Nasal Symptoms) - 1~7
    { text: "코를 자꾸 풀게 됨", type: "nasal" },
    { text: "재채기", type: "nasal" },
    { text: "코막힘", type: "nasal" },
    { text: "콧물", type: "nasal" },
    { text: "기침", type: "nasal" },
    { text: "후비루 (목 뒤로 넘어가는 느낌)", type: "nasal" },
    { text: "끈적한 콧물", type: "nasal" },

    // 2. 귀 및 안면 증상 (Ear & Facial Symptoms) - 8~11
    { text: "귀가 먹먹한 느낌", type: "earFacial" },
    { text: "어지러움", type: "earFacial" },
    { text: "귀의 통증", type: "earFacial" },
    { text: "얼굴의 통증이나 압박감", type: "earFacial" },

    // 3. 수면 장애 (Sleep Symptoms) - 12~16
    { text: "냄새나 맛을 잘 못 느낌", type: "sleep" }, // This is usually placed differently in some scales, but mapped according to the provided groupings for standard sections
    { text: "잠들기 어려움", type: "sleep" },
    { text: "밤에 자다 깸", type: "sleep" },
    { text: "숙면을 취하지 못함", type: "sleep" },
    { text: "피곤한 상태로 깨어남", type: "sleep" },

    // 4. 일상생활 및 정서적 영향 (Psychological & Behavioral Symptoms) - 17~22
    { text: "피로감", type: "psycho" },
    { text: "능률 저하", type: "psycho" },
    { text: "집중력 저하", type: "psycho" },
    { text: "좌절감/안절부절못함/짜증", type: "psycho" },
    { text: "슬픔", type: "psycho" },
    { text: "당혹감 (비염 증상으로 인한 창피함)", type: "psycho" }
];

// App State
let currentPatientId = "";
let currentQuestionIndex = 0;
let answers = new Array(22).fill(null);
let selectedTopSymptoms = []; // Store indices of top 3 symptoms
let historyChartInstance = null;

// DOM Elements
const screens = {
    home: document.getElementById('home-screen'),
    survey: document.getElementById('survey-screen'),
    topSymptoms: document.getElementById('top-symptoms-screen'),
    result: document.getElementById('result-screen'),
    history: document.getElementById('history-screen')
};

// Listeners
document.getElementById('patient-id').addEventListener('input', (e) => {
    currentPatientId = e.target.value.trim();
    const btnStart = document.getElementById('btn-start');
    const btnHistory = document.getElementById('btn-history');

    btnStart.disabled = currentPatientId.length === 0;

    if (currentPatientId.length > 0 && getHistory(currentPatientId).length > 0) {
        btnHistory.style.display = 'block';
    } else {
        btnHistory.style.display = 'none';
    }
});

document.getElementById('btn-start').addEventListener('click', () => {
    if (!currentPatientId) return;
    startSurvey();
});

document.getElementById('btn-history').addEventListener('click', () => {
    if (!currentPatientId) return;
    showHistoryScreen();
});

document.getElementById('btn-next').addEventListener('click', () => {
    saveAnswer();
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    } else {
        // Show Top 3 Selector screen
        renderTopSymptomsScreen();
        switchScreen('topSymptoms');
    }
});

document.getElementById('btn-prev').addEventListener('click', () => {
    saveAnswer();
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
});

// Top Symptoms Listeners
document.getElementById('btn-top-prev').addEventListener('click', () => {
    switchScreen('survey');
});

document.getElementById('btn-finish').addEventListener('click', () => {
    finishSurvey();
});


document.getElementById('btn-home-from-result').addEventListener('click', () => {
    switchScreen('home');
    document.getElementById('detailed-answers-container').style.display = 'none';
    document.querySelector('.toggle-icon').classList.remove('open');
});

document.getElementById('btn-view-history-from-result').addEventListener('click', () => {
    showHistoryScreen();
    document.getElementById('detailed-answers-container').style.display = 'none';
    document.querySelector('.toggle-icon').classList.remove('open');
});

document.getElementById('btn-back-from-history').addEventListener('click', () => {
    switchScreen('home');
});

document.getElementById('btn-toggle-details').addEventListener('click', () => {
    const container = document.getElementById('detailed-answers-container');
    const icon = document.querySelector('.toggle-icon');

    if (container.style.display === 'none') {
        container.style.display = 'flex';
        icon.classList.add('open');
    } else {
        container.style.display = 'none';
        icon.classList.remove('open');
    }
});

// Setup
document.getElementById('btn-start').disabled = true;

// Core Logic

function switchScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
    window.scrollTo(0, 0);
}

function startSurvey() {
    currentQuestionIndex = 0;
    answers = new Array(22).fill(null);
    selectedTopSymptoms = [];
    document.getElementById('current-patient-display').textContent = `ID: ${currentPatientId}`;

    renderQuestion();
    switchScreen('survey');
}

function renderQuestion() {
    const q = questions[currentQuestionIndex];
    document.getElementById('question-counter').textContent = `문항 ${currentQuestionIndex + 1} / 22`;
    document.getElementById('question-text').textContent = q.text;

    // Update progress
    const progress = ((currentQuestionIndex) / questions.length) * 100;
    document.getElementById('progress-bar').style.width = `${progress}%`;

    // Restore radio button state if already answered
    const radios = document.querySelectorAll('input[name="answer"]');
    radios.forEach(radio => {
        radio.checked = answers[currentQuestionIndex] !== null && parseInt(radio.value) === answers[currentQuestionIndex];
    });

    updateNavButtons();

    // Auto-advance logic on radio click
    radios.forEach(radio => {
        radio.onclick = () => {
            updateNavButtons();
            // Optional auto-advance:
            // setTimeout(() => document.getElementById('btn-next').click(), 300);
        }
    });
}

function saveAnswer() {
    const selected = document.querySelector('input[name="answer"]:checked');
    if (selected) {
        answers[currentQuestionIndex] = parseInt(selected.value);
    }
}

function updateNavButtons() {
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');

    btnPrev.disabled = currentQuestionIndex === 0;

    const hasAnswered = document.querySelector('input[name="answer"]:checked') !== null;
    btnNext.disabled = !hasAnswered;

    if (currentQuestionIndex === questions.length - 1) {
        btnNext.textContent = '주요 증상 선택';
    } else {
        btnNext.textContent = '다음';
    }
}

function renderTopSymptomsScreen() {
    document.getElementById('top-patient-display').textContent = `ID: ${currentPatientId}`;
    const container = document.getElementById('top-symptoms-list');
    container.innerHTML = '';

    questions.forEach((q, index) => {
        const div = document.createElement('label');
        div.className = 'option-label';

        const isChecked = selectedTopSymptoms.includes(index) ? 'checked' : '';

        div.innerHTML = `
            <input type="checkbox" value="${index}" ${isChecked}>
            <div class="option-content">
                <span class="option-text">${index + 1}. ${q.text}</span>
            </div>
        `;

        const cb = div.querySelector('input');
        cb.addEventListener('change', handleTopSelectionChange);

        container.appendChild(div);
    });

    updateTopSelectionCount();
}

function handleTopSelectionChange(e) {
    const index = parseInt(e.target.value);

    if (e.target.checked) {
        if (selectedTopSymptoms.length >= 3) {
            e.target.checked = false; // Prevent selecting more than 3
            alert('가장 불편한 증상은 최대 3개까지만 선택할 수 있습니다.');
            return;
        }
        selectedTopSymptoms.push(index);
    } else {
        selectedTopSymptoms = selectedTopSymptoms.filter(i => i !== index);
    }

    updateTopSelectionCount();
}

function updateTopSelectionCount() {
    const countSpan = document.getElementById('selected-count');
    countSpan.textContent = selectedTopSymptoms.length;

    const btnFinish = document.getElementById('btn-finish');
    // Allow submitting even if they picked < 3, but typically they should pick up to 3. 
    // If strict 3 is needed, change to === 3
    btnFinish.disabled = false;
}


function finishSurvey() {
    let scores = {
        total: 0,
        nasal: 0,
        earFacial: 0,
        sleep: 0,
        psycho: 0
    };

    for (let i = 0; i < questions.length; i++) {
        const score = answers[i] || 0;
        const type = questions[i].type;
        scores.total += score;
        scores[type] += score;
    }

    const resultObj = {
        date: new Date().toISOString(),
        scores: scores,
        answers: answers,
        topSymptoms: selectedTopSymptoms
    };

    saveResultToHistory(currentPatientId, resultObj);
    showResult(resultObj);
}

function getSeverity(score) {
    if (score <= 20) return { text: "정상/경미함", class: "severity-0", desc: "비부비동 관련 증상이 거의 없거나 매우 경미합니다." };
    if (score <= 40) return { text: "경도", class: "severity-1", desc: "증상이 있으나 일상생활에 큰 지장은 없습니다." };
    if (score <= 60) return { text: "중등도", class: "severity-2", desc: "일상생활 중 불편함을 느끼며, 관리가 필요할 수 있습니다." };
    if (score <= 80) return { text: "중증", class: "severity-3", desc: "일상 및 수면에 상당한 방해를 받습니다. 치료가 권장됩니다." };
    return { text: "심각", class: "severity-4", desc: "매우 심각한 증상으로 삶의 질이 크게 저하되었습니다. 적극적인 전문의 치료가 필요합니다." };
}

function showResult(result) {
    document.getElementById('result-patient-display').textContent = `환자 ID: ${currentPatientId}`;

    const { total, nasal, earFacial, sleep, psycho } = result.scores;
    const severity = getSeverity(total);

    // Animate total score
    animateValue("total-score-value", 0, total, 1000);

    const badge = document.getElementById('severity-badge');
    badge.textContent = severity.text;
    badge.className = `severity-badge`; // Reset
    badge.style.backgroundColor = `var(--${severity.class})`;

    document.getElementById('severity-desc').textContent = severity.desc;

    // Subscales display (Max scores: Nasal=35, EarFacial=20, Sleep=25, Psycho=30)
    const nPercent = (nasal / 35) * 100;
    const ePercent = (earFacial / 20) * 100;
    const sPercent = (sleep / 25) * 100;
    const pPercent = (psycho / 30) * 100;

    document.getElementById('score-nasal').textContent = `${nasal} / 35`;
    document.getElementById('score-earFacial').textContent = `${earFacial} / 20`;
    document.getElementById('score-sleep').textContent = `${sleep} / 25`;
    document.getElementById('score-psycho').textContent = `${psycho} / 30`;

    // Trigger animation after brief delay
    setTimeout(() => {
        document.getElementById('bar-nasal').style.width = `${nPercent}%`;
        document.getElementById('bar-earFacial').style.width = `${ePercent}%`;
        document.getElementById('bar-sleep').style.width = `${sPercent}%`;
        document.getElementById('bar-psycho').style.width = `${pPercent}%`;
    }, 100);

    // Top 3 Symptoms Display
    const topListContainer = document.getElementById('selected-top-symptoms-list');
    topListContainer.innerHTML = '';
    if (result.topSymptoms && result.topSymptoms.length > 0) {
        result.topSymptoms.forEach(index => {
            const li = document.createElement('li');
            li.textContent = questions[index].text;
            topListContainer.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = "선택된 주요 증상이 없습니다.";
        li.style.color = "var(--text-muted)";
        topListContainer.appendChild(li);
    }

    // Render comparing chart if there is history
    const history = getHistory(currentPatientId);
    if (history.length > 1) {
        document.getElementById('history-comparison-section').style.display = 'block';
        renderChart(history);

        // Clinical Significance Check (Diff of 9 or more vs previous)
        const sorted = [...history].sort((a, b) => new Date(a.date) - new Date(b.date));
        const latest = sorted[sorted.length - 1].scores.total;
        const previous = sorted[sorted.length - 2].scores.total;
        const diff = Math.abs(latest - previous);

        const diffNotice = document.getElementById('clinically-significant-diff');
        if (diff >= 9) {
            diffNotice.style.display = 'block';
            if (latest < previous) {
                diffNotice.innerHTML = `<strong>임상적 호전:</strong> 이전 검사 대비 ${diff}점이 감소하여 유의미한 개선이 있습니다.`;
                diffNotice.style.color = 'var(--success-color)';
            } else {
                diffNotice.innerHTML = `<strong>주의:</strong> 이전 검사 대비 ${diff}점이 증가하여 증상이 악화되었습니다.`;
                diffNotice.style.color = 'var(--error-color)';
            }
        } else {
            diffNotice.style.display = 'none';
        }
    } else {
        document.getElementById('history-comparison-section').style.display = 'none';
    }

    // Render detailed answers
    renderDetailedAnswers(result.answers);

    switchScreen('result');
}

function renderDetailedAnswers(answers) {
    const container = document.getElementById('detailed-answers-container');
    container.innerHTML = '';

    const labels = ["전혀 문제 없음 (0)", "아주 경미함 (1)", "경미함 (2)", "중등도 (3)", "심함 (4)", "아주 심함 (5)"];

    questions.forEach((q, index) => {
        const score = answers[index];
        let answerText = score !== null && score !== undefined ? labels[score] : "미응답";

        const div = document.createElement('div');
        div.className = 'detail-item';

        // highlight if it is a top symptom
        const isTop = selectedTopSymptoms.includes(index) ? 'style="border-color: var(--warning-color); background: #fffbeb;"' : '';
        const star = selectedTopSymptoms.includes(index) ? '<span style="color:var(--warning-color)">★</span> ' : '';

        div.innerHTML = `
            <div class="detail-q" ${isTop}><b>Q${index + 1}.</b> ${star}${q.text}</div>
            <div class="detail-a">${answerText}</div>
        `;
        container.appendChild(div);
    });
}

// History Management
function saveResultToHistory(patientId, resultObj) {
    let history = getHistory(patientId);
    history.push(resultObj);
    localStorage.setItem(`ksnot_history_${patientId}`, JSON.stringify(history));
}

function getHistory(patientId) {
    const raw = localStorage.getItem(`ksnot_history_${patientId}`);
    return raw ? JSON.parse(raw) : [];
}

function formatDate(isoString) {
    const d = new Date(isoString);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function showHistoryScreen() {
    document.getElementById('history-patient-display').textContent = `환자 ID: ${currentPatientId}`;

    const listContainer = document.getElementById('history-list');
    listContainer.innerHTML = '';

    const history = getHistory(currentPatientId);

    if (history.length === 0) {
        listContainer.innerHTML = '<div class="empty-history">검사 기록이 없습니다.</div>';
    } else {
        // Sort newest first
        const sortedHistory = [...history].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedHistory.forEach((item, index) => {
            const severity = getSeverity(item.scores.total);

            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <div class="history-item-header">
                    <span class="history-date">${formatDate(item.date)}</span>
                    <span class="history-total">총점: ${item.scores.total}점</span>
                </div>
                <div class="history-severity">${severity.text}</div>
                <div class="history-subscales">
                    <span>비과: ${item.scores.nasal}/35점</span>
                    <span>귀/안면: ${item.scores.earFacial}/20점</span>
                    <span>수면: ${item.scores.sleep}/25점</span>
                    <span>일상/정서: ${item.scores.psycho}/30점</span>
                </div>
            `;
            listContainer.appendChild(div);
        });
    }

    switchScreen('history');
}

function renderChart(history) {
    const ctx = document.getElementById('historyChart').getContext('2d');

    if (historyChartInstance) {
        historyChartInstance.destroy();
    }

    // Use up to last 10 records, oldest first
    const chartData = [...history].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-10);

    const labels = chartData.map(h => {
        const d = new Date(h.date);
        return `${d.getMonth() + 1}/${d.getDate()}`;
    });

    const dataPoints = chartData.map(h => h.scores.total);

    historyChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: '총점 추이',
                data: dataPoints,
                borderColor: '#4f46e5',
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                borderWidth: 2,
                pointBackgroundColor: '#4f46e5',
                pointRadius: 4,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 110
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Utils
function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        // easeOutQuart
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        obj.innerHTML = Math.floor(easeProgress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}
