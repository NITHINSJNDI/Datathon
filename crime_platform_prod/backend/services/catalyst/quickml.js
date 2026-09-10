const zcatalyst = require('zcatalyst-sdk-node');

const LLM_BASE_URL = process.env.LLM_BASE_URL || "http://localhost:11434/v1";
const LLM_MODEL = process.env.LLM_MODEL || "llama3";

function getCatalystApp(req) {
    try {
        if (req) return zcatalyst.initialize(req);
        return zcatalyst.initialize();
    } catch (e) {
        return null;
    }
}

async function generateQuickmlResponse(prompt, req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const zia = app.zia();
            // Mock generate_text usage, actual zcatalyst-sdk-node API for Zia may differ
            // const response = await zia.generateText(prompt);
            // return response;
        } catch (e) {
            console.error(`Zia ML Generation Error: ${e.message}`);
        }
    }
    
    // Fallback to local Ollama
    try {
        const url = `${LLM_BASE_URL.replace('/v1', '')}/api/generate`;
        const payload = {
            model: LLM_MODEL,
            prompt: prompt,
            stream: false
        };
        
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!res.ok) throw new Error("Network response was not ok");
        
        const data = await res.json();
        return data.response || "No response generated.";
    } catch (e) {
        console.error(`Fallback LLM Generation Error: ${e.message}`);
        try {
            const contextPart = prompt.split('CONTEXT:')[1];
            let context = contextPart ? contextPart.split('USER QUESTION:')[0].trim() : "";
            
            if (!context || context === "No information available in the knowledge base.") {
                return "I couldn't find specific data regarding this in my records.";
            }
            
            if (context.length > 2000) {
                context = context.substring(0, 2000) + "\n... (data truncated for length)";
            }
            return `Based on the retrieved website data, here is the information:\n\n${context}`;
        } catch (innerErr) {
            return "I'm sorry, my NLP engine is currently offline and data retrieval failed.";
        }
    }
}

async function quickmlRetrieveContext(query, fallbackDocuments, req) {
    const app = getCatalystApp(req);
    if (app) {
        try {
            const zia = app.zia();
            // const kbResponse = await zia.searchKnowledgeBase(query);
            // return kbResponse.text;
        } catch (e) {
            console.error(`Zia KB Error: ${e.message}`);
        }
    }
    return null;
}

module.exports = {
    generateQuickmlResponse,
    quickmlRetrieveContext
};
