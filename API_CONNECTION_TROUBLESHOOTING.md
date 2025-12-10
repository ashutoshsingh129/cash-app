# API Connection Troubleshooting

## Error: `ERR_CONNECTION_REFUSED`

This error occurs when the frontend cannot connect to the backend API server.

## Solutions

### Option 1: Start Your Backend API Server

If you have a backend API server, make sure it's running:

1. **Check if your backend is running:**
   ```bash
   # Check if port 3001 is in use
   lsof -i :3001
   ```

2. **Start your backend server:**
   ```bash
   # Navigate to your backend directory
   cd /path/to/your/backend
   npm start
   # or
   node server.js
   ```

3. **Verify the API is accessible:**
   ```bash
   curl http://localhost:3001/api/merchants
   ```

### Option 2: Update API Base URL

If your backend is running on a different URL or port, update the environment variable:

1. **Create or update `.env` file:**
   ```env
   REACT_APP_API_BASE_URL=http://localhost:YOUR_PORT/api
   # Example: http://localhost:5000/api
   # Example: http://localhost:8000/api
   ```

2. **Restart the React development server:**
   ```bash
   npm start
   ```

### Option 3: Use a Remote API

If your backend is hosted elsewhere:

1. **Update `.env` file:**
   ```env
   REACT_APP_API_BASE_URL=https://your-api-domain.com/api
   ```

2. **Restart the React development server**

### Option 4: Set Up a Backend API

If you don't have a backend yet, you need to create one. Here's a basic Express.js example:

#### Quick Backend Setup (Node.js/Express)

1. **Create a new directory for backend:**
   ```bash
   mkdir stripe-backend
   cd stripe-backend
   npm init -y
   ```

2. **Install dependencies:**
   ```bash
   npm install express cors stripe dotenv
   ```

3. **Create `server.js`:**
   ```javascript
   const express = require('express');
   const cors = require('cors');
   const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

   const app = express();
   const PORT = process.env.PORT || 3001;

   app.use(cors());
   app.use(express.json());

   // Get all merchants (connected accounts)
   app.get('/api/merchants', async (req, res) => {
     try {
       const accounts = await stripe.accounts.list();
       const merchants = accounts.data.map(account => ({
         id: account.id,
         name: account.business_profile?.name || account.email,
         email: account.email,
         businessName: account.business_profile?.name || 'N/A',
         stripeAccountId: account.id,
         isActive: account.charges_enabled,
         createdAt: new Date(account.created * 1000).toISOString(),
       }));
       res.json({ data: merchants, success: true });
     } catch (error) {
       res.status(500).json({ 
         message: error.message, 
         success: false 
       });
     }
   });

   // Get merchant by ID
   app.get('/api/merchants/:id', async (req, res) => {
     try {
       const account = await stripe.accounts.retrieve(req.params.id);
       const merchant = {
         id: account.id,
         name: account.business_profile?.name || account.email,
         email: account.email,
         businessName: account.business_profile?.name || 'N/A',
         stripeAccountId: account.id,
         isActive: account.charges_enabled,
         createdAt: new Date(account.created * 1000).toISOString(),
       };
       res.json({ data: merchant, success: true });
     } catch (error) {
       res.status(500).json({ 
         message: error.message, 
         success: false 
       });
     }
   });

   // Get all payments
   app.get('/api/payments', async (req, res) => {
     try {
       const paymentIntents = await stripe.paymentIntents.list({
         limit: 100,
       });
       const payments = paymentIntents.data.map(pi => ({
         id: pi.id,
         merchantId: pi.on_behalf_of || 'master',
         merchantName: 'Merchant',
         amount: pi.amount,
         currency: pi.currency,
         status: pi.status,
         paymentMethod: pi.payment_method_types[0] || 'card',
         description: pi.description,
         stripePaymentIntentId: pi.id,
         createdAt: new Date(pi.created * 1000).toISOString(),
         updatedAt: new Date(pi.created * 1000).toISOString(),
       }));
       res.json({ data: payments, success: true });
     } catch (error) {
       res.status(500).json({ 
         message: error.message, 
         success: false 
       });
     }
   });

   // Create payment intent
   app.post('/api/payments/create-intent', async (req, res) => {
     try {
       const { amount, currency, merchantId } = req.body;
       const paymentIntent = await stripe.paymentIntents.create({
         amount,
         currency,
         on_behalf_of: merchantId,
         transfer_data: {
           destination: merchantId,
         },
       });
       res.json({
         data: {
           clientSecret: paymentIntent.client_secret,
           paymentIntentId: paymentIntent.id,
         },
         success: true,
       });
     } catch (error) {
       res.status(500).json({ 
         message: error.message, 
         success: false 
       });
     }
   });

   // Create payment
   app.post('/api/payments', async (req, res) => {
     try {
       const { amount, currency, merchantId, description, paymentMethod } = req.body;
       const paymentIntent = await stripe.paymentIntents.create({
         amount,
         currency,
         payment_method_types: [paymentMethod === 'cashapp' ? 'us_bank_account' : 'card'],
         on_behalf_of: merchantId,
         transfer_data: {
           destination: merchantId,
         },
         description,
       });
       
       const payment = {
         id: paymentIntent.id,
         merchantId: merchantId,
         merchantName: 'Merchant',
         amount: paymentIntent.amount,
         currency: paymentIntent.currency,
         status: paymentIntent.status,
         paymentMethod: paymentMethod,
         description: paymentIntent.description,
         stripePaymentIntentId: paymentIntent.id,
         createdAt: new Date(paymentIntent.created * 1000).toISOString(),
         updatedAt: new Date(paymentIntent.created * 1000).toISOString(),
       };
       
       res.json({ data: payment, success: true });
     } catch (error) {
       res.status(500).json({ 
         message: error.message, 
         success: false 
       });
     }
   });

   app.listen(PORT, () => {
     console.log(`Server running on http://localhost:${PORT}`);
   });
   ```

4. **Create `.env` file in backend directory:**
   ```env
   STRIPE_SECRET_KEY=sk_test_your_secret_key_here
   PORT=3001
   ```

5. **Start the backend:**
   ```bash
   node server.js
   ```

## Current Configuration

- **Default API URL:** `http://localhost:3001/api`
- **Check your `.env` file** for `REACT_APP_API_BASE_URL`

## Testing Connection

You can test if your API is accessible by running:

```bash
# Test merchants endpoint
curl http://localhost:3001/api/merchants

# Test payments endpoint
curl http://localhost:3001/api/payments
```

## Error Messages

The app now shows user-friendly error messages:
- "Cannot connect to API server at [URL]. Please ensure the backend server is running."
- "Connection refused. Please check if the API server is running at [URL]"

These messages will appear in the UI when API calls fail.

