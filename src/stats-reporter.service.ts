import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common'

/**
 * Tracks live metrics for THIS worker and reports them to the broker
 * by calling the broker's user-defined route (POST /report-stats/:name).
 *
 * PilotIQ itself has no built-in path — this is 100% user code.
 */
@Injectable()
export class StatsReporterService implements OnModuleDestroy {
  private readonly logger     = new Logger(StatsReporterService.name)
  private readonly workerName = 'upload-eu'
  private readonly brokerUrl  = process.env.BROKER_URL ?? 'http://localhost:4000'

  activeRequests = 0
  private totalRequests   = 0
  private totalDurationMs = 0
  private errorCount      = 0
  private timer: ReturnType<typeof setInterval> | null = null

  start() {
    this.timer = setInterval(() => this.report(), 5000)
    this.logger.log(`Reporting stats every 5s as "${this.workerName}"`)
  }
 
  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer)
  }

  requestStarted() { this.activeRequests++ }

  requestFinished(durationMs: number, isError: boolean) {
    this.activeRequests = Math.max(0, this.activeRequests - 1)
    this.totalRequests++
    this.totalDurationMs += durationMs
    if (isError) this.errorCount++
  }

  get avgResponseMs() {
    return this.totalRequests === 0 ? 0 : Math.round(this.totalDurationMs / this.totalRequests)
  }

  get errorRate() {
    return this.totalRequests === 0 ? 0 : this.errorCount / this.totalRequests
  }

  private async report() {
    try {
      await fetch(`${this.brokerUrl}/report-stats/${this.workerName}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activeRequests: this.activeRequests,
          avgResponseMs:  this.avgResponseMs,
          errorRate:      this.errorRate,
        }),
      })
    } catch (err: any) {
      this.logger.warn(`Could not reach broker: ${err.message}`)
    }
  }
}
