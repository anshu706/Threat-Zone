import React from 'react';
import { Play, Eye } from 'lucide-react';
import { SHOWCASE_PROJECTS, type ShowcaseProject } from '../constants/showcase';

interface PinnedProjectShowcaseProps {
  onInspect: (project: ShowcaseProject) => void;
  onLaunchLive: (project: ShowcaseProject) => void;
}

export const PinnedProjectShowcase: React.FC<PinnedProjectShowcaseProps> = ({
  onInspect,
  onLaunchLive,
}) => {
  return (
    <div className="dh-showcase" id="scenarios">
      {SHOWCASE_PROJECTS.map((project) => (
        <section key={project.id} className="dh-sectionPin">
          <div className="dh-projectLink__wrap">
            {/* Background Cinematic Visual */}
            <div className="dh-projectLink__mediaWrap">
              <img
                src={project.image}
                alt={project.title}
                className="dh-projectLink__image"
                loading="lazy"
              />
              <div className="dh-projectLink__overlay" />
            </div>

            {/* Top Bar with Badge & Telemetry */}
            <div className="dh-projectLink__topBar">
              <div className="dh-projectLink__badge">
                <span className="dh-header__live-dot" />
                <span>{project.badge}</span>
              </div>

              <div className="dh-projectLink__telemetry-grid">
                {project.telemetry.map((t, i) => (
                  <div key={i} className="dh-projectLink__telemetry-item">
                    <span>{t.label}: </span>
                    <strong>{t.value}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Content Area */}
            <div className="dh-projectLink__content">
              <div className="dh-projectLink__index">
                {project.num} / SCENARIO ARCHIVE · {project.type}
              </div>
              <h2 className="dh-projectLink__title">{project.title}</h2>
              <p className="dh-projectLink__desc">{project.description}</p>

              <div className="dh-projectLink__actions">
                <button
                  type="button"
                  className="dh-btn-pill"
                  onClick={() => onLaunchLive(project)}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run In Simulator
                </button>
                <button
                  type="button"
                  className="dh-btn-pill-ghost"
                  onClick={() => onInspect(project)}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Inspect Consequence Physics
                </button>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
};
