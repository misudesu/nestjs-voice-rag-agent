import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import 'dotenv/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
    constructor() {
        // 1. Create a Connection Pool (Great for 10k users!)
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });

        // 2. Initialize the Prisma Postgres Adapter
        const adapter = new PrismaPg(pool);

        // 3. Pass the adapter to the PrismaClient
        super({ adapter });
    }

    async onModuleInit() {
        await this.$connect();
    }
}
