import { useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { DISCORD_ID, SHOWCASE_PROJECTS } from '../config/portfolio';
import { getAvatarUrl } from '../utils/discord';

export default function ShowcaseMatrix({ lanyard, brandTitle }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const avatarUrl = getAvatarUrl(lanyard?.discord_user || { id: DISCORD_ID }, 64);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 5, y: -ny * 4 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const handleVisitClick = (e, project) => {
    e.stopPropagation();
    if (project.url.startsWith('#')) {
      e.preventDefault();
      document.querySelector(project.url)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="showcase"
      className="showcase-section"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <div className="showcase-header">
        <div className="section-badge">
          <span className="section-badge-dot" aria-hidden="true" />
          <span>DEPLOYED SYSTEMS // ARCHITECTURE MATRIX</span>
        </div>

        <h2 className="showcase-title">
          <span className="showcase-title-top">ENGINEERED</span>
          <span className="showcase-title-bottom">SYSTEMS.</span>
        </h2>

        <p className="showcase-subtitle">
          Live web platforms, Discord bots, and interactive apps engineered by {brandTitle}.
        </p>
      </div>

      <div className="showcase-mask-y">
        <div className="matrix-stage">
          <div
            className="matrix-grid-3d"
            style={{
              '--tilt-x': `${16 + tilt.y}deg`,
              '--tilt-y': `${-9 + tilt.x}deg`,
            }}
          >
            {SHOWCASE_PROJECTS.map((project, index) => {
              const isOnline = project.status === 'ONLINE';
              const isExternal = !project.url.startsWith('#');

              return (
                <div
                  key={project.id}
                  className={`matrix-card-slot slot-${index}`}
                  style={{
                    animationDelay: `${(index * 0.55) % 4}s`,
                    animationDuration: `${5.8 + (index % 3) * 0.9}s`,
                  }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    className={`matrix-card ${project.featured ? 'is-featured' : ''}`}
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                  >
                    <div>
                      <div className="matrix-card-top">
                        <span className="matrix-pill-left">
                          {isOnline && (
                            <span
                              className="section-badge-dot"
                              style={{ width: 5, height: 5 }}
                              aria-hidden="true"
                            />
                          )}
                          <span>{isOnline ? 'ONLINE' : project.tech}</span>
                        </span>
                        <span className="matrix-pill-right">{project.category}</span>
                      </div>

                      <h3 className="matrix-card-title">{project.title}</h3>
                      <p className="matrix-card-desc">{project.description}</p>
                    </div>

                    <div className="matrix-card-footer">
                      <div className="matrix-card-author">
                        <span className="matrix-author-icon">
                          <img src={avatarUrl} alt="" />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div className="matrix-author-name">{brandTitle}</div>
                          <div className="matrix-author-domain">{project.domain}</div>
                        </div>
                      </div>

                      <a
                        href={project.url}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noreferrer' : undefined}
                        className="matrix-visit-btn"
                        onClick={(e) => handleVisitClick(e, project)}
                      >
                        <span>VISIT</span>
                        <ArrowUpRight size={11} />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {selectedProject && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span className="matrix-pill-left">
                {selectedProject.status === 'ONLINE' && (
                  <span className="section-badge-dot" style={{ width: 5, height: 5 }} />
                )}
                <span>{selectedProject.tech} // {selectedProject.category}</span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="contact-action-btn"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <h3
              id="modal-project-title"
              style={{
                marginTop: 18,
                fontSize: '1.35rem',
                fontWeight: 900,
                letterSpacing: '-0.02em',
                color: '#ffffff',
                textTransform: 'uppercase',
              }}
            >
              {selectedProject.title}
            </h3>

            <p style={{ marginTop: 10, fontSize: '0.88rem', lineHeight: 1.6, color: '#94a3b8' }}>
              {selectedProject.description}
            </p>

            <div style={{ marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {selectedProject.stack.map((tech) => (
                <span key={tech} className="discord-flag-pill">
                  {tech}
                </span>
              ))}
            </div>

            <div
              style={{
                marginTop: 24,
                paddingTop: 18,
                borderTop: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <span className="matrix-author-domain" style={{ fontSize: '0.75rem' }}>
                {selectedProject.domain}
              </span>
              <a
                href={selectedProject.url}
                target={selectedProject.url.startsWith('#') ? undefined : '_blank'}
                rel={selectedProject.url.startsWith('#') ? undefined : 'noreferrer'}
                className="contact-btn-primary"
                style={{ padding: '10px 18px', fontSize: '0.72rem' }}
                onClick={(e) => {
                  if (selectedProject.url.startsWith('#')) {
                    e.preventDefault();
                    const target = selectedProject.url;
                    setSelectedProject(null);
                    document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                <span>Open System</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
