# Patient Portal Backend

A comprehensive Node.js/Express backend for a patient portal application with MongoDB integration, JWT authentication, and full CRUD operations for lab test bookings.

## Features

- **Patient Authentication**: JWT-based authentication with registration and login
- **Lab Test Catalog**: Complete lab test management with categories and search
- **Booking System**: Full booking lifecycle with status tracking
- **Report Generation**: PDF report generation for completed tests
- **Data Validation**: Comprehensive input validation using express-validator
- **Security**: Helmet, CORS, rate limiting, and secure headers
- **Error Handling**: Centralized error handling with detailed error messages
- **MongoDB Integration**: Robust data persistence with Mongoose ODM

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: bcryptjs, helmet, cors
- **PDF Generation**: PDFKit
- **Logging**: Morgan

## Project Structure

```
server/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js     # Authentication logic
│   ├── labTestController.js  # Lab test operations
│   └── bookingController.js  # Booking operations
├── middleware/
│   ├── auth.js              # JWT authentication
│   └── validation.js        # Request validation
├── models/
│   ├── Patient.js           # Patient schema
│   ├── LabTest.js           # Lab test schema
│   └── Booking.js           # Booking schema
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── labTests.js          # Lab test routes
│   └── bookings.js          # Booking routes
├── scripts/
│   └── seedData.js          # Database seeding
├── server.js                # Main server file
├── package.json             # Dependencies
└── env.example              # Environment variables template
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository and navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/patient-portal
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Start MongoDB** (if using local instance)
   ```bash
   mongod
   ```

5. **Seed the database with sample data**
   ```bash
   npm run seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new patient |
| POST | `/api/auth/login` | Patient login |
| GET | `/api/auth/profile` | Get patient profile |
| PUT | `/api/auth/profile` | Update patient profile |
| PUT | `/api/auth/change-password` | Change password |

### Lab Tests

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/lab-tests` | Get all available tests |
| GET | `/api/lab-tests/:id` | Get test by ID |
| GET | `/api/lab-tests/categories/all` | Get test categories |
| GET | `/api/lab-tests/popular/list` | Get popular tests |
| GET | `/api/lab-tests/search/query` | Search tests |

### Bookings

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create new booking |
| GET | `/api/bookings/history` | Get booking history |
| GET | `/api/bookings/upcoming` | Get upcoming bookings |
| GET | `/api/bookings/:id` | Get booking by ID |
| PUT | `/api/bookings/:id/cancel` | Cancel booking |
| GET | `/api/bookings/:id/report` | Download test report |

## Data Models

### Patient
- Personal information (name, email, phone, DOB, gender)
- Address and emergency contact
- Medical history
- Authentication credentials

### Lab Test
- Test details (name, code, category, description)
- Pricing and availability
- Preparation instructions
- Turnaround time and specimen type

### Booking
- Links patient and lab test
- Scheduling information
- Payment status
- Test results and reports

## Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Register/Login**: Returns a JWT token
2. **Protected Routes**: Include `Authorization: Bearer <token>` header
3. **Token Expiration**: Configurable via `JWT_EXPIRES_IN`

## Validation

All endpoints include comprehensive validation:

- **Input Validation**: Using express-validator
- **Data Sanitization**: Automatic trimming and normalization
- **Custom Validation**: Business logic validation
- **Error Responses**: Detailed error messages with field names

## Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Security**: Configurable expiration and secret
- **CORS Protection**: Configurable origins
- **Rate Limiting**: Prevents abuse
- **Helmet**: Security headers
- **Input Sanitization**: Prevents injection attacks

## Error Handling

Centralized error handling with:

- **MongoDB Errors**: Duplicate key, validation errors
- **JWT Errors**: Invalid/expired tokens
- **Validation Errors**: Detailed field-level errors
- **Generic Errors**: Safe error messages in production

## Development

### Available Scripts

```bash
npm run dev          # Start development server with nodemon
npm start            # Start production server
npm run seed         # Seed database with sample data
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `MONGODB_URI` | MongoDB connection string | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | Token expiration | 7d |
| `CORS_ORIGIN` | Allowed CORS origin | http://localhost:3000 |

## Testing

The API can be tested using tools like:

- **Postman**: API testing and documentation
- **Insomnia**: REST client
- **curl**: Command line testing

### Example API Calls

**Register a new patient:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phoneNumber": "+1234567890",
    "dateOfBirth": "1990-01-01",
    "gender": "male",
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001"
    },
    "emergencyContact": {
      "name": "Jane Doe",
      "relationship": "Spouse",
      "phoneNumber": "+1234567891"
    }
  }'
```

**Get lab tests:**
```bash
curl -X GET http://localhost:5000/api/lab-tests
```

**Create a booking (requires authentication):**
```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "labTestId": "<test-id>",
    "scheduledDate": "2024-01-15",
    "scheduledTime": "09:00"
  }'
```

## Production Deployment

1. **Set production environment variables**
2. **Use MongoDB Atlas or production MongoDB instance**
3. **Set up proper CORS origins**
4. **Use strong JWT secret**
5. **Enable rate limiting**
6. **Set up monitoring and logging**

## Contributing

1. Follow the existing code structure
2. Add proper validation for new endpoints
3. Include error handling
4. Update documentation
5. Test thoroughly

## License

MIT License 