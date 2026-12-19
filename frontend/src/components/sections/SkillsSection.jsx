import { Award, Layout, Server } from 'lucide-react';
import { skills } from '../../data';
import KnowledgeGraph from '../KnowledgeGraph';
import GithubHeatmap from '../GithubHeatmap';

export default function SkillsSection() {
  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#080e1e]/85 border border-sky-400/20">
          <h3 className="font-display text-2xl font-semibold text-white mb-4 flex items-center gap-2.5">
            <Layout size={20} className="text-sky-400" /> Core Technologies
          </h3>
          <div className="flex flex-wrap gap-2">
            {skills.hard.map((skill, i) => (
              <span
                key={i}
                className="px-3 py-1.5 bg-[#0e172f] border border-sky-400/25 text-slate-100 font-medium text-xs rounded-lg"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-[#080e1e]/85 border border-sky-400/20">
            <h3 className="font-display text-2xl font-semibold text-white mb-3 flex items-center gap-2.5">
              <Server size={20} className="text-sky-400" /> Professional Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.soft.map((skill, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 bg-[#0e172f] border border-sky-400/20 text-slate-300 text-xs rounded-lg"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#080e1e]/85 border border-sky-400/20">
            <h3 className="font-display text-2xl font-semibold text-white mb-2 flex items-center gap-2.5">
              <Award size={20} className="text-indigo-400" /> Problem Solving
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed mb-3">
              {skills.problemSolving.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {skills.problemSolving.badges.map((badge, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/15 text-sky-300 border border-sky-400/35 text-xs font-mono-tech rounded-lg"
                >
                  <Award size={13} /> {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <KnowledgeGraph />
      <GithubHeatmap />
    </div>
  );
}
