import { Button, RotatingBadge } from '../ui';

export default function CtaSection() {
  return (
    <section className="cta-wrap">
      <div className="container">
        <div className="cta reveal">
          <RotatingBadge className="cta__badge" size={130} text="Your brand • Your rules • Your store • " />
          <h2 className="cta__title">
            Your business is one of a kind. <em>Your website should be too.</em>
          </h2>
          <p>Create your store today — it’s free to start and takes just a few minutes.</p>
          <div className="cta__actions">
            <Button to="/register" variant="light" size="lg" arrow>
              Create your store
            </Button>
            <Button href="#examples" variant="outline-light" size="lg">
              See examples
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
