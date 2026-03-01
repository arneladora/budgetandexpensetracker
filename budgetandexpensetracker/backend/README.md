# Budget and Expense Tracker - Backend

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Create .env file**
   ```bash
   cp .env.example .env
   ```
   Update the values in `.env` with your configuration.

3. **Start MongoDB**
   - Make sure MongoDB is running on your machine
   - Default URI: `mongodb://localhost:27017/budget-tracker`

4. **Run the Server**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-profile` - Update profile
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password/:token` - Reset password

### Transactions
- `POST /api/transactions` - Add transaction
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/:id` - Get single transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/summary/stats` - Get transaction summary

### Budgets
- `POST /api/budgets` - Set budget
- `GET /api/budgets` - Get all budgets
- `GET /api/budgets/:id` - Get single budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget
- `GET /api/budgets/check/status` - Check budget status
- `GET /api/budgets/alerts/list` - Get budget alerts

### AI Features
- `GET /api/ai/analysis` - Analyze spending patterns
- `GET /api/ai/predict` - Predict next month spending
- `GET /api/ai/recommendations` - Get recommendations
- `POST /api/ai/categorize` - Auto-categorize transaction

## Environment Variables

```
MONGODB_URI=mongodb://localhost:27017/budget-tracker
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
CORS_ORIGIN=http://localhost:3000
```

## Features

- User authentication with JWT
- Income and expense management
- Budget setting and tracking
- Budget alerts and notifications
- AI-powered expense categorization
- Spending pattern analysis
- Monthly expense prediction
- Personalized budget recommendations
