export default function Loader({ label = 'Загрузка...' }) {
  return (
    <div className="loader-wrap">
      <div className="loader" />
      <p>{label}</p>
    </div>
  );
}
