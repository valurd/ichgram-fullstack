export const formatDateTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

export const formatCompactNumber = (value = 0) => {
  if (value < 1000) return String(value);
  if (value < 1000000) return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return `${(value / 1000000).toFixed(1)}m`;
};

export const buildRoomId = (userA, userB) => [String(userA), String(userB)].sort().join(':');

export const fileToPreview = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
