import { useScannerStore } from '../../store/useStore.js';

export default function ScanProgress() {
  const { isScanning, current, total, indexed, errors } = useScannerStore();

  if (!isScanning) return null;

  const pct = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="scan-banner">
      <span>Indexation…</span>
      <div className="progress-track scan-banner__bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <span style={{ whiteSpace: 'nowrap' }}>
        {current} / {total}
        {errors > 0 && <span style={{ color: '#ef4444', marginLeft: 6 }}>{errors} erreurs</span>}
      </span>
    </div>
  );
}
