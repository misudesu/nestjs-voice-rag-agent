import { Module } from "@nestjs/common";
import { VoiceGateway } from "./voice.gateway";
import { VoiceService } from "./voice.service";
import { RagModule } from "../rag/rag/rag.module";

@Module({
    providers: [VoiceGateway, VoiceService],
    imports: [RagModule],

})
export class VoiceModule { }
