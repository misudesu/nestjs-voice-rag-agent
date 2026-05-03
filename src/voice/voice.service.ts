import { Injectable } from '@nestjs/common';
import { DeepgramClient } from "@deepgram/sdk";

@Injectable()
export class VoiceService {
    private deepgram: DeepgramClient;

    constructor() {
        this.deepgram = new DeepgramClient({ apiKey: process.env.DEEPGRAM_API_KEY });
    }

    // 1. Hearing (STT) - Deepgram SDK v5
    async transcribe(audioBuffer: Buffer) {
        try {
            const response = await (this.deepgram as any).listen.v1.media.transcribeFile(
                audioBuffer,
                { model: "nova-2", smart_format: true }
            );

            // DEBUG: Log the full response so we can find the correct path
            console.log("=== DEEPGRAM FULL RESPONSE ===");
            console.log(JSON.stringify(response, null, 2));
            console.log("==============================");

            // Try multiple possible response paths for SDK v5
            const transcript =
                response?.data?.results?.channels?.[0]?.alternatives?.[0]?.transcript ||
                response?.results?.channels?.[0]?.alternatives?.[0]?.transcript ||
                response?.channels?.[0]?.alternatives?.[0]?.transcript ||
                null;

            if (!transcript) {
                console.error("Could not find transcript. Response keys:", Object.keys(response || {}));
                throw new Error("No transcript returned from Deepgram");
            }

            console.log(`User said: ${transcript}`);
            return transcript;
        } catch (err) {
            console.error("Transcription failed:", err);
            throw err;
        }
    }

    // 2. Speaking (TTS) - Deepgram SDK v5 uses: speak.v1.stream()
    async speak(text: string): Promise<ReadableStream> {
        try {
            const response = await this.deepgram.speak.v1.audio.generate(
                { text, model: "aura-orion-en" }
            );
            const stream = await response.stream();
            if (!stream) {
                throw new Error("Deepgram returned null stream");
            }
            return stream as ReadableStream;
        } catch (err) {
            console.error("TTS failed:", err);
            throw err;
        }
    }
}
