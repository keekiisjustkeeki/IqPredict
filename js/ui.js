/* ============================================
   UI - User Interface Module
   IQPREDICT KEEKI Engine v2.4
   ============================================ */

const UI = {
    currentPage: 'dashboard'
};

/**
 * Initialize UI
 */
UI.init = function() {
    Helper.loadTheme();
    this.initPageNavigation();
    this.initPrediction1X2();
    this.initPredictionOU();
    this.initThemeToggle();
    this.initAIAssistant();
    this.initDashboardStats();
    this.initDonationPage();
    this.updateDashboard();
};

/**
 * Page navigation
 */
UI.initPageNavigation = function() {
    const navBtns = document.querySelectorAll('.page-nav-btn');
    const pages = document.querySelectorAll('.page-container');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            this.switchPage(page);
        });
    });

    // Navbar links
    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            this.switchPage(link.dataset.page);
            // Close mobile nav
            const navbar = document.getElementById('navbarNav');
            if (navbar?.classList.contains('show')) {
                bootstrap.Collapse.getInstance(navbar)?.hide();
            }
        });
    });
};

/**
 * Switch page
 */
UI.switchPage = function(page) {
    this.currentPage = page;
    
    document.querySelectorAll('.page-nav-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.page === page);
    });
    document.querySelectorAll('.page-container').forEach(p => {
        p.classList.toggle('active', p.id === 'page-' + page);
    });
    document.querySelectorAll('.nav-link').forEach(l => {
        l.classList.toggle('active', l.dataset.page === page);
    });

    // Scroll to top on mobile
    if (window.innerWidth < 768) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

/**
 * Theme toggle
 */
UI.initThemeToggle = function() {
    document.getElementById('themeToggle')?.addEventListener('click', Helper.toggleTheme);
};

/**
 * Initialize 1X2 prediction
 */
UI.initPrediction1X2 = function() {
    const btn = document.getElementById('analyze1x2Btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
        const homeTeam = document.getElementById('homeTeam')?.value || 'Home Team';
        const awayTeam = document.getElementById('awayTeam')?.value || 'Away Team';
        const homeOdds = document.getElementById('homeOdds')?.value || '2.10';
        const drawOdds = document.getElementById('drawOdds')?.value || '3.40';
        const awayOdds = document.getElementById('awayOdds')?.value || '3.80';

        // Show loading
        const resultDiv = document.getElementById('result1x2');
        if (resultDiv) resultDiv.innerHTML = '<div class="loading-spinner"></div><p class="text-center text-muted">Analyzing...</p>';

        setTimeout(() => {
            const input = { homeTeam, awayTeam, homeOdds, drawOdds, awayOdds };
            const result = Engine.analyze1X2(input);
            this.displayResult1X2(result, input);
        }, 600);
    });
};

/**
 * Display 1X2 result
 */
