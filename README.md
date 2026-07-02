# Restaurant Reservation Management System

A full-stack web application for managing restaurant reservations with role-based access control, built with React, Node.js, Express, and MongoDB.

## 🚀 Live Deployment

- **Frontend**: [Deployed Frontend URL] (To be deployed)
- **Backend**: [Deployed Backend URL] (To be deployed)
- **GitHub Repository**: [Repository URL] (To be created)

## 📋 Features

### Customer Functionality
- Register and login with JWT authentication
- Create table reservations for specific dates and time slots
- View personal reservation history
- Cancel own reservations
- Select tables based on capacity requirements

### Administrative Functionality
- View all reservations across the system
- Filter reservations by date
- Update any reservation (date, time slot, table, guests, status)
- Cancel any reservation
- Manage restaurant tables (add/delete)
- View table availability and capacity

### System Features
- Role-based access control (Customer vs Admin)
- Conflict prevention for double bookings
- Table capacity validation
- RESTful API design
- Secure JWT authentication
- Input validation and error handling
- Responsive user interface

## 🛠️ Technology Stack

### Frontend
- **React 18.2.0** - UI framework
- **React Router DOM 6.15.0** - Client-side routing
- **Axios 1.5.0** - HTTP client
- **CSS3** - Styling

### Backend
- **Node.js** - Runtime environment
- **Express 4.18.2** - Web framework
- **MongoDB** - Database
- **Mongoose 7.5.0** - ODM
- **JWT 9.0.2** - Authentication
- **bcryptjs 2.4.3** - Password hashing
- **CORS 2.8.5** - Cross-origin resource sharing

## 📁 Project Structure

```
restaurant-reservation-system/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema with role-based access
│   │   ├── Table.js         # Table schema with capacity
│   │   └── Reservation.js   # Reservation schema with conflict prevention
│   ├── routes/
│   │   ├── auth.js          # Authentication endpoints
│   │   ├── reservations.js  # Reservation management endpoints
│   │   └── tables.js        # Table management endpoints
│   ├── middleware/
│   │   ├── auth.js          # JWT authentication middleware
│   │   └── errorHandler.js  # Centralized error handling
│   ├── server.js            # Express server setup
│   ├── seed.js              # Database seeding script
│   ├── package.json
│   ├── .env                 # Environment variables
│   └── Procfile             # Deployment configuration
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.js    # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.js          # Login page
│   │   │   ├── Register.js       # Registration page
│   │   │   ├── CustomerDashboard.js  # Customer interface
│   │   │   └── AdminDashboard.js      # Admin interface
│   │   ├── App.js               # Main app component
│   │   ├── index.js             # Entry point
│   │   └── index.css            # Global styles
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── .env
└── README.md
```

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- Git

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the backend directory:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/restaurant-reservation
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

4. **Seed the database:**
   ```bash
   node seed.js
   ```
   This creates:
   - 8 tables with varying capacities (2, 4, 6, 8 guests)
   - Admin user: `admin@restaurant.com` / `admin123`
   - Customer user: `customer@restaurant.com` / `customer123`

