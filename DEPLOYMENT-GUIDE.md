# Smart Exit Monitoring System - Deployment Guide

## Overview
This guide will help you deploy your application to production using free/affordable hosting services.

---

## 🗄️ Step 1: Deploy MongoDB Database (MongoDB Atlas)

### 1.1 Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account
3. Create a new cluster (Free M0 tier)

### 1.2 Configure Database
1. **Create Database User:**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Username: `semsadmin` (or your choice)
   - Password: Generate a strong password
   - Database User Privileges: "Read and write to any database"
   - Click "Add User"

2. **Whitelist IP Addresses:**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

3. **Get Connection String:**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Example: `mongodb+srv://semsadmin:<password>@cluster0.xxxxx.mongodb.net/sems?retryWrites=true&w=majority`
   - Replace `<password>` with your actual password

---

## 🖥️ Step 2: Deploy Backend (Node.js/Express)

### Option A: Deploy to Render (Recommended - Free)

#### 2.1 Prepare Backend for Render
1. Create a `render.yaml` file (already created below)
2. Make sure your `package.json` has a start script

#### 2.2 Deploy to Render
1. Go to [Render](https://render.com) and sign up
2. Click "New +" → "Web Service"
3. Connect your GitHub repository (or upload code)
4. Configure:
   - **Name:** `sems-backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free

5. **Add Environment Variables:**
   Click "Environment" and add:
   ```
   MONGODB_URI=mongodb+srv://semsadmin:<password>@cluster0.xxxxx.mongodb.net/sems
   GMAIL_USER=semsentrep@gmail.com
   GMAIL_APP_PASSWORD=ubsl lydz xkmn fwke
   PORT=5000
   NODE_ENV=production
   ```

6. Click "Create Web Service"
7. Wait for deployment (5-10 minutes)
8. Copy your backend URL: `https://sems-backend.onrender.com`

---

### Option B: Deploy to Railway (Alternative - Free)

1. Go to [Railway](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will auto-detect Node.js
5. Add environment variables (same as above)
6. Deploy!

---

## 🌐 Step 3: Deploy Frontend (React)

### Option A: Deploy to Vercel (Recommended - Free)

#### 3.1 Update API URLs in React
First, update your React app to use the deployed backend URL:

Create a `.env.production` file in `my-react-app/`:
```
REACT_APP_API_URL=https://sems-backend.onrender.com
```

Update all API calls to use this environment variable (see instructions below).

#### 3.2 Deploy to Vercel
1. Go to [Vercel](https://vercel.com) and sign up
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset:** Create React App
   - **Root Directory:** `my-react-app`
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`

5. Add Environment Variable:
   ```
   REACT_APP_API_URL=https://sems-backend.onrender.com
   ```

6. Click "Deploy"
7. Your app will be live at: `https://your-app.vercel.app`

---

### Option B: Deploy to Netlify (Alternative - Free)

1. Go to [Netlify](https://www.netlify.com) and sign up
2. Drag and drop your `my-react-app/build` folder
3. Or connect GitHub repository
4. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `build`
   - **Base directory:** `my-react-app`

---

## 🔧 Step 4: Update Code for Production

### 4.1 Update Backend (server.js)

Replace hardcoded MongoDB connection:
```javascript
// OLD:
mongoose.connect('mongodb://localhost:27017/sems', {

// NEW:
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sems', {
```

Add PORT configuration:
```javascript
// OLD:
const PORT = 5000;

// NEW:
const PORT = process.env.PORT || 5000;
```

Update CORS for production:
```javascript
// Add after other imports
const cors = require('cors');

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
```

### 4.2 Update Frontend API Calls

Create `my-react-app/src/config.js`:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
export default API_URL;
```

Update all fetch calls:
```javascript
// OLD:
fetch('http://localhost:5000/students')

// NEW:
import API_URL from './config';
fetch(`${API_URL}/students`)
```

---

## 📋 Step 5: Pre-Deployment Checklist

- [ ] MongoDB Atlas cluster created and connection string obtained
- [ ] Backend deployed to Render/Railway
- [ ] Environment variables configured (MongoDB URI, Gmail credentials)
- [ ] Frontend updated with production API URL
- [ ] Frontend deployed to Vercel/Netlify
- [ ] Test all features:
  - [ ] Login (Admin, Teacher, Student)
  - [ ] Create accounts
  - [ ] Submit exit requests
  - [ ] Approve/decline requests
  - [ ] Email notifications working
  - [ ] Profile updates
  - [ ] Password reset

---

## 🔒 Security Recommendations

1. **Environment Variables:**
   - Never commit `.env` file to GitHub
   - Use platform environment variables instead

2. **Gmail App Password:**
   - Consider creating a dedicated Gmail account for production
   - Enable 2FA and generate app-specific password

3. **MongoDB:**
   - Use strong passwords
   - Restrict IP access if possible (not 0.0.0.0/0)

4. **HTTPS:**
   - Render, Vercel, and Netlify provide free SSL certificates

---

## 🐛 Troubleshooting

### Backend Issues:
- **Error: Cannot connect to MongoDB**
  - Check MongoDB Atlas connection string
  - Verify IP whitelist includes 0.0.0.0/0
  - Check username/password

- **Error: Port already in use**
  - Render/Railway handle ports automatically
  - Make sure you're using `process.env.PORT`

### Frontend Issues:
- **Error: Failed to fetch**
  - Check API_URL is correct
  - Verify CORS is configured on backend
  - Check browser console for errors

- **Error: 404 on refresh**
  - Add `_redirects` file to public folder:
    ```
    /*    /index.html   200
    ```

### Email Issues:
- **Emails not sending**
  - Verify Gmail credentials in environment variables
  - Check Gmail "Less secure app access" or use App Password
  - Check backend logs for email errors

---

## 📞 Support

If you encounter issues:
1. Check platform logs (Render/Vercel dashboard)
2. Check browser console for frontend errors
3. Verify all environment variables are set correctly
4. Test locally first before deploying

---

## 🎉 Success!

Once deployed, your app will be accessible at:
- **Frontend:** `https://your-app.vercel.app`
- **Backend:** `https://sems-backend.onrender.com`

Share these URLs with your users!
