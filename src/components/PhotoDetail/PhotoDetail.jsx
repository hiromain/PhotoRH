import { useEffect } from 'react';
import { usePhotoStore, useTagStore, useUiStore } from '../../store/useStore.js';
import TagBadge from '../TagPanel/TagBadge.jsx';

export default function PhotoDetail() {
  const selectedId       = usePhotoStore((s) => s.selectedId);
  const photos           = usePhotoStore((s) => s.photos);
  const closeDetail      = useUiStore((s) => s.closeDetail);
  const photoTags        = useTagStore((s) => s.photoTags[selectedId] ?? []);
  const fetchPhotoTags   = useTagStore((s) => s.fetchPhotoTags);
  const removeTagFromPhoto = useTagStore((s) => s.removeTagFromPhoto);

  const photo = photos.find((p) => p.id === selectedId);

  useEffect(() => {
    if (selectedId) fetchPhotoTags(selectedId);
  }, [selectedId]);

  if (!photo) return null;

  const rows = [
    ['Nom',          photo.filename],
    ['Répertoire',   photo.directory],
    ['Taille',       photo.file_size ? `${(photo.file_size / 1024).toFixed(1)} Ko` : '—'],
    ['Date EXIF',    photo.exif_date_taken   ?? '—'],
    ['Appareil',     photo.exif_camera_model ?? '—'],
    ['Dimensions',   photo.exif_width ? `${photo.exif_width} × ${photo.exif_height}` : '—'],
  ];

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && closeDetail()}
    >
      <div className="modal-box" style={{ maxWidth: 480, width: '90%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-4)' }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '80%' }}>
            {photo.filename}
          </h2>
          <button className="btn" onClick={closeDetail} style={{ padding: '2px 10px' }}>×</button>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 'var(--sp-4)' }}>
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <td style={{ padding: '5px 0', color: 'var(--text-muted)', fontSize: 12, width: 100 }}>{k}</td>
                <td style={{ padding: '5px 0', fontSize: 12, wordBreak: 'break-all' }}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tags</p>
          {photoTags.length === 0
            ? <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Aucun tag. Utilisez les touches 1–9 pour en assigner.</p>
            : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {photoTags.map((tag) => (
                  <TagBadge
                    key={tag.id}
                    tag={tag}
                    onRemove={(t) => removeTagFromPhoto(selectedId, t.id)}
                  />
                ))}
              </div>
            )
          }
        </div>
      </div>
    </div>
  );
}
