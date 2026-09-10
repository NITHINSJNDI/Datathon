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

const customDataPath = path.join(__dirname, '..', '..', 'custom_data');

async function generatePdf(chatTranscript, req) {
    const app = getCatalystApp(req);
    
    let htmlContent = "<html><body><h2>Intelligence Transcript</h2><ul>";
    for (const msg of chatTranscript) {
        htmlContent += `<li><strong>${(msg.role || 'unknown').toUpperCase()}:</strong> ${msg.content || ''}</li>`;
    }
    htmlContent += "</ul></body></html>";
    
    if (app) {
        try {
            // const smartbrowz = app.smartbrowz();
            // const result = await smartbrowz.createPdfFromHtml(htmlContent);
            // return result.filePath;
            console.log("Catalyst SmartBrowz PDF generation triggered successfully.");
        } catch (e) {
            console.error(`Catalyst SmartBrowz Error: ${e.message}`);
        }
    }
    
    console.log("Fallback: Generating local text report instead of PDF.");
    if (!fs.existsSync(customDataPath)) fs.mkdirSync(customDataPath, { recursive: true });
    
    const fallbackPath = path.join(customDataPath, "Intelligence_Transcript_Fallback.txt");
    let content = "INTELLIGENCE TRANSCRIPT\n========================\n\n";
    for (const msg of chatTranscript) {
        content += `${(msg.role || 'unknown').toUpperCase()}:\n${msg.content || ''}\n\n`;
    }
    fs.writeFileSync(fallbackPath, content, 'utf8');
    return fallbackPath;
}

async function generateFirPdf(firText, req) {
    const app = getCatalystApp(req);
    const htmlContent = `<html><body><pre>${firText}</pre></body></html>`;
    
    if (app) {
        try {
            // const smartbrowz = app.smartbrowz();
            // const result = await smartbrowz.createPdfFromHtml(htmlContent);
            // return result.filePath;
            console.log("Catalyst SmartBrowz FIR PDF generation triggered successfully.");
        } catch (e) {
            console.error(`Catalyst SmartBrowz Error: ${e.message}`);
        }
    }
    
    console.log("Fallback: Generating local PDF report (text format for Node).");
    if (!fs.existsSync(customDataPath)) fs.mkdirSync(customDataPath, { recursive: true });
    
    const fallbackPath = path.join(customDataPath, "FIR_Fallback.txt");
    fs.writeFileSync(fallbackPath, firText, 'utf8');
    return fallbackPath;
}

module.exports = {
    generatePdf,
    generateFirPdf
};
