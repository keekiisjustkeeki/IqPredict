/* ============================================
   ENGINE - KEEKI v2.4 Prediction Engine
   IQPREDICT Advanced Football Prediction
   ============================================ */

const Engine = {
    version: '2.4.0'
};

/**
 * Analyze 1X2 match prediction
 */
Engine.analyze1X2 = function(input) {
    const homeOdds = Helper.parseFloat(input.homeOdds, 2.10);
    const drawOdds = Helper.parseFloat(input.drawOdds, 3.40);
    const awayOdds = Helper.parseFloat(input.awayOdds, 3.80);
    const homeTeam = input.homeTeam || 'Home Team';
    const awayTeam = input.awayTeam || 'Away Team';

    // Step 1: Implied Probability
    const homeProb = Calculator.impliedProbability(homeOdds);
    const drawProb = Calculator.impliedProbability(drawOdds);
    const awayProb = Calculator.impliedProbability(awayOdds);
    const rawProbs = [homeProb, drawProb, awayProb];

    // Step 2: Bookmaker Margin
    const margin = Calculator.bookmakerMargin(homeOdds, drawOdds, awayOdds);

    // Step 3: Normalize probabilities (remove margin)
    let normalized = Calculator.normalizeProbabilities(rawProbs);

    // Step 4: Odds Difference
    const homeAwayDiff = Calculator.oddsDifference(homeOdds, awayOdds);

    // Step 5: Favorite Detection
    const favorite = Calculator.detectFavorite(homeOdds, drawOdds, awayOdds);

    // Step 6: Market Confidence
    const marketConf = Calculator.marketConfidence([homeOdds, drawOdds, awayOdds]);

    // Step 7: Probability Calibration
    let calibrated = Calculator.probabilityCalibration(normalized, margin, favorite);

    // Step 8: Score Calibration
    const homeScore = 7; // Default strength
    const awayScore = 5;
    const strengthAvg = (homeScore + awayScore) / 2;

    // Adjust based on odds difference
    const oddsStrength = Math.min(10, Math.max(1, (awayOdds / homeOdds) * 5));
    const homeStrength = favorite === 'home' ? 8 : 6;
    const awayStrength = favorite === 'away' ? 8 : 6;
    const adjStrength = (homeStrength + awayStrength) / 2;

    // Step 9: Draw Detection
    const drawAdj = Calculator.drawProbability(drawOdds, homeOdds, awayOdds);

    // Step 10: Final adjustment
    let finalProbs = [...calibrated];
    const strengthDiff = (homeStrength - awayStrength) * 1.5;
    finalProbs[0] += strengthDiff;
    finalProbs[2] -= strengthDiff;
    finalProbs = Calculator.normalizeProbabilities(finalProbs);

    // Determine prediction
    const maxIdx = finalProbs.indexOf(Math.max(...finalProbs));
    const predictions = ['Home Win', 'Draw', 'Away Win'];
    const prediction = predictions[maxIdx];

    // Probability spread
    const probSpread = Math.max(...finalProbs) - Math.min(...finalProbs);

    // Confidence Score
    const confidence = Calculator.confidenceScore(probSpread, adjStrength, margin);

    // Risk Score
    const selectedOdds = prediction === 'Home Win' ? homeOdds : prediction === 'Away Win' ? awayOdds : drawOdds;
    const risk = Calculator.riskScore(confidence, selectedOdds, margin);

    // Upset Potential
    const upset = Calculator.upsetPotential(
        Math.min(homeOdds, awayOdds),
        Math.max(homeOdds, awayOdds)
    );

    // Consensus
    const consensus = Helper.round((marketConf + (100 - Math.abs(50 - finalProbs[maxIdx]))) / 2, 1);

    // Goal Expectancy
    const goalExpectancy = Helper.round(2.5 + (homeOdds - awayOdds) * 0.1, 2);

    // Market Strength
    const marketStrength = Helper.round((100 - margin) * (confidence / 100), 1);

    // Predicted Scores
    const homeExpected = goalExpectancy * 0.6;
    const awayExpected = goalExpectancy * 0.4;
    const ftScore = Calculator.predictedScore(homeExpected, awayExpected);
    const ht = Calculator.htScore(homeExpected, awayExpected);

    // Top 3 correct scores
    const scoreDist = Calculator.goalDistribution(homeExpected, awayExpected, 3);
    const topScores = scoreDist.map(s => `${s.home}-${s.away}`);

    // Alternative Score
    const altScore = scoreDist.length > 1 ? `${scoreDist[1].home}-${scoreDist[1].away}` : 'N/A';

    // Reasoning
    const reasoning = this.generateReasoning1X2(prediction, confidence, risk, margin, probSpread, marketConf);

    // Recommendation
    const recommendation = Helper.getRecommendation(confidence, risk);
    const bestPick = Helper.getBestPick(finalProbs[0], finalProbs[1], finalProbs[2]);

    return {
        homeWin: Helper.round(finalProbs[0], 1),
        draw: Helper.round(finalProbs[1], 1),
        awayWin: Helper.round(finalProbs[2], 1),
        prediction: prediction,
        confidence: confidence,
        risk: risk,
        margin: Helper.round(margin, 2),
        odds: { home: homeOdds, draw: drawOdds, away: awayOdds },
        marketConfidence: Helper.round(marketConf, 1),
        consensus: consensus,
        upset: Helper.round(upset, 1),
        goalExpectancy: goalExpectancy,
        marketStrength: marketStrength,
        recommendation: recommendation,
        bestPick: bestPick,
        ftScore: ftScore,
        htScore: ht,
        topScores: topScores,
        alternativeScore: altScore,
        reasoning: reasoning,
        selectedOdds: selectedOdds,
        type: '1x2'
    };
};

