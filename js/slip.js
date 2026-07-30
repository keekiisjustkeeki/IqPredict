/* ============================================
   SLIP - Slip Builder Module
   IQPREDICT KEEKI Engine v2.4
   ============================================ */

const Slip = {
    items: [],
    mode: 'balanced'
};

/**
 * Initialize slip builder
 */
Slip.init = function() {
    this.render();
    this.bindEvents();
};

/**
 * Bind events
 */
Slip.bindEvents = function() {
    document.addEventListener('addToSlip', (e) => {
        this.addItem(e.detail);
    });

    document.getElementById('clearSlipBtn')?.addEventListener('click', () => {
        if (this.items.length > 0 && confirm('Clear all items from slip?')) {
            this.clear();
        }
    });

    document.getElementById('exportSlipBtn')?.addEventListener('click', () => this.exportSlip());
    document.getElementById('printSlipBtn')?.addEventListener('click', () => window.print());
};

/**
 * Add item to slip
 */
Slip.addItem = function(detail) {
    const item = {
        id: Helper.generateId(),
        match: detail.match || `${detail.homeTeam || 'Team'} vs ${detail.awayTeam || 'Team'}`,
        prediction: detail.prediction || 'N/A',
        odds: Helper.parseFloat(detail.odds, 1.0),
        confidence: Helper.parseInt(detail.confidence, 0),
        risk: Helper.parseInt(detail.risk, 0),
        type: detail.type || '1x2',
        market: detail.market || detail.prediction || 'N/A'
    };

    this.items.push(item);
    this.render();
    Helper.showToast(`Added: ${item.match} - ${item.prediction}`, 'success');
};

/**
 * Remove item from slip
 */
Slip.removeItem = function(id) {
    this.items = this.items.filter(i => i.id !== id);
    this.render();
};

/**
 * Clear all items
 */
Slip.clear = function() {
    this.items = [];
    this.render();
    Helper.showToast('Slip cleared', 'info');
};

/**
 * Set mode
 */
Slip.setMode = function(mode) {
    this.mode = mode;
    document.querySelectorAll('.btn-mode').forEach(b => {
        b.classList.toggle('active', b.dataset.mode === mode);
    });
    this.render();
};

/**
 * Render slip
 */
Slip.render = function() {
    const container = document.getElementById('slipItems');
    const empty = document.getElementById('slipEmpty');
    const content = document.getElementById('slipContent');
    const count = document.getElementById('slipCount');
    const summary = document.getElementById('slipSummary');

    if (!container) return;

    // Show/hide states
    const hasItems = this.items.length > 0;
    if (empty) empty.classList.toggle('d-none', hasItems);
    if (content) content.classList.toggle('d-none', !hasItems);
    if (count) count.textContent = this.items.length;

    // Render items
    if (hasItems) {
        container.innerHTML = this.items.map(item => `
            <div class="slip-item">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <strong>${item.match}</strong>
                        <br>
                        <span class="badge ${item.type === 'overunder' ? 'badge-cyan' : 'badge-purple'} me-1">${item.prediction}</span>
                        <span class="text-muted small">@ ${item.odds.toFixed(2)}</span>
                    </div>
                    <div class="text-end">
                        <div class="fw-bold" style="color: var(--accent-cyan);">${item.confidence}%</div>
                        <small class="text-muted">Conf</small>
                        <span class="remove-btn ms-2" onclick="Slip.removeItem('${item.id}')">
                            <i class="bi bi-x-circle-fill"></i>
                        </span>
                    </div>
            </div>
        `).join('');
    }

    // Update summary
    if (hasItems && summary) {
        const analysis = Engine.analyzeSlip(this.items);
        this.displaySummary(analysis);
    } else if (summary) {
        summary.innerHTML = '<div class="text-center text-muted py-3">Add predictions to analyze your slip</div>';
    }

    // Update dashboard stats
    this.updateStats();
};

/**
 * Display slip summary
 */
