import { Inject, Injectable } from "@nestjs/common";
import { DRIZZLE_DB } from "../database/database.module.js";
import {NodePgDatabase} from "drizzle-orm/node-postgres";
import { sql } from 'drizzle-orm';

@Injectable()
export class MonitorService {
    constructor(
        @Inject(DRIZZLE_DB)
        private readonly db: NodePgDatabase 
    ) {}
    async checkDatabaseConnection  ()  {
       await this.db.execute(sql`SELECT 1`);
       return true;
    }
}