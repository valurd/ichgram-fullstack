import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { fileToPreview } from '../utils/formatters';

export default function EditProfilePage() {
  const { user, token, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: user?.username || '',
    fullName: user?.fullName || '',
    bio: user?.bio || '',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(user?.profileImage || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (event) => {
    const nextFile = event.target.files?.[0];
    setFile(nextFile || null);
    if (nextFile) {
      const dataUrl = await fileToPreview(nextFile);
      setPreview(dataUrl);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('username', form.username);
      formData.append('fullName', form.fullName);
      formData.append('bio', form.bio);
      if (file) {
        formData.append('profile_image', file);
      }

      const data = await api.put('/api/users/profile', formData, {
        token,
        isFormData: true,
      });
      updateUser(data.user);
      navigate(`/profile/${data.user._id}`);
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
          <h1>Edit profile</h1>
          <p className="muted">Измените имя, username, bio и аватар</p>
        </div>
      </div>

      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="preview-row">
          {preview ? (
            <img className="profile-preview" src={preview} alt="preview" />
          ) : (
            <div className="profile-preview placeholder">No image</div>
          )}
          <label className="button button-secondary file-button">
            Загрузить изображение
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              hidden
            />
          </label>
        </div>

        <input
          value={form.username}
          onChange={(event) =>
            setForm({ ...form, username: event.target.value })
          }
          placeholder="Username"
          required
        />
        <input
          value={form.fullName}
          onChange={(event) =>
            setForm({ ...form, fullName: event.target.value })
          }
          placeholder="Full name"
          required
        />
        <textarea
          rows="5"
          value={form.bio}
          onChange={(event) => setForm({ ...form, bio: event.target.value })}
          placeholder="Bio"
        />

        {error ? <p className="form-error">{error}</p> : null}

        <button className="button button-primary" disabled={loading}>
          {loading ? 'Сохраняем...' : 'Save changes'}
        </button>
      </form>
    </section>
  );
}
