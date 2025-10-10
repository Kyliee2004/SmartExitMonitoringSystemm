# 🚀 Deployment Checklist

## Pre-Deployment
- [x] All test files removed (71 files deleted)
- [x] Backend configured for production (MongoDB URI, PORT)
- [x] Frontend config file created (`src/config.js`)
- [x] `.gitignore` files created
- [ ] Code pushed to GitHub repository

## MongoDB Atlas Setup
- [ ] MongoDB Atlas account created
- [ ] Free cluster created (M0 tier)
- [ ] Database user created with password
- [ ] IP whitelist configured (0.0.0.0/0 for now)
- [ ] Connection string copied
- [ ] Connection string format: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/sems`

## Backend Deployment (Render)
- [ ] Render account created
- [ ] New Web Service created
- [ ] GitHub repository connected
- [ ] Build command set: `npm install`
- [ ] Start command set: `node server.js`
- [ ] Environment variables added:
  - [ ] `MONGODB_URI` = (your MongoDB Atlas connection string)
  - [ ] `GMAIL_USER` = semsentrep@gmail.com
  - [ ] `GMAIL_APP_PASSWORD` = ubsl lydz xkmn fwke
  - [ ] `PORT` = 5000
  - [ ] `NODE_ENV` = production
- [ ] Service deployed successfully
- [ ] Backend URL copied: `https://__________.onrender.com`

## Frontend Deployment (Vercel)
- [ ] Update `.env.production` with backend URL
- [ ] Vercel account created
- [ ] New project created
- [ ] GitHub repository connected
- [ ] Root directory set to: `my-react-app`
- [ ] Build command: `npm run build`
- [ ] Output directory: `build`
- [ ] Environment variable added:
  - [ ] `REACT_APP_API_URL` = (your backend URL)
- [ ] Deployed successfully
- [ ] Frontend URL: `https://__________.vercel.app`

## Testing After Deployment
- [ ] **Admin Login**
  - [ ] Can login with admin credentials
  - [ ] Dashboard loads correctly
  - [ ] Can view students list
  - [ ] Can view teachers list
  - [ ] Can view exit requests

- [ ] **Teacher Features**
  - [ ] Can login with teacher account
  - [ ] Dashboard loads correctly
  - [ ] Can view assigned students
  - [ ] Can approve/decline exit requests
  - [ ] Profile page works
  - [ ] Can update profile information
  - [ ] Receives email notifications

- [ ] **Student Features**
  - [ ] Can login with student account
  - [ ] Dashboard loads correctly
  - [ ] Can submit exit request
  - [ ] Can view request status
  - [ ] Profile page works
  - [ ] Can update profile information
  - [ ] Receives email notifications

- [ ] **Account Creation**
  - [ ] Admin can create new student accounts
  - [ ] Admin can create new teacher accounts
  - [ ] Welcome emails are sent
  - [ ] New accounts can login

- [ ] **Email Notifications**
  - [ ] Exit request notifications sent to teachers
  - [ ] Exit request notifications sent to admin
  - [ ] Welcome emails sent for new accounts
  - [ ] Update notifications sent when profiles change
  - [ ] Password reset emails work

- [ ] **Profile Pictures**
  - [ ] Can upload profile pictures
  - [ ] Pictures display correctly
  - [ ] Pictures persist after refresh

## Post-Deployment
- [ ] Share frontend URL with users
- [ ] Document admin credentials securely
- [ ] Monitor Render logs for errors
- [ ] Monitor Vercel logs for errors
- [ ] Set up MongoDB Atlas alerts
- [ ] Consider upgrading to paid plans if needed

## Troubleshooting
If something doesn't work:
1. Check Render logs (Backend)
2. Check Vercel logs (Frontend)
3. Check browser console (Frontend errors)
4. Verify all environment variables are set
5. Test MongoDB connection string locally first
6. Verify CORS is configured correctly

## URLs to Save
- **Frontend:** https://__________.vercel.app
- **Backend:** https://__________.onrender.com
- **MongoDB:** https://cloud.mongodb.com
- **Render Dashboard:** https://dashboard.render.com
- **Vercel Dashboard:** https://vercel.com/dashboard

## Security Notes
- ⚠️ Never commit `.env` file to GitHub
- ⚠️ Use strong passwords for MongoDB
- ⚠️ Consider creating dedicated Gmail account for production
- ⚠️ Enable 2FA on all accounts
- ⚠️ Regularly backup MongoDB database
- ⚠️ Monitor for suspicious activity

---

**Need Help?** Refer to `DEPLOYMENT-GUIDE.md` for detailed instructions.
