/**
 * Backend Server for Stripe Payment Processing
 * 
 * This server handles:
 * - Payment Intent creation (with secret key)
 * - Webhook processing
 * - Payment status management
 * - Database operations
 */

// Load environment variables FIRST before any other requires
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

// Initialize Stripe only if secret key is provided
let stripe;
if (process.env.STRIPE_SECRET_KEY) {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    console.log('✅ Stripe initialized successfully');
} else {
    console.warn('⚠️  WARNING: STRIPE_SECRET_KEY not found in environment variables');
    console.warn('⚠️  Please create backend/.env file with your Stripe keys');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Note: Database connection removed - using Stripe API directly
// If you need database for other purposes, uncomment below:
// const { connectDB } = require('./config/database');
// connectDB().catch(err => {
//     console.error('Failed to connect to database:', err);
//     process.exit(1);
// });

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Import routes
const paymentRoutes = require('./routes/payments');
const webhookRoutes = require('./routes/webhooks');
const merchantRoutes = require('./routes/merchants');

// API Routes
app.use('/api/payments', paymentRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/merchants', merchantRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Backend server running on port ${PORT}`);
    console.log(`📡 Webhook endpoint: http://localhost:${PORT}/api/webhooks/stripe`);
    console.log(`💳 Payment API: http://localhost:${PORT}/api/payments`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
