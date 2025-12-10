/**
 * Merchant Model
 * PostgreSQL queries for merchant operations
 */

const { pool } = require('../config/database');

class Merchant {
    /**
     * Create a new merchant
     */
    static async create(merchantData) {
        const {
            name,
            email,
            businessName,
            stripeAccountId,
            isActive
        } = merchantData;

        const query = `
            INSERT INTO merchants (
                name,
                email,
                business_name,
                stripe_account_id,
                is_active
            ) VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;

        const values = [
            name,
            email,
            businessName,
            stripeAccountId,
            isActive !== undefined ? isActive : true
        ];

        const result = await pool.query(query, values);
        return this.formatMerchant(result.rows[0]);
    }

    /**
     * Find merchant by ID
     */
    static async findById(id) {
        const query = 'SELECT * FROM merchants WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows.length > 0 ? this.formatMerchant(result.rows[0]) : null;
    }

    /**
     * Find merchant by Stripe Account ID
     */
    static async findByStripeAccountId(stripeAccountId) {
        const query = 'SELECT * FROM merchants WHERE stripe_account_id = $1';
        const result = await pool.query(query, [stripeAccountId]);
        return result.rows.length > 0 ? this.formatMerchant(result.rows[0]) : null;
    }

    /**
     * Find all merchants
     */
    static async find(options = {}) {
        let query = 'SELECT * FROM merchants';
        const conditions = [];
        const values = [];
        let paramCount = 1;

        if (options.isActive !== undefined) {
            conditions.push(`is_active = $${paramCount++}`);
            values.push(options.isActive);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY created_at DESC';

        if (options.limit) {
            query += ` LIMIT $${paramCount++}`;
            values.push(options.limit);
        }

        if (options.offset) {
            query += ` OFFSET $${paramCount++}`;
            values.push(options.offset);
        }

        const result = await pool.query(query, values);
        return result.rows.map(row => this.formatMerchant(row));
    }

    /**
     * Update merchant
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
            UPDATE merchants
            SET ${fields.join(', ')}
            WHERE id = $${paramCount}
            RETURNING *
        `;

        const result = await pool.query(query, values);
        return result.rows.length > 0 ? this.formatMerchant(result.rows[0]) : null;
    }

    /**
     * Delete merchant
     */
    static async delete(id) {
        const query = 'DELETE FROM merchants WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows.length > 0 ? this.formatMerchant(result.rows[0]) : null;
    }

    /**
     * Format merchant data to match expected structure
     */
    static formatMerchant(row) {
        if (!row) return null;

        return {
            _id: row.id,
            id: row.id,
            name: row.name,
            email: row.email,
            businessName: row.business_name,
            stripeAccountId: row.stripe_account_id,
            isActive: row.is_active,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        };
    }
}

module.exports = Merchant;