UI.displayResult1X2 = function(result, input) {
    const resultDiv = document.getElementById('result1x2');
    if (!resultDiv) return;

    const confInfo = Helper.getConfidence(result.confidence);
    const riskInfo = Helper.getRisk(result.risk);
    const recColor = result.recommendation === 'Safe' ? 'var(--accent-green)' :
                     result.recommendation === 'Medium' ? 'var(--accent-orange)' :
                     result.recommendation === 'High Risk' ? 'var(--accent-red)' : 'var(--text-muted)';

    resultDiv.innerHTML = `
        <div class="result-card">
            <div class="text-center mb-3">
                <h5 class="fw-bold">${input.homeTeam} <span class="text-muted">vs</span> ${input.awayTeam}</h5>
                <span class="badge fs-6 px-4 py-2" style="background:var(--gradient-3);color:#fff;border-radius:50px;">
                    <i class="bi bi-trophy-fill me-1"></i>${result.prediction}
                </span>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-12">
                    <h6 class="mb-2" style="color:var(--accent-cyan);"><i class="bi bi-pie-chart me-1"></i>Probability Distribution</h6>
                    <div class="mb-2">
                        <div class="d-flex justify-content-between small mb-1">
                            <span>Home Win</span>
                            <strong style="color:var(--accent-cyan);">${result.homeWin}%</strong>
                        </div>
                        <div class="progress prob-bar">
                            <div class="progress-bar prob-home" style="width:${result.homeWin}%"></div>
                        </div>
                    </div>
                    <div class="mb-2">
                        <div class="d-flex justify-content-between small mb-1">
                            <span>Draw</span>
                            <strong style="color:var(--accent-purple);">${result.draw}%</strong>
                        </div>
                        <div class="progress prob-bar">
                            <div class="progress-bar prob-draw" style="width:${result.draw}%"></div>
                        </div>
                    </div>
                    <div class="mb-2">
                        <div class="d-flex justify-content-between small mb-1">
                            <span>Away Win</span>
                            <strong style="color:var(--accent-orange);">${result.awayWin}%</strong>
                        </div>
                        <div class="progress prob-bar">
                            <div class="progress-bar prob-away" style="width:${result.awayWin}%"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-lg-4 col-md-6 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-value" style="color:var(--accent-green);">${result.confidence}%</div>
                        <div class="metric-label">Confidence</div>
                        <span class="badge ${confInfo.class}">${confInfo.label}</span>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-value" style="color:${recColor};">${result.risk}%</div>
                        <div class="metric-label">Risk</div>
                        <span class="badge ${riskInfo.class}">${riskInfo.label}</span>
                    </div>
                </div>
                <div class="col-lg-4 col-md-12 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-value" style="color:var(--accent-purple);">${result.marketConfidence}</div>
                        <div class="metric-label">Market Score</div>
                        <span class="badge badge-cyan">Confidence</span>
                    </div>
                </div>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-lg-6 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-label">Recommendation</div>
                        <strong style="color:${recColor};">${result.recommendation}</strong>
                    </div>
                </div>
                <div class="col-lg-6 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-label">Best Pick</div>
                        <strong style="color:var(--accent-cyan);">${result.bestPick}</strong>
                    </div>
                </div>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-lg-6 col-12">
                    <div class="metric-card h-100 text-start">
                        <div class="metric-label">Predicted Flow</div>
                        <div class="fw-semibold mt-2" style="color:var(--accent-cyan);">HT ${result.htScore.home}-${result.htScore.away}</div>
                        <small class="text-muted d-block mt-1">FT ${result.ftScore.home}-${result.ftScore.away}</small>
                        <div class="small text-muted mt-2">Half-time → full-time projection</div>
                    </div>
                </div>
                <div class="col-lg-6 col-12">
                    <div class="metric-card h-100 text-start">
                        <div class="metric-label">AI Analysis</div>
                        <div class="fw-semibold mt-2" style="color:var(--accent-cyan);">${result.topScores.slice(0,3).join(', ')}</div>
                        <small class="text-muted d-block mt-1">Alt: ${result.alternativeScore}</small>
                        <div class="small text-muted mt-2">${result.reasoning}</div>
                    </div>
                </div>
            </div>

            <div class="small text-muted mb-3">
                <i class="bi bi-info-circle me-1"></i> ${result.reasoning}
            </div>

            <button class="btn btn-add-slip" onclick="UI.addToSlip1X2()">
                <i class="bi bi-plus-circle me-2"></i>ADD TO SLIP
            </button>
            <button class="btn btn-outline-accent ai-result-btn" type="button" data-ai-type="1x2">
                <i class="bi bi-stars me-2"></i>Ask Kiky
            </button>
            <div class="w-100 mt-3 ai-insight-box"></div>
        </div>
    `;

    // Store current result for adding to slip
    this._lastResult1x2 = { result, input };
    this.requestKikyInsight('1x2', input, result);
};

/**
 * Add 1X2 result to slip
 */
