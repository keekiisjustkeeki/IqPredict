/* ============================================
   CONFIG - IQPREDICT KEEKI Engine v2.5
   ============================================ */

const CONFIG = {
    APP: {
        name: 'IQPREDICT',
        version: '2.5.0',
        engine: 'KEEKI Engine v2.5',
        tagline: 'Advanced Football Prediction System'
    },

    OU_MARKETS: [
        { value: 0.5, label: 'Over 0.5' },
        { value: 0.75, label: 'Over 0.75' },
        { value: 1.0, label: 'Over 1.0' },
        { value: 1.25, label: 'Over 1.25' },
        { value: 1.5, label: 'Over 1.5' },
        { value: 1.75, label: 'Over 1.75' },
        { value: 2.0, label: 'Over 2.0' },
        { value: 2.25, label: 'Over 2.25' },
        { value: 2.5, label: 'Over 2.5' },
        { value: 2.75, label: 'Over 2.75' },
        { value: 3.0, label: 'Over 3.0' },
        { value: 3.25, label: 'Over 3.25' },
        { value: 3.5, label: 'Over 3.5' },
        { value: 3.75, label: 'Over 3.75' },
        { value: 4.0, label: 'Over 4.0' },
        { value: 4.25, label: 'Over 4.25' },
        { value: 4.5, label: 'Over 4.5' },
        { value: 4.75, label: 'Over 4.75' },
        { value: 5.0, label: 'Over 5.0' }
    ],

    CONFIDENCE: {
        VERY_HIGH: {
            min: 90,
            label: 'Very High',
            class: 'conf-very-high'
        },

        HIGH: {
            min: 80,
            label: 'High',
            class: 'conf-high'
        },

        GOOD: {
            min: 70,
            label: 'Good',
            class: 'conf-good'
        },

        FAIR: {
            min: 60,
            label: 'Fair',
            class: 'conf-fair'
        },

        LOW: {
            min: 0,
            label: 'Low',
            class: 'conf-low'
        }
    },

    RISK: {
        LOW: {
            max: 25,
            label: 'Low',
            class: 'risk-low'
        },

        MEDIUM: {
            max: 50,
            label: 'Medium',
            class: 'risk-medium'
        },

        HIGH: {
            max: 75,
            label: 'High',
            class: 'risk-high'
        },

        EXTREME: {
            max: 100,
            label: 'Extreme',
            class: 'risk-extreme'
        }
    },

    SLIP_GRADES: {
        A_PLUS: {
            min: 90,
            label: 'A+',
            desc: 'Excellent'
        },

        A: {
            min: 80,
            label: 'A',
            desc: 'Very Good'
        },

        B: {
            min: 65,
            label: 'B',
            desc: 'Good'
        },

        C: {
            min: 50,
            label: 'C',
            desc: 'Fair'
        },

        D: {
            min: 0,
            label: 'D',
            desc: 'Poor'
        }
    },

    SCORE: {
        MAX_GOALS: 10,
        HT_FACTOR: 0.45
    },

    SLIP: {
        MAX_ITEMS: 30,

        DEFAULT_MODE: 'balanced',

        MODES: {
            SAFE: {
                label: 'Safe',
                maxRisk: 30,
                minConfidence: 80
            },

            BALANCED: {
                label: 'Balanced',
                maxRisk: 50,
                minConfidence: 70
            },

            AGGRESSIVE: {
                label: 'Aggressive',
                maxRisk: 75,
                minConfidence: 60
            }
        },

        EXPORT: {
            textEnabled: true,
            pdfEnabled: true,
            printEnabled: true
        }
    },

    PDF: {
        filePrefix: 'iqpredict-slip',
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',

        title: 'IQPREDICT SLIP',
        subtitle: 'Advanced Football Prediction System',

        author: 'KEEKI Engine',
        creator: 'IQPREDICT',

        margin: {
            top: 15,
            right: 15,
            bottom: 15,
            left: 15
        },

        fontSize: {
            title: 18,
            subtitle: 10,
            heading: 12,
            normal: 9,
            small: 8
        },

        table: {
            fontSize: 8,
            cellPadding: 3,
            lineWidth: 0.1
        }
    },

    DONATION: {
        qrPath: 'donasiqr/keekiqr.jpeg',
        altText: 'KEEKI Donation QR Code',

        maxWidth: 320,
        mobileMaxWidth: 240,

        width: '100%',
        height: 'auto',

        objectFit: 'contain',

        borderRadius: 12,
        padding: 12
    },

    STORAGE: {
        THEME: 'iqpredict-theme',
        TOTAL_PREDICTIONS: 'iqpredict-total-predictions',
        TOTAL_SLIP: 'iqpredict-total-slip',
        ACCURACY: 'iqpredict-accuracy',
        SLIP_ITEMS: 'iqpredict-slip-items'
    },

    DEFAULTS: {
        HOME_ODDS: 2.10,
        DRAW_ODDS: 3.40,
        AWAY_ODDS: 3.80,

        OU_ODDS: 1.90,
        GOAL_LINE: 2.5,

        HOME_TEAM: 'Home Team',
        AWAY_TEAM: 'Away Team'
    }
};