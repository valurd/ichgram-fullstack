import { Link } from 'react-router-dom';
import Avatar from './Avatar';

export default function UserCard({ user, subtitle }) {
  return (
    <Link to={`/profile/${user._id}`} className="user-card card">
      <Avatar user={user} size="md" />
      <div className="user-card-text">
        <strong>@{user.username}</strong>
        <p>{user.fullName}</p>
        {subtitle ? <span className="muted">{subtitle}</span> : null}
      </div>
    </Link>
  );
}
