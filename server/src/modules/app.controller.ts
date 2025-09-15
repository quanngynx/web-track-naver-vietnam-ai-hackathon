import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { DatabaseService } from '../common/database/database.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly databaseService: DatabaseService,
  ) {}

  @Get()
  getHello() {
    return this.appService.getHello();
  }

  @Get('health')
  async getHealth() {
    try {
      const isConnected = this.databaseService.isConnected();
      const connectionInfo = await this.databaseService.getConnectionInfo();

      return {
        status: isConnected ? 'healthy' : 'unhealthy',
        database: {
          connected: isConnected,
          ...connectionInfo,
        },
        timestamp: new Date().toISOString(),
      };
    } catch {
      return {
        status: 'unhealthy',
        database: {
          connected: false,
        },
        timestamp: new Date().toISOString(),
      };
    }
  }
}
