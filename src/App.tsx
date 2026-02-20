function App() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 20, fontFamily: 'system-ui' }}>
      <h1>Poptai Harness</h1>
      <p>Email pipeline test harness. Load CSVs, run spam filter, extract data, generate responses.</p>
      <p style={{ color: '#888' }}>
        UI is a work in progress. Use <code>pnpm pipeline</code> for CLI access.
      </p>
    </div>
  );
}

export default App;
