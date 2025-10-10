# 🎓 Smart Exit Monitoring System (SEMS)

A comprehensive web-based system for managing student exit requests at Consolatrix College of Toledo City.

## 📋 Features

### For Students
- Submit exit requests with reason and time
- View request status (pending/approved/declined)
- Update profile information
- Upload profile picture
- Receive email notifications

### For Teachers
- View assigned students
- Approve or decline exit requests
- Manage profile information
- Receive email notifications for new requests
- View dashboard with statistics

### For Administrators
- Manage all students and teachers
- Create new accounts
- View all exit requests
- Approve/decline requests (dual approval system)
- Access comprehensive dashboard
- Monitor system activity

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** for database
- **Mongoose** for ODM
- **Nodemailer** for email notifications
- **Bcrypt** for password hashing
- **JWT** for authentication
- **Multer** for file uploads

### Frontend
- **React.js** for UI
- **React Router** for navigation
- **CSS** for styling

## 📁 Project Structure

```
Smart Exit Monitoring System/
├── my-backend/
│   ├── server.js              # Main server file
│   ├── emailConfig.js         # Email notification system
│   ├── package.json           # Backend dependencies
│   ├── .env                   # Environment variables (not in Git)
│   └── uploads/               # Profile pictures storage
│
├── my-react-app/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── assets/            # Images and CSS
│   │   ├── config.js          # API configuration
│   │   └── App.jsx            # Main app component
│   ├── public/                # Static files
│   └── package.json           # Frontend dependencies
│
├── DEPLOYMENT-GUIDE.md        # Detailed deployment instructions
├── DEPLOYMENT-CHECKLIST.md    # Step-by-step checklist
└── README.md                  # This file
```

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Gmail account with App Password

### Backend Setup
```bash
cd my-backend
npm install
```

Create `.env` file:
```
MONGODB_URI=mongodb://localhost:27017/sems
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
PORT=5000
```

Start backend:
```bash
node server.js
```

### Frontend Setup
```bash
cd my-react-app
npm install
npm start
```

The app will open at `http://localhost:3000`

## 🌐 Deployment

See [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md) for detailed deployment instructions.

**Quick Deployment:**
1. Deploy MongoDB to MongoDB Atlas
2. Deploy backend to Render
3. Deploy frontend to Vercel

## 📧 Email Notifications

The system sends emails for:
- New account creation (welcome emails)
- Exit request submissions
- Exit request approvals/declines
- Profile updates
- Password resets

**Email Sender:** semsentrep@gmail.com

## 🔐 Default Accounts

### Admin
- Username: `admin`
- Password: (set during initial setup)

### Test Accounts
Create accounts through the admin panel.

## 🎨 User Roles

1. **Admin**
   - Full system access
   - Manage all users
   - Approve/decline all requests

2. **Teacher**
   - View assigned students
   - Approve/decline exit requests for their students
   - Manage own profile

3. **Student**
   - Submit exit requests
   - View request status
   - Manage own profile

## 📱 Supported Departments

### College
- BSIT (BS Information Technology)
- EDUC (Education)
- ENTREP (Entrepreneurship)
- BSHM (BS Hospitality Management)

### High School
- STEM
- HUMSS
- TVL
- ABM

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```
MONGODB_URI=your_mongodb_connection_string
GMAIL_USER=your_gmail_address
GMAIL_APP_PASSWORD=your_gmail_app_password
PORT=5000
NODE_ENV=production
```

**Frontend (.env.production):**
```
REACT_APP_API_URL=your_backend_url
```

## 🐛 Troubleshooting

### Common Issues

**Cannot connect to MongoDB:**
- Check MongoDB is running
- Verify connection string
- Check network access in MongoDB Atlas

**Emails not sending:**
- Verify Gmail credentials
- Check Gmail App Password
- Enable "Less secure app access" or use App Password

**CORS errors:**
- Verify backend CORS configuration
- Check API URL in frontend config

## 📄 License

This project is developed for Consolatrix College of Toledo City.

## 👥 Support

For issues or questions:
1. Check the DEPLOYMENT-GUIDE.md
2. Review error logs in browser console
3. Check backend server logs
4. Verify environment variables

## 🎉 Credits

Developed for the Smart Exit Monitoring System of Consolatrix College of Toledo City.

---

**Version:** 1.0.0  
**Last Updated:** January 2025
