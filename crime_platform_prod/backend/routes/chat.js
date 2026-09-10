const express = require('express');
const router = express.Router();
const databaseCatalyst = require('../services/catalyst/database');
const smartbrowz = require('../services/catalyst/smartbrowz');
const zia = require('../services/catalyst/zia');
const RouterAgent = require('../services/ai/routerAgent');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const routerAgent = new RouterAgent(null);

function applyDynamicMasking(payloadString, role) {
    if (role !== "Policymaker") return payloadString;
    
    let masked = payloadString.replace(/(FIR No|Cr\.No)\s*[:-]?\s*\d+\/\d+/gi, "$1: [RESTRICTED_IDENTIFIER]");
    masked = masked.replace(/(-?\d{1,2}\.\d{4,}),\s*(-?\d{1,3}\.\d{4,})/g, "[RESTRICTED_COORDINATES]");
    return masked;
}

router.post('/', async (req, res) => {
    try {
        const { query, role_token = "Investigator" } = req.body;
        const cases = await databaseCatalyst.fetchCases(req);
        const totalCases = cases.length;
        
        const correlations = {};
        const behavioral = {};
        const locations = {};
        const genders = {};
        const ages = {};
        const crimeTypes = {};
        
        for (const c of cases) {
            const demo = c.demographics || {};
            const sr = demo.social_risk_factor;
            if (sr) correlations[sr] = (correlations[sr] || 0) + 1;
            const br = demo.behavioral_risk;
            if (br) behavioral[br] = (behavioral[br] || 0) + 1;
            const loc = c.location;
            if (loc) locations[loc] = (locations[loc] || 0) + 1;
            const gender = demo.gender;
            if (gender) genders[gender] = (genders[gender] || 0) + 1;
            const age = demo.age;
            if (age) ages[age] = (ages[age] || 0) + 1;
            const crimeType = c.crime_type;
            if (crimeType) crimeTypes[crimeType] = (crimeTypes[crimeType] || 0) + 1;
        }
        
        const getTop = (obj) => Object.keys(obj).length ? Object.entries(obj).sort((a,b)=>b[1]-a[1])[0][0] : "Unknown";
        
        const topCorrelated = getTop(correlations);
        const topBehavioral = getTop(behavioral);
        const topHotspot = getTop(locations);
        const topGender = getTop(genders);
        const topCrime = getTop(crimeTypes);
        
        const extraContext = `DASHBOARD ANALYTICS LIVE DATA:\nTotal Cases: ${totalCases}\nTop Correlated Indicator: ${topCorrelated}\nTop Behavioral Risk Factor: ${topBehavioral}\nTop Crime Hotspot / Location: ${topHotspot}\nHighest Crime Gender: ${topGender}\nTop Crime Type: ${topCrime}\n`;
        
        const rawOutput = await routerAgent.processIncomingText(query, extraContext, req);
        
        if (rawOutput.type === "summary" || rawOutput.type === "trend") {
            const responseText = String(rawOutput.response || "");
            const safeText = applyDynamicMasking(responseText, role_token);
            return res.json({ status: "success", response: safeText });
        }
        
        return res.json(rawOutput);
    } catch (e) {
        return res.status(500).json({ detail: `Conversational Core Error: ${e.message}` });
    }
});

router.post('/export', async (req, res) => {
    try {
        const { messages } = req.body;
        const filePath = await smartbrowz.generatePdf(messages, req);
        res.download(filePath, "Intelligence_Transcript.txt");
    } catch (e) {
        return res.status(500).json({ detail: `SmartBrowz Export Error: ${e.message}` });
    }
});

router.post('/stt', upload.single('audio'), async (req, res) => {
    try {
        const audioBytes = req.file.buffer;
        const transcription = await zia.speechToText(audioBytes, req);
        return res.json({ status: "success", text: transcription });
    } catch (e) {
        return res.status(500).json({ detail: `Zia STT Error: ${e.message}` });
    }
});

router.post('/tts', async (req, res) => {
    try {
        const { query } = req.body;
        const filePath = await zia.textToSpeech(query, req);
        if (filePath && require('fs').existsSync(filePath)) {
            res.download(filePath);
        } else {
            return res.json({ status: "error", message: "TTS audio unavailable in fallback mode." });
        }
    } catch (e) {
        return res.status(500).json({ detail: `Zia TTS Error: ${e.message}` });
    }
});

module.exports = router;