/**
 * Analyze Over/Under prediction
 */
Engine.analyzeOverUnder = function(input) {
    const homeTeam = input.homeTeam || 'Home Team';
    const awayTeam = input.awayTeam || 'Away Team';
    const goalLine = Helper.parseFloat(input.goalLine, 2.5);
    const overOdds = Helper.parseFloat(input.overOdds, Helper.parseFloat(input.odds, 1.90));
    const underOdds = Helper.parseFloat(input.underOdds, Helper.parseFloat(input.odds, 1.90));
    const market = input.marketType || 'over'; // 'over' or 'under'
    const odds = market === 'under' ? underOdds : overOdds;
    
    // Default analysis parameters
    const homeAttack = 1.5;
    const awayAttack = 1.2;
    const homeDefense = 1.0;
    const awayDefense = 1.1;
    const leagueAvg = 2.5;

    // Expected Goals
    const expGoals = Calculator.expectedGoals(homeAttack, awayAttack, homeDefense, awayDefense, leagueAvg);
    
    // Total Goal Probability
    const overProb = Calculator.overProbability(expGoals.total, goalLine);
    const underProb = 100 - overProb;
    
    // Normalize
    const total = overProb + underProb;
    const overNorm = (overProb / total) * 100;
    const underNorm = (underProb / total) * 100;

    // Determine prediction
    const isOver = market === 'over';
    const prob = isOver ? overNorm : underNorm;
    const prediction = isOver ? `Over ${goalLine}` : `Under ${goalLine}`;

    // Goal Distribution
    const goalDist = Calculator.goalDistribution(expGoals.home, expGoals.away, 5);

    // Confidence
    const gap = Math.abs(overNorm - underNorm);
    const confidence = Helper.clamp(Math.round(50 + gap * 1.2), 0, 100);

    // Risk
    const risk = Helper.clamp(Math.round(100 - confidence + (odds > 2.5 ? 15 : 0)), 0, 100);

    // Bookmaker Margin for this market
    const margin = Helper.round(Math.max(0, ((1 / overOdds) * 100 + (1 / underOdds) * 100 - 100) / 2), 2);

    // Expected Goal Calibration
    const goalCalibration = Helper.round(expGoals.total * (1 + (margin / 100)), 2);

    // Goal Range
    const goalRange = {
        min: Math.max(0, Math.floor(expGoals.total - 1)),
        max: Math.ceil(expGoals.total + 1)
    };

    // Goal Timing (simplified)
    const goalTiming = {
        firstHalf: Helper.round(expGoals.total * 0.45, 1),
        secondHalf: Helper.round(expGoals.total * 0.55, 1)
    };

    // Value assessment
    const fairProb = isOver ? overProb : underProb;
    const value = Helper.round((fairProb / 100) * odds - 1, 2);

    // Predicted Scores
    const ftScore = Calculator.predictedScore(expGoals.home, expGoals.away);
    const ht = Calculator.htScore(expGoals.home, expGoals.away);

    // Top 3 scores
    const topScores = goalDist.slice(0, 3).map(s => `${s.home}-${s.away}`);

    // Recommendation
    const recommendation = Helper.getRecommendation(confidence, risk);
    const bestRec = prob >= 60 ? prediction : (isOver ? `Under ${goalLine}` : `Over ${goalLine}`);
    const altRec = prediction !== bestRec ? bestRec : 'N/A';

    // Reasoning
    const reasoning = this.generateReasoningOU(prediction, confidence, risk, expGoals.total, goalLine, margin);

    return {
        probability: Helper.round(prob, 1),
        overProb: Helper.round(overNorm, 1),
        underProb: Helper.round(underNorm, 1),
        confidence: confidence,
        risk: risk,
        prediction: prediction,
        expectedGoals: expGoals.total,
        expectedHome: expGoals.home,
        expectedAway: expGoals.away,
        goalLine: goalLine,
        odds: odds,
        overOdds: overOdds,
        underOdds: underOdds,
        margin: Helper.round(margin, 2),
        value: value,
        goalCalibration: goalCalibration,
        goalRange: goalRange,
        goalTiming: goalTiming,
        goalDistribution: goalDist.slice(0, 5),
        ftScore: ftScore,
        htScore: ht,
        topScores: topScores,
        bestRecommendation: bestRec,
        alternativeRecommendation: altRec,
        recommendation: recommendation,
        reasoning: reasoning,
        selectedOdds: odds,
        type: 'overunder'
    };
};

