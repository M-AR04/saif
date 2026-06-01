# Smart Attendance and Employee Monitoring System (SAEMS)
## University Graduation Project Setup Instructions

This guide provides simple, step-by-step instructions to configure and run the SAEMS application on your local machine.

---

### Step 1: Database Setup (MySQL)
1. Open your MySQL client (e.g., MySQL Workbench, phpMyAdmin, or MySQL Command Line).
2. Create the database and import the tables using the SQL script located in:
   `saems-backend/schema.sql`
   - You can copy-paste the queries from that file and execute them.
3. This script will automatically create:
   - The database: `saems_db`
   - Tables: `roles`, `departments`, `shifts`, `employees`, `geofence_settings`, `attendance_records`, `leave_requests`, `audit_logs`
   - Default Roles: Employee, Manager, HR
   - Default Geofence: Applied Science Private University coordinates.
   - **Default HR Account:**
     - **Email:** `admin@saems.com`
     - **Password:** `password123`

---

### Step 2: Configure Environment Variables
1. Open the backend configuration file located at: `saems-backend/.env`
2. Update the database credentials to match your local MySQL configuration:
   ```env
   DB_HOST=localhost
   DB_USER=root            # Your MySQL username
   DB_PASSWORD=your_password  # Your MySQL password
   DB_NAME=saems_db
   PORT=5000
   JWT_SECRET=super_secret_graduation_project_key
   ```

---

### Step 3: Start the Backend Server
1. Open a terminal or Command Prompt.
2. Navigate to the backend directory:
   ```bash
   cd saems-backend
   ```
3. Run the development server (runs on `http://localhost:5000`):
   ```bash
   npm run dev
   ```

---

### Step 4: Start the Frontend Application
1. Open another terminal or Command Prompt.
2. Navigate to the frontend directory:
   ```bash
   cd saems-frontend
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the address displayed in the console (usually `http://localhost:5173`).

---

### Step 5: How to Test the Flow (For Viva/Discussion)
1. **Login as HR:** Log in using `admin@saems.com` and `password123`.
2. **Register Employees/Managers:** Open the registration form in the browser at `/register` to create a standard Employee or Manager account.
3. **Face Registration:** Log in with the new employee account. Go to the **Attendance** page, and click **Register My Face Descriptor** to capture your face using the webcam.
4. **Clock In/Out:** Click **Clock In** or **Clock Out**. The system will scan your face, fetch your GPS location, check if you are within the allowed radius (200m from the coordinates), and log the result!
5. **Manage Settings:** Login as HR to modify the Geofence latitude/longitude and radius.
6. **Submit Leave:** Employees can submit leaves, and managers can view and approve them on their dashboards.
