const express = require('express');
const router = express.Router();
const databaseCatalyst = require('../services/catalyst/database');
const AICaseAnalyzer = require('../services/ai/caseAnalyzer');
const fs = require('fs');
const path = require('path');

const customDataPath = path.join(__dirname, '..', '..', 'custom_data');

router.get('/trends', (req, res) => {
    res.json({ status: "success", matrices: [], message: "Trend matrices computed via Pandas Engine." });
});

router.get('/sociological', async (req, res) => {
    try {
        const cases = await databaseCatalyst.fetchCases(req);
        
        const ageCounts = { "<18": 0, "18-25": 0, "26-40": 0, "41-60": 0, "60+": 0 };
        const genderCounts = { "Male": 0, "Female": 0, "Others": 0 };
        const socioIncome = { "Low": 0, "Medium": 0, "High": 0 };
        const socioEmployment = { "Unemployed": 0, "Part-time": 0, "Full-time": 0 };
        const socioEducation = { "HS or Less": 0, "Some College": 0, "Bachelor+": 0 };
        const socioOccupation = { "Manual Labor": 0, "Service": 0, "Professional": 0 };
        const behavioralCounts = { "Drug Abuse": 0, "Poverty": 0, "Alcohol Abuse": 0, "School Dropout": 0, "Domestic Violence": 0 };
        const correlations = { "Unemployed": 0, "Urbanization": 0, "Migration": 0, "Literacy": 0, "Poverty": 0 };
        const locationCounts = {};
        const seenOffenders = new Set();
        
        for (const c of cases) {
            const demo = c.demographics || {};
            const oid = c.offender_id;
            
            if (oid && !seenOffenders.has(oid)) {
                seenOffenders.add(oid);
                
                const ageStr = demo.age;
                if (ageStr) {
                    const age = parseInt(ageStr, 10);
                    if (!isNaN(age)) {
                        if (age < 18) ageCounts["<18"]++;
                        else if (age <= 25) ageCounts["18-25"]++;
                        else if (age <= 40) ageCounts["26-40"]++;
                        else if (age <= 60) ageCounts["41-60"]++;
                        else ageCounts["60+"]++;
                    }
                }
                
                const gender = demo.gender;
                if (genderCounts[gender] !== undefined) genderCounts[gender]++;
                
                const income = demo.income;
                if (income) socioIncome[income] = (socioIncome[income] || 0) + 1;
                
                const emp = demo.employment_status;
                if (emp) socioEmployment[emp] = (socioEmployment[emp] || 0) + 1;
                
                const edu = demo.education_level;
                if (edu) socioEducation[edu] = (socioEducation[edu] || 0) + 1;
                
                const occ = demo.occupation;
                if (occ) socioOccupation[occ] = (socioOccupation[occ] || 0) + 1;
                
                const brisk = demo.behavioral_risk;
                if (brisk) behavioralCounts[brisk] = (behavioralCounts[brisk] || 0) + 1;
                
                const sRisk = demo.social_risk_factor;
                if (sRisk) correlations[sRisk] = (correlations[sRisk] || 0) + 1;
            }
            
            const loc = c.location;
            if (loc) locationCounts[loc] = (locationCounts[loc] || 0) + 1;
        }

        const ageData = Object.entries(ageCounts).map(([k, v]) => ({ name: k, cases: v }));
        const genderData = Object.entries(genderCounts).filter(([, v]) => v > 0).map(([k, v]) => ({ name: k, value: v }));
        
        const socioEconomicData = {
            income: Object.entries(socioIncome).map(([k, v]) => ({ name: k, crimes: v })),
            employment: Object.entries(socioEmployment).map(([k, v]) => ({ name: k, crimes: v })),
            education: Object.entries(socioEducation).map(([k, v]) => ({ name: k, crimes: v })),
            occupation: Object.entries(socioOccupation).map(([k, v]) => ({ name: k, crimes: v }))
        };

        const colors = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16"];
        const sortedRisks = Object.entries(behavioralCounts).sort((a, b) => b[1] - a[1]);
        const totalRisks = Object.values(behavioralCounts).reduce((a, b) => a + b, 0) || 1;
        let riskFactors = [];
        
        let idx = 0;
        for (const [name, count] of sortedRisks.slice(0, 5)) {
            if (count === 0) continue;
            const pct = Math.floor((count / totalRisks) * 100);
            const level = pct > 40 ? "High" : pct > 20 ? "Medium" : "Low";
            riskFactors.push({ name, percent: pct, level, color: colors[idx % colors.length] });
            idx++;
        }

        const getTop = (obj) => Object.keys(obj).length ? Object.entries(obj).sort((a,b)=>b[1]-a[1])[0] : ["Unknown", 0];
        
        const sumAge = Object.values(ageCounts).reduce((a, b) => a + b, 0);
        const topAge = sumAge > 0 ? getTop(ageCounts)[0] + " Years" : "Unknown";
        
        const sumGender = Object.values(genderCounts).reduce((a, b) => a + b, 0);
        let topGender = "Unknown";
        if (sumGender > 0) {
            const tg = getTop(genderCounts);
            topGender = `${tg[0]} (${Math.floor((tg[1]/sumGender)*100)}%)`;
        }
        
        const topDistrict = getTop(locationCounts)[0];
        const topRiskFactor = sortedRisks.length > 0 ? sortedRisks[0][0] : "Unknown";
        const topCorrelated = getTop(correlations)[0];

        const summaryCards = { topAge, topGender, topDistrict, topRiskFactor, topCorrelated };

        const correlationData = {};
        const factorMapping = {
            "Unemployment": "Unemployed", "Migration": "Migrated",
            "Urbanization": "Urbanization", "Literacy": "Literacy", "Poverty": "Poverty"
        };
        const locationStats = {};
        
        for (const c of cases) {
            const loc = c.location || "Unknown";
            if (!locationStats[loc]) locationStats[loc] = { total: 0, risks: {} };
            locationStats[loc].total++;
            
            const sRisk = c.demographics?.social_risk_factor;
            if (sRisk) {
                locationStats[loc].risks[sRisk] = (locationStats[loc].risks[sRisk] || 0) + 1;
            }
        }
        
        for (const [frontendName, backendVal] of Object.entries(factorMapping)) {
            const pts = [];
            for (const [loc, stats] of Object.entries(locationStats)) {
                const total = stats.total;
                const riskCount = stats.risks[backendVal] || 0;
                if (riskCount > 0) {
                    const xVal = total > 0 ? Math.round((riskCount / total) * 1000) / 10 : 0;
                    pts.push({ x: xVal, y: total, name: loc });
                }
            }
            correlationData[frontendName] = pts;
        }

        res.json({ ageData, genderData, socioEconomicData, correlationData, riskFactors, summaryCards });
    } catch (e) {
        res.status(500).json({ detail: e.message });
    }
});