UI.addToSlip1X2 = function() {
    if (!this._lastResult1x2) {
        Helper.showToast('Generate a prediction first', 'warning');
        return;
    }
    const { result, input } = this._lastResult1x2;
    const event = new CustomEvent('addToSlip', {
        detail: {
            match: `${input.homeTeam} vs ${input.awayTeam}`,
            homeTeam: input.homeTeam,
            awayTeam: input.awayTeam,
            prediction: result.prediction,
            odds: result.selectedOdds,
            confidence: result.confidence,
            risk: result.risk,
            type: '1x2',
            market: result.bestPick
        }
    });
    document.dispatchEvent(event);
    Helper.showToast(`Added ${result.prediction} to slip!`, 'success');
};

/**
 * Initialize Over/Under prediction
 */
UI.initPredictionOU = function() {
    const btn = document.getElementById('analyzeOuBtn');
    if (!btn) return;

    // Market type buttons
    document.querySelectorAll('.market-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.market-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Market selection buttons
    document.querySelectorAll('.market-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.market-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    btn.addEventListener('click', () => {
        const homeTeam = document.getElementById('ouHomeTeam')?.value || 'Home Team';
        const awayTeam = document.getElementById('ouAwayTeam')?.value || 'Away Team';
        const overOdds = document.getElementById('ouOverOdds')?.value || document.getElementById('ouOdds')?.value || '1.90';
        const underOdds = document.getElementById('ouUnderOdds')?.value || document.getElementById('ouOdds')?.value || '1.90';
        
        const activeMarket = document.querySelector('.market-btn.active');
        const goalLine = activeMarket ? parseFloat(activeMarket.dataset.value) : 2.5;
        
        const activeType = document.querySelector('.market-type-btn.active');
        const marketType = activeType ? activeType.dataset.type : 'over';
        const odds = marketType === 'under' ? underOdds : overOdds;

        const resultDiv = document.getElementById('resultOu');
        if (resultDiv) resultDiv.innerHTML = '<div class="loading-spinner"></div><p class="text-center text-muted">Analyzing...</p>';

        setTimeout(() => {
            const input = { 
                homeTeam, awayTeam, 
                goalLine: goalLine.toString(), 
                odds,
                overOdds,
                underOdds,
                marketType 
            };
            const result = Engine.analyzeOverUnder(input);
            this.displayResultOU(result, input);
        }, 600);
    });
};

/**
 * Display Over/Under result
 */
