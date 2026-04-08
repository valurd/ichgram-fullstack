import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { fileToPreview } from '../utils/formatters';

export default function CreatePostPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (event) => {
    const nextFile = event.target.files?.[0];
    setFile(nextFile || null);
    if (nextFile) {
      const dataUrl = await fileToPreview(nextFile);
      setPreview(dataUrl);
    } else {
      setPreview('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setError('Выберите изображение для поста');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('caption', caption);
      await api.post('/api/posts', formData, { token, isFormData: true });
      navigate(`/profile/${user._id}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-section page-narrow">
      <div className="page-header">
        <div>
          <h1>Create new post</h1>
          <p className="muted">Загрузка изображения</p>
        </div>
      </div>

      <form className="card form-card" onSubmit={handleSubmit}>
        <label className="upload-box">
          {preview ? (
            <img src={preview} alt="preview" className="upload-preview" />
          ) : (
            <span>Выберите изображение</span>
          )}
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={handleFileChange}
          />
        </label>

        <textarea
          rows="5"
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="Подпись к посту"
        />

        {error ? <p className="form-error">{error}</p> : null}

        <button className="button button-primary" disabled={loading}>
          {loading ? 'Публикуем...' : 'Share post'}
        </button>
      </form>
    </section>
  );
}
