# 🎙️ NestJS AI Voice & RAG Agent

A high-performance, real-time Conversational AI Voice Agent built with **NestJS**. This project implements a Retrieval-Augmented Generation (RAG) pipeline to ingest PDF documents and allows users to have natural, real-time vocal conversations with an AI clone based on the ingested context.

## ✨ Key Features
- **Real-Time Voice Interaction:** Seamless integration with WebSockets (`Socket.io`) for low-latency, two-way audio streaming.
- **Speech-to-Text (STT):** Powered by **Deepgram Nova-2** for highly accurate, real-time transcription of user speech.
- **Text-to-Speech (TTS):** Utilizes **Deepgram Aura** for natural, human-like voice synthesis, complete with dynamic text chunking for lightning-fast audio generation.
- **RAG Pipeline:** Leverages **LangChain**, **Google Gemini Embeddings**, and **ChromaDB** to securely index, vectorize, and search PDF documents.
- **Conversational AI:** Driven by **Google Gemini 2.5 Flash**, configured with strict personality prompts to behave as a concise, professional AI clone.

## 🛠️ Technology Stack
- **Backend:** NestJS, TypeScript, Socket.io
- **AI / LLM:** Google Generative AI (Gemini 2.5 Flash, Gemini Embeddings), LangChain
- **Vector Database:** ChromaDB (Dockerized)
- **Audio Processing:** Deepgram SDK v5

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Docker (for running ChromaDB locally)
- API Keys for Google AI Studio & Deepgram

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/nestjs-voice-rag-agent.git
   cd nestjs-voice-rag-agent
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Set up Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   GOOGLE_API_KEY=your_gemini_api_key
   DEEPGRAM_API_KEY=your_deepgram_api_key
   CHROMA_URL=http://localhost:8000
   ```

4. **Start the Vector Database**
   Run ChromaDB locally using Docker:
   ```bash
   docker run -p 8000:8000 chromadb/chroma
   ```

5. **Run the Application**
   ```bash
   npm run start:dev
   ```

### 🎯 Usage
1. Upload a PDF via the `/rag/upload-pdf` endpoint to build the AI's knowledge base.
2. Open `localhost:3000` in your browser.
3. Hold the "SPEAK" button, ask a question based on the PDF, and listen to the AI's vocal response!

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/yourusername/nestjs-voice-rag-agent/issues).

## 📄 License
This project is licensed under the MIT License.
