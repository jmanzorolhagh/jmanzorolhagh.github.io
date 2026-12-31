import "./works.scss";

const experience = [
  {
    id: "1",
    title: "Infrastructure & Data Engineer — Columbia CTV",
    desc: "Migrating legacy data from SharePoint and unstructured lists into normalized relational schemas in Dataverse.",
    points: [
      "Designing schemas covering users, projects, collaborators, and document records across thousands of legacy entries.",
      "Building cleaning, validation, and transformation pipelines that enforce referential integrity end-to-end.",
      "Developing the frontend interface for structured data access and supporting network infrastructure and IT operations."
    ],
    tech: "Dataverse, SQL, ETL Pipelines, Data Modeling, Relational Schemas",
    img: "./assets/ctv.png",
    rep: null,
    repoText: "Internal Project"
  },
  {
    id: "sawtell-lab",
    title: "Undergraduate Research — Sawtell Lab",
    desc: "Computational neuroscience research at Columbia’s Zuckerman Institute.",
    points: [
      "Analyzed the time intervals between electrical pulses in Python and compared observed signaling patterns with prior research.",
      "Training behavioral classification models with PoseR using multi-fish tracking data."
    ],
    tech: "Python, PoseR",
    img: "./assets/fish-tracking-illustration.webp",
    imgClass: "white-bg",
    imgAlt: "Illustration of four fictional fish with color-coded tracking outlines, centroid markers, and short motion trails."
  },
  {
    id: "3",
    title: "Junior Embedded & QA Engineer — goTenna",
    desc: "Developed and debugged C/C++ firmware for mesh networking devices under real-time constraints, working with BLE and WiFi at the register and packet level.",
    points: [
      "Reverse-engineered proprietary BLE hex message formats to decode command sequences triggering device firmware functions.",
      "Built device-to-mobile communication interfaces for command and telemetry.",
      "Automated CI/CD pipelines for embedded test cycles."
    ],
    tech: "Embedded C/C++, BLE, WiFi, Reverse Engineering, CI/CD",
    img: "./assets/ble.png",
    imgClass: "zoom-image",
    rep: null,
    repoText: "Private"
  },
  {
    id: "5",
    title: "Junior Backend Engineer — J&H Corp",
    desc: "Designed and maintained RESTful APIs powering core e-commerce functions: product catalog, cart management, and checkout.",
    points: [
      "Built backend services in Node.js, Express, and MongoDB.",
      "Collaborated with frontend and infrastructure teams on deployment and integration."
    ],
    tech: "Node.js, Express, MongoDB, RESTful APIs",
    img: "./assets/mern.webp",
    rep: null,
    repoText: "Private"
  }
];