UI.displayResultOU = function(result, input) {
    const resultDiv = document.getElementById('resultOu');
    if (!resultDiv) return;

    const confInfo = Helper.getConfidence(result.confidence);
    const riskInfo = Helper.getRisk(result.risk);
    const isOver = result.prediction.includes('Over');

    resultDiv.innerHTML = `
        <div class="result-card">
            <div class="text-center mb-3">
                <h5 class="fw-bold">${input.homeTeam} <span class="text-muted">vs</span> ${input.awayTeam}</h5>
                <span class="badge fs-6 px-4 py-2" style="background:${isOver ? 'var(--gradient-1)' : 'var(--gradient-2)'};color:#fff;border-radius:50px;">
                    <i class="bi bi-arrow-up-down me-1"></i>${result.prediction}
                </span>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-12">
                    <h6 class="mb-2" style="color:var(--accent-orange);"><i class="bi bi-pie-chart me-1"></i>Probability Distribution</h6>
                    <div class="mb-2">
                        <div class="d-flex justify-content-between small mb-1">
                            <span>Over ${result.goalLine}</span>
                            <strong style="color:var(--accent-cyan);">${result.overProb}%</strong>
                        </div>
                        <div class="progress prob-bar">
                            <div class="progress-bar prob-over" style="width:${result.overProb}%"></div>
                        </div>
                    </div>
                    <div class="mb-2">
                        <div class="d-flex justify-content-between small mb-1">
                            <span>Under ${result.goalLine}</span>
                            <strong style="color:var(--accent-orange);">${result.underProb}%</strong>
                        </div>
                        <div class="progress prob-bar">
                            <div class="progress-bar prob-under" style="width:${result.underProb}%"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-lg-4 col-md-6 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-value" style="color:var(--accent-green);">${result.confidence}%</div>
                        <div class="metric-label">Confidence</div>
                        <span class="badge ${confInfo.class}">${confInfo.label}</span>
                    </div>
                </div>
                <div class="col-lg-4 col-md-6 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-value" style="color:var(--accent-orange);">${result.risk}%</div>
                        <div class="metric-label">Risk</div>
                        <span class="badge ${riskInfo.class}">${riskInfo.label}</span>
                    </div>
                </div>
                <div class="col-lg-4 col-md-12 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-value" style="color:var(--accent-purple);">${result.value > 0 ? '+' : ''}${result.value}</div>
                        <div class="metric-label">Value</div>
                        <span class="badge ${result.value > 0 ? 'badge-green' : 'badge-orange'}">${result.value > 0 ? 'Value' : 'No Value'}</span>
                    </div>
                </div>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-lg-6 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-label">Expected Home</div>
                        <strong>${result.expectedHome} goals</strong>
                    </div>
                </div>
                <div class="col-lg-6 col-12">
                    <div class="metric-card h-100">
                        <div class="metric-label">Expected Away</div>
                        <strong>${result.expectedAway} goals</strong>
                    </div>
                </div>
            </div>

            <div class="row g-3 mb-3">
                <div class="col-lg-6 col-12">
                    <div class="metric-card h-100 text-start">
                        <div class="metric-label">Predicted Flow</div>
                        <div class="fw-semibold mt-2" style="color:var(--accent-cyan);">HT ${result.htScore.home}-${result.htScore.away}</div>
                        <small class="text-muted d-block mt-1">FT ${result.ftScore.home}-${result.ftScore.away}</small>
                        <div class="small text-muted mt-2">Half-time → full-time projection</div>
                    </div>
                </div>
                <div class="col-lg-6 col-12">
                    <div class="metric-card h-100 text-start">
                        <div class="metric-label">AI Analysis</div>
                        <div class="fw-semibold mt-2" style="color:var(--accent-cyan);">${result.bestRecommendation}</div>
                        <small class="text-muted d-block mt-1">Over ${result.overOdds || result.odds} · Under ${result.underOdds || result.odds}</small>
                        <div class="small text-muted mt-2">${result.reasoning}</div>
                    </div>
                </div>
            </div>

            <div class="small text-muted mb-3">
                <i class="bi bi-info-circle me-1"></i> ${result.reasoning}
            </div>

            <button class="btn btn-add-slip" onclick="UI.addToSlipOU()">
                <i class="bi bi-plus-circle me-2"></i>ADD TO SLIP
            </button>
            <button class="btn btn-outline-accent ai-result-btn" type="button" data-ai-type="ou">
                <i class="bi bi-stars me-2"></i>Ask Kiky
            </button>
            <div class="w-100 mt-3 ai-insight-box"></div>
        </div>
    `;

    this._lastResultOU = { result, input };
    this.requestKikyInsight('ou', input, result);
};

/**
 * Add OU result to slip
 */
UI.addToSlipOU = function() {
    if (!this._lastResultOU) {
        Helper.showToast('Generate a prediction first', 'warning');
        return;
    }
    const { result, input } = this._lastResultOU;
    const event = new CustomEvent('addToSlip', {
        detail: {
            match: `${input.homeTeam} vs ${input.awayTeam}`,
            homeTeam: input.homeTeam,
            awayTeam: input.awayTeam,
            prediction: result.prediction,
            odds: result.selectedOdds,
            confidence: result.confidence,
            risk: result.risk,
            type: 'overunder',
            market: result.prediction
        }
    });
    document.dispatchEvent(event);
    Helper.showToast(`Added ${result.prediction} to slip!`, 'success');
};

/**
 * Initialize dashboard stats
 */