router.get('/temporal', async (req, res) => {
    try {
        const monthsMap = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyCounts = Object.fromEntries(monthsMap.map(m => [m, 0]));
        const seasonalCounts = { "Summer": 0, "Monsoon": 0, "Festival Season": 0, "Winter": 0 };
        const events = [
            { name: "New Year", date: "-01-01" },
            { name: "Election", date: "-05-15" },
            { name: "Independence Day", date: "-08-15" },
            { name: "Diwali", date: "-11-01" }
        ];
        const eventCounts = Object.fromEntries(events.map(e => [e.name, { before: 0, during: 0, after: 0 }]));
        const calendarCounts = Object.fromEntries(monthsMap.map(m => [m, [0, 0, 0, 0]]));
        
        const cases = await databaseCatalyst.fetchCases(req);
        
        for (const c of cases) {
            const dateStr = c.date;
            if (!dateStr || dateStr === "Today" || dateStr === "Recent") continue;
            
            const dt = new Date(dateStr);
            if (isNaN(dt.getTime())) continue;
            
            const monthIdx = dt.getMonth();
            const monthName = monthsMap[monthIdx];
            monthlyCounts[monthName]++;
            
            if (["Mar", "Apr", "May"].includes(monthName)) seasonalCounts["Summer"]++;
            else if (["Jun", "Jul", "Aug", "Sep"].includes(monthName)) seasonalCounts["Monsoon"]++;
            else if (["Oct", "Nov"].includes(monthName)) seasonalCounts["Festival Season"]++;
            else seasonalCounts["Winter"]++;
            
            const day = dt.getDate();
            let weekIdx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
            calendarCounts[monthName][weekIdx]++;
            
            for (const e of events) {
                const eventDt = new Date(`${dt.getFullYear()}${e.date}`);
                const diffDays = Math.floor((dt - eventDt) / (1000 * 60 * 60 * 24));
                if (diffDays === 0) eventCounts[e.name].during++;
                else if (diffDays >= -7 && diffDays < 0) eventCounts[e.name].before++;
                else if (diffDays > 0 && diffDays <= 7) eventCounts[e.name].after++;
            }
        }
        
        const getColor = (count) => {
            if (count === 0) return "#1e293b";
            if (count <= 50) return "#10b981";
            if (count <= 200) return "#facc15";
            if (count <= 500) return "#f97316";
            return "#ef4444";
        };
        
        res.json({
            monthlyData: monthsMap.map(m => ({ name: m, crimes: monthlyCounts[m] })),
            seasonalData: Object.entries(seasonalCounts).map(([name, count]) => ({ name, count })),
            eventData: Object.entries(eventCounts).map(([name, v]) => ({ name, before: v.before, during: v.during, after: v.after })),
            calendarData: monthsMap.map(month => ({ month, weeks: calendarCounts[month].map(getColor) }))
        });
    } catch (e) {
        res.status(500).json({ detail: e.message });
    }
});

