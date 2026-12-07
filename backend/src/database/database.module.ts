import { Global, Module } from "@nestjs/common";
import { drizzle } from 'drizzle-orm/node-postgres';
import { ConfigService } from "@nestjs/config";


export const DRIZZLE_DB = Symbol("DRIZZLE_DB");

@Global()
@Module({
    providers: [{
        provide: DRIZZLE_DB,
        inject: [ConfigService],
        useFactory: (config: ConfigService) => {
            const url = config.getOrThrow<string>("DATABASE_URL");
            return drizzle(url)
        }

    }],
    exports: [DRIZZLE_DB]

})

export class DatabaseModule {}