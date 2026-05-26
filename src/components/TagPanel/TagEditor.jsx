import { useState } from 'react';
import { useTagStore } from '../../store/useStore.js';

const PRESET_COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981',
  '#3b82f6', '#ef4444', '#8b5cf6', '#06b6d4',
];

export default function TagEditor({ onClose }) {
  const createTag = useTagStore((s) => s.createTag);
  const [name, setName]         = useState('');
  const [color, setColor]       = useState(PRESET_COLORS[0]);
  const [shortcut, setShortcut] = useState('');
  const [error, setError]       = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Le nom est requis.'); return; }
    try {
      await createTag({
        name:     name.trim(),
        color,
        shortcut: shortcut ? parseInt(shortcut, 10) : null,
      });
      onClose();
    } catch (err) {
      setError(String(err));
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h2 style={{ marginBottom: 'var(--sp-4)', fontSize: 16 }}>Nouveau tag</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>
              Nom
            </label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Famille, Voyage…"
              autoFocus
            />
          </div>

          <div>
            <label style={{ fontSize: 12, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>
              Couleur
            </label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: c, border: color === c ? '2px solid white' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, color: 'var(--text-2)', display: 'block', marginBottom: 4 }}>
              Raccourci clavier (1–9, optionnel)
            </label>
            <input
              className="input"
              value={shortcut}
              onChange={(e) => setShortcut(e.target.value.replace(/[^1-9]/g, '').slice(0, 1))}
              placeholder="Ex: 1"
            />
          </div>

          {error && <p style={{ fontSize: 12, color: '#ef4444' }}>{error}</p>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--sp-2)', marginTop: 'var(--sp-2)' }}>
            <button type="button" className="btn" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn btn-accent">Créer</button>
          </div>
        </form>
      </div>
    </div>
  );
}
