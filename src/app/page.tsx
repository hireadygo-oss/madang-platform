const status = [
  { label: "Pilot seller", value: "Dapur Mba Yuna" },
  { label: "Order cutoff", value: "07.30 WIB" },
  { label: "Daily capacity", value: "30 portions" },
  { label: "Payments", value: "Simulation only" },
];

export default function HomePage() {
  return (
    <main className="shell">
      <header className="header">
        <span className="wordmark">MADANG<span className="dot">.</span></span>
        <span className="tag">Development preview</span>
      </header>
      <section className="hero">
        <p className="eyebrow">Campus food, thoughtfully ordered</p>
        <h1>Good food. Less waiting.</h1>
        <p className="lead">
          MADANG is being built for campus food pre-orders, starting with
          Dapur Mba Yuna. Ordering is not available in this preview.
        </p>
        <div className="notice" role="status">
          <strong>Prototype only.</strong> No real orders, payments, or
          customer information are accepted.
        </div>
      </section>
      <section className="summary" aria-label="Project information">
        {status.map((item) => (
          <div className="summaryItem" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </section>
      <footer className="footer">
        <span>Designed for Pradita campus operations</span>
        <a href="https://www.figma.com/design/BHQM2YJlREKvsLNXgmVHpA/Madang?node-id=16-615" target="_blank" rel="noreferrer">Original Figma reference</a>
      </footer>
    </main>
  );
}
