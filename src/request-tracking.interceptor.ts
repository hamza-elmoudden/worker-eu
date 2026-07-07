import {
  Injectable, NestInterceptor, ExecutionContext, CallHandler,
} from '@nestjs/common'
import { Observable, throwError } from 'rxjs'
import { tap, catchError }       from 'rxjs/operators'
import { StatsReporterService }  from './stats-reporter.service'

@Injectable()
export class RequestTrackingInterceptor implements NestInterceptor {
  constructor(private readonly stats: StatsReporterService) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now()
    this.stats.requestStarted()

    return next.handle().pipe(
      tap(() => this.stats.requestFinished(Date.now() - start, false)),
      catchError(err => {
        this.stats.requestFinished(Date.now() - start, true)
        return throwError(() => err)
      }),
    )
  }
}
