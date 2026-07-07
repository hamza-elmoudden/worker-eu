import { Module }                     from '@nestjs/common'
import { APP_INTERCEPTOR }            from '@nestjs/core'
import { UploadController }           from './upload.controller'
import { StatsReporterService }       from './stats-reporter.service'
import { RequestTrackingInterceptor } from './request-tracking.interceptor'

@Module({
  controllers: [UploadController],
  providers: [
    StatsReporterService,
    { provide: APP_INTERCEPTOR, useClass: RequestTrackingInterceptor },
  ],
})
export class WorkerAppModule {}
