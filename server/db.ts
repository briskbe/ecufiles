import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });

export async function ensureTablesExist() {
  console.log("Checking database tables...");
  
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS subscription_packages (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        description_translations JSONB,
        credits_per_month INTEGER NOT NULL DEFAULT 0,
        monthly_price NUMERIC(10,2) NOT NULL DEFAULT 0,
        regular_price NUMERIC(10,2) DEFAULT 0,
        min_commitment_3_months BOOLEAN DEFAULT true,
        min_commitment_6_months BOOLEAN DEFAULT true,
        min_commitment_12_months BOOLEAN DEFAULT true,
        annual_discount_percent INTEGER DEFAULT 10,
        included_services TEXT[] DEFAULT '{}',
        is_popular BOOLEAN DEFAULT false,
        is_active BOOLEAN DEFAULT true,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS company_subscriptions (
        id SERIAL PRIMARY KEY,
        company_id INTEGER NOT NULL REFERENCES companies(id),
        package_id INTEGER NOT NULL REFERENCES subscription_packages(id),
        mollie_subscription_id TEXT,
        mollie_mandate_id TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        commitment_months INTEGER NOT NULL DEFAULT 3,
        monthly_price NUMERIC(10,2) NOT NULL,
        start_date TIMESTAMP NOT NULL DEFAULT NOW(),
        current_period_start TIMESTAMP,
        current_period_end TIMESTAMP,
        next_billing_date TIMESTAMP,
        cancelled_at TIMESTAMP,
        cancel_reason TEXT,
        pending_downgrade_package_id INTEGER REFERENCES subscription_packages(id),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS subscription_invoices (
        id SERIAL PRIMARY KEY,
        subscription_id INTEGER NOT NULL REFERENCES company_subscriptions(id),
        company_id INTEGER NOT NULL REFERENCES companies(id),
        mollie_payment_id TEXT,
        invoice_number TEXT NOT NULL,
        period_start TIMESTAMP NOT NULL,
        period_end TIMESTAMP NOT NULL,
        subtotal NUMERIC(10,2) NOT NULL,
        vat_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
        vat_rate INTEGER DEFAULT 21,
        total_amount NUMERIC(10,2) NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        paid_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    
    console.log("Database tables verified successfully");
  } catch (error) {
    console.error("Error ensuring tables exist:", error);
  }
}