const projects = [
  {
    id: "broker-execution-quality",
    title: "Broker Execution Quality Study",
    status: "In progress",
    desc: "Fidelity and Rockefeller had the lowest estimated execution costs among 21 brokers for market orders under $50,000 from August to October 2026. Robinhood ranked 16th by point estimate, with a possible rank of 15th or 16th. In October, matching orders by stock, lot type, and size narrowed Robinhood’s cost gap with Schwab from 10.7¢ to 2.0¢ per $1,000 traded and its gap with Fidelity from 15.8¢ to 7.7¢.",
    points: [
      "Built a Python and DuckDB pipeline that validates monthly SEC Rule 605 reports and records when each version became available.",
      "Estimated stock-level bootstrap intervals to show how much uncertainty remained after comparing brokers on a common mix of orders."
    ],
    nextSteps: [
      "Compare realized spreads from 50 milliseconds to five minutes after execution.",
      "Forecast average execution costs by order group and test them against the last available monthly report.",
      "Build a C++ Nasdaq order-book replay to test how quote timing affects simulated execution costs."
    ],
    tech: "Python, SQL, DuckDB, pandas, NumPy",
    img: "./assets/broker-rankings-preview.webp",
    imgClass: "white-bg ranking-preview",
    imgAlt: "Selected broker rankings, August–October 2026. Estimated execution costs in cents per $1,000 traded: Fidelity 3.6, Rockefeller 5.0, Vanguard 7.8, Schwab 11.1, Robinhood 18.7, and Oppenheimer 34.3. Dots show estimates and lines show 95% bootstrap intervals.",
    link: "/assets/broker-rankings.webp",
    linkText: "View all 21 broker rankings"
  },
  {
    id: "2",
    title: "Citi Bike Balancr — Real-Time Mobility Forecasting",
    desc: "I built Balancr to forecast empty Citi Bike stations and test where to send rebalancing trucks. Across 72 Upper Manhattan stations and 20 held-out December days, the model’s restocking choices were estimated to help 12% more riders than a rule based on bikes remaining and time of day. In a simulation with travel and handling time, that gain fell to 3–4% with two or more trucks.",
    points: [
      "Combined minute-by-minute station readings with trip history. On 30-minute empty-station forecasts, the calibrated model lowered Brier error from 0.0594 for persistence to 0.0382.",
      "Built a C++20 engine to replay station events and validated that it reproduced the Python implementation’s final state on a 161,120-event test."
    ],
    tech: "Python, C++20, SQLite, scikit-learn, GBFS",
    img: "./assets/citibike.png",
    imgClass: "light-bg",
    rep: null,
    link: "/balancr/",
    linkText: "View Interactive Results"
  },
  {
    id: "4",
    title: "NFC KeyVault — Tap-to-Run Windows Automation",
    desc: "Independent hardware/software venture: tap an NFC tag to launch any Windows script or program — one-tap dev environment setup, workspace launches, and routine workflows.",
    points: [
      "ESP32 firmware in C polls a PN532 reader over UART and reports tag UIDs to the host.",
      "A .NET Windows service authenticates UIDs against a hot-reloaded JSON vault and dispatches scripts across Windows session boundaries.",
      "Full deployment pipeline included for installation, service registration, and updates."
    ],
    tech: "ESP32, C, C#/.NET, PowerShell, PN532, UART",
    img: "./assets/esp32-1.png",
    rep: "https://github.com/jmanzorolhagh/nfc_keyvault"
  }
];

const workGroups = [
  { id: "independent-projects", title: "Projects", items: projects },
  { id: "work-experience", title: "Experience", items: experience }
];

function WorkCard({ project, featured }) {
  return (
    <article className={`project-card ${featured ? "featured" : ""}`}>
      {project.img && (
        <div className={`item-image-container ${project.imgClass || ""}`}>
          <div
            className="item-image"
            style={{ backgroundImage: `url(${project.img})` }}
            aria-label={project.imgAlt || project.title}
            role="img"
          ></div>
        </div>
      )}

      <div className="item-content">
        {project.status && <span className="project-status">{project.status}</span>}
        <h4 className="card-title">{project.title}</h4>
        <p>{project.desc}</p>
        <ul>
          {project.points.map((point, index) => (
            <li key={index}>{point}</li>
          ))}
        </ul>
        {project.nextSteps && (
          <div className="next-steps">
            <h5>Next steps</h5>
            <ul>
              {project.nextSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>
        )}
        <span className="tech-stack">
          <strong>Tech:</strong> {project.tech}
        </span>

        {(project.rep || project.link || project.repoText) && (
          <div className="repo-link-container">
            {project.link ? (
              <a href={project.link}>{project.linkText}</a>
            ) : project.rep ? (
              <a href={project.rep} target="_blank" rel="noopener noreferrer">
                View Repository
              </a>
            ) : (
              <span className="repo-private">{project.repoText}</span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function Works() {
  return (
    <section className="Works" id="works">
      <div className="works-shell">
        <div className="header">
          <h2>Selected Work</h2>
          <nav className="work-nav" aria-label="Selected work categories">
            {workGroups.map(({ id, title }) => (
              <a key={id} href={`#${id}`}>{title}</a>
            ))}
          </nav>
        </div>

        {workGroups.map(({ id, title, items }) => (
          <section className="work-group" id={id} key={id} aria-labelledby={`${id}-title`}>
            <h3 id={`${id}-title`} className="work-group-title">{title}</h3>
            <div className="works-grid">
              {items.map((project, index) => (
                <WorkCard key={project.id} project={project} featured={index === 0} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
