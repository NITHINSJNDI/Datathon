const express = require('express');
const router = express.Router();
const databaseCatalyst = require('../services/catalyst/database');
const smartbrowz = require('../services/catalyst/smartbrowz');
const storageCatalyst = require('../services/catalyst/storage');
const RouterAgent = require('../services/ai/routerAgent');

// Shared routerAgent vector store
const routerAgent = new RouterAgent(null);

router.post('/export_fir', async (req, res) => {
    try {
        const { content } = req.body;
        const filePath = await smartbrowz.generateFirPdf(content, req);
        res.download(filePath, "FIR_Report.pdf");
    } catch (e) {
        res.status(500).json({ detail: `SmartBrowz Export Error: ${e.message}` });
    }
});

router.get('/:case_id/sensitive', async (req, res) => {
    try {
        const { case_id } = req.params;
        const data = await databaseCatalyst.fetchSensitiveData(case_id, req);
        if (!data) {
            return res.status(404).json({ detail: "Sensitive data not found for this case" });
        }
        res.json(data);
    } catch (e) {
        res.status(500).json({ detail: `Database Error: ${e.message}` });
    }
});

router.post('/new', async (req, res) => {
    try {
        const requestData = req.body;
        const newCase = {
            case_id: requestData.case_id,
            crime_type: requestData.crime_type,
            location: requestData.location,
            date: requestData.date || "Today",
            incident_time: requestData.incident_time,
            time_range: requestData.time_range || "All Time",
            fir_text: requestData.description,
            witness_statements: [],
            evidence: requestData.evidence_integrity || [],
            officer_notes: "Newly entered case.",
            timeline: requestData.timeline || [],
            modus_operandi: requestData.modus_operandi,
            gang_name: requestData.gang_name,
            offender_name: requestData.offender_name,
            offender_id: requestData.offender_id,
            target: requestData.target,
            weapon: requestData.weapon,
            entry: requestData.entry,
            exit: requestData.exit,
            demographics: {
                age: requestData.age,
                gender: requestData.gender,
                income: requestData.income,
                education_level: requestData.education_level,
                employment_status: requestData.employment_status,
                occupation: requestData.occupation,
                social_risk_factor: requestData.social_risk_factor,
                behavioral_risk: requestData.behavioral_risk
            }
        };
        await databaseCatalyst.insertCase(newCase, req);

        // Process case events asynchronously (in Express, we can just not await it, or handle it in background)
        setImmediate(async () => {
            if (requestData.audit_logs) {
                await databaseCatalyst.insertAuditLogs(requestData.audit_logs, req);
            }
            
            let lat = 12.9716, lng = 77.5946;
            if (requestData.location) {
                try {
                    const query = encodeURIComponent(requestData.location);
                    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`, {
                        headers: { "User-Agent": "CrimeAnalyticsBot/1.0" }
                    });
                    const geoData = await geoRes.json();
                    if (geoData && geoData.length > 0) {
                        lat = parseFloat(geoData[0].lat);
                        lng = parseFloat(geoData[0].lon);
                    }
                } catch (e) {
                    // keep defaults
                }
            }
            
            const newHotspotCase = {
                id: requestData.case_id,
                offender_id: requestData.offender_id,
                type: requestData.crime_type,
                lat, lng,
                mo: requestData.modus_operandi,
                date: requestData.date || "Today",
                time_range: requestData.time_range || "All Time",
                location: requestData.location
            };
            await databaseCatalyst.insertHotspot(newHotspotCase, req);
            
            const documentText = `Case ID ${requestData.case_id}: ${requestData.crime_type} at ${requestData.location}. Details: ${requestData.description}`;
            await storageCatalyst.uploadCaseFile(requestData.case_id, documentText, req);
            
            if (routerAgent.vectorStore) {
                routerAgent.vectorStore.addDocument(documentText);
            }
        });

        res.json({ status: "success", case_id: requestData.case_id });
    } catch (e) {
        res.status(500).json({ detail: `Error creating case: ${e.message}` });
    }
});

router.get('/', async (req, res) => {
    try {
        const cases = await databaseCatalyst.fetchCases(req);
        res.json({ cases });
    } catch (e) {
        res.status(500).json({ detail: `Error fetching cases: ${e.message}` });
    }
});

module.exports = router;
