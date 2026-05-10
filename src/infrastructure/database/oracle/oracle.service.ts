import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as oracledb from 'oracledb';

@Injectable()
export class OracleService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OracleService.name);
  private pool: oracledb.Pool;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    await this.initializePool();
  }

  async onModuleDestroy() {
    await this.closePool();
  }

  private async initializePool() {
    try {
      const user = this.configService.get<string>('ORACLE_USER');
      const password = this.configService.get<string>('ORACLE_PASSWORD');
      const connectString = this.configService.get<string>('ORACLE_CONNECTION_STRING');

      this.logger.log(`Initializing Oracle Pool for user: [${user}]`);
      this.logger.log(`Connect String: [${connectString}]`);
      this.logger.log(`Password length: ${password?.length}`);
      
      this.pool = await oracledb.createPool({
        user,
        password,
        connectString,
        poolMin: 1,
        poolMax: 5,
        poolIncrement: 1,
        poolTimeout: 60,
      });

      this.logger.log('Oracle Connection Pool created successfully');
    } catch (err) {
      this.logger.error('CRITICAL: Error creating Oracle connection pool', err.message);
      throw err;
    }
  }

  private async closePool() {
    if (this.pool) {
      try {
        await this.pool.close(10);
        this.logger.log('Oracle Connection Pool closed');
      } catch (err) {
        this.logger.error('Error closing Oracle connection pool', err.message);
      }
    }
  }

  async execute<T>(
    sql: string,
    bindParams: oracledb.BindParameters = {},
    options: oracledb.ExecuteOptions = {},
  ): Promise<oracledb.Result<T>> {
    let connection: oracledb.Connection | undefined = undefined;
    
    try {
      if (!this.pool) {
        this.logger.warn('Oracle Pool not initialized, re-initializing...');
        await this.initializePool();
      }
      connection = await this.pool.getConnection();
      this.logger.debug(`Executing SQL: ${sql.substring(0, 100)}...`);
      
      const result = await connection.execute<T>(sql, bindParams, {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
        autoCommit: true,
        ...options,
      });
      
      return result;
    } catch (err) {
      this.logger.error(`Database Error: ${err.message}`, { sql, bindParams });
      throw err;
    } finally {
      if (connection) {
        try {
          await connection.close();
        } catch (err) {
          this.logger.error('Error returning connection to pool', err.message);
        }
      }
    }
  }
}
