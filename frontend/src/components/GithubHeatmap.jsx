import { GitHubCalendar } from 'react-github-calendar';
import TiltCard from './TiltCard';
import { Activity } from 'lucide-react';

export default function GithubHeatmap() {
  const explicitTheme = {
    light: ['#0f172a', '#1e3a8a', '#1d4ed8', '#0284c7', '#38bdf8'],
    dark: ['#0b1224', '#172554', '#1d4ed8', '#0ea5e9', '#7dd3fc'],
  };

  return (
    <TiltCard>
      <div className="glass-panel p-8 md:p-10 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl group-hover:bg-sky-500/15 transition-all duration-700" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h3 className="font-display text-3xl font-bold text-white flex items-center gap-3 tracking-tight">
              <Activity className="text-sky-400" size={28} />
              Open Source Activity
            </h3>
            <p className="text-slate-400 mt-1 text-sm font-medium">Real-time GitHub Contributions</p>
          </div>

          <div className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-[#0b1224]/90 border border-sky-400/25 rounded-full text-xs font-mono-tech font-medium text-sky-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Data API
          </div>
        </div>

        <div className="relative z-10 w-full overflow-x-auto pb-2 custom-scrollbar">
          <div className="min-w-[750px] flex justify-center p-5 bg-[#050914]/80 rounded-xl border border-sky-400/15">
            <GitHubCalendar
              username="Keshavsingh045"
              colorScheme="dark"
              theme={explicitTheme}
              fontSize={13}
              blockSize={13}
              blockMargin={6}
              hideColorLegend={false}
              hideMonthLabels={false}
              hideTotalCount={false}
            />
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
