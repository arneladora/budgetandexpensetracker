# Budget and Expense Tracker - Frontend

A modern React application for tracking budgets and expenses with AI-powered insights.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Create .env file**
   ```bash
   cp .env.example .env
   ```

3. **Start the Development Server**
   ```bash
   npm start
   ```

   The app will open at `http://localhost:3000`

## Features

- 🔐 Secure user authentication with JWT
- 💰 Income and expense tracking
- 📊 Beautiful charts and visualizations
- 🤖 AI-powered expense categorization
- 📈 Spending pattern analysis
- 🎯 Budget management with alerts
- 💡 Personalized recommendations
- 📱 Responsive design

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Header.js
│   │   └── Sidebar.js
│   ├── context/
│   │   ├── AuthContext.js
│   │   ├── TransactionContext.js
│   │   └── BudgetContext.js
│   ├── pages/
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── Dashboard.js
│   │   ├── Transactions.js
│   │   ├── AddTransaction.js
│   │   ├── Budgets.js
│   │   ├── SetBudget.js
│   │   ├── Analytics.js
│   │   ├── Profile.js
│   │   ├── ForgotPassword.js
│   │   └── ResetPassword.js
│   ├── utils/
│   │   └── api.js
│   ├── App.js
│   ├── index.js
│   └── index.css
├── package.json
└── .env.example
```

## Environment Variables

```
REACT_APP_API_URL=http://localhost:5000/api
```

## Available Scripts

- `npm start` - Run development server
- `npm build` - Build for production
- `npm test` - Run tests

## Technologies Used

- React 18
- React Router v6
- Axios
- Tailwind CSS
- Recharts for visualizations

## API Integration

The app connects to the backend API running on `http://localhost:5000`. Make sure the backend server is running before starting the frontend.

## Authentication

- Users can register and login
- JWT tokens are stored in localStorage
- Tokens are automatically added to API requests
- Automatic logout on token expiration

## Features Implemented

### Authentication & Account
- User Registration
- Login/Logout
- Password Reset
- Profile Management
- Settings

### Transaction Management
- Add income/expense transactions
- Edit/Delete transactions
- Filter by type, category, date range
- AI-powered category suggestions
- Transaction history

### Budget Control
- Set monthly budgets by category
- Track spending
- Visual progress indicators
- Budget alerts and notifications
- Customizable alert thresholds

### Analytics & AI
- Spending pattern analysis
- Category-wise breakdown
- Monthly predictions
- Spending trend detection
- Personalized recommendations
- Historical data visualization
