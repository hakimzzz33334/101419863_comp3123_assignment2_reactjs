
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  UsersRound,
  LayoutGrid,
  UserPlus,
  LogOut
} from 'lucide-react';

import { useSession } from '../auth/SessionProvider';

export default function Workspace() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();

  const username = user?.username || 'User';

  function handleLogout() {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="workspace">

      <header className="workspace-header">
        <div className="workspace-nav">

          <NavLink
            to="/employees"
            className="workspace-brand"
          >
            <span className="brand-symbol">
              <UsersRound size={25} />
            </span>
            peoplehub.
          </NavLink>

          <nav
            className="workspace-links"
            aria-label="Main navigation"
          >
            <NavLink
              to="/employees"
              end
              className="workspace-link"
            >
              <LayoutGrid size={18} />
              Directory
            </NavLink>

            <NavLink
              to="/employees/add"
              className="workspace-link"
            >
              <UserPlus size={18} />
              Add employee
            </NavLink>
          </nav>

          <div className="workspace-account">
            <div className="account-avatar">
              {username.charAt(0).toUpperCase()}
            </div>

            <div className="account-information">
              <strong>{username}</strong>
              <small>Workspace account</small>
            </div>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={19} />
            </button>
          </div>

        </div>
      </header>

      <main className="workspace-content">
        <Outlet />
      </main>

      <footer className="workspace-footer">
        <span>© {new Date().getFullYear()} PeopleHub</span>
        <span>Employee Management System</span>
      </footer>

    </div>
  );
}
