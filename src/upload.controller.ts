import {
  Controller, Post, Get,
  UploadedFile, UseInterceptors, HttpCode,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'

@Controller()
export class UploadController {

  @Post('files/upload')
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    await new Promise(r => setTimeout(r, 50 + Math.random() * 200))
    return {
      ok:       true,
      filename: file?.originalname ?? 'unknown',
      size:     file?.size ?? 0,
      worker:   'upload-eu',
    }
  }

  @Get()
  @HttpCode(200)
  health() {
    return { ok: true, worker: 'upload-eu' }
  }
}
