# Homeopathy Clinic Management System

A comprehensive React application for managing homeopathy clinic operations including patient registration, appointment booking, and service management.

## 🚀 Features

- **Patient Registration**: Complete patient information management with validation
- **Appointment Booking**: Calendar-based appointment scheduling with time slot selection
- **Service Management**: Display of clinic services and treatments
- **Patient Management**: View, edit, and manage patient records
- **Responsive Design**: Mobile-friendly interface using Material-UI
- **State Management**: Redux Toolkit for efficient state handling
- **Form Validation**: Comprehensive validation using Formik and Yup

## 🛠️ Tech Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Framework**: Material-UI (MUI)
- **State Management**: Redux Toolkit
- **Routing**: React Router DOM
- **Form Handling**: Formik with Yup validation
- **Date Handling**: MUI X Date Pickers with Day.js
- **Styling**: Material-UI theme system

## 📁 Project Structure

```
src/
├── components/
│   └── common/
│       ├── Layout.tsx          # Main application layout with navigation
│       ├── LoadingSpinner.tsx  # Loading component
│       └── Notification.tsx    # Toast notification component
├── pages/
│   ├── HomePage.tsx            # Landing page with clinic introduction
│   ├── PatientRegistrationPage.tsx  # Patient registration form
│   ├── AppointmentBookingPage.tsx   # Appointment booking interface
│   ├── ServicesPage.tsx        # Services display page
│   ├── PatientsPage.tsx        # Patient list and management
│   └── PatientDetailPage.tsx   # Individual patient details and editing
├── redux/
│   ├── store.ts                # Redux store configuration
│   └── slices/
│       ├── patientSlice.ts     # Patient state management
│       └── appointmentSlice.ts # Appointment state management
├── routes/
│   └── AppRoutes.tsx           # Application routing configuration
├── services/
│   └── api.ts                  # API service functions
├── types/
│   └── index.ts                # TypeScript type definitions
├── utils/
│   └── validation.ts           # Validation utilities
├── App.tsx                     # Main application component
└── main.tsx                    # Application entry point
```

## 📋 Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd homeopathy-clinic
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 🏥 Application Pages

### 1. Home Page
- Clinic introduction and overview
- Navigation to all main sections
- Statistics and features display

### 2. Patient Registration
- Comprehensive patient information form
- Real-time validation with error messages
- Auto-calculation of age from date of birth
- Support for optional fields (Aadhaar, email, alternate number)

### 3. Appointment Booking
- Calendar interface for date selection
- Time slot availability display
- Patient selection from registered patients
- Appointment confirmation dialog

### 4. Services Page
- Display of clinic services with cards
- Service descriptions and icons
- Navigation to appointment booking

### 5. Patient Management
- List of all registered patients
- Search functionality
- View, edit, and delete operations
- Patient detail page with inline editing

## 🎨 UI Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Material Design**: Modern UI components following Material Design principles
- **Theme Support**: Customizable color scheme and typography
- **Loading States**: User-friendly loading indicators
- **Toast Notifications**: Success and error messages
- **Form Validation**: Real-time validation with helpful error messages

## 🔧 Technical Features

- **TypeScript**: Full type safety throughout the application
- **Redux Toolkit**: Efficient state management with dev tools support
- **Form Validation**: Comprehensive validation using Yup schemas
- **Local Storage**: Data persistence using browser localStorage
- **Code Splitting**: Optimized bundle sizes with lazy loading
- **Error Handling**: Robust error handling throughout the application

## 📝 Form Validation Rules

### Patient Registration Form
- **Required Fields**: Salutation, Name, Gender, Age, Address, State, PIN Code, Contact Number
- **Email**: Valid email format if provided
- **Phone Numbers**: Exactly 10 digits
- **Aadhaar**: Exactly 12 digits if provided
- **PIN Code**: Exactly 6 digits
- **Age**: Positive integer between 0-150

## 🎯 Key Components

### Layout Component
- Responsive navigation drawer
- Mobile-friendly menu
- Active route highlighting
- Header with application title

### Form Components
- Auto-formatting for numeric inputs
- Date picker with validation
- Select dropdowns for salutations and states
- Real-time error display

### Data Management
- Redux slices for patients and appointments
- Async thunks for API operations
- Local storage integration
- Error handling and loading states

## 🚀 Build and Deploy

1. Build for production:
```bash
npm run build
```

2. Preview production build:
```bash
npm run preview
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For any issues or questions, please create an issue in the repository or contact the development team.

---

**Built with ❤️ using React, TypeScript, and Material-UI**
