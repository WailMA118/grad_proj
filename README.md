# MOGvisitAI

AI-powered MOGAD relapse risk prediction system for personalized neurological care.

## Overview

MOGvisitAI is a clinical decision support system for predicting relapse risk (12 and 24 months) in patients with MOG antibody-associated disease (MOGAD). The system integrates clinical history, MRI findings, laboratory results, and treatment history to generate personalized risk assessments.

**Status**: Research prototype — not for clinical use without validation.

## Features

- **AI-Powered Risk Prediction**: 12 and 24-month relapse probability with risk categories (Low/Moderate/High)
- **Role-Based Access**: Separate interfaces for Patients, Secretaries, and Doctors
- **Clinical Workflow Integration**: Appointment management, document upload, test ordering
- **Longitudinal Monitoring**: Prediction history, comparison views, risk progression tracking
- **Explainable AI**: Influential factors (clinical & imaging) when supported by the model

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod validation
- **Routing**: React Router v7
- **Mock API**: MSW (Mock Service Worker)
- **3D Visualization**: Three.js
- **Charts**: Recharts
- **UI Components**: Custom design system with Lucide icons

## Prerequisites

- **Node.js** 18+ 
- **npm** 9+ (or yarn/pnpm)

## Installation

```bash
# Clone the repository
cd /home/wail/projects/grad_proj

# Install dependencies
npm install
```

## Running the Application

### Development Mode

```bash
# Start development server with hot reload
npm run dev

# Server starts at http://localhost:5173/
```

### Production Build

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Demo Accounts

The application includes 9 pre-configured demo accounts (password: `demo123`):

| Role | Email | Description |
|------|-------|-------------|
| **Doctor** | `sarah.mitchell@clinic.com` | Neurologist - full clinical access |
| **Doctor** | `james.chen@clinic.com` | Neuroimmunologist - full clinical access |
| **Secretary** | `maria.rodriguez@clinic.com` | Clinic admin - patient management |
| **Secretary** | `david.thompson@clinic.com` | Clinic admin - patient management |
| **Patient** | `emily.johnson@email.com` | MOGAD patient - personal dashboard |
| **Patient** | `michael.anderson@email.com` | MOGAD patient - personal dashboard |
| **Patient** | `sophia.martinez@email.com` | Pediatric MOGAD patient |
| **Patient** | `robert.kim@email.com` | MOGAD patient |
| **Patient** | `lisa.chen@email.com` | MOGAD patient |

**Password for all accounts**: `demo123`

## Application Routes

### Public
- `/` - Landing page with 3D brain visualization
- `/login` - Authentication page

### Patient (role: patient)
- `/patient/dashboard` - Personal overview with appointments, predictions, notifications
- `/patient/appointments` - View and book appointments
- `/patient/documents` - Upload and view medical documents
- `/patient/notifications` - Notification center
- `/patient/results` - Approved prediction results only
- `/patient/profile` - Profile management

### Secretary (role: secretary)
- `/secretary/dashboard` - Patient management overview
- `/secretary/patients` - Search, create, edit patients
- `/secretary/appointments` - Manage appointments
- `/secretary/test-results` - Upload and manage test results
- `/secretary/documents` - Manage medical documents
- `/secretary/profile` - Profile management

### Doctor (role: doctor)
- `/doctor/dashboard` - Clinical overview and pending actions
- `/doctor/patients` - Patient list with search
- `/doctor/patients/:id` - Full patient record (8 tabs)
- `/doctor/appointments` - Clinical schedule
- `/doctor/tests` - Order and review medical tests
- `/doctor/predictions` - AI relapse risk predictions
- `/doctor/profile` - Profile management

## Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI components (Button, Card, Input, etc.)
│   ├── layout/       # Layout components (Layout, Sidebar, Header)
│   └── brain/        # 3D Brain visualization (Three.js)
├── context/          # React context providers (Auth)
├── hooks/            # Custom React hooks
├── pages/
│   ├── auth/         # Login page
│   ├── public/       # Home page
│   ├── patient/      # Patient pages
│   ├── secretary/    # Secretary pages
│   └── doctor/       # Doctor pages
├── services/
│   ├── api/          # API client (TanStack Query)
│   └── mock/         # MSW handlers + mock data
├── types/            # TypeScript type definitions
├── utils/            # Utility functions (cn, etc.)
└── constants/        # Application constants
```

## Mock API (Development)

The application uses **MSW (Mock Service Worker)** for API mocking:

- No backend server required
- 22 API handlers for all clinical operations
- Realistic mock data for 5 patients with full clinical histories
- Worker script: `public/mockServiceWorker.js`

## Key Configuration Files

| File | Purpose |
|------|---------|
| `tailwind.config.js` | Tailwind theme (colors, fonts, spacing) |
| `postcss.config.js` | PostCSS plugins (Tailwind + Autoprefixer) |
| `vite.config.ts` | Vite configuration |
| `tsconfig.json` | TypeScript configuration |
| `package.json` | Dependencies and scripts |

## Development Notes

### CSS/Styling
- Tailwind CSS v4 with custom design tokens
- Component styles in `src/index.css` (plain CSS + @tailwind directives)
- Custom design tokens: `primary`, `secondary`, `accent`, `surface` color scales

### State Management
- **TanStack Query** for server state (caching, deduplication)
- **React Context** for authentication state
- **React Hook Form + Zod** for form validation

### Mock Data
Located in `src/services/mock/data.ts`:
- 9 users (3 roles)
- 5 patients with full clinical histories
- 31 clinical visits, 6 attacks, 14 labs, 9 treatments
- 23 MRI studies, 8 tests, 25 predictions
- 11 notifications, 20 medical documents

## Troubleshooting

### Styles Not Loading
```bash
# Hard refresh browser
Ctrl+Shift+R (Windows/Linux) / Cmd+Shift+R (Mac)

# Or clear browser cache
DevTools → Application → Clear storage
```

### Port Already in Use
```bash
# Kill existing Vite process
pkill -f vite

# Restart
npm run dev
```

### MSW Worker Not Registering
```bash
# Regenerate worker script
npx msw init public/ --save
```

### TypeScript Build Errors
The dev server runs despite TypeScript errors. To check:
```bash
npm run build
```

## License

Research prototype — not for clinical use without validation.
© 2024 MOGvisitAI. Palestine Technical University – Kadoorie.