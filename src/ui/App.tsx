import { useState, useEffect, useCallback } from 'react';
import { api, type EmailRow, type Stats } from './api.js';
import { Sidebar } from './components/Sidebar.js';
import { EmailList } from './components/EmailList.js';
import { EmailDetail } from './components/EmailDetail.js';
import { BatchToolbar } from './components/BatchToolbar.js';

export default function App() {
  const [emails, setEmails] = useState<EmailRow[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<Stats | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');

  const loadEmails = useCallback(async () => {
    const params: Record<string, string> = { limit: '100' };
    if (category) params['category'] = category;
    if (status) params['status'] = status;
    if (search) params['search'] = search;
    const data = await api.getEmails(params);
    setEmails(data.emails);
    setTotal(data.total);
  }, [category, status, search]);

  const loadStats = useCallback(async () => {
    const s = await api.getStats();
    setStats(s);
  }, []);

  useEffect(() => { void loadEmails(); }, [loadEmails]);
  useEffect(() => { void loadStats(); }, [loadStats]);

  const selectedEmail = emails.find(e => e.id === selectedId) ?? null;

  function handleUpdate(updated: EmailRow) {
    setEmails(prev => prev.map(e => e.id === updated.id ? updated : e));
  }

  function handleRefresh() {
    void loadEmails();
    void loadStats();
  }

  return (
    <div style={styles.app}>
      <Sidebar stats={stats} category={category} status={status} onCategoryChange={setCategory} onStatusChange={setStatus} />
      <div style={styles.main}>
        <BatchToolbar stats={stats} onComplete={handleRefresh} />
        <div style={styles.body}>
          <EmailList emails={emails} selectedId={selectedId} onSelect={setSelectedId} search={search} onSearchChange={setSearch} total={total} />
          {selectedEmail ? (
            <EmailDetail email={selectedEmail} onUpdate={handleUpdate} />
          ) : (
            <div style={styles.empty}>
              <p style={{ color: '#80868b', fontSize: 16 }}>Vyberte email ze seznamu</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  app: { display: 'flex', height: '100vh', fontFamily: "'Google Sans', system-ui, sans-serif", color: '#202124' },
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  body: { flex: 1, display: 'flex', overflow: 'hidden' },
  empty: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' },
};
