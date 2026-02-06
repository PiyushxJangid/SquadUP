import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1>Find Your Perfect Project Team</h1>
              <p>
                Connect with like-minded professionals, join exciting projects, and build
                your portfolio through meaningful collaboration.
              </p>
              <div className="hero-actions">
                {isAuthenticated ? (
                  <Link to="/projects" className="btn btn-primary btn-lg">
                    Explore Projects
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-primary btn-lg">
                      Get Started
                    </Link>
                    <Link to="/projects" className="btn btn-outline btn-lg">
                      Browse Projects
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose SquadUp?</h2>
            <p>Our platform makes team collaboration easier than ever before</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <i data-feather="users"></i>
              </div>
              <h3>Find Your Team</h3>
              <p>
                Connect with professionals who complement your skills and share your passion.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i data-feather="briefcase"></i>
              </div>
              <h3>Join Projects</h3>
              <p>
                Browse and apply to exciting projects that match your expertise and interests.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i data-feather="star"></i>
              </div>
              <h3>Showcase Skills</h3>
              <p>
                Build your portfolio with real projects and get recognized for your
                contributions.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <i data-feather="message-circle"></i>
              </div>
              <h3>Real-time Chat</h3>
              <p>
                Communicate effectively with team members through our integrated messaging
                system.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Get started in just a few simple steps</p>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Create Your Profile</h3>
                <p>
                  Sign up and showcase your skills, experience, and portfolio to stand out.
                </p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Discover Projects</h3>
                <p>
                  Browse through available projects or create your own to find the perfect
                  match.
                </p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Connect & Collaborate</h3>
                <p>
                  Join a team, communicate with members, and start working together.
                </p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>Complete & Showcase</h3>
                <p>
                  Finish projects, receive feedback, and add them to your growing portfolio.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;

