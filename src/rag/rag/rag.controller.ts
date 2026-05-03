import { Controller, Post, Get, Query, UploadedFile, UseInterceptors, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RagService } from './rag.service';

@Controller('rag')
export class RagController {
    constructor(private ragServivce: RagService) { }

    @Get('ask')
    async askPdf(@Query('question') question: string) {
        const result = await this.ragServivce.ask(question)
        return { question, result }
    }
    @Post('upload-pdf')
    @UseInterceptors(FileInterceptor('file'))
    async uploadPDF(@UploadedFile() file: Express.Multer.File) {
        const result = await this.ragServivce.insertPdf(file.buffer);
        return { message: 'PDF uploaded and processed', result };
    }
}