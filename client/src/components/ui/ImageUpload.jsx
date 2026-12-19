// Click or drag-and-drop an image. Uploads it straight away through
// the API and returns the stored URL via onChange(url).
import { useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { uploadApi } from '../../api/upload.api';
import Button from './Button';
import Spinner from './Spinner';

const MAX_MB = 2;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageUpload({ label = 'Upload image', hint, value, onChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    if (!TYPES.includes(file.type)) return setError('Please choose a JPG, PNG or WEBP image.');
    if (file.size > MAX_MB * 1024 * 1024) return setError(`Image must be smaller than ${MAX_MB} MB.`);

    setUploading(true);
    try {
      const { url } = await uploadApi.image(file);
      onChange(url);
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div
        className={`image-upload ${dragging ? 'image-upload--drag' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <div className="image-upload__preview">
          {uploading ? <Spinner size={20} /> : value ? <img src={value} alt="Uploaded logo preview" /> : <ImagePlus size={24} />}
        </div>
        <div className="image-upload__body">
          <span className="image-upload__title">{value ? 'Looking good!' : 'Drop your image here'}</span>
          <span className="image-upload__hint">{hint || `PNG, JPG or WEBP · up to ${MAX_MB} MB`}</span>
          <div className="image-upload__actions">
            <Button size="sm" variant="secondary" icon={Upload} onClick={() => inputRef.current?.click()} disabled={uploading}>
              {value ? 'Replace' : 'Choose file'}
            </Button>
            {value && (
              <Button size="sm" variant="ghost" icon={Trash2} onClick={() => onChange('')} disabled={uploading}>
                Remove
              </Button>
            )}
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={TYPES.join(',')}
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}