UI.initDashboardStats = function() {
    // Animated counters
    const animateElements = document.querySelectorAll('.stat-animate');
    animateElements.forEach(el => {
        const target = parseInt(el.dataset.target) || 0;
        const suffix = el.dataset.suffix || '';
        this.animateCounter(el, target, suffix, 2000);
    });
};

/**
 * Animate counter
 */
UI.animateCounter = function(element, target, suffix, duration) {
    let start = 0;
    const startTime = performance.now();
    
    const update = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const current = Math.floor(progress * target);
        element.textContent = current + suffix;
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = target + suffix;
        }
    };
    requestAnimationFrame(update);
};

/**
 * Update dashboard
 */
UI.getKikyApiKey = function() {
    return 'AQ.Ab8RN6LNTdRMBHgwWkPV_2NhsQu8NkZXl0PnyA3x6dshwN5LWw';
};

UI.setKikyApiKey = function(key) {
    return `${key || ''}`.trim();
};

UI.buildLocalKikyReply = function(promptText, context = {}) {
    const cleaned = `${promptText || ''}`.trim();
    const lower = cleaned.toLowerCase();

    if (context.result && context.input) {
        const { result, input, type } = context;
        const confidence = result.confidence || 0;
        const risk = result.risk || 0;
        const pick = result.bestPick || result.prediction || 'pilihan utama';

        if (type === '1x2') {
            return `Saya lihat ${result.prediction} untuk ${input.homeTeam} vs ${input.awayTeam} dengan confidence ${confidence}% dan risk ${risk}%. Pilihan terbaik saat ini: ${pick}.`;
        }

        if (type === 'ou') {
            return `Untuk ${input.homeTeam} vs ${input.awayTeam}, saya lihat ${result.prediction} dengan confidence ${confidence}% dan risk ${risk}%. Fokus pada value odds dan jangan terlalu cepat ambil pasar yang terlalu pendek.`;
        }
    }

    if (lower.includes('jadwal') || lower.includes('uefa') || lower.includes('malam') || lower.includes('hari ini') || lower.includes('30-31') || lower.includes('pertandingan')) {
        return 'Saya belum punya data jadwal live. Kirim nama tim atau odds yang ingin dianalisis, saya bantu ringkas prediksinya.';
    }

    if (lower.includes('slip')) {
        return 'Untuk slip, pilih 1–2 pilihan utama saja agar risk tetap terkontrol.';
    }

    if (lower.includes('over') || lower.includes('under')) {
        return 'Untuk pasar O/U, fokus pada value odds, kualitas serangan, dan jangan terlalu agresif saat odds terlalu pendek.';
    }

    if (lower.includes('odds')) {
        return 'Bandingkan odds dengan confidence. Kalau harga terlalu pendek, biasanya nilai pasar kurang menarik.';
    }

    if (lower.includes('risk')) {
        return 'Risk tinggi biasanya muncul saat confidence tinggi tapi odds tidak cukup baik. Pilih dengan hati-hati.';
    }

    return 'Saya bantu analisis singkat: lihat prediksi, odds, risk, dan value sebelum masuk slip.';
};

