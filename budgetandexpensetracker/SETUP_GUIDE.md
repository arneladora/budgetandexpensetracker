# Budget and Expense Tracker - Complete Setup Guide

## 📋 Prerequisites

Before starting, ensure you have:
- Node.js (v14+) installed
- MongoDB (v4+) installed and running
- Git installed
- npm or yarn package manager
- A code editor (VS Code recommended)

**Verify installations:**
```bash
node --version      # Should be v14 or higher
npm --version       # Should be npm v6 or higher
mongod --version    # Should show MongoDB version
```

---

## 🔧 Step-by-Step Setup

### Step 1: Clone/Setup Project

```bash
# Navigate to the project directory
cd /Users/dev3/budgetandexpensetracker

# You should see:
# - backend/
# - frontend/
# - README.md
```

---

### Step 2: Setup Backend

#### 2.1 Navigate to Backend
```bash
cd backend
```

#### 2.2 Install Dependencies
```bash
npm install
```

This will install:
- express (web framework)
- mongoose (MongoDB ODM)
- bcryptjs (password hashing)
- jsonwebtoken (JWT auth)
- dotenv (environment variables)
- cors (cross-origin requests)
- nodemailer (email sending)
- and other dependencies

#### 2.3 Create .env File
```bash
cp .env.example .env
```

#### 2.4 Configure MongoDB

**Option A: Local MongoDB**
- Start MongoDB: `mongod`
- .env setting: `MONGODB_URI=mongodb://localhost:27017/budget-tracker`

**Option B: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster
4. Get connection string
5. Update .env: `MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/budget-tracker`

#### 2.5 Configure Email (Optional)

For password reset functionality:
1. Enable "Less secure apps" on Google Account or use App Password
2. Update .env:
   ```
   EMAIL_SERVICE=gmail
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   ```

#### 2.6 Start Backend Server
```bash
# Start with auto-reload (recommended for development)
npm run dev

# Or start normally
npm start
```

**Expected output:**
```
MongoDB connected successfully
Server running on port 5000
```

✅ **Backend is ready at `http://localhost:5000`**

---

### Step 3: Setup Frontend

#### 3.1 Navigate to Frontend (New Terminal)
```bash
cd frontend
```

#### 3.2 Install Dependencies
```bash
npm install
```

This will install:
- react (UI library)
- react-router-dom (routing)
- axios (HTTP client)
- recharts (charts library)
- react-icons (icon library)
- tailwindcss (styling framework)
- and other dependencies

#### 3.3 Create .env File
```bash
cp .env.example .env
```

The default is already configured correctly:
```
REACT_APP_API_URL=http://localhost:5000/api
```

#### 3.4 Start Frontend Server
```bash
npm start
```

**Expected output:**
```
Compiled successfully!
Local: http://localhost:3000
```

Browser will automatically open the app at `http://localhost:3000`

✅ **Frontend is ready at `http://localhost:3000`**

---

## 🧪 Testing the Application

### 1. Register a New Account
1. Click "Don't have an account? Register here"
2. Fill in:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Password: password123
   - Confirm Password: password123
3. Click "Create Account"

### 2. Add Sample Transactions
1. Click "Add Transaction"
2. Fill in:
   - Type: Expense
   - Amount: $50
   - Category: Food & Dining
   - Description: Lunch at restaurant
3. Click "Add Transaction"

### 3. Create a Budget
1. Go to "Budgets"
2. Click "Set Budget"
3. Fill in:
   - Category: Food & Dining
   - Budget Limit: $200
   - Alert Threshold: 80%
4. Click "Set Budget"

### 4. View Analytics
1. Click "Analytics"
2. View spending breakdown
3. Check AI predictions
4. Review recommendations

---

## 🔐 Default Test Credentials

You can use these to test login functionality:
- **Email**: test@example.com (after registration)
- **Password**: password123

---

## 📱 API Testing with Postman

### Import API Collection

1. Open Postman
2. Create new collection "Budget Tracker"
3. Add requests for endpoints:

### Authentication
```
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me (requires token in header)
```

### Example Header (for protected routes)
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

---

## 🚨 Common Issues & Solutions

