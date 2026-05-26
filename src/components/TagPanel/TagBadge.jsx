export default function TagBadge({ tag, onRemove }) {
  return (
    <span
      className="tag-badge"
      style={{
        background:   tag.color + '26',
        borderColor:  tag.color + '55',
        color:        tag.color,
      }}
    >
      <span className="tag-dot" style={{ background: tag.color }} />
      {tag.shortcut && (
        <span style={{ opacity: 0.6, fontSize: 10 }}>{tag.shortcut}</span>
      )}
      {tag.name}
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(tag); }}
          style={{ background: 'none', border: 'none', cursor: 'pointer',
                   color: 'inherit', padding: 0, marginLeft: 2, opacity: 0.7,
                   fontSize: 12, lineHeight: 1 }}
          aria-label={`Retirer le tag ${tag.name}`}
        >
          ×
        </button>
      )}
    </span>
  );
}