UI.initAIAssistant = function() {
    const promptInput = document.getElementById('kikyPrompt');
    const sendBtn = document.getElementById('kikySendBtn');
    const micBtn = document.getElementById('kikyMicBtn');
    const chatBox = document.getElementById('kikyChat');
    const statusEl = document.getElementById('kikyStatus');

    if (!promptInput || !sendBtn || !micBtn || !chatBox || !statusEl) return;

    const setStatus = (text, type = 'info') => {
        statusEl.textContent = text;
        statusEl.className = 'small mb-2 ' + (type === 'warning' ? 'text-warning' : type === 'success' ? 'text-success' : 'text-muted');
    };

    const appendMessage = (role, text) => {
        const bubble = document.createElement('div');
        bubble.className = `ai-bubble ${role === 'user' ? 'ai-bubble-user' : 'ai-bubble-kiky'}`;
        bubble.textContent = text;
        chatBox.appendChild(bubble);
        chatBox.scrollTop = chatBox.scrollHeight;
    };

    const sendMessage = async (message) => {
        const promptText = `${message || ''}`.trim();
        if (!promptText) return;

        appendMessage('user', promptText);
        promptInput.value = '';
        setStatus('Kiky sedang berpikir...', 'info');
        sendBtn.disabled = true;
        micBtn.disabled = true;

        try {
            const apiKey = this.getKikyApiKey();
            if (!apiKey) {
                throw new Error('No API key configured');
            }

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        role: 'user',
                        parts: [{
                            text: `Jawab singkat 1–2 kalimat dalam bahasa Indonesia. Fokus pada prediksi sepak bola, odds, risk, dan value. Jangan sebut Gemini. ${promptText}`
                        }]
                    }]
                })
            });

            const data = await response.json();
            if (!response.ok || !data?.candidates?.[0]?.content?.parts?.[0]?.text) {
                throw new Error(data?.error?.message || 'Unable to get response');
            }

            const answer = data.candidates[0].content.parts[0].text.trim();
            appendMessage('kiky', answer);
            setStatus('Jawaban Kiky siap.', 'success');

            if ('speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(answer);
                utterance.lang = 'id-ID';
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(utterance);
            }
        } catch (error) {
            const fallback = this.buildLocalKikyReply(promptText);
            appendMessage('kiky', fallback);
            setStatus('Kiky memakai mode offline. Prediksi tetap bisa dipakai.', 'success');
        } finally {
            sendBtn.disabled = false;
            micBtn.disabled = false;
        }
    };

    appendMessage('kiky', 'Halo, saya Kiky. Saya bantu analisis singkat prediksi, odds, over/under, dan slip.');
    setStatus('Kiky siap dipakai.', 'success');

    sendBtn.addEventListener('click', () => sendMessage(promptInput.value));
    promptInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            sendMessage(promptInput.value);
        }
    });

    let recognition = null;
    if (window.SpeechRecognition || window.webkitSpeechRecognition) {
        const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognitionCtor();
        recognition.lang = 'id-ID';
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.onstart = () => {
            setStatus('Mendengarkan suara...', 'info');
            micBtn.classList.add('active');
        };
        recognition.onresult = (event) => {
            const transcript = Array.from(event.results).map(result => result[0].transcript).join(' ').trim();
            if (transcript) {
                promptInput.value = transcript;
                sendMessage(transcript);
            }
        };
        recognition.onerror = () => {
            setStatus('Tidak bisa menangkap suara. Coba lagi.', 'warning');
        };
        recognition.onend = () => {
            micBtn.classList.remove('active');
        };
    }

    micBtn.addEventListener('click', () => {
        if (!recognition) {
            Helper.showToast('Browser Anda belum mendukung voice input', 'warning');
            return;
        }
        recognition.start();
    });

    document.addEventListener('click', (event) => {
        const resultBtn = event.target.closest('.ai-result-btn');
        if (!resultBtn) return;

        const type = resultBtn.dataset.aiType;
        let prompt = '';

        if (type === '1x2') {
            if (!this._lastResult1x2) {
                Helper.showToast('Buat prediksi 1X2 dulu sebelum bertanya ke Kiky', 'warning');
                return;
            }
            const { result, input } = this._lastResult1x2;
            prompt = `Bantu saya menganalisis prediksi ${input.homeTeam} vs ${input.awayTeam}. Prediksi utama ${result.prediction}, confidence ${result.confidence}%, risk ${result.risk}%, best pick ${result.bestPick}. Berikan saran singkat dan mudah dipahami.`;
        } else {
            if (!this._lastResultOU) {
                Helper.showToast('Buat prediksi Over/Under dulu sebelum bertanya ke Kiky', 'warning');
                return;
            }
            const { result, input } = this._lastResultOU;
            prompt = `Bantu saya menganalisis prediksi over/under ${input.homeTeam} vs ${input.awayTeam}. Prediksi ${result.prediction}, confidence ${result.confidence}%, risk ${result.risk}%, expected goals ${result.expectedGoals}. Berikan saran singkat untuk pilihan over atau under.`;
        }

        sendMessage(prompt);
    });
};

