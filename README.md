# Store Rating Platform

A full-stack web application that allows users to submit ratings for stores registered on the platform. Built with Express.js, MySQL, and React.

## Features

### System Administrator
- Dashboard with statistics (total users, stores, ratings)
- Add new stores, normal users, and admin users
- View and manage all users and stores
- Apply filters and sorting on all listings
- Full CRUD operations for users and stores

### Normal User
- User registration and login
- View all registered stores
- Search stores by name and address
- Submit ratings (1-5 stars) for stores
- Modify existing ratings
- Update password

### Store Owner
- Dashboard with store statistics
- View users who rated their stores
- See average ratings and analytics
- Export store data to CSV

## Tech Stack

### Backend
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT with bcrypt
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate Limiting

### Frontend
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

## Prerequisites

- Node.js (v16 or higher)
- XAMPP (for MySQL database) - [Download here](https://www.apachefriends.org/)
- npm or yarn

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd store-rating-platform
```

### 2. Install dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
npm run install-client
```

### 3. Database Setup with XAMPP

1. **Start XAMPP**:
   - Open XAMPP Control Panel
   - Start the **MySQL** service
   - Click **Admin** button next to MySQL (opens phpMyAdmin)

2. **Create Database**:
   - In phpMyAdmin, click **New** on the left sidebar
   - Enter database name: `store_rating_platform`
   - Click **Create**

3. **Copy environment file**:
```bash
cp env.example .env
```

4. **Update `.env` with XAMPP settings**:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=store_rating_platform
DB_PORT=3306
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

5. **Initialize Database Tables**:
```bash
npm run setup-db
```

### 4. Start the application

#### Development Mode
```bash
# Start backend (runs on port 5000)
npm run dev

# Start frontend (runs on port 3000)
npm run client
```

#### Production Mode
```bash
# Build frontend
npm run build

# Start production server
npm start
```

## Default Admin Account

The system automatically creates a default admin user:
- **Email**: admin@system.com
- **Password**: admin123

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `PUT /api/auth/password` - Update password
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/logout` - Logout

### Admin Routes
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/stores` - Get all stores
- `POST /api/admin/stores` - Create store
- `PUT /api/admin/stores/:id` - Update store
- `DELETE /api/admin/stores/:id` - Delete store

### Store Routes
- `GET /api/stores` - Get all stores
- `GET /api/stores/:id` - Get store details
- `GET /api/stores/user/ratings` - Get user's store ratings
- `POST /api/stores/:id/rate` - Submit rating
- `GET /api/stores/:id/user-rating` - Get user's rating for store
- `DELETE /api/stores/:id/rate` - Remove rating

### Store Owner Routes
- `GET /api/store-owner/dashboard` - Store owner dashboard
- `GET /api/store-owner/my-stores` - Get owned stores
- `GET /api/store-owner/stores/:storeId` - Get store details
- `GET /api/store-owner/stores/:storeId/raters` - Get store raters
- `GET /api/store-owner/stores/:storeId/analytics` - Get store analytics
- `GET /api/store-owner/stores/:storeId/export` - Export store data

## Database Schema

### Users Table
- `id` - Primary key
- `name` - User name (20-60 characters)
- `email` - Unique email address
- `password` - Hashed password (8-16 characters, uppercase + special char)
- `address` - User address (max 400 characters)
- `role` - User role (system_admin, normal_user, store_owner)
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Stores Table
- `id` - Primary key
- `name` - Store name
- `email` - Store email
- `address` - Store address
- `owner_id` - Foreign key to users table
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Ratings Table
- `id` - Primary key
- `user_id` - Foreign key to users table
- `store_id` - Foreign key to stores table
- `rating` - Rating value (1-5)
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

## Form Validations

### User Registration/Update
- **Name**: 20-60 characters
- **Email**: Valid email format
- **Address**: Max 400 characters
- **Password**: 8-16 characters, must include uppercase letter and special character

### Store Creation/Update
- **Name**: Required
- **Email**: Valid email format, unique
- **Address**: Max 400 characters
- **Owner ID**: Must be a valid user with store_owner role

### Rating Submission
- **Rating**: Integer between 1-5

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Rate limiting
- Helmet security headers
- SQL injection prevention with parameterized queries

## Project Structure

```
store-rating-platform/
├── client/                 # React frontend
│   ├── public/            # Static files
│   ├── src/               # Source code
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   ├── package.json       # Frontend dependencies
│   └── tailwind.config.js # Tailwind configuration
├── config/                # Database configuration
├── database/              # Database schema
├── middleware/            # Express middleware
├── routes/                # API routes
├── server.js              # Main server file
├── package.json           # Backend dependencies
└── README.md              # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
