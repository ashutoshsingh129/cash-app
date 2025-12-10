/**
 * Payment Model
 * PostgreSQL queries for payment operations
 */

const { pool } = require('../config/database');

class Payment {
    /**
     * Create a new payment record
     */
    static async create(paymentData) {
        const {
            stripePaymentIntentId,
            merchantId,
            amount,
            currency,
            status,
            paymentMethod,
            description,
            type,
            metadata
        } = paymentData;

        const query = `
            INSERT INTO payments (
                stripe_payment_intent_id,
                merchant_id,
                amount,
                currency,
                status,
                payment_method,
                description,
                type,
                metadata
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `;

        const values = [
            stripePaymentIntentId,
            merchantId,
            amount,
            currency || 'usd',
            status || 'pending',
            paymentMethod,
            description || null,
            type,
            metadata ? JSON.stringify(metadata) : null
        ];

        const result = await pool.query(query, values);
        return this.formatPayment(result.rows[0]);
    }

    /**
     * Find payment by ID
     */
    static async findById(id) {
        const query = `
            SELECT p.*, m.name as merchant_name, m.business_name, m.email as merchant_email
            FROM payments p
            LEFT JOIN merchants m ON p.merchant_id = m.id
            WHERE p.id = $1
        `;

        const result = await pool.query(query, [id]);
        return result.rows.length > 0 ? this.formatPayment(result.rows[0]) : null;
    }

    /**
     * Find payment by Stripe Payment Intent ID
     */
    static async findByStripePaymentIntentId(stripePaymentIntentId) {
        const query = `
            SELECT p.*, m.name as merchant_name, m.business_name, m.email as merchant_email
            FROM payments p
            LEFT JOIN merchants m ON p.merchant_id = m.id
            WHERE p.stripe_payment_intent_id = $1
        `;

        const result = await pool.query(query, [stripePaymentIntentId]);
        return result.rows.length > 0 ? this.formatPayment(result.rows[0]) : null;
    }

    /**
     * Find all payments
     */
    static async find(options = {}) {
        let query = `
            SELECT p.*, m.name as merchant_name, m.business_name, m.email as merchant_email
            FROM payments p
            LEFT JOIN merchants m ON p.merchant_id = m.id
        `;

        const conditions = [];
        const values = [];
        let paramCount = 1;

        if (options.merchantId) {
            conditions.push(`p.merchant_id = $${paramCount++}`);
            values.push(options.merchantId);
        }

        if (options.status) {
            conditions.push(`p.status = $${paramCount++}`);
            values.push(options.status);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY p.created_at DESC';

        if (options.limit) {
            query += ` LIMIT $${paramCount++}`;
            values.push(options.limit);
        }

        if (options.offset) {
            query += ` OFFSET $${paramCount++}`;
            values.push(options.offset);
        }

        const result = await pool.query(query, values);
        return result.rows.map(row => this.formatPayment(row));
    }

    /**
     * Update payment
     */
    static async update(id, updateData) {
        const fields = [];
        const values = [];
        let paramCount = 1;

        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== undefined) {
                const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
                fields.push(`${dbKey} = $${paramCount++}`);
                values.push(updateData[key]);
            }
        });

        if (fields.length === 0) {
            return await this.findById(id);
        }

        values.push(id);
        const query = `
            UPDATE payments
            SET ${fields.join(', ')}
            WHERE id = $${paramCount}
            RETURNING *
        `;

        const result = await pool.query(query, values);
        return result.rows.length > 0 ? this.formatPayment(result.rows[0]) : null;
    }

    /**
     * Update payment by Stripe Payment Intent ID
     */
    static async updateByStripePaymentIntentId(stripePaymentIntentId, updateData) {
        const fields = [];
        const values = [];
        let paramCount = 1;

        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== undefined) {
                const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
                fields.push(`${dbKey} = $${paramCount++}`);
                values.push(updateData[key]);
            }
        });

        if (fields.length === 0) {
            return await this.findByStripePaymentIntentId(stripePaymentIntentId);
        }

        values.push(stripePaymentIntentId);
        const query = `
            UPDATE payments
            SET ${fields.join(', ')}
            WHERE stripe_payment_intent_id = $${paramCount}
            RETURNING *
        `;

        const result = await pool.query(query, values);
        return result.rows.length > 0 ? this.formatPayment(result.rows[0]) : null;
    }

    /**
     * Format payment data to match expected structure
     */
    static formatPayment(row) {
        if (!row) return null;

        return {
            _id: row.id,
            id: row.id,
            stripePaymentIntentId: row.stripe_payment_intent_id,
            merchantId: row.merchant_id,
            merchantName: row.merchant_name || row.business_name || 'Unknown',
            amount: parseInt(row.amount),
            currency: row.currency,
            status: row.status,
            paymentMethod: row.payment_method,
            description: row.description,
            type: row.type,
            metadata: row.metadata ? (typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata) : null,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
}

module.exports = Payment;
