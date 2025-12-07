# Complaint Resolution Transparency Tracker

A full-stack web application for managing and tracking complaints with authentication and admin dashboard functionality.

## Features

- **User Authentication**: Sign up and login for both users and admins
- **Complaint Submission**: Users can submit complaints with categories and priorities
- **Admin Dashboard**: Real-time complaint tracking and management
- **Role-based Access**: Different views for users and admins
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing
- CORS enabled for frontend communication

### Frontend
- React 19 with Vite
- React Router for navigation
- Axios for API calls
- CSS3 with responsive design

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Git

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Complaint-Resolution-TransparencyTracker
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/config/` directory:
```env
# JWT
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRES_IN=90d
JWT_COOKIE_EXPIRES_IN=90

# Database
DATABASE=mongodb://127.0.0.1:27017/complaint-tracker
MONGODB_URI=mongodb://127.0.0.1:27017/complaint-tracker

# Environment
NODE_ENV=development
PORT=3001
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

The frontend is already configured to connect to the backend at `http://localhost:3001`.

Start the frontend development server:
```bash
npm run dev
```

## Usage

### 1. Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

### 2. Create Accounts
- Visit the signup page to create user or admin accounts
- Admin accounts can access the admin dashboard
- User accounts can submit complaints

### 3. Submit Complaints
- Login as a user
- Click "Submit Complaint" in the navigation
- Fill out the complaint form with title, description, category, and priority

### 4. Admin Dashboard
- Login as an admin
- Click "Admin Dashboard" in the navigation
- View real-time complaint statistics and manage complaints

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - User registration
- `POST /api/v1/auth/login` - User login

### Users
- `GET /api/v1/users/me` - Get current user profile
- `PATCH /api/v1/users/updateMe` - Update user profile
- `DELETE /api/v1/users/deleteMe` - Delete user account

### Complaints
- `GET /api/v1/complaints` - Get all complaints (filtered by user role)
- `POST /api/v1/complaints` - Create new complaint
- `GET /api/v1/complaints/:id` - Get specific complaint
- `PATCH /api/v1/complaints/:id` - Update complaint
- `DELETE /api/v1/complaints/:id` - Delete complaint

## Project Structure

```
Complaint-Resolution-TransparencyTracker/
├── backend/
│   ├── config/
│   │   ├── config.env
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── complaintController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── error.js
│   ├── models/
│   │   ├── User.js
│   │   └── Complaint.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── complaintRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   ├── appError.js
│   │   └── catchAsync.js
│   └── main.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ComplaintForm.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── layout/
│   │   │       └── ProtectedRoute.jsx
│   │   ├── AuthContext.jsx
│   │   ├── api/
│   │   │   └── api.js
│   │   └── App.jsx
│   ├── admin/
│   │   ├── Dashboard.jsx
│   │   └── Dashboard.css
│   └── package.json
└── README.md
```

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure MongoDB is running
   - Check the connection string in `config.env`

2. **CORS Errors**
   - Verify the frontend URL is included in CORS configuration
   - Check that both servers are running on correct ports

3. **Authentication Issues**
   - Clear browser localStorage
   - Check JWT secret configuration
   - Verify user role assignments

4. **Frontend Build Errors**
   - Clear node_modules and reinstall
   - Check for missing dependencies
   - Verify environment variables

## Development

### Adding New Features
1. Create new routes in the backend
2. Add corresponding controllers
3. Update frontend components
4. Test authentication and authorization

### Database Schema
- **Users**: name, email, password, role, timestamps
- **Complaints**: title, description, category, status, priority, createdBy, timestamps

## License

This project is licensed under the MIT License.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For support and questions, please open an issue in the repository.
