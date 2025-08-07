const { Pinecone } = require("@pinecone-database/pinecone");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// === SETUP GEMINI ===
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const embeddingModel = genAI.getGenerativeModel({ model: "embedding-001" });

// === SETUP PINECONE ===
const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
});

const index = pinecone.Index(process.env.PINECONE_INDEX);

// === FUNCTION: Get Embedding from Gemini ===
async function getEmbedding(text, taskType = "retrieval_document") {
    const res = await embeddingModel.embedContent({
        content: { parts: [{ text }] },
        taskType,
    });

    return res.embedding.values;
}


// === FUNCTION: Upsert Text ===
async function upsertText(id, text, metadata = {}) {
    const vector = await getEmbedding(text);
    await index.upsert([
        {
            id: id,
            values: vector,
            metadata: { ...metadata },
        },
    ]);
    console.log(`Upserted: ${id}`);
}

async function queryText(query, topK = 3, filter) {
    const queryVector = await getEmbedding(query, "retrieval_query");

    const results = await index.query({
        vector: queryVector,
        topK,
        includeMetadata: true,
        filter, // Pass your metadata filter here
    });

    return results;
}

module.exports = {
    upsertText,
    queryText,
};