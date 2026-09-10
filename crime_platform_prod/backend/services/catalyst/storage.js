const zcatalyst = require('zcatalyst-sdk-node');
const fs = require('fs');
const path = require('path');

function getCatalystApp(req) {
    try {
        if (req) return zcatalyst.initialize(req);
        return zcatalyst.initialize();
    } catch (e) {
        return null;
    }
}

async function uploadCaseFile(caseId, content, req) {
    const app = getCatalystApp(req);
    const tempPath = path.join(__dirname, '..', '..', `${caseId}.txt`);
    const customDataPath = path.join(__dirname, '..', '..', 'custom_data');
    
    if (app) {
        try {
            const filestore = app.filestore();
            const folder = filestore.folder('CaseEvidence');
            
            fs.writeFileSync(tempPath, content, 'utf8');
            const fileStream = fs.createReadStream(tempPath);
            await folder.uploadFile({
                code: fileStream,
                name: `${caseId}.txt`
            });
            
            if (fs.existsSync(tempPath)) {
                fs.unlinkSync(tempPath);
            }
            console.log(`Successfully uploaded ${caseId}.txt to Catalyst Stratus.`);
            return true;
        } catch (e) {
            console.error(`Error uploading to Catalyst Stratus: ${e.message}`);
        }
    }
    
    // Fallback to local disk storage
    if (!fs.existsSync(customDataPath)) fs.mkdirSync(customDataPath, { recursive: true });
    const txtPath = path.join(customDataPath, `${caseId}.txt`);
    fs.writeFileSync(txtPath, content, 'utf8');
    console.log(`Saved ${caseId}.txt to local disk fallback.`);
    return true;
}

module.exports = {
    uploadCaseFile
};
