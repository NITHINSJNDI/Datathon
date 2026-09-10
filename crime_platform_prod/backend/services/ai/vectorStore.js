const fs = require('fs');
const path = require('path');
const quickml = require('../catalyst/quickml');

class UnifiedVectorStore {
    constructor(df = null, customDataDir = null) {
        this.customDataDir = customDataDir || path.join(__dirname, '..', '..', 'custom_data');
        this.documents = [];
        this._buildIndex(df);
    }

    _buildIndex(df) {
        if (df && df.length > 0) {
            for (const row of df) {
                const content = `Crime Category: ${row.major_heads || ''} - ${row.minor_heads || ''}. In ${row.reporting_month || ''} ${row.reporting_year || ''}, there were ${row.current_month_count || 0} incidents. Year-to-date total is ${row.ytd_count || 0}.`;
                this.documents.push(content);
            }
        }

        if (fs.existsSync(this.customDataDir)) {
            const files = fs.readdirSync(this.customDataDir);
            for (const file of files) {
                const filePath = path.join(this.customDataDir, file);
                if (file.endsWith('.txt')) {
                    try {
                        const content = fs.readFileSync(filePath, 'utf8');
                        const chunks = content.split('\n\n').map(c => c.trim()).filter(c => c);
                        this.documents.push(...chunks);
                    } catch (e) {
                        console.error(`Failed to load txt ${filePath}: ${e.message}`);
                    }
                } else if (file.endsWith('.json')) {
                    try {
                        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                        if (Array.isArray(data)) {
                            for (const item of data) {
                                this.documents.push(`Data from ${file}: ${JSON.stringify(item)}`);
                            }
                        } else if (typeof data === 'object') {
                            const scalarsOnly = {};
                            for (const [k, v] of Object.entries(data)) {
                                if (Array.isArray(v)) {
                                    for (const item of v) {
                                        this.documents.push(`Data from ${file} (${k}): ${JSON.stringify(item)}`);
                                    }
                                } else {
                                    scalarsOnly[k] = v;
                                }
                            }
                            if (Object.keys(scalarsOnly).length > 0) {
                                this.documents.push(`Data from ${file} (summary): ${JSON.stringify(scalarsOnly)}`);
                            }
                        } else {
                            this.documents.push(`Data from ${file}: ${JSON.stringify(data)}`);
                        }
                    } catch (e) {
                        console.error(`Failed to load json ${filePath}: ${e.message}`);
                    }
                }
            }
        }

        if (this.documents.length > 0) {
            console.log(`Loaded ${this.documents.length} documents.`);
        } else {
            console.log("No documents found to build vector index.");
        }
    }

    addDocument(text) {
        this.documents.push(text);
        console.log("Successfully added new document.");
    }

    async search(query, topK = 3) {
        if (this.documents.length === 0) {
            return "No information available in the knowledge base.";
        }

        const catalystContext = await quickml.quickmlRetrieveContext(query, this.documents);
        if (catalystContext) return catalystContext;

        const cleanQuery = query.toLowerCase().replace(/[^\w\s-]/g, '');
        const queryWords = new Set(cleanQuery.split(/\s+/));
        
        const stopwords = new Set(["is", "am", "are", "was", "were", "be", "being", "been",
            "a", "an", "the", "and", "but", "if", "or", "because", "as",
            "what", "which", "who", "whom", "this", "that", "these", "those",
            "then", "just", "so", "than", "such", "both", "through", "about",
            "for", "of", "while", "during", "to", "from", "in", "out",
            "on", "off", "over", "under", "again", "further", "once",
            "any", "some", "most", "all", "few", "many", "lot"]);
            
        const importantWords = [...queryWords].filter(w => !stopwords.has(w) && w.length > 2);
        
        const scoredDocs = [];
        for (const doc of this.documents) {
            const docLower = doc.toLowerCase();
            const docTokens = new Set(docLower.match(/\b\w+\b/g) || []);
            
            let score = 0;
            for (const w of importantWords) {
                if (docTokens.has(w)) score += 3;
                if (docLower.includes(w)) score += 1;
            }
            scoredDocs.push({ score, doc });
        }
        
        scoredDocs.sort((a, b) => b.score - a.score);
        
        const results = [];
        for (let i = 0; i < Math.min(topK, scoredDocs.length); i++) {
            if (scoredDocs[i].score > 0) {
                results.push(scoredDocs[i].doc);
            }
        }
        
        if (results.length === 0) {
            return "No information available in the knowledge base.";
        }
        
        return results.join("\n\n");
    }
}

module.exports = UnifiedVectorStore;
