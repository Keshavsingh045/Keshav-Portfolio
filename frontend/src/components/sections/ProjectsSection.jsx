import { ExternalLink } from 'lucide-react';
import { FiGithub as Github } from 'react-icons/fi';
import { projects } from '../../data';

export default function ProjectsSection() {
  return (
    <div className="grid md:grid-cols-2 gap-5">
      {projects.map((project, idx) => (
        <div
          key={idx}
          className="p-6 rounded-2xl bg-[#080e1e]/85 border border-sky-400/20 flex flex-col justify-between"
        >
          <div>
            <div className="flex justify-between items-start gap-2 mb-3">
              <h3 className="font-display text-2xl font-semibold text-white">
                {project.title}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#0e172f] border border-sky-400/25 text-sky-300 text-[11px] font-mono-tech">
                {project.year}
              </span>
            </div>

            <p className="text-slate-300 text-sm leading-relaxed mb-5">
              {project.description}
            </p>
          </div>

          <div>
            <div className="flex flex-wrap gap-2 mb-5">
              {project.tech.map((t, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 text-[11px] font-mono-tech bg-[#04070f] text-slate-200 rounded-md border border-sky-400/20"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-sky-400/15">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-bold rounded-xl text-xs"
                >
                  <ExternalLink size={14} /> Live Demo
                </a>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-[#0e172f] hover:bg-[#162347] text-white font-semibold rounded-xl text-xs border border-sky-400/25 hover:border-sky-400 transition-colors"
                >
                  <Github size={14} className="text-sky-400" />
                  {project.liveUrl ? 'Source Code' : 'Explore on GitHub'}
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
