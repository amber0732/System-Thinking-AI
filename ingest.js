require('dotenv').config();
const { Pinecone } = require('@pinecone-database/pinecone');
const { PineconeStore } = require('@langchain/pinecone');
const { Embeddings } = require('@langchain/core/embeddings');
const { RecursiveCharacterTextSplitter } = require('@langchain/textsplitters');
const path = require('path');
const fs = require('fs');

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

async function runIngestion() {
    // 1. Initialize Pinecone and Embeddings
    const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
    const index = pinecone.Index(process.env.PINECONE_INDEX);
    
    // Use our custom wrapper to get 768 dimensions from the new model
    const embeddings = new CustomGeminiEmbeddings();

    // 2. Define the directory containing your documents
    const docsDir = path.join(__dirname, 'documents');
    const files = fs.readdirSync(docsDir);

    for (const file of files) {
        if (file.endsWith('.txt')) {
            console.log(`Processing: ${file}`);

            // 3. Read the file natively (Bypassing TextLoader completely)
            const filePath = path.join(docsDir, file);
            const textContent = fs.readFileSync(filePath, 'utf8');

            // 4. Create and split LangChain Documents directly from the string
            const splitter = new RecursiveCharacterTextSplitter({
                chunkSize: 1000,
                chunkOverlap: 200
            });
            const docs = await splitter.createDocuments([textContent], [{ source: file }]);

            // 5. Upload to Pinecone
            console.log(`Upserting ${docs.length} chunks to Pinecone...`);
            await PineconeStore.fromDocuments(docs, embeddings, {
                pineconeIndex: index,
            });
        }
    }
    console.log("Ingestion successful!");
}

runIngestion().catch(console.error);