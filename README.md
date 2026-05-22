# Enterprise Digital Banking Portal - Frontend

The frontend for the Enterprise Digital Banking Portal. This application provides a seamless, modern, and highly secure user interface for both customers and internal banking administrators.

## 🛠️ Technologies Used

- **Framework**: [React.js](https://reactjs.org/) (bootstrapped with [Vite](https://vitejs.dev/) for blazing fast builds)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) for fully responsive, utility-first styling.
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/) & `react-redux`.
- **Routing**: [React Router v6](https://reactrouter.com/) for client-side routing.
- **HTTP Client**: [Axios](https://axios-http.com/) with automated interceptors for JWT token attachment and refreshing.
- **Data Visualization**: [Recharts](https://recharts.org/) for rendering financial transaction velocity charts.
- **Notifications**: `react-hot-toast` for elegant toast alerts.

## 📸 Screenshots

### Login Portal
![Login Portal](./screenshots/login.png)
*Secure login portal with forced password change flows for new administrators.*

### Registration Portal
![Registration Portal](./screenshots/register.png)
*Instantly open a digital savings account.*

### Customer Dashboard
![Customer Dashboard](./screenshots/dashboard.png)
*Interactive customer dashboard displaying net account balances, quick actions, and transaction velocity.*

### Internal Admin Onboarding
![Admin Onboarding](./screenshots/onboarding.png)
*Secure portal for provisioning system administrator accounts.*

### Admin Dashboard
![Admin Dashboard](./screenshots/admin-dashboard.png)
*Exclusive dashboard for bank employees to view global metrics and system health.*

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### 2. Environment Configuration
The frontend automatically connects to the backend API via the base URL. If your backend is running on a different port or host, you can create a `.env` file in this folder:
```env
VITE_API_BASE_URL=http://localhost:8000/api
```
*(By default, the Vite config runs the frontend on port `3001` to prevent port conflicts).*

### 3. Installation
Install all required Node.js dependencies:
```bash
npm install
```

### 4. Running the Development Server
Start the Vite development server:
```bash
npm run dev
```
The application will be available at [http://localhost:3001](http://localhost:3001).

## 🗂️ Project Architecture & Structure

This frontend follows a robust modular architecture, separating UI components from business logic and state management.

- **`src/pages/`**: The "View" layer. Top-level React components representing entire screens/routes (e.g., `Login.jsx`, `Dashboard.jsx`, `Onboarding.jsx`).
- **`src/components/`**: Reusable UI building blocks (e.g., `Navbar.jsx`, `Sidebar.jsx`, `AuthLayout.jsx`) that are composed together to build the pages.
- **`src/services/`**: The API communication layer. Files like `api.js` use Axios interceptors to automatically attach JWT tokens to requests, keeping network logic out of the UI.
- **`src/store/`**: Global state management powered by Redux Toolkit. Contains slices like `authSlice.js` that remember the authenticated user's session globally.
- **`src/utils/`**: Small, pure helper functions (e.g., formatting raw numbers into elegant `$10,000.00` currency strings or formatting dates).
- **`public/`**: Contains static assets like the `index.html` template and website favicons that do not require processing by Vite.
- **`dist/`**: Generated only when running `npm run build`. Contains the highly compressed, production-ready static files for deployment.
