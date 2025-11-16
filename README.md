# University Admission Management System

A full-stack web application for managing university admissions built with React, Node.js, and MySQL. This system allows students to apply for programs, upload required documents, make payments, and track their application status. Administrators can manage applications, verify documents, process payments, and maintain the system.

## Tech Stack

- **Frontend:** React 18, Ant Design 5, React Router DOM, Axios
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT (JSON Web Tokens)
- **File Upload:** Multer
- **Password Hashing:** bcryptjs

## Project Structure

```
cloud-computing/
├── backend/                    # Node.js backend
│   ├── config/                # Database configuration
│   ├── middleware/            # Authentication middleware
│   ├── routes/                # API routes
│   │   ├── admins.js         # Admin management
│   │   ├── applications.js   # Application CRUD
│   │   ├── auth.js            # Authentication (login/register)
│   │   ├── departments.js     # Department CRUD
│   │   ├── documents.js      # Document upload/view
│   │   ├── faculties.js       # Faculty CRUD
│   │   ├── payments.js        # Payment management
│   │   ├── programs.js        # Program CRUD
│   │   ├── staff.js           # Staff management
│   │   └── users.js           # User management
│   ├── uploads/               # Uploaded documents
│   ├── server.js              # Express server
│   └── package.json
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   │   ├── Home.js       # Public home page
│   │   │   ├── Login.js      # Student login
│   │   │   ├── AdminLogin.js # Admin login
│   │   │   ├── Register.js   # Student registration
│   │   │   ├── UserDashboard.js # Student dashboard
│   │   │   ├── AdminDashboard.js # Admin dashboard
│   │   │   └── Programs.js   # Programs listing page
│   │   ├── services/         # API services
│   │   └── App.js            # Main app component
│   └── package.json
├── create_tables.txt          # Database schema
├── sample_data.sql            # Sample data for testing
└── README.md                  # This file
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### 1. Database Setup

```bash
# Create database
mysql -u root -p
CREATE DATABASE cloudcomputing_db;
USE cloudcomputing_db;

# Create tables
SOURCE create_tables.txt;

# Insert sample data (optional)
SOURCE sample_data.sql;
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file
# Add the following variables:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=cloudcomputing_db
# JWT_SECRET=your_secret_key_here

# Start server
npm run dev
# Server runs on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend
npm install

