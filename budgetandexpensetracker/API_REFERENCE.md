# API Reference Guide

## Quick Reference for All Endpoints

### Base URL
```
http://localhost:5000/api
```

### Authentication Header (for protected routes)
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 🔐 Authentication Endpoints

### Register User
```
POST /auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}

Response: 201
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": { "id", "firstName", "lastName", "email" }
}
```

### Login User
```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": { "id", "firstName", "lastName", "email", "monthlyBudget" }
}
```

### Get Current User
```
GET /auth/me
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": { user object }
}
```

### Update Profile
```
PUT /auth/update-profile
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "firstName": "John Updated",
  "lastName": "Doe",
  "monthlyBudget": 5000,
  "currency": "USD",
  "preferences": {
    "theme": "light",
    "notifications": true,
    "budgetAlertThreshold": 80
  }
}

Response: 200
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { updated user object }
}
```

### Forgot Password
```
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}

Response: 200
{
  "success": true,
  "message": "Email sent with password reset link"
}
```

### Reset Password
```
POST /auth/reset-password/:token
Content-Type: application/json

{
  "password": "newpassword123",
  "confirmPassword": "newpassword123"
}

Response: 200
{
  "success": true,
  "message": "Password reset successful",
  "token": "JWT_TOKEN"
}
```

### Logout
```
POST /auth/logout
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "message": "Logout successful"
}
```

---

## 💰 Transaction Endpoints

### Add Transaction
```
POST /transactions
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "type": "expense",
  "amount": 50.00,
  "category": "Food & Dining",
  "description": "Lunch at restaurant",
  "paymentMethod": "credit_card",
  "date": "2024-03-01",
  "recurringPattern": "none",
  "tags": ["lunch", "restaurant"]
}

Response: 201
{
  "success": true,
  "message": "Transaction added successfully",
  "data": { transaction object }
}
```

### Get Transactions
```
GET /transactions?type=expense&category=Food&startDate=2024-03-01&endDate=2024-03-31&page=1&limit=10
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "count": 5,
  "total": 50,
  "page": 1,
  "pages": 5,
  "data": [{ transaction objects }]
}
```

### Get Single Transaction
```
GET /transactions/:id
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": { transaction object }
}
```

### Update Transaction
```
PUT /transactions/:id
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "amount": 60.00,
  "category": "Food & Dining"
}

Response: 200
{
  "success": true,
  "message": "Transaction updated successfully",
  "data": { updated transaction }
}
```

### Delete Transaction
```
DELETE /transactions/:id
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "message": "Transaction deleted successfully"
}
```

### Get Transaction Summary
```
GET /transactions/summary/stats?startDate=2024-03-01&endDate=2024-03-31
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": {
    "totalIncome": 5000,
    "totalExpense": 1500,
    "balance": 3500,
    "byCategory": {
      "Food & Dining": 500,
      "Transportation": 400
    },
    "byPaymentMethod": {
      "cash": 100,
      "credit_card": 1400
    }
  }
}
```

---

## 💳 Budget Endpoints

### Set Budget
```
POST /budgets
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "category": "Food & Dining",
  "limit": 500,
  "month": "03",
  "year": 2024,
  "alertThreshold": 80
}

Response: 201
{
  "success": true,
  "message": "Budget set successfully",
  "data": { budget object }
}
```

### Get Budgets
```
GET /budgets?month=03&year=2024
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "count": 5,
  "data": [{ budget objects }]
}
```

### Get Single Budget
```
GET /budgets/:id
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": { budget object }
}
```

### Update Budget
```
PUT /budgets/:id
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "limit": 600,
  "alertThreshold": 75
}

Response: 200
{
  "success": true,
  "message": "Budget updated successfully",
  "data": { updated budget }
}
```

### Delete Budget
```
DELETE /budgets/:id
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "message": "Budget deleted successfully"
}
```

### Check Budget Status
```
GET /budgets/check/status?month=03&year=2024
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": [
    {
      ...budget,
      "percentageUsed": 85,
      "remaining": 100,
      "level": "warning"
    }
  ]
}
```

### Get Budget Alerts
```
GET /budgets/alerts/list
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "count": 2,
  "data": [
    {
      "budgetId": "...",
      "category": "Food & Dining",
      "message": "Food & Dining budget is at 85%...",
      "level": "warning",
      "month": "03",
      "year": 2024
    }
  ]
}
```

