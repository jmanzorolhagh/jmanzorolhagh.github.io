import "./intro.scss";

export default function Intro() {
  return (
    <section className="intro" id="intro">
      <div className="intro-grid">
        <div className="wrapper">
        <h1>Joshua Manzorolhagh</h1>
        <h3>Mathematics-Statistics @ Columbia | C++/Python &amp; Real-Time Systems</h3>
        <p>
          I am a Columbia University Mathematics-Statistics candidate with a
          minor in Computer Science and 3+ years of professional experience
          across embedded systems, backend development, and data infrastructure.
          My core strengths are in C/C++, Python, and statistical computing.
        </p>
        <p>
          I build data pipelines and test how models can inform decisions. My
          recent projects compare retail brokers’ stock execution costs and use
          live Citi Bike data to forecast empty stations and simulate where to
          send rebalancing trucks.
        </p>
        <p className="goal">
          I am especially interested in low-latency systems, short-horizon
          forecasting, risk management, and performance modeling. Please reach out with any
          research collaborations and engineering opportunities in these areas!
        </p>
          <div className="buttons">
            <a href="#works" className="btn btn-primary">View My Work</a>
            <a href="/assets/joshua-manzorolhagh-resume.pdf" download className="btn btn-outline">
              Download Resume
            </a>
          </div>
        </div>

        <div className="signal-visual" aria-hidden="true">
          <div className="signal-band"></div>
          <div className="signal-trace"></div>
          <div className="signal-points">
            {Array.from({ length: 12 }, (_, index) => <span key={index}></span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