router.get('/emerging', async (req, res) => {
    try {
        const cases = await databaseCatalyst.fetchCases(req);
        
        const caseDates = [];
        for (const c of cases) {
            const d = c.date;
            if (d && !["Today", "Recent"].includes(d)) {
                const dt = new Date(d);
                if (!isNaN(dt.getTime())) {
                    caseDates.push([dt, c]);
                }
            }
        }
        
        const defaultResp = {
            cityRisk: { score: 0, label: "NO DATA" },
            repeatCrimeData: { "No Data": { past: 0, current: 0, increase: "0%", color: "#94a3b8" } },
            gangData: { "No Gangs Active": { risk: "No Risk", members: 0, crimes: 0, areas: [] } }
        };
        
        if (caseDates.length === 0) return res.json(defaultResp);
        
        const maxDt = new Date(Math.max(...caseDates.map(d => d[0].getTime())));
        const pad = n => String(n).padStart(2, '0');
        const currentMonthKey = `${maxDt.getFullYear()}-${pad(maxDt.getMonth() + 1)}`;
        
        const pastDt = new Date(maxDt);
        pastDt.setMonth(pastDt.getMonth() - 1);
        const pastMonthKey = `${pastDt.getFullYear()}-${pad(pastDt.getMonth() + 1)}`;
        
        const crimeTypeStats = {};
        const gangStats = {};
        
        for (const [dt, c] of caseDates) {
            const mKey = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
            const ctype = c.crime_type || "Unknown";
            
            if (!crimeTypeStats[ctype]) crimeTypeStats[ctype] = { past: 0, current: 0 };
            
            if (mKey === currentMonthKey) crimeTypeStats[ctype].current++;
            else if (mKey === pastMonthKey) crimeTypeStats[ctype].past++;
            
            const gname = String(c.gang_name || "").trim();
            if (gname && gname.toLowerCase() !== "none") {
                if (!gangStats[gname]) gangStats[gname] = { crimes: 0, areas: new Set(), offenders: new Set() };
                gangStats[gname].crimes++;
                const loc = String(c.location || "").trim();
                if (loc) gangStats[gname].areas.add(loc);
                const oid = String(c.offender_id || "").trim();
                if (oid) gangStats[gname].offenders.add(oid);
            }
        }
        
        let repeatCrimeData = {};
        for (const [ctype, stats] of Object.entries(crimeTypeStats)) {
            const { past, current } = stats;
            if (past === 0 && current === 0) continue;
            
            let inc, color;
            if (past === 0 && current > 0) {
                inc = `+${current * 100}%`;
                color = "#ef4444";
            } else {
                const perc = Math.floor(((current - past) / past) * 100);
                if (perc > 0) {
                    inc = `+${perc}%`;
                    color = "#ef4444";
                } else {
                    inc = `${perc}%`;
                    color = "#10b981";
                }
            }
            
            const maxVal = Math.max(past, current, 10);
            repeatCrimeData[ctype] = {
                past: Math.floor((past / maxVal) * 100),
                current: Math.floor((current / maxVal) * 100),
                increase: inc,
                color,
                raw_past: past,
                raw_current: current
            };
        }
        if (Object.keys(repeatCrimeData).length === 0) {
            repeatCrimeData = { "No Data": { past: 0, current: 0, increase: "0%", color: "#94a3b8", raw_past: 0, raw_current: 0 } };
        }
        
        let gangData = {};
        for (const [gname, gstats] of Object.entries(gangStats)) {
            const crimes = gstats.crimes;
            const members = gstats.offenders.size;
            const risk = crimes > 10 ? "Extreme Risk" : crimes > 5 ? "Critical Risk" : crimes > 2 ? "High Risk" : "Moderate Risk";
            gangData[gname] = { risk, members: members > 0 ? members : 1, crimes, areas: [...gstats.areas] };
        }
        if (Object.keys(gangData).length === 0) {
            gangData = { "No Gangs Active": { risk: "No Risk", members: 0, crimes: 0, areas: [] } };
        }
        
        const totalRecentCrimes = Object.values(repeatCrimeData).reduce((sum, s) => sum + (s.raw_current || 0), 0);
        const totalGangs = gangData["No Gangs Active"] ? 0 : Object.keys(gangData).length;
        
        let score = Math.min((totalRecentCrimes * 2) + (totalGangs * 5), 100);
        let label = score > 75 ? "CRITICAL RISK" : score > 50 ? "HIGH RISK" : score > 25 ? "MODERATE RISK" : "LOW RISK";
        
        res.json({ cityRisk: { score, label }, repeatCrimeData, gangData });
    } catch (e) {
        res.status(500).json({ detail: e.message });
    }
});

