import { useState } from 'react';
import { api, type Stats } from '../api.js';

interface BatchToolbarProps {
  stats: Stats | null;
  onComplete: () => void;
}

export function BatchToolbar({ stats, onComplete }: BatchToolbarProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function batchSpam() {
    setLoading('spam');
    setResult(null);
    try {
      const r = await api.batchAnalyzeSpam();
      setResult(`Zpracováno: ${r.processed}, Spam: ${r.spam ?? 0}, Čisté: ${r.clean ?? 0}, Chyby: ${r.errors}`);
      onComplete();
    } finally { setLoading(null); }
  }

  async function batchExtract() {
    setLoading('extract');
    setResult(null);
    try {
      const r = await api.batchExtract();
      setResult(`Extrahováno: ${r.processed}, Chyby: ${r.errors}`);
      onComplete();
    } finally { setLoading(null); }
  }

  const raw = stats?.byStatus['raw'] ?? 0;
  const clean = stats?.byStatus['clean'] ?? 0;

  return (
    <div style={styles.toolbar}>
      <button onClick={batchSpam} disabled={!!loading} style={styles.btn}>
        {loading === 'spam' ? '⏳ Analyzuji...' : `🔍 Spam filtr (${raw} čeká)`}
      </button>
      <button onClick={batchExtract} disabled={!!loading} style={styles.btn}>
        {loading === 'extract' ? '⏳ Extrahuji...' : `📊 Extrahovat čisté (${clean})`}
      </button>
      {stats && <span style={styles.stat}>{stats.total} emailů celkem</span>}
      {result && <span style={styles.result}>{result}</span>}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  toolbar: { padding: '8px 16px', borderBottom: '1px solid #e0e0e0', display: 'flex', gap: 12, alignItems: 'center', background: '#fff', flexWrap: 'wrap' },
  btn: { padding: '6px 16px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
  stat: { fontSize: 13, color: '#5f6368' },
  result: { fontSize: 13, color: '#1e8e3e', fontWeight: 500 },
};
