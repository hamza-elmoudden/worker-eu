import { NestFactory }          from '@nestjs/core'
import { WorkerAppModule }      from './app.module'
import { StatsReporterService } from './stats-reporter.service'

async function bootstrap() {
  const app  = await NestFactory.create(WorkerAppModule)
  const port = 3001

  await app.listen(port)
  console.log(`\n[upload-eu] running on http://localhost:${port}`)

  // Start sending stats to the broker's stats route
  app.get(StatsReporterService).start()
}

bootstrap()
