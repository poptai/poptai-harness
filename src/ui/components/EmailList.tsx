import type { EmailRow } from '../api.js';

interface EmailListProps {
  emails: EmailRow[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  search: string;
  onSearchChange: (s: string) => void;
  total: number;
}

function hashColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 65%, 45%)`;
}

function statusBadge(status: string) {
  const map: Record<string, string> = { raw: '⬜', spam_filtered: '🔴', clean: '🟢', extracted: '🔵', drafted: '✅' };
  return map[status] ?? '⬜';
}

export function EmailList({ emails, selectedId, onSelect, search, onSearchChange, total }: EmailListProps) {
  return (
    <div style={styles.container}>
      <div style={styles.searchBar}>
        <input
          type="text"
          placeholder="Hledat..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          style={styles.searchInput}
        />
        <span style={styles.totalCount}>{total} emailů</span>
      </div>
      <div style={styles.list}>
        {emails.map(em => (
          <div
            key={em.id}
            onClick={() => onSelect(em.id)}
            style={{ ...styles.item, ...(selectedId === em.id ? styles.itemSelected : {}) }}
          >
            <div style={{ ...styles.avatar, background: hashColor(em.email ?? em.name ?? '') }}>
              {(em.name ?? em.email ?? '?')[0]?.toUpperCase()}
            </div>
            <div style={styles.itemContent}>
              <div style={styles.itemHeader}>
                <span style={styles.itemName}>{em.name || em.email || 'Bez jména'}</span>
                <span style={styles.itemBadge}>{statusBadge(em.status)}</span>
              </div>
              <div style={styles.itemPreview}>
                {em.message?.slice(0, 80) ?? ''}
                {(em.message?.length ?? 0) > 80 ? '...' : ''}
              </div>
              <div style={styles.itemMeta}>
                <span style={styles.categoryTag}>{em.category}</span>
                {em.date_raw && <span style={styles.itemDate}>{em.date_raw}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { width: 380, borderRight: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column' },
  searchBar: { padding: 12, borderBottom: '1px solid #e0e0e0', display: 'flex', gap: 8, alignItems: 'center' },
  searchInput: { flex: 1, padding: '8px 12px', border: '1px solid #dadce0', borderRadius: 8, fontSize: 14, outline: 'none' },
  totalCount: { fontSize: 12, color: '#5f6368', whiteSpace: 'nowrap' },
  list: { flex: 1, overflowY: 'auto' },
  item: { display: 'flex', gap: 12, padding: '12px 16px', borderBottom: '1px solid #f1f3f4', cursor: 'pointer' },
  itemSelected: { background: '#e8f0fe' },
  avatar: { width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: 14, flexShrink: 0 },
  itemContent: { flex: 1, minWidth: 0 },
  itemHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontWeight: 600, fontSize: 14, color: '#202124', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  itemBadge: { fontSize: 12 },
  itemPreview: { fontSize: 13, color: '#5f6368', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  itemMeta: { display: 'flex', gap: 8, marginTop: 4, alignItems: 'center' },
  categoryTag: { fontSize: 11, background: '#e8eaed', borderRadius: 4, padding: '1px 6px', color: '#5f6368' },
  itemDate: { fontSize: 11, color: '#80868b' },
};
