import { experience } from '../../data';

export default function ExperienceSection() {
  return (
    <div className="space-y-5">
      {experience.map((exp, idx) => (
        <div
          key={idx}
          className="p-6 rounded-2xl bg-[#080e1e]/85 border border-sky-400/20 border-l-4 border-l-sky-400"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-white">
                {exp.role}
              </h3>
              <p className="text-sky-400 font-medium text-sm">{exp.company}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#0e172f] text-[11px] font-mono-tech text-sky-300 border border-sky-400/30 self-start">
              {exp.duration}
            </span>
          </div>

          <ul className="space-y-2 mb-4">
            {exp.description.map((desc, i) => (
              <li key={i} className="flex gap-2.5 text-slate-300 text-sm leading-relaxed">
                <span className="text-sky-400 mt-0.5">✦</span>
                <span>{desc}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            {exp.tech.map((t, i) => (
              <span
                key={i}
                className="px-2.5 py-1 text-[11px] font-mono-tech bg-[#04070f] text-sky-300 rounded-md border border-sky-400/20"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
