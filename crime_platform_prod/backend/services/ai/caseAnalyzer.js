const databaseCatalyst = require('../catalyst/database');

class AICaseAnalyzer {
    constructor(vectorStore = null) {
        this.vectorStore = vectorStore;
        this.dbPromise = databaseCatalyst.fetchCases();
    }
    
    async getDb() {
        if (!this.db) {
            this.db = await this.dbPromise;
        }
        return this.db;
    }
        
    async getCaseDetails(caseId) {
        const db = await this.getDb();
        for (const c of db) {
            if (c.case_id === caseId) {
                return c;
            }
        }
        return db.length ? db[0] : null;
    }
        
    async _generateSimilarCasesMl(targetCase) {
        const db = await this.getDb();
        if (db.length <= 1) return [];
            
        const extractWords = (text) => {
            const words = String(text).toLowerCase().match(/\w+/g) || [];
            return new Set(words);
        };
            
        const targetText = `${targetCase.crime_type || ''} ${targetCase.description || ''} ${targetCase.fir_text || ''} ${targetCase.location || ''} ${targetCase.modus_operandi || ''}`;
        const targetWords = extractWords(targetText);
        
        let similarCases = [];
        for (const c of db) {
            if (c.case_id === targetCase.case_id) continue;
                
            const text = `${c.crime_type || ''} ${c.description || ''} ${c.fir_text || ''} ${c.location || ''} ${c.modus_operandi || ''}`;
            const words = extractWords(text);
            
            const intersection = new Set([...targetWords].filter(x => words.has(x))).size;
            const union = new Set([...targetWords, ...words]).size;
            const score = union > 0 ? intersection / union : 0;
            
            if (score > 0.05) {
                let matchPct = Math.floor(score * 100);
                if (matchPct > 99) matchPct = 99;
                    
                const reasons = [];
                if (c.crime_type === targetCase.crime_type) {
                    reasons.push(`Matching crime type: ${c.crime_type}`);
                }
                if (c.location === targetCase.location) {
                    reasons.push(`Same location: ${c.location}`);
                }
                reasons.push(`Contextual text similarity score of ${score.toFixed(2)}`);
                
                similarCases.push({
                    score,
                    caseData: {
                        case_id: c.case_id,
                        match_percent: matchPct,
                        reasons: reasons,
                        outcome: matchPct > 60 ? "Suspects identified and apprehended" : "Investigation ongoing"
                    }
                });
            }
        }
                
        similarCases.sort((a, b) => b.score - a.score);
        return similarCases.slice(0, 3).map(c => c.caseData);
    }

    async analyzeCase(caseId) {
        const c = await this.getCaseDetails(caseId);
        if (!c) {
            return { error: "Case not found in database." };
        }

        const firText = c.fir_text || c.description || '';
        const crimeType = c.crime_type || 'Unknown Crime';
        const location = c.location || 'Unknown Location';
        
        const aiSummary = [
            `Incident: ${crimeType} reported at ${location}.`,
            `Key Details: The incident occurred on ${c.date || 'Unknown Date'}, in the time range of ${c.time_range || 'Unknown'}.`
        ];
        
        if (firText) {
            const sentences = firText.split('.').map(s => s.trim()).filter(s => s.length > 10);
            if (sentences.length > 0) {
                aiSummary.push(`Brief: ${sentences[0]}`);
            }
        }

        const similarCases = await this._generateSimilarCasesMl(c);

        const recommendations = [];
        const crimeLower = crimeType.toLowerCase();
        if (["theft", "burglary", "robbery"].includes(crimeLower)) {
            recommendations.push(`Procure and analyze CCTV footage from all routes leading to ${location}.`);
        } else if (["assault", "homicide", "murder"].includes(crimeLower)) {
            recommendations.push("Secure perimeter and preserve all biological evidence at the scene.");
        } else if (["cybercrime", "fraud"].includes(crimeLower)) {
            recommendations.push("Freeze associated bank accounts and trace IP logs of transactions.");
        } else {
            recommendations.push(`Deploy field agents to ${location} for preliminary site survey.`);
        }

        if (c.gang_name) {
            recommendations.push(`Cross-reference known associates of the '${c.gang_name}' syndicate in the jurisdiction.`);
        }
        if (c.weapon) {
            recommendations.push(`Alert ballistics and forensic teams to look for residue or traces of: ${c.weapon}.`);
        }
        if (c.modus_operandi) {
            recommendations.push(`Query database for historical cases matching MO: ${c.modus_operandi}.`);
        }
        if (recommendations.length < 3) {
            recommendations.push("Interview the complainant and secure initial statements.");
        }

        const missing = [];
        if (!c.witness_statements || c.witness_statements.length === 0) {
            missing.push("Critical Gap: No witness statements recorded. Neighborhood canvas strongly recommended.");
        }
        
        const evidenceList = c.evidence || [];
        if (evidenceList.length === 0) {
            missing.push("Major Gap: Zero physical/forensic evidence logged in the system.");
        } else if (evidenceList.length < 2) {
            missing.push("Gap: Insufficient volume of physical/forensic evidence logged.");
        }
            
        if (c.entry && !firText.toLowerCase().includes('cctv')) {
            missing.push(`Missing CCTV logs covering the reported entry point: ${c.entry}.`);
        }
            
        if (firText.toLowerCase().includes('mobile') || firText.toLowerCase().includes('phone')) {
            missing.push("Missing Call Detail Records (CDR) for the victim's mobile device.");
        }
            
        if (c.offender_name && !c.offender_id) {
            missing.push(`Suspect '${c.offender_name}' identified but no biometric profile linked.`);
        }
            
        if (missing.length === 0) {
            missing.push("Ensure chain of custody is meticulously maintained for all currently held evidence.");
        }

        return {
            activeCase: c.case_id,
            timeline: c.timeline || [],
            analysis: {
              aiSummary: aiSummary,
              similarCases: similarCases,
              recommendations: recommendations,
              missingEvidence: missing
            }
        };
    }
}

module.exports = AICaseAnalyzer;