/**
 * Analyze slip/bill
 */
Engine.analyzeSlip = function(items) {
    if (items.length === 0) return null;

    const totalOdds = Calculator.totalOdds(items.map(i => i.selectedOdds));
    const avgConfidence = Helper.round(Calculator.average(items.map(i => i.confidence)), 1);
    const avgRisk = Helper.round(Calculator.average(items.map(i => i.risk)), 1);

    // Correlation between selections
    let correlationSum = 0;
    let pairCount = 0;
    for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
            correlationSum += Calculator.correlation(items[i], items[j]);
            pairCount++;
        }
    }
    const avgCorrelation = pairCount > 0 ? correlationSum / pairCount : 0;

    // Detect conflicts
    const conflicts = Helper.detectConflict(items);

    // Slip Strength
    const strength = Calculator.slipStrength(avgConfidence, avgRisk, totalOdds, avgCorrelation);

    // Slip Grade
    const grade = Calculator.slipGrade(strength);

    // Slip Probability
    const slipProb = Helper.clamp(Math.round(avgConfidence * (1 - avgRisk / 200)), 0, 100);

    // Slip Confidence
    const slipConf = Helper.clamp(Math.round(avgConfidence - (conflicts.length * 10)), 0, 100);

    // Slip Risk
    const slipRisk = Helper.clamp(Math.round(avgRisk + (conflicts.length * 8) + (totalOdds > 10 ? 10 : 0)), 0, 100);

    // Risk types
    const duplicateRisk = items.filter(i => i.type === '1x2').length > 1 ? 30 : 5;
    const favoriteRisk = items.filter(i => i.prediction?.includes('Home') || i.prediction?.includes('Away')).length > 2 ? 25 : 5;
    const upsetRisk = items.filter(i => i.upset && i.upset > 40).length > 0 ? 20 : 5;
    const drawRisk = items.filter(i => i.prediction === 'Draw').length > 0 ? 15 : 0;
    const goalRisk = items.filter(i => i.type === 'overunder').length > 2 ? 20 : 5;

    // Recommendation
    let recommendation = 'Safe';
    if (slipRisk > 70 || conflicts.length > 1) recommendation = 'Avoid';
    else if (slipRisk > 50) recommendation = 'Aggressive';
    else if (slipRisk > 30) recommendation = 'Balanced';
    else if (conflicts.length > 0) recommendation = 'Caution';

    // Grade description
    let gradeDesc = 'Excellent';
    if (grade.label === 'A') gradeDesc = 'Very Good';
    else if (grade.label === 'B') gradeDesc = 'Good';
    else if (grade.label === 'C') gradeDesc = 'Fair';
    else gradeDesc = 'Poor';

    return {
        totalOdds: Helper.round(totalOdds, 2),
        avgConfidence: avgConfidence,
        avgRisk: avgRisk,
        totalMatches: items.length,
        slipProbability: slipProb,
        slipConfidence: slipConf,
        slipRisk: slipRisk,
        slipStrength: strength,
        slipGrade: grade.label,
        gradeDescription: gradeDesc,
        avgCorrelation: Helper.round(avgCorrelation, 2),
        conflicts: conflicts,
        hasConflicts: conflicts.length > 0,
        duplicateRisk: duplicateRisk,
        favoriteRisk: favoriteRisk,
        upsetRisk: upsetRisk,
        drawRisk: drawRisk,
        goalRisk: goalRisk,
        recommendation: recommendation,
        types: [...new Set(items.map(i => i.type))],
        matches: items.map(i => ({
            match: i.match,
            prediction: i.prediction,
            odds: i.selectedOdds,
            confidence: i.confidence,
            risk: i.risk,
            type: i.type
        }))
    };
};

