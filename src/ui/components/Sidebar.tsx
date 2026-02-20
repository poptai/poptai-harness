import type { Stats } from '../api.js';

interface SidebarProps {
  stats: Stats | null;
  category: string;
  status: string;
  onCategoryChange: (c: string) => void;
  onStatusChange: (s: string) => void;
}

const categories = [
  { key: '', label: 'Všechny' },
  { key: 'demolice', label: 'Demolice' },
  { key: 'elektro', label: 'Elektrorevize' },
  { key: 'bazeny', label: 'Bazény' },
];

const statuses = [
  { key: '', label: 'Všechny' },
  { key: 'raw', label: '⬜ Nezpracované' },
  { key: 'spam_filtered', label: '🔴 Spam' },
  { key: 'clean', label: '🟢 Čisté' },
  { key: 'extracted', label: '🔵 Extrahované' },
  { key: 'drafted', label: '✅ S odpovědí' },
];

export function Sidebar({ stats, category, status, onCategoryChange, onStatusChange }: SidebarProps) {
  return (
    <div style={styles.sidebar}>
      <h2 style={styles.title}>📧 Poptai</h2>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Kategorie</h3>
        {categories.map(c => (
          <button
            key={c.key}
            onClick={() => onCategoryChange(c.key)}
            style={{ ...styles.filterBtn, ...(category === c.key ? styles.active : {}) }}
          >
            {c.label}
            {stats && c.key && <span style={styles.count}>{stats.byCategory[c.key] ?? 0}</span>}
            {stats && !c.key && <span style={styles.count}>{stats.total}</span>}
          </button>
        ))}
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Status</h3>
        {statuses.map(s => (
          <button
            key={s.key}
            onClick={() => onStatusChange(s.key)}
            style={{ ...styles.filterBtn, ...(status === s.key ? styles.active : {}) }}
          >
            {s.label}
            {stats && s.key && <span style={styles.count}>{stats.byStatus[s.key] ?? 0}</span>}
          </button>
        ))}
      </div>

      {stats && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Statistiky</h3>
          <div style={styles.stat}>Celkem: {stats.total}</div>
          <div style={styles.stat}>Spam: {(stats.spamRate * 100).toFixed(1)}%</div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: { width: 240, borderRight: '1px solid #e0e0e0', padding: 16, overflowY: 'auto', background: '#f6f8fc' },
  title: { margin: '0 0 20px', fontSize: 20, color: '#1a73e8' },
  section: { marginBottom: 20 },
  sectionTitle: { margin: '0 0 8px', fontSize: 12, textTransform: 'uppercase', color: '#5f6368', letterSpacing: 1 },
  filterBtn: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    width: '100%', padding: '8px 12px', border: 'none', background: 'none',
    borderRadius: 6, cursor: 'pointer', fontSize: 14, textAlign: 'left', color: '#3c4043',
  },
  active: { background: '#d3e3fd', color: '#1a73e8', fontWeight: 600 },
  count: { fontSize: 12, color: '#5f6368', background: '#e8eaed', borderRadius: 10, padding: '2px 8px' },
  stat: { fontSize: 13, color: '#5f6368', padding: '4px 0' },
};