5. **Start the backend server:**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

   The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the frontend directory:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the frontend development server:**
   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:3000`

## 🎯 Usage

### For Customers

1. **Register** a new account or login with existing credentials
2. **Navigate to "Create Reservation"** tab
3. **Select a date** from the date picker (must be today or future)
4. **Choose a time slot** from the available options
5. **Specify number of guests**
6. **Select a table** from the available tables (filtered by capacity)
7. **Click "Create Reservation"** to book the table
8. **View your reservations** in the "My Reservations" tab
9. **Cancel reservations** if needed

### For Administrators

1. **Login** with admin credentials
2. **View all reservations** in the Reservations tab
3. **Filter by date** using the date picker
4. **Edit any reservation** by clicking the Edit button
5. **Cancel reservations** as needed
6. **Manage tables** in the Manage Tables tab
7. **Add new tables** with specified number and capacity
8. **Delete tables** (only if no active reservations exist)

## 🔐 Authentication & Role-Based Access

### User Roles
- **Customer**: Can create, view, and cancel own reservations
- **Admin**: Full access to all reservations and table management

### Authentication Flow
1. User registers/logs in via `/api/auth/register` or `/api/auth/login`
2. Server returns a JWT token valid for 24 hours
3. Token is stored in localStorage and sent with each API request
4. Middleware validates token and extracts user information
5. Role-based middleware restricts access to admin endpoints

### Protected Routes
- Customer: `/api/reservations/my-reservations`, `/api/reservations` (POST, PATCH own)
- Admin: `/api/reservations/all`, `/api/reservations` (PATCH any), `/api/tables` (POST, PATCH, DELETE)

## 🧠 Reservation & Availability Logic

### Conflict Prevention
The system prevents double bookings through the following logic:

1. **Table Availability Check**: Before creating a reservation, the system queries the database for existing reservations with the same:
   - Table ID
   - Date
   - Time slot
   - Status: 'confirmed'

2. **Capacity Validation**: Ensures the selected table can accommodate the requested number of guests

3. **Atomic Operations**: Database queries and inserts are performed sequentially to prevent race conditions

### Time Slots
The restaurant operates with fixed 2-hour time slots:
- 10:00-12:00
- 12:00-14:00
- 14:00-16:00
- 16:00-18:00
- 18:00-20:00
- 20:00-22:00

### Availability Query
The system provides an endpoint to query available tables for a specific date, time slot, and party size:
```
GET /api/tables/available?date=2024-01-15&timeSlot=12:00-14:00&numberOfGuests=4
```

## 📊 Data Modeling

### User Schema
```javascript
{
  username: String (required, unique),
  email: String (required, unique, lowercase),
  password: String (required, hashed),
  role: String (enum: ['customer', 'admin'], default: 'customer'),
  timestamps: true
}
```

### Table Schema
```javascript
{
  tableNumber: Number (required, unique),
  capacity: Number (required, min: 1),
  isAvailable: Boolean (default: true),
  timestamps: true
}
```

### Reservation Schema
```javascript
{
  user: ObjectId (ref: 'User', required),
  table: ObjectId (ref: 'Table', required),
  date: Date (required),
  timeSlot: String (enum: predefined slots, required),
  numberOfGuests: Number (required, min: 1),
  status: String (enum: ['confirmed', 'cancelled'], default: 'confirmed'),
  timestamps: true
}
```

### Database Indexes
- Compound index on `(date, timeSlot, table)` for efficient conflict detection
- Index on `user` for fast user-specific queries
- Index on `date` for date-based filtering

## ⚠️ Assumptions Made

1. **Single Restaurant**: The system is designed for a single restaurant location
2. **Fixed Time Slots**: Time slots are predefined and cannot be customized
3. **No Real-time Updates**: Availability is checked at request time, not in real-time
4. **No Payment System**: Reservations do not require payment confirmation
5. **No Email Notifications**: Users are not notified via email about reservations
6. **24-hour Token Expiry**: JWT tokens expire after 24 hours for security
7. **Table Capacity**: Tables cannot be combined to accommodate larger parties
8. **Same-day Reservations**: Users can make reservations for the current day

## 🚧 Known Limitations

1. **No Real-time Availability**: Multiple users could theoretically book the same table simultaneously before the database updates
2. **No Waitlist**: If no tables are available, users cannot join a waitlist
3. **No Recurring Reservations**: Users cannot set up recurring reservations
4. **Limited Admin Analytics**: No dashboard for reservation statistics or revenue tracking
5. **No User Profile Management**: Users cannot update their profile information after registration
6. **No Password Reset**: Forgot password functionality is not implemented
7. **Basic UI Design**: The interface is functional but not visually polished
8. **No Mobile App**: Only web interface is available

## 💡 Areas for Improvement with Additional Time

1. **Real-time Updates**: Implement WebSocket or Server-Sent Events for real-time availability
2. **Advanced Analytics**: Add dashboard with reservation statistics, peak hours, and revenue tracking
3. **Email Notifications**: Send confirmation emails and reminders
4. **Waitlist System**: Allow users to join waitlists for fully booked slots
5. **Recurring Reservations**: Enable customers to set up recurring reservations
6. **Payment Integration**: Add payment processing for reservation deposits
7. **User Profile Management**: Allow users to update their information and change passwords
8. **Password Reset**: Implement forgot password functionality
9. **Enhanced UI/UX**: Improve visual design with modern components and animations
10. **Mobile Optimization**: Create a responsive mobile-first design
11. **Multi-location Support**: Extend system to support multiple restaurant locations
12. **Table Combination**: Allow combining adjacent tables for larger parties
13. **Review System**: Add customer reviews and ratings
14. **Admin Role Management**: Allow creation of multiple admin accounts with different permissions
15. **Audit Logs**: Track all changes to reservations for accountability

## 🔒 Security Considerations

- Passwords are hashed using bcryptjs before storage
- JWT tokens are used for stateless authentication
- Environment variables store sensitive configuration
- Role-based middleware protects admin endpoints
- Input validation on all API endpoints
- CORS configured for cross-origin requests
- No sensitive data exposed in error messages

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tables
- `GET /api/tables` - Get all tables
- `GET /api/tables/available` - Get available tables for date/time
- `POST /api/tables` - Create table (Admin only)
- `PATCH /api/tables/:id` - Update table (Admin only)
- `DELETE /api/tables/:id` - Delete table (Admin only)

### Reservations
- `POST /api/reservations` - Create reservation (Customer)
- `GET /api/reservations/my-reservations` - Get user's reservations (Customer)
- `PATCH /api/reservations/:id/cancel` - Cancel own reservation (Customer)
- `GET /api/reservations/all` - Get all reservations (Admin)
- `PATCH /api/reservations/:id` - Update any reservation (Admin)
- `PATCH /api/reservations/:id/cancel-admin` - Cancel any reservation (Admin)

## 🧪 Testing

The application can be tested manually using the seeded accounts:

**Admin Account:**
- Email: admin@restaurant.com
- Password: admin123

**Customer Account:**
- Email: customer@restaurant.com
- Password: customer123

## 📄 License

This project is created for educational purposes.

## 👤 Author

Developed as a full-stack assignment demonstrating proficiency in:
- RESTful API design
- Database modeling
- Role-based access control
- Frontend-backend integration
- Deployment and DevOps practices
