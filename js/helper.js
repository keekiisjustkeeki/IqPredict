/* ============================================
   HELPER - Utility Functions
   IQPREDICT KEEKI Engine v2.4
   ============================================ */

const Helper = {
    /**
     * Clamp a value between min and max
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    /**
     * Round to specified decimal places
     */
    round(value, decimals = 1) {
        const factor = Math.pow(10, decimals);
        return Math.round(value * factor) / factor;
    },

    /**
     * Format percentage
     */
    pct(value, decimals = 1) {
        return this.round(value, decimals) + '%';
    },

    /**
     * Safe parse float
     */
    parseFloat(value, fallback = 0) {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? fallback : parsed;
    },

    /**
     * Safe parse int
     */
    parseInt(value, fallback = 0) {
        const parsed = parseInt(value);
        return isNaN(parsed) ? fallback : parsed;
    },

    /**
     * Get confidence label and class
     */
    getConfidence(score) {
        const levels = CONFIG.CONFIDENCE;
        if (score >= levels.VERY_HIGH.min) return levels.VERY_HIGH;
        if (score >= levels.HIGH.min) return levels.HIGH;
        if (score >= levels.GOOD.min) return levels.GOOD;
        if (score >= levels.FAIR.min) return levels.FAIR;
        return levels.LOW;
    },

    /**
     * Get risk label and class
     */
    getRisk(score) {
        const levels = CONFIG.RISK;
        if (score <= levels.LOW.max) return levels.LOW;
        if (score <= levels.MEDIUM.max) return levels.MEDIUM;
        if (score <= levels.HIGH.max) return levels.HIGH;
        return levels.EXTREME;
    },

    /**
     * Get slip grade
     */
    getSlipGrade(score) {
        const grades = CONFIG.SLIP_GRADES;
        if (score >= grades.A_PLUS.min) return grades.A_PLUS;
        if (score >= grades.A.min) return grades.A;
        if (score >= grades.B.min) return grades.B;
        if (score >= grades.C.min) return grades.C;
        return grades.D;
    },

    /**
     * Get recommendation based on confidence and risk
     */
    getRecommendation(confidence, risk) {
        if (confidence >= 85 && risk <= 30) return 'Safe';
        if (confidence >= 75 && risk <= 50) return 'Medium';
        if (confidence >= 60 || risk <= 70) return 'High Risk';
        return 'Avoid';
    },

    /**
     * Get best pick from probabilities
     */
    getBestPick(homePct, drawPct, awayPct) {
        const max = Math.max(homePct, drawPct, awayPct);
        if (max === homePct) return 'Home Win (1)';
        if (max === drawPct) return 'Draw (X)';
        return 'Away Win (2)';
    },

    /**
     * Detect if two selections conflict
     */
    detectConflict(selections) {
        const conflicts = [];
        for (let i = 0; i < selections.length; i++) {
            for (let j = i + 1; j < selections.length; j++) {
                const a = selections[i];
                const b = selections[j];
                
                // Home Win vs Away Win conflict
                if (a.type === '1x2' && b.type === '1x2') {
                    if (a.prediction !== b.prediction) {
                        conflicts.push({
                            type: '1x2',
                            between: [a.match, b.match],
                            detail: `${a.prediction} vs ${b.prediction} - conflicting predictions`
                        });
                    }
                }
                
                // 1X2 vs Over/Under conflict detection
                if (a.type === '1x2' && b.type === 'overunder') {
                    if (a.prediction === 'Home Win' && b.prediction.includes('Under')) {
                        conflicts.push({
                            type: 'gameplan',
                            between: [a.match, b.match],
                            detail: `${a.prediction} + ${b.prediction} may conflict`
                        });
                    }
                }
            }
        }
        return conflicts;
    },

    /**
     * Generate a unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    },

    /**
     * Format date
     */
    formatDate() {
        const d = new Date();
        return d.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    /**
     * Show toast notification
     */
    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const icons = {
            success: 'bi-check-circle-fill',
            danger: 'bi-exclamation-triangle-fill',
            warning: 'bi-exclamation-circle-fill',
            info: 'bi-info-circle-fill'
        };
        
        const bgColors = {
            success: 'text-bg-success',
            danger: 'text-bg-danger',
            warning: 'text-bg-warning',
            info: 'text-bg-info'
        };

        const toast = document.createElement('div');
        toast.className = `toast align-items-center ${bgColors[type] || 'text-bg-success'} border-0`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    <i class="bi ${icons[type] || icons.success} me-2"></i>${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        container.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast, { delay: 3000 });
        bsToast.show();
        toast.addEventListener('hidden.bs.toast', () => toast.remove());
    },

    /**
     * Theme toggle
     */
    toggleTheme() {
        const html = document.documentElement;
        const current = html.getAttribute('data-bs-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-bs-theme', next);
        localStorage.setItem('iqpredict-theme', next);
        
        const icon = document.getElementById('themeIcon');
        if (icon) {
            icon.className = next === 'dark' ? 'bi bi-moon-fill' : 'bi bi-sun-fill';
        }
    },

    /**
     * Load saved theme
     */
    loadTheme() {
        const saved = localStorage.getItem('iqpredict-theme') || 'dark';
        document.documentElement.setAttribute('data-bs-theme', saved);
        const icon = document.getElementById('themeIcon');
        if (icon) {
            icon.className = saved === 'dark' ? 'bi bi-moon-fill' : 'bi bi-sun-fill';
        }
    }
};
