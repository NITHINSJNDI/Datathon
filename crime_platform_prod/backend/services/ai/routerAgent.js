const quickml = require('../catalyst/quickml');

class RouterAgent {
    constructor(df) {
        this.df = df;
        this.dialogueMemory = {
            focusMajorHead: null,
            focusMinorHead: null
        };
        
        try {
            const UnifiedVectorStore = require('./vectorStore');
            this.vectorStore = new UnifiedVectorStore(this.df);
            console.log("RAG Vector Store successfully initialized.");
        } catch (e) {
            console.error(`Failed to initialize AI components: ${e.message}`);
            this.vectorStore = null;
        }
    }

    async processIncomingText(textString, extraContext = "", req = null) {
        let englishQuery = textString;

        const idRegex = /[A-Za-z]+-\d+(?:-\d+)*/g;
        const ids = englishQuery.match(idRegex);
        if (ids) {
            englishQuery += " " + ids.join(" ");
        }

        let context = extraContext + "\n";
        if (this.vectorStore) {
            context += await this.vectorStore.search(englishQuery, 5);
        }

        const prompt = `You are a helpful crime analytics assistant. 
Reply based on details about the website, using the provided data from the database and ML model context.
CRITICALLY IMPORTANT: Answer ONLY the specific data requested. If asked for a specific value (like a score), output ONLY that value. Do not include conversational filler, IDs, names, or other unsolicited attributes.

If the user asks "how many" or asks for a count, you MUST count the occurrences in the provided CONTEXT data. You are fully allowed to aggregate, count, and infer direct answers from the raw JSON chunks provided. 
If the requested information is truly NOT in the CONTEXT at all, you must reply exactly with "No data available."

CONTEXT (Database & ML Model Data):
${context}

USER QUESTION:
${englishQuery}

ANSWER (in English, direct and minimal):`;

        const responseText = await this._callLlm(prompt, req);

        return {
            status: "success", 
            type: "summary", 
            target: "LLM_RAG_Response", 
            response: responseText
        };
    }

    async _callLlm(prompt, req) {
        return await quickml.generateQuickmlResponse(prompt, req);
    }
}

module.exports = RouterAgent;