# Start development server
npm start
# Frontend runs on http://localhost:3000
```

## Default Credentials

### Admin Accounts
- Username: `admin_fcit`, Password: `admin123`
- Username: `admin_fet`, Password: `admin123`
- Username: `admin_fafb`, Password: `admin123`

### Student Accounts
- Username: `student1`, Password: `student123`
- Username: `student2`, Password: `student123`
- Username: `student3`, Password: `student123`

## Features

### Public Features
- **Home Page**: View available programs and service departments
- **Programs Page**: Browse all programs with filtering (by faculty, degree level, search)
- **User Registration**: Simple registration with username, email, and password
- **Student Login**: Secure login with JWT authentication
- **Admin Login**: Separate admin login page (accessible via `/admin/login`)

### Student Dashboard Features
- **Profile Management**: View and edit personal information
- **Document Upload**: Upload required documents (ID proof, transcript)
  - Documents must be uploaded before applying
  - Supported formats: PDF, images, Word documents
- **Application Management**:
  - View all applications and their status
  - Submit new applications (requires documents to be uploaded first)
  - Each application requires a separate payment
- **Payment System**:
  - Make payment for each application (RM 150.00)
  - Payment methods: Credit Card, Debit Card, Bank Transfer
  - View payment history and status
- **Application Tracking**: Track application status (pending, under_review, accepted, rejected)

### Admin Dashboard Features
- **Dashboard Overview**: Statistics for applications, users, payments, and revenue
- **Application Management**:
  - View only paid applications
  - Update application status
  - Add notes to applications
  - Delete applications
- **User Management**:
  - View all registered users
  - Delete users
- **Payment Management**:
  - View all payments
  - Check payment details
  - Delete payment records
- **Document Management**:
  - View all uploaded documents
  - View documents inline (PDFs, images)
  - Verify documents
  - Delete documents
- **Program Management**:
  - Create, read, update, and delete programs
  - Associate programs with faculties
  - Set degree levels (undergraduate, graduate, doctoral)
- **Faculty Management**:
  - Create, read, update, and delete faculties
  - Manage faculty information (dean, contact details, location)
- **Department Management**:
  - Create, read, update, and delete service departments
  - Manage department information (contact details, location, description)
- **Staff Management**:
  - Create, read, update, and delete staff members
  - Associate staff with faculties

## Database Schema

### Main Tables
- **users**: Student/applicant information
- **admins**: Administrator accounts
- **faculties**: Academic faculties (e.g., Faculty of Computing and IT)
- **departments**: Administrative/service departments (e.g., Admissions, Security)
- **programs**: Academic programs offered by faculties
- **applications**: Student applications for programs
- **payments**: Payment records (linked to applications)
- **documents**: Uploaded student documents
- **staff**: Teaching staff/faculty members

### Key Relationships
- Programs belong to Faculties
- Applications belong to Users and Programs
- Payments are linked to Users and Applications (one-to-one)
- Documents belong to Users
- Staff belong to Faculties
- Admins can be associated with Faculties

## API Endpoints

### Authentication
- `POST /api/auth/register` - Student registration
- `POST /api/auth/login` - Student login
- `POST /api/auth/admin/login` - Admin login

### Applications
- `GET /api/applications/my-applications` - Get user's applications (Student)
- `POST /api/applications` - Submit new application (Student)
- `GET /api/applications` - Get all applications (Admin)
- `PUT /api/applications/:id/status` - Update application status (Admin)
- `DELETE /api/applications/:id` - Delete application (Admin)

### Payments
- `POST /api/payments` - Create payment (Student)
- `GET /api/payments/my-payments` - Get user's payments (Student)
- `GET /api/payments` - Get all payments (Admin)
- `DELETE /api/payments/:id` - Delete payment (Admin)

### Documents
- `POST /api/documents` - Upload document (Student)
- `GET /api/documents/my-documents` - Get user's documents (Student)
- `GET /api/documents` - Get all documents (Admin)
- `GET /api/documents/view/:id` - View document (with token auth)
- `DELETE /api/documents/:id` - Delete document (Admin)

### Programs
- `GET /api/programs` - Get all active programs
- `POST /api/programs` - Create program (Admin)
- `PUT /api/programs/:id` - Update program (Admin)
- `DELETE /api/programs/:id` - Delete program (Admin)

### Faculties
- `GET /api/faculties` - Get all active faculties
- `POST /api/faculties` - Create faculty (Admin)
- `PUT /api/faculties/:id` - Update faculty (Admin)
- `DELETE /api/faculties/:id` - Delete faculty (Admin)

### Departments
- `GET /api/departments` - Get all active departments
- `POST /api/departments` - Create department (Admin)
- `PUT /api/departments/:id` - Update department (Admin)
- `DELETE /api/departments/:id` - Delete department (Admin)

### Staff
- `GET /api/staff` - Get all staff members
- `POST /api/staff` - Create staff member (Admin)
- `PUT /api/staff/:id` - Update staff member (Admin)
- `DELETE /api/staff/:id` - Delete staff member (Admin)

### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Delete user (Admin)

## Business Rules

1. **Document Prerequisites**: Students must upload ID proof and transcript before submitting an application.

2. **Payment Requirement**: Each application requires a separate payment (RM 150.00) after submission. Applications are only visible to admins after payment is completed.

3. **One-to-One Payment**: Each application has exactly one payment record. Payment must be made before admin review.

4. **Application Status Flow**: 
   - `pending` → `under_review` → `accepted` or `rejected`

5. **Soft Deletes**: Programs, faculties, and departments use soft deletes (is_active flag) to maintain data integrity.

6. **Currency**: All monetary values are in Malaysian Ringgit (RM).

## Security Features

- Password hashing using bcryptjs
- JWT-based authentication
- Role-based access control (Admin vs Student)
- Protected API routes with middleware
- File upload validation (type and size)
- Token-based document viewing for security

## File Upload

- **Location**: `backend/uploads/`
- **Supported Types**: PDF, images (JPG, PNG), Word documents
- **Size Limit**: Configurable via multer
- **Security**: Files are validated before upload

## Development

### Running in Development Mode

```bash
# Backend (with auto-reload)
cd backend
npm run dev

# Frontend (with hot-reload)
cd frontend
npm start
```

### Building for Production

```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm start
```

## Deployment to AWS

### Recommended Architecture:
- **Frontend**: S3 + CloudFront
- **Backend**: EC2 with Auto Scaling + Application Load Balancer
- **Database**: RDS MySQL (Multi-AZ for high availability)
- **Storage**: S3 for document storage
- **Caching**: ElastiCache (Redis) for session management
- **CDN**: CloudFront for static assets

### Deployment Steps:
1. Build frontend: `cd frontend && npm run build`
2. Upload `build/` folder to S3 bucket
3. Configure CloudFront distribution for S3
4. Deploy backend to EC2 or Elastic Beanstalk
5. Create RDS MySQL instance (Multi-AZ)
6. Configure environment variables on EC2
7. Set up Application Load Balancer
8. Configure security groups and IAM roles
9. Set up ElastiCache for Redis (optional)
10. Configure CloudWatch for monitoring

## Environment Variables

### Backend (.env)
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=cloudcomputing_db
JWT_SECRET=your_secret_key_here
PORT=5000
```

## Troubleshooting

### Common Issues

1. **Database Connection Error**: Check MySQL is running and credentials in `.env` are correct.
2. **Port Already in Use**: Change PORT in `.env` or kill the process using the port.
3. **CORS Errors**: Ensure backend CORS is configured to allow frontend origin.
4. **File Upload Fails**: Check `backend/uploads/` directory exists and has write permissions.
5. **JWT Token Expired**: Log out and log back in to get a new token.

## License

ISC

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and questions, please open an issue on the repository.
