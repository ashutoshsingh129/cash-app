# Testing Backend Server

## Quick Health Check

### 1. Using curl (Terminal)

```bash
# Health check endpoint
curl http://localhost:5000/health

# Expected response:
# {"status":"ok","timestamp":"2024-01-20T10:30:00.000Z"}
```

### 2. Using Browser

Open in your browser:
```
http://localhost:5000/health
```

You should see:
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

### 3. Check Server Logs

Look at your terminal where backend is running. You should see:
```
✅ Database connected successfully
✅ Database tables initialized successfully
🚀 Backend server running on port 5000
📡 Webhook endpoint: http://localhost:5000/api/webhooks/stripe
💳 Payment API: http://localhost:5000/api/payments
```

## Test API Endpoints

### Health Check
```bash
curl http://localhost:5000/health
```

### Get All Merchants
```bash
curl http://localhost:5000/api/merchants
```

### Get All Payments
```bash
curl http://localhost:5000/api/payments
```

### Create Payment Intent (Customer Checkout)
```bash
curl -X POST http://localhost:5000/api/payments/create-intent \
  -H "Content-Type: application/json" \
  -d '{
    "merchantId": "1",
    "amount": 5000,
    "currency": "usd",
    "paymentMethod": "cashapp",
    "description": "Test payment"
  }'
```

### Create Payment (Platform Collection)
```bash
curl -X POST http://localhost:5000/api/payments/create \
  -H "Content-Type: application/json" \
  -d '{
    "merchantId": "1",
    "amount": 5000,
    "currency": "usd",
    "paymentMethod": "card",
    "description": "Test payment"
  }'
```

## Using Postman/Insomnia

### Setup
1. **Method:** GET
2. **URL:** `http://localhost:5000/health`
3. **Headers:** None required
4. **Body:** None

### Expected Response
- **Status:** 200 OK
- **Body:**
  ```json
  {
    "status": "ok",
    "timestamp": "2024-01-20T10:30:00.000Z"
  }
  ```

## Troubleshooting

### Backend Not Responding

1. **Check if backend is running:**
   ```bash
   # Check if port 5000 is in use
   lsof -i :5000
   
   # Or
   netstat -an | grep 5000
   ```

2. **Check backend logs:**
   - Look for error messages
   - Check database connection
   - Verify environment variables

3. **Test database connection:**
   ```bash
   # If using PostgreSQL
   psql -h localhost -U postgres -d merchant_onboarding
   ```

4. **Check environment variables:**
   ```bash
   cd backend
   cat .env | grep STRIPE_SECRET_KEY
   ```

### Common Issues

**Port already in use:**
```bash
# Find and kill process
lsof -i :5000
kill -9 <PID>
```

**Database connection failed:**
- Check PostgreSQL is running
- Verify credentials in `backend/.env`
- Check database exists

**CORS errors:**
- Verify `FRONTEND_URL` in `backend/.env`
- Check frontend is calling correct URL

## Quick Test Script

Create a test file `test-backend.sh`:

```bash
#!/bin/bash

echo "Testing Backend Server..."
echo ""

# Health check
echo "1. Health Check:"
curl -s http://localhost:5000/health | jq .
echo ""

# Test merchants endpoint
echo "2. Merchants:"
curl -s http://localhost:3001/api/merchants | jq .
echo ""

# Test payments endpoint
echo "3. Payments:"
curl -s http://localhost:3001/api/payments | jq .
echo ""

echo "Done!"
```

Make it executable:
```bash
chmod +x test-backend.sh
./test-backend.sh
```

## Using JavaScript/Node.js

```javascript
// test-backend.js
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/health',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response:', JSON.parse(data));
  });
});

req.on('error', (error) => {
  console.error('Error:', error.message);
  console.log('Backend is NOT running!');
});

req.end();
```

Run:
```bash
node test-backend.js
```

## Using Python

```python
# test_backend.py
import requests

try:
    response = requests.get('http://localhost:5000/health')
    if response.status_code == 200:
        print("✅ Backend is UP!")
        print("Response:", response.json())
    else:
        print("❌ Backend returned:", response.status_code)
except requests.exceptions.ConnectionError:
    print("❌ Backend is NOT running!")
```

Run:
```bash
python test_backend.py
```

## Integration with Frontend

The frontend automatically tests the backend when it starts. Check browser console for:
- API connection errors
- CORS errors
- Network errors

## Expected Behavior

### ✅ Backend is UP:
- Health endpoint returns 200 OK
- JSON response with status and timestamp
- No connection errors

### ❌ Backend is DOWN:
- Connection refused error
- Timeout error
- No response

## Next Steps

Once backend is confirmed running:
1. ✅ Test frontend connection
2. ✅ Test payment flow
3. ✅ Test webhook endpoint
4. ✅ Verify database operations
