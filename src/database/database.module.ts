import { Module } from '@nestjs/common';
import { AppConfigModule } from '../config/app-config.module';
import { AppConfigService } from '../config/app-config.service';
import { SqliteDatabaseService } from './sqlite-database.service';

@Module({
  imports: [AppConfigModule],
  providers: [
    {
      provide: SqliteDatabaseService,
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => {
        const database = new SqliteDatabaseService(config.databasePath);
        database.initialize();
        return database;
      },
    },
  ],
  exports: [SqliteDatabaseService],
})
export class DatabaseModule {}
