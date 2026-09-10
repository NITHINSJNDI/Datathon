const zcatalyst = require('zcatalyst-sdk-node');
const fs = require('fs');
const path = require('path');

function getCatalystApp(req) {
    try {
        if (req) {
            return zcatalyst.initialize(req);
        }
        return zcatalyst.initialize();
    } catch (e) {
        console.log(`Catalyst SDK not initialized: ${e.message}`);
        return null;
    }
}

const customDataPath = path.join(__dirname, '..', '..', 'custom_data');

async function fetchCases(req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const datastore = app.datastore();
            const casesRows = await datastore.table('Cases').getAllRows();
            return casesRows.map(row => ({
                case_id: row.case_id,
                crime_type: row.crime_type,
                location: row.address,
                date: row.c_date,
                time_range: row.c_time,
                description: row.description,
                modus_operandi: row.modus_operandi,
                gang_name: row.gang_name,
                // also include everything else just in case
                ...row
            }));
        } catch (e) {
            console.error(`Error fetching from Catalyst Data Store: ${e.message}`);
        }
    }

    // Fallback
    const casesDbPath = path.join(customDataPath, 'cases_db.json');
    if (fs.existsSync(casesDbPath)) {
        return JSON.parse(fs.readFileSync(casesDbPath, 'utf8'));
    }
    return [];
}

async function insertCase(caseData, req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const datastore = app.datastore();
            const rowData = {
                case_id: caseData.case_id,
                crime_type: caseData.crime_type,
                address: caseData.location,
                c_date: caseData.date || "Today",
                c_time: caseData.time_range || "All Time",
                description: caseData.fir_text || "",
                modus_operandi: caseData.modus_operandi || "",
                gang_name: caseData.gang_name || ""
            };
            await datastore.table('Cases').insertRow(rowData);
        } catch (e) {
            console.error(`Error inserting into Catalyst Data Store Cases: ${e.message}`);
        }
    }

    // Fallback
    const casesDbPath = path.join(customDataPath, 'cases_db.json');
    let cases = [];
    if (fs.existsSync(casesDbPath)) {
        cases = JSON.parse(fs.readFileSync(casesDbPath, 'utf8'));
    }
    cases.push(caseData);
    try {
        fs.writeFileSync(casesDbPath, JSON.stringify(cases, null, 2), 'utf8');
    } catch (e) {
        console.error(`Failed to write to local fallback: ${e.message}`);
    }
}

async function fetchHotspotsData(req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const datastore = app.datastore();
            const rows = await datastore.table('Hotspots').getAllRows();
            const crimes = rows.map(row => ({
                id: row.case_id,
                offender_id: row.offender_id,
                type: row.type,
                lat: parseFloat(row.lat || 0),
                lng: parseFloat(row.lng || 0)
            }));
            return { crimes, emergingClusters: [] };
        } catch (e) {
            console.error(`Error fetching Hotspots from Catalyst: ${e.message}`);
        }
    }

    // Fallback
    const filepath = path.join(customDataPath, 'hotspot_map.json');
    if (fs.existsSync(filepath)) {
        return JSON.parse(fs.readFileSync(filepath, 'utf8'));
    }
    return {};
}

async function insertHotspot(hotspotData, req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const datastore = app.datastore();
            const rowData = {
                case_id: hotspotData.id,
                offender_id: hotspotData.offender_id,
                lat: hotspotData.lat,
                lng: hotspotData.lng,
                type: hotspotData.type
            };
            await datastore.table('Hotspots').insertRow(rowData);
        } catch (e) {
            console.error(`Error inserting into Catalyst Hotspots: ${e.message}`);
        }
    }

    // Fallback
    const filepath = path.join(customDataPath, 'hotspot_map.json');
    if (fs.existsSync(filepath)) {
        try {
            const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
            const newCrime = {
                id: hotspotData.id,
                offender_id: hotspotData.offender_id,
                name: `New Case ${hotspotData.id}`,
                lat: hotspotData.lat,
                lng: hotspotData.lng,
                type: hotspotData.type,
                mo: hotspotData.mo || "Unknown",
                date: hotspotData.date || "Today",
                timeRange: hotspotData.time_range || "All Time",
                location: hotspotData.location || "Unknown"
            };
            if (!data.crimes) data.crimes = [];
            data.crimes.push(newCrime);
            fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
        } catch (e) {
            console.error(`Error writing to local hotspot_map.json: ${e.message}`);
        }
    }
}

async function fetchAuditLogs(req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const datastore = app.datastore();
            const rows = await datastore.table('AuditLogs').getAllRows();
            const allLogs = rows.map(row => ({
                time: row.c_time || "00:00:00",
                user: row.user_entity || "Unknown",
                role: row.role || "Officer",
                action: row.action || "",
                masked: false
            }));
            return { logs: allLogs };
        } catch (e) {
            console.error(`Error fetching from Catalyst AuditLogs: ${e.message}`);
        }
    }

    // Fallback
    const filepath = path.join(customDataPath, 'audit_logs.json');
    let allLogs = [];
    if (fs.existsSync(filepath)) {
        const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
        allLogs = data.logs || [];
    }
    return { logs: allLogs };
}

async function insertAuditLogs(logsData, req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const datastore = app.datastore();
            for (const log of logsData) {
                const rowData = {
                    c_time: log.time || log.timestamp || "00:00:00",
                    user_entity: log.user || log.user_entity || "Unknown",
                    role: log.role || log.role_token || "Officer",
                    action: log.action || log.system_action || ""
                };
                await datastore.table('AuditLogs').insertRow(rowData);
            }
        } catch (e) {
            console.error(`Error inserting into Catalyst AuditLogs: ${e.message}`);
        }
    }
}

async function fetchSensitiveData(caseId, req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const datastore = app.datastore();
            // Need ZCQL or query for specific row, using get_all_rows for simplicity like python
            const rows = await datastore.table('SensitiveCaseData').getAllRows();
            const row = rows.find(r => r.case_id === caseId);
            if (row) {
                return {
                    case_id: row.case_id,
                    victim_name: row.victim_name,
                    phone_number: row.phone_number,
                    address: row.address
                };
            }
        } catch (e) {
            console.error(`Error fetching from Catalyst SensitiveCaseData: ${e.message}`);
        }
    }

    // Fallback
    return new Promise((resolve, reject) => {
        const sqlite3 = require('sqlite3').verbose();
        const dbPath = path.join(__dirname, '..', '..', 'secure_db.sqlite');
        if (fs.existsSync(dbPath)) {
            const db = new sqlite3.Database(dbPath);
            db.get("SELECT * FROM sensitive_case_data WHERE case_id = ?", [caseId], (err, row) => {
                db.close();
                if (err) resolve(null);
                else resolve(row || null);
            });
        } else {
            resolve(null);
        }
    });
}

module.exports = {
    fetchCases,
    insertCase,
    fetchHotspotsData,
    insertHotspot,
    fetchAuditLogs,
    insertAuditLogs,
    fetchSensitiveData
};
