export default function Avatar({ user, size = 'md' }) {
  const src = user?.profileImage || '';
  const label = user?.username || user?.fullName || 'U';
  const letter = label.charAt(0).toUpperCase();

  return src ? (
    <img className={`avatar avatar-${size}`} src={src} alt={label} />
  ) : (
    <div className={`avatar avatar-${size} avatar-fallback`} aria-hidden="true">
      {letter}
    </div>
  );
}