---

## 🤖 AI Endpoints

### Analyze Spending Patterns
```
GET /ai/analysis?month=03&year=2024
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": {
    "month": "03",
    "year": 2024,
    "spendingPatterns": {
      "topCategories": [
        {
          "category": "Food & Dining",
          "amount": 1500,
          "percentage": 30
        }
      ],
      "averageDailySpending": 48.39,
      "spendingTrend": "increasing",
      "volatility": 25.5
    }
  }
}
```

### Predict Spending
```
GET /ai/predict?months=3
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "data": {
    "nextMonth": 4,
    "nextYear": 2024,
    "predictedTotalSpending": 1450,
    "confidence": 0.75,
    "forecastedByCategory": [
      {
        "category": "Food & Dining",
        "predicted": 450
      }
    ],
    "historicalData": [
      { "month": 1, "year": 2024, "total": 1200 },
      { "month": 2, "year": 2024, "total": 1300 },
      { "month": 3, "year": 2024, "total": 1400 }
    ]
  }
}
```

### Get Recommendations
```
GET /ai/recommendations?month=03&year=2024
Authorization: Bearer TOKEN

Response: 200
{
  "success": true,
  "count": 2,
  "data": [
    {
      "type": "high_spending_category",
      "priority": "high",
      "reasoning": "Your highest expense is Food & Dining at 35% of total spending",
      "potentialSavings": 150
    },
    {
      "type": "fluctuating_spending",
      "priority": "medium",
      "reasoning": "Your spending varies significantly day to day...",
      "potentialSavings": 75
    }
  ]
}
```

### Categorize Transaction
```
POST /ai/categorize
Authorization: Bearer TOKEN
Content-Type: application/json

{
  "description": "Pizza dinner at Mario's"
}

Response: 200
{
  "success": true,
  "data": {
    "suggestedCategory": "Food & Dining",
    "confidence": 0.95
  }
}
```

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please fill in all required fields"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Transaction not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Server Error"
}
```

---

## 📝 Request Examples

### cURL - Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### cURL - Add Transaction
```bash
curl -X POST http://localhost:5000/api/transactions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "expense",
    "amount": 50,
    "category": "Food & Dining",
    "description": "Lunch",
    "date": "2024-03-01"
  }'
```

### JavaScript - Fetch API
```javascript
// Login
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'john@example.com',
    password: 'password123'
  })
});
const data = await response.json();
```

### JavaScript - Axios (Used in Frontend)
```javascript
import axios from 'axios';

// Set token
const token = localStorage.getItem('token');
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Make request
const response = await axios.get('/transactions');
```

---

## 🔌 Query Parameters Reference

### Pagination
- `page=1` - Page number (default 1)
- `limit=10` - Items per page (default 10)

### Filtering (Transactions)
- `type=expense` - Filter by type (income/expense)
- `category=Food` - Filter by category
- `startDate=2024-03-01` - Start date (ISO format)
- `endDate=2024-03-31` - End date (ISO format)

### Filtering (Budgets)
- `month=03` - Month (01-12)
- `year=2024` - Year

### Predictions
- `months=3` - Number of months to analyze (default 3)

---

## ⏱️ Response Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

---

## 🧪 Testing with Postman

### Import Collection
1. Create new collection "Budget Tracker"
2. Add all endpoints above
3. Set `{{BASE_URL}}` = `http://localhost:5000/api`
4. Set `{{TOKEN}}` in Authorization tab

### Pre-request Script
```javascript
// Get token from login response
var token = pm.response.json().token;
pm.environment.set("token", token);
```

---

## 📊 Common Response Patterns

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* relevant data */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```

### List Response
```json
{
  "success": true,
  "count": 10,
  "total": 100,
  "page": 1,
  "pages": 10,
  "data": [ /* array of items */ ]
}
```

---

## 💡 Tips

1. **Always include token** in Authorization header for protected routes
2. **Use ISO format** for dates (YYYY-MM-DD)
3. **Check response status** before accessing data
4. **Handle errors gracefully** in frontend
5. **Test with Postman** before integrating in code

---

This reference covers all 22 API endpoints with examples and usage patterns!
