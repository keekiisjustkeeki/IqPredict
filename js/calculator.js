/* ============================================
   CALCULATOR - Mathematical Computation Engine
   IQPREDICT KEEKI Engine v2.5
   ============================================ */

const Calculator = {

    /**
     * Calculate implied probability from odds
     * Formula: (1 / Odds) × 100
     */
    impliedProbability(odds) {
        if (!Number.isFinite(odds) || odds <= 0) return 0;
        return (1 / odds) * 100;
    },

    /**
     * Calculate bookmaker margin
     * Sum of implied probabilities - 100
     */
    bookmakerMargin(homeOdds, drawOdds, awayOdds) {
        const homeProb = this.impliedProbability(homeOdds);
        const drawProb = this.impliedProbability(drawOdds);
        const awayProb = this.impliedProbability(awayOdds);

        return Math.max(
            0,
            homeProb + drawProb + awayProb - 100
        );
    },

    /**
     * Normalize probabilities to sum to 100%
     * Removes bookmaker margin
     */
    normalizeProbabilities(probs) {
        if (!Array.isArray(probs) || probs.length === 0) {
            return [];
        }

        const safeProbs = probs.map(p =>
            Number.isFinite(Number(p)) ? Math.max(0, Number(p)) : 0
        );

        const total = safeProbs.reduce(
            (sum, p) => sum + p,
            0
        );

        if (total <= 0) {
            const equal = 100 / safeProbs.length;
            return safeProbs.map(() => equal);
        }

        return safeProbs.map(
            p => (p / total) * 100
        );
    },

    /**
     * Calculate odds difference between two odds
     */
    oddsDifference(odds1, odds2) {
        return Math.abs(
            Number(odds1 || 0) - Number(odds2 || 0)
        );
    },

    /**
     * Detect favorite based on lowest odds
     */
    detectFavorite(homeOdds, drawOdds, awayOdds) {
        const values = {
            home: Number(homeOdds),
            draw: Number(drawOdds),
            away: Number(awayOdds)
        };

        const validValues = Object.values(values)
            .filter(v => Number.isFinite(v) && v > 0);

        if (validValues.length === 0) {
            return 'draw';
        }

        const min = Math.min(...validValues);

        if (values.home === min) return 'home';
        if (values.away === min) return 'away';

        return 'draw';
    },

    /**
     * Calculate market confidence based on odds spread
     */
    marketConfidence(odds) {
        if (!Array.isArray(odds) || odds.length < 2) {
            return 0;
        }

        const validOdds = odds
            .map(Number)
            .filter(o => Number.isFinite(o) && o > 0);

        if (validOdds.length < 2) {
            return 0;
        }

        const sorted = [...validOdds].sort(
            (a, b) => a - b
        );

        const spread = sorted[1] - sorted[0];

        const confidence = Math.max(
            0,
            100 - (spread * 15)
        );

        return Helper.clamp(
            confidence,
            0,
            100
        );
    },

    /**
     * Calculate confidence score combining multiple factors
     */
    confidenceScore(probSpread, strengthAvg, margin) {
        const safeSpread = Number.isFinite(Number(probSpread))
            ? Number(probSpread)
            : 0;

        const safeStrength = Number.isFinite(Number(strengthAvg))
            ? Number(strengthAvg)
            : 5;

        const safeMargin = Number.isFinite(Number(margin))
            ? Number(margin)
            : 0;

        const base = 50;

        const spreadFactor =
            safeSpread * 1.5;

        const strengthFactor =
            (safeStrength - 5) * 4;

        const marginPenalty =
            Math.max(
                0,
                (safeMargin - 5) * 2
            );

        return Helper.clamp(
            Math.round(
                base +
                spreadFactor +
                strengthFactor -
                marginPenalty
            ),
            0,
            100
        );
    },

    /**
     * Calculate risk score
     */
    riskScore(confidence, oddsValue, margin) {
        const safeConfidence =
            Number.isFinite(Number(confidence))
                ? Number(confidence)
                : 0;

        const safeOdds =
            Number.isFinite(Number(oddsValue))
                ? Number(oddsValue)
                : 1;

        const safeMargin =
            Number.isFinite(Number(margin))
                ? Number(margin)
                : 0;

        const base =
            100 - safeConfidence;

        const oddsRisk =
            Math.max(0, safeOdds - 1.5) * 8;

        const marginRisk =
            Math.max(0, safeMargin) * 1.5;

        return Helper.clamp(
            Math.round(
                base +
                oddsRisk +
                marginRisk
            ),
            0,
            100
        );
    },

    /**
     * Poisson probability P(X = k) with lambda
     */
    poisson(k, lambda) {
        if (
            !Number.isInteger(k) ||
            k < 0 ||
            !Number.isFinite(lambda) ||
            lambda < 0
        ) {
            return 0;
        }

        if (lambda === 0) {
            return k === 0 ? 1 : 0;
        }

        return (
            Math.pow(lambda, k) *
            Math.exp(-lambda)
        ) / this.factorial(k);
    },

    /**
     * Factorial
     */
    factorial(n) {
        if (
            !Number.isInteger(n) ||
            n < 0
        ) {
            return 1;
        }

        if (n === 0 || n === 1) {
            return 1;
        }

        let result = 1;

        for (let i = 2; i <= n; i++) {
            result *= i;
        }

        return result;
    },

    /**
     * Poisson cumulative distribution
     * P(X <= k)
     */
    poissonCumulative(k, lambda) {
        if (
            !Number.isInteger(k) ||
            k < 0
        ) {
            return 0;
        }

        let sum = 0;

        for (let i = 0; i <= k; i++) {
            sum += this.poisson(i, lambda);
        }

        return Math.min(1, sum);
    },

    /**
     * Calculate expected goals from averages
     */
    expectedGoals(
        homeAttack,
        awayAttack,
        homeDefense,
        awayDefense,
        leagueAvg
    ) {
        const safeHomeAttack =
            Number.isFinite(Number(homeAttack))
                ? Number(homeAttack)
                : 1.5;

        const safeAwayAttack =
            Number.isFinite(Number(awayAttack))
                ? Number(awayAttack)
                : 1.2;

        const safeHomeDefense =
            Number.isFinite(Number(homeDefense))
                ? Number(homeDefense)
                : 1.0;

        const safeAwayDefense =
            Number.isFinite(Number(awayDefense))
                ? Number(awayDefense)
                : 1.1;

        const safeLeagueAvg =
            Number.isFinite(Number(leagueAvg))
                ? Number(leagueAvg)
                : 2.5;

        const homeExpected =
            (safeHomeAttack +
                safeAwayDefense) / 2;

        const awayExpected =
            (safeAwayAttack +
                safeHomeDefense) / 2;

        const total =
            homeExpected +
            awayExpected;

        const leagueFactor =
            safeLeagueAvg / 2.5;

        const home =
            Math.max(
                0,
                homeExpected * leagueFactor
            );

        const away =
            Math.max(
                0,
                awayExpected * leagueFactor
            );

        return {
            home: Helper.round(home, 2),
            away: Helper.round(away, 2),
            total: Helper.round(
                home + away,
                2
            )
        };
    },

    /**
     * Calculate probability of Over X goals
     */
    overProbability(
        expectedGoals,
        goalLine
    ) {
        const lambda =
            Math.max(
                0,
                Number(expectedGoals) || 0
            );

        const line =
            Math.max(
                0,
                Number(goalLine) || 0
            );

        if (line === 0) {
            return 100;
        }

        const isQuarterLine =
            line % 0.25 === 0 &&
            line % 0.5 !== 0;

        if (isQuarterLine) {
            const lowerLine =
                Math.floor(line * 2) / 2;

            const upperLine =
                lowerLine + 0.5;

            const overLower =
                this.overProbability(
                    lambda,
                    lowerLine
                );

            const overUpper =
                this.overProbability(
                    lambda,
                    upperLine
                );

            return (
                (overLower + overUpper) / 2
            );
        }

        const maxGoals =
            Math.floor(line);

        let probUnder = 0;

        for (
            let k = 0;
            k <= maxGoals;
            k++
        ) {
            probUnder +=
                this.poisson(
                    k,
                    lambda
                );
        }

        return Helper.clamp(
            (1 - probUnder) * 100,
            0,
            100
        );
    },

    /**
     * Calculate probability of Under X goals
     */
    underProbability(
        expectedGoals,
        goalLine
    ) {
        return Helper.clamp(
            100 -
            this.overProbability(
                expectedGoals,
                goalLine
            ),
            0,
            100
        );
    },

    /**
     * Calculate goal distribution for most likely scores
     */
    goalDistribution(
        homeExpected,
        awayExpected,
        topN = 5
    ) {
        const scores = [];

        const maxGoals =
            CONFIG.SCORE.MAX_GOALS;

        const safeHome =
            Math.max(
                0,
                Number(homeExpected) || 0
            );

        const safeAway =
            Math.max(
                0,
                Number(awayExpected) || 0
            );

        for (
            let h = 0;
            h <= maxGoals;
            h++
        ) {
            for (
                let a = 0;
                a <= maxGoals;
                a++
            ) {
                const probability =
                    this.poisson(
                        h,
                        safeHome
                    ) *
                    this.poisson(
                        a,
                        safeAway
                    ) *
                    100;

                if (probability > 0) {
                    scores.push({
                        home: h,
                        away: a,
                        probability:
                            Helper.round(
                                probability,
                                2
                            )
                    });
                }
            }
        }

        return scores
            .sort(
                (a, b) =>
                    b.probability -
                    a.probability
            )
            .slice(
                0,
                Math.max(
                    1,
                    Number(topN) || 5
                )
            );
    },

    /**
     * Calculate predicted score
     */
    predictedScore(
        homeExpected,
        awayExpected
    ) {
        const homeGoals =
            Math.max(
                0,
                Math.round(
                    Number(homeExpected) || 0
                )
            );

        const awayGoals =
            Math.max(
                0,
                Math.round(
                    Number(awayExpected) || 0
                )
            );

        return {
            home: homeGoals,
            away: awayGoals
        };
    },

    /**
     * Calculate HT score
     */
    htScore(
        homeExpected,
        awayExpected
    ) {
        const htFactor =
            CONFIG.SCORE.HT_FACTOR;

        return {
            home: Math.max(
                0,
                Math.round(
                    (Number(homeExpected) || 0) *
                    htFactor
                )
            ),

            away: Math.max(
                0,
                Math.round(
                    (Number(awayExpected) || 0) *
                    htFactor
                )
            )
        };
    },

    /**
     * Calculate total odds for parlay
     */
    totalOdds(odds) {
        if (!Array.isArray(odds) || odds.length === 0) {
            return 0;
        }

        return odds.reduce(
            (total, odd) => {
                const value =
                    Number(odd);

                if (
                    !Number.isFinite(value) ||
                    value <= 0
                ) {
                    return total;
                }

                return total * value;
            },
            1
        );
    },

    /**
     * Calculate average of array
     */
    average(arr) {
        if (
            !Array.isArray(arr) ||
            arr.length === 0
        ) {
            return 0;
        }

        const validValues =
            arr
                .map(Number)
                .filter(
                    value =>
                        Number.isFinite(value)
                );

        if (
            validValues.length === 0
        ) {
            return 0;
        }

        return (
            validValues.reduce(
                (sum, value) =>
                    sum + value,
                0
            ) /
            validValues.length
        );
    },

    /**
     * Calculate correlation between selections
     */
    correlation(a, b) {
        if (!a || !b) {
            return 0;
        }

        if (
            a.type === b.type &&
            a.match === b.match
        ) {
            return 1.0;
        }

        if (
            a.type === b.type &&
            a.match !== b.match
        ) {
            return 0.3;
        }

        if (
            a.type !== b.type
        ) {
            return 0.1;
        }

        return 0;
    },

    /**
     * Calculate slip strength
     */
    slipStrength(
        avgConfidence,
        avgRisk,
        totalOdds,
        correlationSum
    ) {
        const safeConfidence =
            Helper.clamp(
                Number(avgConfidence) || 0,
                0,
                100
            );

        const safeRisk =
            Helper.clamp(
                Number(avgRisk) || 0,
                0,
                100
            );

        const safeOdds =
            Math.max(
                1,
                Number(totalOdds) || 1
            );

        const safeCorrelation =
            Math.max(
                0,
                Number(correlationSum) || 0
            );

        const confFactor =
            safeConfidence / 100;

        const riskFactor =
            1 -
            safeRisk / 100;

        const oddsFactor =
            Math.min(
                1,
                10 / safeOdds
            );

        const corrFactor =
            Math.max(
                0,
                1 -
                safeCorrelation / 10
            );

        return Helper.clamp(
            Math.round(
                confFactor * 40 +
                riskFactor * 30 +
                oddsFactor * 20 +
                corrFactor * 10
            ),
            0,
            100
        );
    },

    /**
     * Calculate slip grade from strength
     */
    slipGrade(strength) {
        return Helper.getSlipGrade(
            Helper.clamp(
                Number(strength) || 0,
                0,
                100
            )
        );
    },

    /**
     * Calculate probability calibration
     */
    probabilityCalibration(
        probs,
        margin,
        favorite
    ) {
        if (
            !Array.isArray(probs) ||
            probs.length !== 3
        ) {
            return [
                33.33,
                33.33,
                33.34
            ];
        }

        const calibrated =
            probs.map(
                p =>
                    Number.isFinite(Number(p))
                        ? Number(p)
                        : 0
            );

        const marginAdjustment =
            Math.max(
                0,
                Number(margin) || 0
            ) * 0.3;

        if (
            favorite === 'home'
        ) {
            calibrated[0] -=
                marginAdjustment;
        } else if (
            favorite === 'away'
        ) {
            calibrated[2] -=
                marginAdjustment;
        } else {
            calibrated[1] -=
                marginAdjustment;
        }

        return this.normalizeProbabilities(
            calibrated
        );
    },

    /**
     * Detect upset potential
     */
    upsetPotential(
        favoriteOdds,
        awayOdds
    ) {
        const favorite =
            Number(favoriteOdds) || 0;

        const opponent =
            Number(awayOdds) || 0;

        if (
            favorite <= 0 ||
            opponent <= 0
        ) {
            return 0;
        }

        const ratio =
            opponent / favorite;

        if (ratio < 2) return 15;
        if (ratio < 3) return 30;
        if (ratio < 5) return 50;

        return 70;
    },

    /**
     * Draw detection based on odds
     */
    drawProbability(
        drawOdds,
        homeOdds,
        awayOdds
    ) {
        const drawProb =
            this.impliedProbability(
                Number(drawOdds) || 0
            );

        const avgOdds =
            (
                (Number(homeOdds) || 0) +
                (Number(awayOdds) || 0)
            ) / 2;

        if (avgOdds <= 0) {
            return drawProb;
        }

        const drawRatio =
            (Number(drawOdds) || 0) /
            avgOdds;

        if (drawRatio < 2) {
            return drawProb * 1.2;
        }

        if (drawRatio < 3) {
            return drawProb;
        }

        return drawProb * 0.8;
    }
};