UI.requestKikyInsight = async function(type, input, result) {
    const containers = document.querySelectorAll('.ai-insight-box');
    if (!containers.length) return;

    const latest = containers[containers.length - 1];
    if (!latest) return;

    latest.innerHTML = '<div class="small text-muted"><i class="bi bi-arrow-repeat me-2"></i>Kiky sedang menilai odds, form, dan peluang relevan...</div>';

    try {
        const apiKey = this.getKikyApiKey();
        let text = '';

        if (apiKey) {
            const prompt = type === '1x2'
                ? `Bantu saya menganalisis prediksi sepak bola ${input.homeTeam} vs ${input.awayTeam}. Prediksi utama ${result.prediction}, confidence ${result.confidence}%, risk ${result.risk}%, best pick ${result.bestPick}. Berikan analisis singkat 3-5 kalimat dalam bahasa Indonesia tentang nilai pasar, peluang, dan risiko, dengan fokus pada odds dan kemungkinan hasil.`
                : `Bantu saya menganalisis prediksi over/under ${input.homeTeam} vs ${input.awayTeam}. Prediksi ${result.prediction}, confidence ${result.confidence}%, risk ${result.risk}%, expected goals ${result.expectedGoals}, over odds ${result.overOdds || result.odds}, under odds ${result.underOdds || result.odds}. Berikan analisis singkat 3-5 kalimat dalam bahasa Indonesia tentang peluang over/under, nilai pasar, dan risiko.`;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ role: 'user', parts: [{ text: `Jawab singkat 1–2 kalimat dalam bahasa Indonesia. Fokus pada prediksi sepak bola, odds, risk, dan value. Jangan sebut Gemini. ${prompt}` }] }]
                })
            });

            const data = await response.json();
            text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (!response.ok || !text) throw new Error('Insight unavailable');
        } else {
            text = this.buildLocalKikyReply(type === '1x2'
                ? `Analisis prediksi ${input.homeTeam} vs ${input.awayTeam}`
                : `Analisis over under ${input.homeTeam} vs ${input.awayTeam}`,
                { type, input, result });
        }

        latest.innerHTML = `<div class="ai-insight-card"><div class="fw-semibold mb-2" style="color:var(--accent-cyan);"><i class="bi bi-stars me-1"></i>Kiky Insight</div><div class="small text-muted">${text}</div></div>`;
    } catch (error) {
        const fallback = this.buildLocalKikyReply(`Analisis cepat ${input.homeTeam} vs ${input.awayTeam}`, { type, input, result });
        latest.innerHTML = `<div class="ai-insight-card"><div class="fw-semibold mb-2" style="color:var(--accent-orange);"><i class="bi bi-exclamation-circle me-1"></i>Kiky Insight</div><div class="small text-muted">${fallback}</div></div>`;
    }
};

UI.updateDashboard = function() {
    const totalPredictions = document.getElementById('statTotalPredictions');
    const accuracy = document.getElementById('statAccuracy');
    const totalSlip = document.getElementById('statTotalSlip');

    // Load from localStorage
    const predCount = parseInt(localStorage.getItem('iqpredict-total-predictions') || '128');
    const slipCount = parseInt(localStorage.getItem('iqpredict-total-slip') || '45');
    const accRate = parseInt(localStorage.getItem('iqpredict-accuracy') || '84');

    if (totalPredictions) totalPredictions.textContent = predCount;
    if (accuracy) accuracy.textContent = accRate + '%';
    if (totalSlip) totalSlip.textContent = slipCount;
};

/**
 * Initialize donation page
 */
UI.initDonationPage = function() {
    const qrImg = document.getElementById('donationQr');
    if (qrImg) {
        qrImg.src = 'donasiqr/keekiqr.jpeg';
    }
};
