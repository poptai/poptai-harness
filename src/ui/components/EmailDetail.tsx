import { useState } from 'react';
import { api, type EmailRow } from '../api.js';

interface EmailDetailProps {
  email: EmailRow;
  onUpdate: (e: EmailRow) => void;
}

type Tab = 'original' | 'spam' | 'extraction' | 'response';

export function EmailDetail({ email, onUpdate }: EmailDetailProps) {
  const [tab, setTab] = useState<Tab>('original');
  const [loading, setLoading] = useState(false);
  const [responseType, setResponseType] = useState<'yes' | 'no' | 'custom'>('yes');
  const [customInput, setCustomInput] = useState('');

  const spam = email.spam_result ? JSON.parse(email.spam_result) as { classification: string; confidence: number; method: string; reasons: string[] } : null;
  const extraction = email.extraction ? JSON.parse(email.extraction) as Record<string, unknown> : null;
  const draft = email.draft_response ? JSON.parse(email.draft_response) as { type: string; shortInput?: string; generatedText: string } : null;
  const rawFields = email.raw_fields ? JSON.parse(email.raw_fields) as Record<string, string> : {};

  async function runSpam() {
    setLoading(true);
    try { const updated = await api.analyzeSpam(email.id); onUpdate(updated); } finally { setLoading(false); }
  }

  async function runExtract() {
    setLoading(true);
    try { const updated = await api.extract(email.id); onUpdate(updated); } finally { setLoading(false); }
  }

  async function runRespond() {
    setLoading(true);
    try { const updated = await api.respond(email.id, responseType, customInput || undefined); onUpdate(updated); } finally { setLoading(false); }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'original', label: 'Originál' },
    { key: 'spam', label: 'Spam' },
    { key: 'extraction', label: 'Extrakce' },
    { key: 'response', label: 'Odpověď' },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.name}>{email.name || email.email || 'Bez jména'}</h2>
        <span style={styles.categoryBadge}>{email.category}</span>
        <span style={styles.statusBadge}>{email.status}</span>
      </div>

      <div style={styles.tabs}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{ ...styles.tab, ...(tab === t.key ? styles.tabActive : {}) }}
          >{t.label}</button>
        ))}
      </div>

      <div style={styles.content}>
        {tab === 'original' && (
          <div>
            <div style={styles.field}><strong>Email:</strong> {email.email}</div>
            <div style={styles.field}><strong>Telefon:</strong> {email.phone}</div>
            <div style={styles.field}><strong>Datum:</strong> {email.date_raw}</div>
            <div style={styles.field}><strong>Kategorie:</strong> {email.category}</div>
            <h3 style={styles.subTitle}>Zpráva</h3>
            <div style={styles.messageBox}>{email.message}</div>
            {Object.keys(rawFields).length > 0 && (
              <>
                <h3 style={styles.subTitle}>Další pole</h3>
                {Object.entries(rawFields).filter(([k]) => !['Čas odeslání', 'Jméno', 'Emailová adresa', 'E-mail', 'Telefonní číslo', 'Telefon', 'Zpráva'].includes(k)).map(([k, v]) => (
                  v ? <div key={k} style={styles.field}><strong>{k}:</strong> {v}</div> : null
                ))}
              </>
            )}
          </div>
        )}

        {tab === 'spam' && (
          <div>
            {spam ? (
              <div style={styles.card}>
                <div style={styles.field}>
                  <strong>Klasifikace:</strong>{' '}
                  <span style={{ color: spam.classification === 'spam' ? '#d93025' : '#1e8e3e', fontWeight: 600 }}>
                    {spam.classification}
                  </span>
                </div>
                <div style={styles.field}><strong>Jistota:</strong> {(spam.confidence * 100).toFixed(0)}%</div>
                <div style={styles.field}><strong>Metoda:</strong> {spam.method}</div>
                <div style={styles.field}><strong>Důvody:</strong> {spam.reasons.join(', ')}</div>
              </div>
            ) : (
              <p style={styles.empty}>Zatím neanalyzováno</p>
            )}
            <button onClick={runSpam} disabled={loading} style={styles.actionBtn}>
              {loading ? 'Analyzuji...' : spam ? '🔄 Znovu analyzovat' : '▶ Analyzovat spam'}
            </button>
          </div>
        )}

        {tab === 'extraction' && (
          <div>
            {extraction ? (
              <div style={styles.card}>
                {Object.entries(extraction).filter(([k]) => k !== 'rawFields').map(([k, v]) => (
                  <div key={k} style={styles.field}>
                    <strong>{k}:</strong> {typeof v === 'object' ? JSON.stringify(v) : String(v ?? '-')}
                  </div>
                ))}
              </div>
            ) : (
              <p style={styles.empty}>Zatím neextrahováno</p>
            )}
            <button onClick={runExtract} disabled={loading} style={styles.actionBtn}>
              {loading ? 'Extrahuji...' : extraction ? '🔄 Znovu extrahovat' : '▶ Extrahovat data'}
            </button>
          </div>
        )}

        {tab === 'response' && (
          <div>
            <div style={styles.responseControls}>
              {(['yes', 'no', 'custom'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setResponseType(t)}
                  style={{ ...styles.typeBtn, ...(responseType === t ? styles.typeBtnActive : {}) }}
                >
                  {t === 'yes' ? '✅ Ano' : t === 'no' ? '❌ Ne' : '✏️ Vlastní'}
                </button>
              ))}
            </div>
            {responseType === 'custom' && (
              <textarea
                value={customInput}
                onChange={e => setCustomInput(e.target.value)}
                placeholder="Krátká poznámka (např. 20 000 Kč, ozvu se za týden)..."
                style={styles.textarea}
              />
            )}
            <button onClick={runRespond} disabled={loading} style={styles.actionBtn}>
              {loading ? 'Generuji...' : '▶ Vygenerovat odpověď'}
            </button>
            {draft && (
              <div style={{ ...styles.card, marginTop: 16 }}>
                <div style={styles.field}><strong>Typ:</strong> {draft.type}</div>
                {draft.shortInput && <div style={styles.field}><strong>Vstup:</strong> {draft.shortInput}</div>}
                <h4 style={styles.subTitle}>Vygenerovaná odpověď</h4>
                <pre style={styles.responsePreview}>{draft.generatedText}</pre>
                <button
                  onClick={() => navigator.clipboard.writeText(draft.generatedText)}
                  style={{ ...styles.actionBtn, background: '#5f6368' }}
                >📋 Kopírovat</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  header: { padding: '16px 24px', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', gap: 12 },
  name: { margin: 0, fontSize: 18, color: '#202124' },
  categoryBadge: { fontSize: 12, background: '#e8f0fe', color: '#1a73e8', borderRadius: 4, padding: '2px 8px' },
  statusBadge: { fontSize: 12, background: '#e8eaed', borderRadius: 4, padding: '2px 8px', color: '#5f6368' },
  tabs: { display: 'flex', borderBottom: '1px solid #e0e0e0', padding: '0 24px' },
  tab: { padding: '12px 16px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 14, color: '#5f6368', borderBottom: '2px solid transparent' },
  tabActive: { color: '#1a73e8', borderBottomColor: '#1a73e8', fontWeight: 600 },
  content: { flex: 1, padding: 24, overflowY: 'auto' },
  field: { padding: '4px 0', fontSize: 14, color: '#3c4043' },
  subTitle: { margin: '16px 0 8px', fontSize: 14, color: '#5f6368' },
  messageBox: { background: '#f8f9fa', padding: 16, borderRadius: 8, fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' },
  card: { background: '#f8f9fa', padding: 16, borderRadius: 8, border: '1px solid #e0e0e0' },
  empty: { color: '#80868b', fontStyle: 'italic' },
  actionBtn: { marginTop: 12, padding: '8px 20px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14 },
  responseControls: { display: 'flex', gap: 8, marginBottom: 12 },
  typeBtn: { padding: '6px 14px', border: '1px solid #dadce0', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 13 },
  typeBtnActive: { background: '#e8f0fe', borderColor: '#1a73e8', color: '#1a73e8' },
  textarea: { width: '100%', minHeight: 80, padding: 12, border: '1px solid #dadce0', borderRadius: 8, fontSize: 14, resize: 'vertical', marginBottom: 8 },
  responsePreview: { background: '#fff', padding: 12, borderRadius: 6, border: '1px solid #e0e0e0', whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: 14, lineHeight: 1.6 },
};
