# PostgreSQL Migration Guide

The backend has been migrated from MongoDB to PostgreSQL.

## Database Schema

### Merchants Table

```sql
CREATE TABLE merchants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    stripe_account_id VARCHAR(255) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Payments Table

```sql
CREATE TABLE payments (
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
);
```

## Environment Variables

Update your `.env` file:

```env
# PostgreSQL Configuration
DB_USER=postgres
DB_HOST=localhost
DB_NAME=merchant_onboarding
DB_PASSWORD=password
DB_PORT=5432
```

## Setup

1. **Install PostgreSQL** (if not already installed)

2. **Create Database**:
```sql
CREATE DATABASE merchant_onboarding;
```

3. **Tables are auto-created** when the server starts (via `initializeTables()` in `config/database.js`)

4. **Start the server**:
```bash
npm run dev
```

The server will automatically:
- Connect to PostgreSQL
- Create tables if they don't exist
- Create indexes
- Set up triggers for `updated_at` timestamps

## Model Changes

### Payment Model

- Uses `pool.query()` instead of Mongoose methods
- Methods: `create()`, `findById()`, `findByStripePaymentIntentId()`, `find()`, `update()`, `updateByStripePaymentIntentId()`
- Returns formatted data matching the expected structure

### Merchant Model

- Uses `pool.query()` instead of Mongoose methods
- Methods: `create()`, `findById()`, `findByStripeAccountId()`, `find()`, `update()`, `delete()`
- Returns formatted data matching the expected structure

## Key Differences from MongoDB

1. **IDs**: PostgreSQL uses `SERIAL` (auto-incrementing integers) instead of MongoDB's ObjectId
2. **Relationships**: Uses foreign keys with `REFERENCES` instead of Mongoose refs
3. **Queries**: Raw SQL queries instead of Mongoose query builder
4. **Timestamps**: Uses PostgreSQL `CURRENT_TIMESTAMP` and triggers
5. **Data Types**: PostgreSQL-specific types (VARCHAR, INTEGER, JSONB, etc.)

## Migration from MongoDB

If you have existing MongoDB data:

1. Export data from MongoDB
2. Transform data format (ObjectId → integer, etc.)
3. Import into PostgreSQL using `INSERT` statements or pgAdmin

## Testing

Test the connection:

```bash
# In Node.js REPL or test script
const { pool } = require('./config/database');
const result = await pool.query('SELECT NOW()');
console.log(result.rows);
```

## Troubleshooting

### Connection Issues

- Check PostgreSQL is running: `pg_isready`
- Verify credentials in `.env`
- Check firewall/network settings

### Table Creation Errors

- Ensure database exists
- Check user has CREATE TABLE permissions
- Review error messages in console

### Foreign Key Errors

- Ensure merchants exist before creating payments
- Check merchant_id references valid merchant.id
