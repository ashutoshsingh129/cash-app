/**
 * Database Configuration
 * PostgreSQL connection setup using pg (node-postgres)
 */

const { Pool } = require('pg');

require('dotenv').config();

// Database configuration
const dbConfig = {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'merchant_onboarding',
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 5432,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: 20, // Maximum number of clients in the pool
    idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
    connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
};

// Create connection pool
const pool = new Pool(dbConfig);

// Handle pool errors
pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});

// Test database connection
const testConnection = async () => {
    try {
        const client = await pool.connect();
        console.log('✅ Database connected successfully');
        client.release();
        return true;
    } catch (err) {
        console.error('❌ Database connection error:', err);
        process.exit(1);
    }
};

// Initialize database tables
const initializeTables = async () => {
    try {
        const client = await pool.connect();

        // Create merchants table
        await client.query(`
            CREATE TABLE IF NOT EXISTS merchants (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                business_name VARCHAR(255) NOT NULL,
                stripe_account_id VARCHAR(255) NOT NULL UNIQUE,
                is_active BOOLEAN DEFAULT true,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create index on stripe_account_id
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_merchants_stripe_account_id 
            ON merchants(stripe_account_id)
        `);

        // Create payments table
        await client.query(`
            CREATE TABLE IF NOT EXISTS payments (
                id SERIAL PRIMARY KEY,
                stripe_payment_intent_id VARCHAR(255) NOT NULL UNIQUE,
                merchant_id INTEGER NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
                amount INTEGER NOT NULL,
                currency VARCHAR(10) NOT NULL DEFAULT 'usd',
                status VARCHAR(50) NOT NULL DEFAULT 'pending',
                payment_method VARCHAR(50) NOT NULL,
                description TEXT,
                type VARCHAR(50) NOT NULL,
                metadata JSONB,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT status_check CHECK (status IN ('pending', 'processing', 'requires_action', 'succeeded', 'failed', 'canceled')),
                CONSTRAINT payment_method_check CHECK (payment_method IN ('card', 'cashapp')),
                CONSTRAINT type_check CHECK (type IN ('customer_checkout', 'platform_collection'))
            )
        `);

        // Create indexes for payments
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_payments_stripe_payment_intent_id 
            ON payments(stripe_payment_intent_id)
        `);

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_payments_merchant_id_created_at 
            ON payments(merchant_id, created_at DESC)
        `);

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_payments_status_created_at 
            ON payments(status, created_at DESC)
        `);

        // Create function to update updated_at timestamp
        await client.query(`
            CREATE OR REPLACE FUNCTION update_updated_at_column()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.updated_at = CURRENT_TIMESTAMP;
                RETURN NEW;
            END;
            $$ language 'plpgsql';
        `);

        // Create triggers to auto-update updated_at
        await client.query(`
            DROP TRIGGER IF EXISTS update_merchants_updated_at ON merchants;
            CREATE TRIGGER update_merchants_updated_at
            BEFORE UPDATE ON merchants
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
        `);

        await client.query(`
            DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;
            CREATE TRIGGER update_payments_updated_at
            BEFORE UPDATE ON payments
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
        `);

        client.release();
        console.log('✅ Database tables initialized successfully');
    } catch (err) {
        console.error('❌ Error initializing database tables:', err);
        throw err;
    }
};

// Connect to database and initialize
const connectDB = async () => {
    await testConnection();
    await initializeTables();
};

module.exports = { pool, connectDB };
