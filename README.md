# Clinic Appointment Booking System

A full-stack web application for managing clinic appointments, connecting patients with doctors.

## Features

- **Roles**: Patient, Doctor, Admin
- **Patient**: Register, Search Doctors, Book Appointments, View History
- **Doctor**: Manage Profile, View Appointments, Approve/Reject Bookings
- **Admin**: Manage Doctors (Approve/Delete)
- **Tech Stack**: React.js, Node.js, Express.js, MySQL

## Setup Instructions

### 1. Database Setup
1. Ensure you have MySQL installed and running.
2. Create a database named `clinic_system` (or run the script below which creates it).
3. Import the schema from `server/database.sql` into your MySQL server.
   ```bash
   mysql -u root -p < server/database.sql
   ```

### 2. Backend Setup
1. Navigate to the `server` directory.
   ```bash
   cd server
   ```
2. Install dependencies (if not already installed).
   ```bash
   npm install
   ```
3. Configure environment variables.
   - Open `.env` file.
   - Update `DB_PASSWORD` with your MySQL root password.
4. Start the server.
   ```bash
   npm run dev
   ```
   Server runs on http://localhost:5000.

### 3. Frontend Setup
1. Navigate to the `client` directory.
   ```bash
   cd client
   ```
2. Install dependencies.
   ```bash
   npm install
   ```
3. Start the development server.
   ```bash
   npm run dev
   ```
   Client runs on http://localhost:5173.

## Usage
1. **Register** a new account.
   - Select "Doctor" to register as a doctor (requires admin approval to appear in search).
   - Select "Patient" to book appointments.
2. **Admin Access**:
   - There is no default admin registration. You can manually update a user's role to 'admin' in the database:
     ```sql
     UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
     ```
3. **Doctor Workflow**:
   - Login -> Dashboard -> Update Profile (add specialization, fees, etc).
   - Wait for Admin approval.
   - Once approved, patients can see you and book appointments.

## Screenshots
(Add screenshots here)
