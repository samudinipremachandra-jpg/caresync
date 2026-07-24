# CareSync 🏥

### *Smart Hospital Patient Dashboard for Modern Healthcare*

CareSync is a professional full-stack MERN (MongoDB, Express, React, Node.js) hospital patient management platform. It is designed to act as a sleek SaaS portal for clinics, doctors, staff, and patients to coordinate scheduling, vitals monitoring, billing ledger, and prescribing systems.

This application is built with a premium dark theme layout, custom CSS styling, simulated ECG waveform telemetry, and an automated database connection fallback, making it suitable for showcase on GitHub and LinkedIn.

---

## Key Features

1. **Role-Based Portals**:
   - **Patients**: Monitor simulated vital telemetry (ECG heart rate, SpO2, temp), track active medication timelines, and view scheduled appointments.
   - **Doctors**: Check the assigned patients roster, view clinical vital alarms, complete/cancel appointments, and issue new prescriptions.
   - **Admin/Staff**: Track facility bed occupancy by department, issue patient billing invoices, record payments, and manage schedules.
2. **Interactive Vitals Simulator**:
   - Patients can simulate activities like "Resting", "Exercising", or "Feverish". This instantly executes a MERN API update, triggers alert triggers in the doctor roster, and redraws the telemetry SVG streams.
3. **ECG Telemetry Streamer**:
   - A custom React SVG-based scrolling line graph representing live cardiac signals. Scales heart rate fluctuations smoothly based on current patient vitals.
4. **Automated Database Fallback**:
   - Out-of-the-box local operation. If a local or remote MongoDB instance is not connected, the server automatically hooks into a local JSON database cache (`backend/data/db.json`), enabling instant evaluation without setup overhead.

---

## Demo Access Accounts

For evaluation, CareSync is pre-seeded with these demo credentials (password: `password123` for all):

| Role | Email Address | Assigned Account | Details / Focus |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@caresync.com` | John Doe (45 yrs) | Vitals simulation, prescriptions, bills payment |
| **Doctor** | `sarah.j@caresync.com` | Dr. Sarah Jenkins | Patients roster, clinical vital alarms, Rx generator |
| **Admin** | `admin@caresync.com` | Staff Administrator | Bed occupancy controls, invoices ledger, scheduler |

---

## Tech Stack

- **Frontend**: React, Vite, React Router, Lucide Icons, Custom CSS variables
- **Backend**: Node.js, Express, Morgan, Cors, JsonWebToken, Bcryptjs
- **Database**: Mongoose (MongoDB) / Custom In-Memory JSON file engine fallback

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18.0.0 or higher recommended)
- **NPM** (v9.0.0 or higher)

### 2. Project Installation
Install all dependencies for root, backend, and frontend concurrently from the root folder:

```bash
npm run install-all
```

### 3. Seed Database
Populate the mock database with default patient lists, clinical histories, billing invoices, and doctors:

```bash
npm run seed
```

### 4. Run Development Servers
Start both the backend server (port 5000) and frontend Vite server (port 3000) concurrently:

```bash
npm run dev
```

Open your browser to `http://localhost:3000` to interact with CareSync.

---

## Clean Code Architecture Details

CareSync is designed with enterprise-grade folder structures:
- **Backend MVC Model**: Models (`User`, `Patient`, `Appointment`, `Record`) leverage JS dynamic getters to seamlessly switch query behaviors between standard Mongoose database operations and local JSON fallback methods.
- **Auth Context Wrapper**: All API calls utilize custom fetch closures that automatically append JWT authorization tokens onto client requests.
- **Custom Styling System**: Avoids generic UI template aesthetics by implementing pure CSS properties (`index.css`), providing fluid micro-interactions, scale-up heartbeat triggers, and layout responsive overrides.