Slip.displaySummary = function(analysis) {
    const summary = document.getElementById('slipSummary');
    if (!summary) return;

    const gradeClass = `grade-${analysis.slipGrade.toLowerCase()}`;
    const gradeColor = analysis.slipGrade === 'A+' || analysis.slipGrade === 'A' ? '#10b981' : 
                        analysis.slipGrade === 'B' ? '#8b5cf6' : 
                        analysis.slipGrade === 'C' ? '#f59e0b' : '#ef4444';

    let conflictsHtml = '';
    if (analysis.conflicts.length > 0) {
        conflictsHtml = analysis.conflicts.map(c => `
            <div class="conflict-warning">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                ${c.detail}
            </div>
        `).join('');
    }

    let recColor = 'var(--accent-green)';
    if (analysis.recommendation === 'Avoid') recColor = 'var(--accent-red)';
    else if (analysis.recommendation === 'Aggressive') recColor = 'var(--accent-orange)';
    else if (analysis.recommendation === 'Balanced') recColor = 'var(--accent-purple)';
    else if (analysis.recommendation === 'Caution') recColor = 'var(--accent-yellow)';

    summary.innerHTML = `
        ${conflictsHtml}
        <div class="row g-2 mb-3">
            <div class="col-4 text-center">
                <div class="grade-display ${gradeClass}">${analysis.slipGrade}</div>
                <small class="text-muted">Grade</small>
            </div>
            <div class="col-4 text-center">
                <div class="fw-bold" style="font-size:1.4rem;color:var(--accent-cyan);">${analysis.totalOdds.toFixed(2)}</div>
                <small class="text-muted">Total Odds</small>
            </div>
            <div class="col-4 text-center">
                <div class="fw-bold" style="font-size:1.4rem;color:${recColor};">${analysis.recommendation}</div>
                <small class="text-muted">Recommendation</small>
            </div>
        <div class="d-flex justify-content-between small mb-1">
            <span class="text-muted">Slip Probability</span>
            <strong>${analysis.slipProbability}%</strong>
        </div>
        <div class="d-flex justify-content-between small mb-1">
            <span class="text-muted">Slip Confidence</span>
            <strong>${analysis.slipConfidence}%</strong>
        </div>
        <div class="d-flex justify-content-between small mb-1">
            <span class="text-muted">Slip Risk</span>
            <strong>${analysis.slipRisk}%</strong>
        </div>
        <div class="d-flex justify-content-between small mb-1">
            <span class="text-muted">Avg Confidence</span>
            <strong>${analysis.avgConfidence}%</strong>
        </div>
        <div class="d-flex justify-content-between small mb-1">
            <span class="text-muted">Avg Risk</span>
            <strong>${analysis.avgRisk}%</strong>
        </div>
        <div class="d-flex justify-content-between small mb-1">
            <span class="text-muted">Total Matches</span>
            <strong>${analysis.totalMatches}</strong>
        </div>
        <hr class="border-secondary my-2">
        <div class="small">
            <div class="d-flex justify-content-between mb-1">
                <span class="text-muted">Duplicate Risk</span>
                <strong>${analysis.duplicateRisk}%</strong>
            </div>
            <div class="d-flex justify-content-between mb-1">
                <span class="text-muted">Favorite Risk</span>
                <strong>${analysis.favoriteRisk}%</strong>
            </div>
            <div class="d-flex justify-content-between mb-1">
                <span class="text-muted">Upset Risk</span>
                <strong>${analysis.upsetRisk}%</strong>
            </div>
            <div class="d-flex justify-content-between mb-1">
                <span class="text-muted">Draw Risk</span>
                <strong>${analysis.drawRisk}%</strong>
            </div>
            <div class="d-flex justify-content-between">
                <span class="text-muted">Goal Risk</span>
                <strong>${analysis.goalRisk}%</strong>
            </div>
    `;
};

/**
 * Update dashboard stats
 */
Slip.updateStats = function() {
    const totalSlip = document.getElementById('statTotalSlip');
    if (totalSlip) {
        const stored = parseInt(localStorage.getItem('iqpredict-total-slip') || '0');
        totalSlip.textContent = stored + this.items.length;
    }
};

/**
 * Export slip
 */
Slip.exportSlip = function() {
    if (this.items.length === 0) {
        Helper.showToast('No items to export', 'warning');
        return;
    }

    const analysis = Engine.analyzeSlip(this.items);
    let text = '=== IQPREDICT SLIP ===\n';
    text += `Generated: ${Helper.formatDate()}\n`;
    text += `Engine: ${CONFIG.APP.engine}\n\n`;
    text += 'SELECTIONS:\n';
    this.items.forEach((item, i) => {
        text += `${i+1}. ${item.match}\n`;
        text += `   Prediction: ${item.prediction}\n`;
        text += `   Odds: ${item.odds.toFixed(2)}\n`;
        text += `   Confidence: ${item.confidence}%\n`;
        text += `   Risk: ${item.risk}%\n\n`;
    });
    text += `=== SUMMARY ===\n`;
    text += `Total Odds: ${analysis.totalOdds.toFixed(2)}\n`;
    text += `Grade: ${analysis.slipGrade}\n`;
    text += `Confidence: ${analysis.slipConfidence}%\n`;
    text += `Risk: ${analysis.slipRisk}%\n`;
    text += `Recommendation: ${analysis.recommendation}\n`;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iqpredict-slip-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    Helper.showToast('Slip exported!', 'success');
};

/**
 * Get all items for dashboard
 */
Slip.getAllItems = function() {
    return [...this.items];
};