### Issue 1: MongoDB Connection Error
**Error**: `MongoDB connection error`
**Solution**: 
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in .env
- Verify database URL is correct

### Issue 2: CORS Error in Frontend
**Error**: `Access to XMLHttpRequest has been blocked by CORS policy`
**Solution**:
- Ensure backend is running on port 5000
- Check CORS_ORIGIN in backend .env is `http://localhost:3000`

### Issue 3: Port Already in Use
**Error**: `Error: listen EADDRINUSE :::5000`
**Solution**:
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change PORT in .env
PORT=5001
```

### Issue 4: npm modules not found
**Error**: `Cannot find module 'express'`
**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue 5: React component errors
**Error**: `Tailing error`
**Solution**:
- Check browser console (F12)
- Ensure backend API is running
- Clear browser cache

---

## 📊 Architecture Overview

```
User Browser                 Backend Server            Database
    |                            |                        |
    |---Register/Login---------->|                        |
    |<-------JWT Token-----------|                        |
    |                            |---Save User----------->|
    |---Add Transaction--------->|                        |
    |                            |---Save Transaction---->|
    |---Get Analytics---------->|                        |
    |                            |---Query Data--------->|
    |<-------Analytics JSON------|                        |
    |<-------Render Charts-------|                        |
```

---

## 🎯 Feature Walkthrough

### Dashboard
- View total income/expense
- See recent transactions
- Check budget remaining
- Get quick action buttons

### Transactions
- Add new transactions
- Filter by type/category/date
- AI-powered category suggestion
- View transaction history
- Delete transactions

### Budgets
- Set monthly budgets
- Track spending progress
- Visual progress bars
- Alert thresholds
- Overview by month

### Analytics
- Pie chart: Spending by category
- Bar chart: Forecasted spending
- Line chart: Historical trend
- AI recommendations
- Spending statistics

### User Care
- Profile settings
- Budget preferences
- Notification settings
- Password management

---

## 🔄 Development Workflow

### Making Backend Changes
1. Edit file in `backend/`
2. Server will auto-reload (if using `npm run dev`)
3. Test in Postman or frontend
4. Check browser console for errors

### Making Frontend Changes
1. Edit file in `frontend/src/`
2. Browser will auto-refresh
3. Check browser console (F12) for errors
4. Hot module replacement works

---

## 📚 API Response Examples

### Login Success
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  }
}
```

### Add Transaction
```json
{
  "success": true,
  "message": "Transaction added successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "type": "expense",
    "amount": 50,
    "category": "Food & Dining",
    "date": "2024-03-01T10:30:00Z"
  }
}
```

---

## 🚀 Production Deployment

### Backend (Heroku)
```bash
# Create Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set MONGODB_URI=your_mongodb_url
heroku config:set JWT_SECRET=your_secret

# Deploy
git push heroku main
```

### Frontend (Vercel)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

---

## 📖 Useful Resources

- [Express.js Docs](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [MongoDB Docs](https://docs.mongodb.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)

---

## ✅ Verification Checklist

- [ ] Node.js installed and working
- [ ] MongoDB running
- [ ] Backend dependencies installed
- [ ] Backend .env configured
- [ ] Backend server running on port 5000
- [ ] Frontend dependencies installed
- [ ] Frontend .env configured
- [ ] Frontend running on port 3000
- [ ] Can register new account
- [ ] Can login
- [ ] Can add transaction
- [ ] Can set budget
- [ ] Can view analytics
- [ ] AI categorization works

---

## 🎓 Next Steps

1. **Explore the Code**: Review the structure and understand the flow
2. **Add Features**: Try extending with new features
3. **Customize Styling**: Modify Tailwind CSS configuration
4. **Deploy**: Take it to production
5. **Learn**: Study the AI/ML implementation

---

## 💡 Tips for Success

1. **Keep terminals open**: One for backend, one for frontend
2. **Check console**: Use browser developer tools (F12)
3. **Read errors**: Error messages are helpful
4. **Start simple**: Test basic features before complex ones
5. **Document changes**: Keep track of modifications

---

**You're all set! Happy budgeting! 💰**

For detailed information about each component, see the individual README files:
- `backend/README.md` - Backend documentation
- `frontend/README.md` - Frontend documentation
