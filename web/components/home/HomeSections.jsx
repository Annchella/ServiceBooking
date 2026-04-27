export function TrustBanner() {
  return (
    <section className="trust-banner animate-scale">
      <div className="trust-grid">
        <div className="trust-item">
          <h3>50k+</h3>
          <p>Happy Customers</p>
        </div>
        <div className="trust-item">
          <h3>15k+</h3>
          <p>Verified Providers</p>
        </div>
        <div className="trust-item">
          <h3>4.8/5</h3>
          <p>Average Rating</p>
        </div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section className="home-section animate-slide">
      <div className="section-head">
        <h2>Why Choose OhoMAN?</h2>
        <p>We provide the best experience for your home maintenance</p>
      </div>
      <div className="features-row">
        <div className="feature-item">
          <div className="feature-icon">🛡️</div>
          <h4>Verified Pros</h4>
          <p>Every service provider goes through a rigorous background check and skill verification.</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">💎</div>
          <h4>Quality Assured</h4>
          <p>We guarantee high-quality work. If you're not satisfied, we'll make it right.</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">💰</div>
          <h4>Transparent Pricing</h4>
          <p>No hidden charges. See upfront pricing before you book your service.</p>
        </div>
      </div>
    </section>
  );
}