router.get('/network', (req, res) => {
    const filepath = path.join(customDataPath, "network_graph.json");
    if (fs.existsSync(filepath)) {
        const data = JSON.parse(fs.readFileSync(filepath, "utf8"));
        if (!data.graphs) data.graphs = {};
        return res.json(data);
    }
    res.json({ graphs: {} });
});

router.get('/investigator', async (req, res) => {
    try {
        const case_id = req.query.case_id || "FIR-2026-00154";
        const analyzer = new AICaseAnalyzer();
        const analysis = await analyzer.analyzeCase(case_id);
        res.json(analysis);
    } catch (e) {
        res.status(500).json({ detail: e.message });
    }
});

router.get('/audit', async (req, res) => {
    try {
        const logs = await databaseCatalyst.fetchAuditLogs(req);
        res.json(logs);
    } catch (e) {
        res.status(500).json({ detail: e.message });
    }
});

router.get('/hotspots', async (req, res) => {
    try {
        const hotspots = await databaseCatalyst.fetchHotspotsData(req);
        res.json(hotspots);
    } catch (e) {
        res.status(500).json({ detail: e.message });
    }
});

router.get('/finance_report', (req, res) => {
    const case_id = req.query.case_id;
    const filepath = path.join(customDataPath, "finance_report.json");
    if (fs.existsSync(filepath)) {
        const data = JSON.parse(fs.readFileSync(filepath, "utf8"));
        if (case_id && data.transactions) {
            for (const tx of data.transactions) {
                if (tx.risk === "High") {
                    tx.linkedCase = case_id;
                }
            }
        }
        return res.json(data);
    }
    res.json({});
});

router.get('/supervisor', async (req, res) => {
    try {
        const case_id = req.query.case_id;
        const cases = await databaseCatalyst.fetchCases(req);
        let casesConvicted = 0;
        let auditLogsCount = 0;
        const todayStr = new Date().toISOString().split('T')[0];
        
        for (const c of cases) {
            if (c.convicted === true) casesConvicted++;
            const logs = c.audit_logs || [];
            if (Array.isArray(logs)) {
                for (const log of logs) {
                    if (log.date === todayStr || (!log.date && c.date === todayStr)) {
                        auditLogsCount++;
                    }
                }
            }
        }
        
        const response = {
            globalStats: {
                totalCases: cases.length,
                casesConvicted,
                sensitiveRecords: 0,
                auditLogsToday: auditLogsCount
            }
        };
        
        if (!case_id) return res.json(response);
        
        for (const c of cases) {
            if (c.case_id === case_id) {
                response.caseData = {
                    caseId: c.case_id,
                    convicted: c.convicted || false,
                    timeline: c.timeline || [],
                    complianceChecklist: c.compliance_checklist || [],
                    evidenceIntegrity: c.evidence || [],
                    auditLog: c.audit_logs || []
                };
                return res.json(response);
            }
        }
        
        res.json(response);
    } catch (e) {
        res.status(500).json({ detail: e.message });
    }
});

module.exports = router;