/**
 * Generate reasoning for 1X2
 */
Engine.generateReasoning1X2 = function(prediction, confidence, risk, margin, probSpread, marketConf) {
    const reasons = [];
    
    if (margin < 5) reasons.push('Low bookmaker margin indicates good value');
    else if (margin < 10) reasons.push('Moderate bookmaker margin');
    else reasons.push('High bookmaker margin - consider value carefully');
    
    if (probSpread > 20) reasons.push('Clear favorite detected with strong probability gap');
    else if (probSpread > 10) reasons.push('Moderate probability gap between outcomes');
    else reasons.push('Tight probability spread - match could go either way');
    
    if (marketConf > 80) reasons.push('Strong market confidence in this outcome');
    else if (marketConf > 60) reasons.push('Moderate market confidence');
    else reasons.push('Market is uncertain about this outcome');
    
    if (prediction === 'Home Win') reasons.push('Home advantage factored into analysis');
    else if (prediction === 'Away Win') reasons.push('Away team identified as value pick');
    else reasons.push('Draw outcome suggested by odds and market analysis');
    
    if (confidence >= 80) reasons.push('High confidence prediction with strong statistical backing');
    else if (confidence >= 70) reasons.push('Good confidence level with reasonable statistical support');
    else reasons.push('Lower confidence - consider this a speculative pick');
    
    return reasons.join('. ') + '.';
};

/**
 * Generate reasoning for Over/Under
 */
Engine.generateReasoningOU = function(prediction, confidence, risk, expectedGoals, goalLine, margin) {
    const reasons = [];
    
    if (expectedGoals > goalLine) reasons.push(`Expected goals (${expectedGoals}) exceed the ${goalLine} line`);
    else reasons.push(`Expected goals (${expectedGoals}) are below the ${goalLine} line`);
    
    if (margin < 5) reasons.push('Competitive market pricing');
    else reasons.push('Market includes standard margin');
    
    if (confidence >= 75) reasons.push('Strong statistical evidence supports this outcome');
    else if (confidence >= 60) reasons.push('Moderate evidence for this prediction');
    else reasons.push('Limited statistical separation - exercise caution');
    
    if (risk <= 30) reasons.push('Low risk profile for this market');
    else if (risk <= 50) reasons.push('Moderate risk - standard betting exposure');
    else reasons.push('Higher risk market - consider position sizing');
    
    return reasons.join('. ') + '.';
};
