import { Link, Outlet, useNavigate } from "react-router";
import { useAuth } from "../features/auth/hooks/useAuth";

// Header + page area shared by every logged-in page
const AppShell = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="shell">
      <header className="shell__bar">
        <Link to="/" className="wordmark">
          Resum<em>AI</em>
        </Link>
        <div className="shell__user">
          <span className="mono">{user.username}</span>
          <button className="link-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  );
};

export default AppShell;
