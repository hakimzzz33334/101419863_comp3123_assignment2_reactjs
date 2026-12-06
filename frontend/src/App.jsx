
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link
} from 'react-router-dom';

import { Compass, ArrowLeft } from 'lucide-react';

import { SessionProvider } from './auth/SessionProvider';
import RequireSession from './auth/RequireSession';
import Workspace from './components/Workspace';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Directory from './pages/Directory';
import AddEmployee from './pages/AddEmployee';
import EditEmployee from './pages/EditEmployee';
import EmployeeProfile from './pages/EmployeeProfile';

function NotFound() {
  return (
    <main className="not-found-page">

      <div className="not-found-icon">
        <Compass size={48} />
      </div>

      <span className="section-label">ERROR 404</span>

      <h1>Looks like you're lost.</h1>

      <p className="text-secondary">
        The page you are looking for could not be found.
      </p>

      <Link to="/employees" className="btn btn-brand">
        <ArrowLeft size={18} />
        Return to workspace
      </Link>

    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>

        <Routes>

          <Route
            path="/"
            element={<Navigate to="/employees" replace />}
          />

          {/* Public pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Authenticated workspace */}
          <Route element={<RequireSession />}>
            <Route element={<Workspace />}>

              <Route
                path="/employees"
                element={<Directory />}
              />

              <Route
                path="/employees/add"
                element={<AddEmployee />}
              />

              <Route
                path="/employees/:id"
                element={<EmployeeProfile />}
              />

              <Route
                path="/employees/:id/edit"
                element={<EditEmployee />}
              />

            </Route>
          </Route>

          {/* Unknown pages */}
          <Route path="*" element={<NotFound />} />

        </Routes>

      </SessionProvider>
    </BrowserRouter>
  );
}
