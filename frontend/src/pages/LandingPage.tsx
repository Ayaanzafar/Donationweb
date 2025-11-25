import { Link } from 'react-router-dom';

const heroPoints = [
  'Match surplus meals with charities and families in minutes.',
  'Coordinate drivers and delivery milestones in one timeline.',
  'Track impact with transparent metrics across every role.',
];

const roleCards = [
  { title: 'Donors', description: 'Create, pause, or complete listings and manage every incoming request.' },
  { title: 'Charities', description: 'Act as donor or recipient, redistribute food, and confirm deliveries.' },
  { title: 'Recipients', description: 'Browse, filter, and request donations while tracking delivery progress.' },
  { title: 'Drivers', description: 'See all assigned routes and update pickup, transit, and delivered states instantly.' },
  { title: 'Admins', description: 'See the entire network, triage reports, and monitor live platform stats.' },
];

const LandingPage = () => (
  <main className="landing">
    <header className="hero">
      <p className="eyebrow">Community Food Exchange</p>
      <h1>Connect donors, charities, recipients, drivers, and admins on a single mission-control.</h1>
      <p className="lede">
        Launch a full workflow that covers every use case you listed—authentication, listings, requests, deliveries,
        and reporting—backed by a modern React + Express stack.
      </p>
      <div className="hero-actions">
        <Link to="/signup" className="btn btn-primary">
          Get Started
        </Link>
        <Link to="/login" className="btn btn-secondary">
          I already have an account
        </Link>
      </div>
      <ul className="hero-points">
        {heroPoints.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </header>

    <section className="role-grid">
      {roleCards.map((card) => (
        <article key={card.title}>
          <h3>{card.title}</h3>
          <p>{card.description}</p>
        </article>
      ))}
    </section>

    <section className="impact">
      <div>
        <h2>Operational visibility for every stakeholder.</h2>
        <p>
          Out-of-the-box dashboards give your team clarity across donation supply, live delivery status, and historical
          performance. Pair it with the included backend APIs to customize automation, notifications, or analytics.
        </p>
      </div>
      <div className="impact-stats">
        <div>
          <span>4,500+</span>
          <p>Meals served with our demo data.</p>
        </div>
        <div>
          <span>25</span>
          <p>Use cases covered end-to-end.</p>
        </div>
        <div>
          <span>5</span>
          <p>Role-specific panels pre-built.</p>
        </div>
      </div>
    </section>
  </main>
);

export default LandingPage;

