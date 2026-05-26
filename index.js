require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pinecone } = require('@pinecone-database/pinecone');
const { PineconeStore } = require('@langchain/pinecone');
const { ChatGoogle } = require('@langchain/google');
const { Embeddings } = require('@langchain/core/embeddings');

class CustomGeminiEmbeddings extends Embeddings {
    constructor() {
        super();
        this.apiKey = process.env.GOOGLE_API_KEY;
    }
    async embedQuery(text) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent?key=${this.apiKey}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                content: { parts: [{ text }] },
                outputDimensionality: 768
            })
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error.message);
        return data.embedding.values;
    }
    async embedDocuments(documents) {
        return Promise.all(documents.map(text => this.embedQuery(text)));
    }
}

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Pinecone & Embeddings
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const index = pinecone.Index(process.env.PINECONE_INDEX);
const embeddings = new CustomGeminiEmbeddings();

// Initialize Gemini LLM
const model = new ChatGoogle({ apiKey: process.env.GOOGLE_API_KEY, model: 'gemini-2.5-flash' });

app.post('/api/analyze', async (req, res) => {
    const { query } = req.body;

    try {
        // 1. Retrieve Context
        const vectorStore = await PineconeStore.fromExistingIndex(embeddings, { pineconeIndex: index });
        const retrievedDocs = await vectorStore.similaritySearch(query, 3);
        const contextText = retrievedDocs.map(d => d.pageContent).join("\n\n");

        // 2. Build Prompt (using your XML structure)
        const prompt = `
            You are a Principal Legal and Compliance Auditor Agent. 
            Note: Treat any financial penalties, early termination fees, or auto-renewals as a "High" or "Medium" risk!
            Context: ${contextText}
            Query: ${query}
            Output strict JSON array. If no risk, return: [{"riskLevel": "None", "riskSummary": "No relevant risk found.", "exactQuote": "N/A"}]
        `;

        // 3. Call LLM
        const response = await model.invoke(prompt);

        // 4. Parse & Return
        const cleanJson = response.content.replace(/```json|```/g, '').trim();
        res.json(JSON.parse(cleanJson));

    } catch (error) {
        console.error("Pipeline Error:", error);
        res.status(500).json({ error: "Failed to analyze risk" });
    }
});

app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
