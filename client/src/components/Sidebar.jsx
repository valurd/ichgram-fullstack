import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

const links = [
  { to: '/', label: 'Home', emoji: '🏠' },
  { to: '/search', label: 'Search', emoji: '🔎' },
  { to: '/explore', label: 'Explore', emoji: '🧭' },
  { to: '/messages', label: 'Messages', emoji: '💬' },
  { to: '/notifications', label: 'Notifications', emoji: '🔔' },
  { to: '/create', label: 'Create', emoji: '➕' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div>
        <div className="brand">ICHgram</div>
        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span>{link.emoji}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
          <NavLink
            to={`/profile/${user?._id}`}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span>👤</span>
            <span>Profile</span>
          </NavLink>
        </nav>
      </div>

      <div className="sidebar-footer card">
        <div className="sidebar-user">
          <Avatar user={user} size="sm" />
          <div>
            <strong>@{user?.username}</strong>
            <div className="muted">{user?.fullName}</div>
          </div>
        </div>
        <button className="button button-secondary button-block" onClick={handleLogout}>
          Выйти
        </button>
      </div>
    </aside>
  );
}
