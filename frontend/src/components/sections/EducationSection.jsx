import { Award, GraduationCap } from 'lucide-react';
import { education, certifications } from '../../data';

export default function EducationSection({ onSelectCert }) {
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <h3 className="font-display text-2xl font-semibold text-white flex items-center gap-2.5">
          <GraduationCap size={20} className="text-sky-400" /> Academic Journey
        </h3>
        {education.map((edu, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-[#080e1e]/85 border border-sky-400/20"
          >
            <h4 className="font-display text-xl font-semibold text-white mb-1">
              {edu.degree}
            </h4>
            <p className="text-sky-400 text-xs font-medium mb-3">{edu.institution}</p>
            <div className="flex justify-between items-center text-[11px] font-mono-tech">
              <span className="text-slate-400 bg-[#04070f] px-2.5 py-1 rounded-md border border-sky-400/15">
                {edu.duration}
              </span>
              <span className="px-2.5 py-1 bg-sky-500/15 text-sky-300 border border-sky-400/30 rounded-md">
                {edu.score}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h3 className="font-display text-2xl font-semibold text-white flex items-center gap-2.5">
          <Award size={20} className="text-sky-400" /> Certifications
        </h3>
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
          {certifications.map((cert, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => onSelectCert(cert)}
              className="w-full text-left flex gap-3.5 p-3.5 rounded-xl bg-[#080e1e]/85 border border-sky-400/20 hover:border-sky-400 hover:bg-[#0e172f] transition-all group"
            >
              <div className="w-24 h-16 shrink-0 rounded-lg overflow-hidden bg-[#04070f] border border-sky-400/20">
                <img
                  src={cert.image}
                  alt={cert.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    e.target.src =
                      'https://via.placeholder.com/240x160/080e1e/38bdf8?text=Cert';
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-display text-lg font-semibold text-white group-hover:text-sky-300 truncate">
                  {cert.title}
                </h4>
                <p className="text-xs font-mono-tech text-slate-400 mt-1">
                  <span className="text-sky-400">{cert.issuer}</span> &bull; {cert.date}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
