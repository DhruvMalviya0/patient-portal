# Patient Portal - Lab Test Booking System

A full-stack healthcare application for booking and managing lab tests, built with Next.js frontend and Node.js/Express backend with MongoDB integration.

## 🏥 Features

### Core Functionality
- **Patient Registration & Authentication**: Secure JWT-based authentication system
- **Lab Test Catalog**: Browse comprehensive test listings with detailed information
- **Booking Management**: Schedule appointments with real-time availability
- **Test Report Generation**: Download PDF reports for completed tests
- **Booking History**: Track all past and upcoming appointments

### Technical Features
- **Full-Stack Architecture**: React/Next.js frontend with Node.js/Express backend
- **Database Integration**: MongoDB with Mongoose ODM for robust data persistence
- **Security**: JWT authentication, password hashing, input validation
- **Modern UI**: Beautiful, responsive design with Tailwind CSS and shadcn/ui
- **Real-time Updates**: Dynamic booking status and availability tracking

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 15 with React 19
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: React Context for authentication
- **Forms**: React Hook Form with validation
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: bcryptjs, helmet, cors
- **PDF Generation**: PDFKit
- **Logging**: Morgan

## 📁 Project Structure

```
patient-portal/
├── client/                 # Next.js Frontend
│   ├── app/               # App router pages
│   ├── components/        # React components
│   ├── contexts/          # React contexts
│   ├── lib/              # Utilities and API service
│   └── public/           # Static assets
└── server/               # Express Backend
    ├── config/           # Database configuration
    ├── controllers/      # Business logic
    ├── middleware/       # Auth and validation
    ├── models/          # MongoDB schemas
    ├── routes/          # API endpoints
    └── scripts/         # Database seeding
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd patient-portal
   ```

2. **Set up the backend**
   ```bash
   cd server
   npm install
   cp env.example .env
   # Edit .env with your MongoDB URI and JWT secret
   npm run seed  # Populate database with sample data
   npm run dev   # Start development server
   ```

3. **Set up the frontend**
   ```bash
   cd ../client
   npm install
   npm run dev   # Start development server
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/health

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/patient-portal
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 📋 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new patient
- `POST /api/auth/login` - Patient login
- `GET /api/auth/profile` - Get patient profile
- `PUT /api/auth/profile` - Update patient profile

### Lab Tests
- `GET /api/lab-tests` - Get all available tests
- `GET /api/lab-tests/:id` - Get test by ID
- `GET /api/lab-tests/categories/all` - Get test categories
- `GET /api/lab-tests/search/query` - Search tests

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/history` - Get booking history
- `GET /api/bookings/:id` - Get booking by ID
- `PUT /api/bookings/:id/cancel` - Cancel booking
- `GET /api/bookings/:id/report` - Download test report

## 🗄 Database Schema

### Patient Model
- Personal information (name, email, phone, DOB, gender)
- Address and emergency contact details
- Medical history and authentication credentials

### Lab Test Model
- Test details (name, code, category, description)
- Pricing, availability, and preparation instructions
- Turnaround time and specimen type

### Booking Model
- Links patient and lab test
- Scheduling information and payment status
- Test results and report generation

## 🔐 Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configurable cross-origin requests
- **Rate Limiting**: Prevents API abuse
- **Security Headers**: Helmet for enhanced security

## 🎨 UI/UX Features

- **Responsive Design**: Works on all device sizes
- **Modern Interface**: Clean, professional healthcare design
- **Accessibility**: WCAG compliant components
- **Dark Mode**: Theme support with next-themes
- **Loading States**: Smooth user experience
- **Error Handling**: User-friendly error messages

## 🧪 Testing

### Backend Testing
```bash
cd server
npm test
```

### API Testing
Use tools like Postman or curl to test endpoints:

```bash
# Register a new patient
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

## 🚀 Deployment

### Backend Deployment
1. Set production environment variables
2. Use MongoDB Atlas or production MongoDB instance
3. Deploy to platforms like Heroku, Railway, or AWS

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to Vercel, Netlify, or similar platforms
3. Configure environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support or questions:
- Create an issue in the repository
- Check the documentation in `/server/README.md` and `/client/README.md`

## 🔄 Development Workflow

1. **Start MongoDB**: Ensure MongoDB is running
2. **Backend**: `cd server && npm run dev`
3. **Frontend**: `cd client && npm run dev`
4. **Database**: Run `npm run seed` to populate sample data
5. **Testing**: Use the application at http://localhost:3000

## 🎯 Key Features Demonstrated

This project demonstrates:
- **Full-Stack Development**: Complete frontend and backend implementation
- **Database Design**: Proper MongoDB schema design with relationships
- **Authentication**: Secure JWT-based authentication system
- **API Design**: RESTful API with proper error handling
- **Modern UI**: Professional healthcare application interface
- **Real-world Data Flow**: Complete booking and reporting system
- **Security Best Practices**: Input validation, password hashing, CORS
- **Modular Architecture**: Clean separation of concerns
- **Error Handling**: Comprehensive error management
- **Documentation**: Detailed setup and usage instructions

Perfect for evaluating full-stack development skills, understanding healthcare tech challenges, and demonstrating clean, modular code architecture. 