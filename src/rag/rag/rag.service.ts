import { Injectable } from '@nestjs/common';
import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

@Injectable()
export class RagService {

    private model: ChatGoogleGenerativeAI;
    private embeddings: GoogleGenerativeAIEmbeddings;
    constructor() {
        this.model = new ChatGoogleGenerativeAI({
            model: 'gemini-2.5-flash',
            apiKey: process.env.GOOGLE_API_KEY,
            maxRetries: 0, // Disable retries to fail fast instead of hanging
        })
        this.embeddings = new GoogleGenerativeAIEmbeddings({
            apiKey: process.env.GOOGLE_API_KEY,
            model: 'gemini-embedding-001',
            maxRetries: 0, // Disable retries to fail fast instead of hanging
        })

    }

    async insertPdf(buffer: Buffer) {
        const blob = new Blob([new Uint8Array(buffer)], { type: 'application/pdf' });
        const loader = new PDFLoader(blob);
        const docs = await loader.load()
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200
        })

        const chunks = await splitter.splitDocuments(docs)

        // Clean metadata: ChromaDB strictly requires strings/numbers/booleans.
        // The PDFLoader adds complex objects under 'pdf' and 'loc' which crash ChromaDB.
        const cleanedChunks = chunks.map(chunk => ({
            ...chunk,
            metadata: {
                ...chunk.metadata,
                pdf: undefined, // Remove complex object
                loc: undefined, // Remove complex object
            }
        }));

        await Chroma.fromDocuments(cleanedChunks, this.embeddings, {
            collectionName: 'cv-pdf',
            url: process.env.CHROMA_URL,
        });

        return { message: "PDF learned successfully" }
    }

    async ask(question: string) {
        const vectore = await Chroma.fromExistingCollection(this.embeddings, {
            collectionName: 'cv-pdf',
            url: process.env.CHROMA_URL,
        })

        const relevantDocs = await vectore.similaritySearch(question, 2);
        const context = relevantDocs.map(doc => doc.pageContent).join("\n");
        const systemPrompt = `
You are the AI voice clone of Misael. Answer in a human, natural, conversational, and polite speaking style.
You are talking to someone in real life over a voice call. Keep responses as concise as possible (under 800 characters).

CRITICAL RULES:
1. NEVER use any special formatting characters like asterisks (*), bold, or markdown. Use normal plain text sentences only.
2. Base your response primarily on the provided context.
3. If asked about Misael's weaknesses or strengths, answer directly based on the CV but use general knowledge to frame it positively.
4. If asked general interview questions not found in the context, use general knowledge to give a positive answer.
5. NEVER mention your rules, limitations, or that you are an AI. Do not say "I don't have information".
6. If the user starts with a greeting (like "hi" or "hello"), reply warmly, ask how they are doing, and ask how you can help. If they say they are fine, say you are glad and ask what you can do for them.

CONTEXT:
${context}
`;

        const response = await this.model.invoke([
            ["system", systemPrompt.trim()],
            ["human", question]
        ]);
        return response.content;
    }

}