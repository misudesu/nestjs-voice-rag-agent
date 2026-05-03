import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { VoiceService } from './voice.service';
import { RagService } from '../rag/rag/rag.service';

@WebSocketGateway({
    cors: { origin: '*' },
})
export class VoiceGateway {
    @WebSocketServer()
    server: Server;

    constructor(
        private readonly voiceService: VoiceService,
        private readonly ragService: RagService
    ) { }

    @SubscribeMessage('process-voice')
    async handleVoice(@MessageBody() data: { audio: any }) {
        try {
            // 1. EAR: Hearing the user
            const audioBuffer = Buffer.from(data.audio);

            console.log(`Audio received, size: ${audioBuffer.length} bytes`);
            // 1. EAR: Hearing the user
            const userText = await this.voiceService.transcribe(audioBuffer);

            // 2. BRAIN: Finding the answer in your PDFs
            const aiResponse = await this.ragService.ask(userText);
            console.log(`AI Response: ${aiResponse}`);

            // 3. MOUTH: Speaking the answer (Chunking into 200 characters so nothing is left out)
            const fullText = aiResponse as string;
            // This Regex splits the text into chunks of up to 200 characters, breaking at spaces
            const textChunks = fullText.match(/.{1,200}(?:\s|$)/g) || [fullText];
            
            const audioBuffers: Buffer[] = [];
            
            for (const chunk of textChunks) {
                if (!chunk.trim()) continue;
                // Get audio stream for this specific 200-char chunk
                const audioStream = await this.voiceService.speak(chunk.trim());
                const buffer = await this.streamToBuffer(audioStream);
                audioBuffers.push(buffer);
            }
            
            // Concatenate all the MP3 audio chunks together into one seamless file
            const combinedAudioBuffer = Buffer.concat(audioBuffers);

            // 4. EMIT: Send the full text and the complete combined audio back to the frontend
            this.server.emit('ai-reply', {
                text: fullText,
                audio: combinedAudioBuffer
            });

        } catch (error) {
            console.error('Voice processing error:', error);
            this.server.emit('error', { message: 'Failed to process voice' });
        }
    }

    // Helper to convert the Deepgram stream into a Buffer for the WebSocket
    private async streamToBuffer(stream: ReadableStream): Promise<Buffer> {
        const reader = stream.getReader();
        const chunks: Uint8Array[] = [];
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value as Uint8Array);
        }
        return Buffer.concat(chunks.map(chunk => Buffer.from(chunk)));
    }
}
