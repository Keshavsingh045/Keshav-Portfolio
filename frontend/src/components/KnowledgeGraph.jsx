import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { skills, projects, experience } from '../data';
import TiltCard from './TiltCard';

export default function KnowledgeGraph() {
  const fgRef = useRef();
  const [hoverNode, setHoverNode] = useState(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef(null);

  const graphData = useMemo(() => {
    const nodes = [];
    const links = [];
    const nodeMap = new Set();

    const addNode = (id, group, val, name) => {
      if (!nodeMap.has(id)) {
        nodes.push({ id, group, val, name: name || id });
        nodeMap.add(id);
      }
    };

    addNode('Keshav', 'root', 20, 'Keshav Kundan');

    const allSkills = [...skills.hard, ...skills.soft];
    allSkills.forEach((skill) => {
      addNode(skill, 'skill', 5);
      links.push({ source: 'Keshav', target: skill, value: 1 });
    });

    projects.forEach((proj) => {
      addNode(proj.title, 'project', 12);
      links.push({ source: 'Keshav', target: proj.title, value: 2 });
      proj.tech.forEach((tech) => {
        const techMatch = allSkills.find((s) => s.toLowerCase() === tech.toLowerCase()) || tech;
        addNode(techMatch, 'skill', 5);
        links.push({ source: proj.title, target: techMatch, value: 3 });
      });
    });

    experience.forEach((exp) => {
      addNode(exp.role, 'experience', 10, exp.company);
      links.push({ source: 'Keshav', target: exp.role, value: 2 });
      exp.tech.forEach((tech) => {
        const techMatch = allSkills.find((s) => s.toLowerCase() === tech.toLowerCase()) || tech;
        addNode(techMatch, 'skill', 5);
        links.push({ source: exp.role, target: techMatch, value: 3 });
      });
    });

    return { nodes, links };
  }, []);

  // Responsive Canvas Size
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight || 500
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Pre-process neighbor nodes for quick hover lookup
  const getNeighbors = useCallback((nodeId) => {
    if (!nodeId) return new Set();
    const neighbors = new Set();
    graphData.links.forEach(link => {
      const srcId = typeof link.source === 'object' ? link.source.id : link.source;
      const tgtId = typeof link.target === 'object' ? link.target.id : link.target;
      if (srcId === nodeId) neighbors.add(tgtId);
      if (tgtId === nodeId) neighbors.add(srcId);
    });
    return neighbors;
  }, [graphData.links]);

  const handleNodeHover = useCallback((node) => {
    setHoverNode(node || null);
  }, []);

  const hoverNeighbors = hoverNode ? getNeighbors(hoverNode.id) : new Set();

  return (
    <TiltCard className="w-full">
      <div 
        ref={containerRef} 
        className="glass-panel w-full h-[500px] rounded-2xl overflow-hidden relative border border-sky-400/25"
      >
        <div className="absolute top-4 left-6 z-10 pointer-events-none">
          <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2 font-display">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse"></span>
            Skill & Project Neural Graph
          </h3>
          <p className="text-xs text-slate-400 font-medium">Drag, Zoom & Hover to explore connections.</p>
        </div>

        <div className="absolute top-4 right-6 z-10 pointer-events-none flex gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-slate-300"><span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span> Skills</div>
          <div className="flex items-center gap-1.5 text-slate-300"><span className="w-2.5 h-2.5 rounded-full bg-indigo-400"></span> Projects</div>
          <div className="flex items-center gap-1.5 text-slate-300"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Experience</div>
        </div>

        {graphData.nodes.length > 0 && (
          <ForceGraph2D
            ref={fgRef}
            width={dimensions.width}
            height={dimensions.height}
            graphData={graphData}
            enableZoomInteraction={!isMobile}
            enablePanInteraction={!isMobile}
            nodeLabel="name"
            nodeRelSize={6}
            nodeColor={(node) => {
              if (hoverNode) {
                if (node.id === hoverNode.id) return '#ffffff';
                if (hoverNeighbors.has(node.id)) {
                   if (node.group === 'skill') return '#38bdf8';
                   if (node.group === 'project') return '#818cf8';
                   if (node.group === 'experience') return '#34d399';
                   return '#ffffff';
                }
                return '#1e293b';
              }
              if (node.group === 'root') return '#ffffff';
              if (node.group === 'project') return '#818cf8';
              if (node.group === 'experience') return '#34d399';
              return '#38bdf8';
            }}
            linkColor={(link) => {
              const srcId = typeof link.source === 'object' ? link.source.id : link.source;
              const tgtId = typeof link.target === 'object' ? link.target.id : link.target;
              if (hoverNode) {
                if (srcId === hoverNode.id || tgtId === hoverNode.id) return 'rgba(56, 189, 248, 0.85)';
                return 'rgba(30, 41, 59, 0.25)';
              }
              return 'rgba(56, 189, 248, 0.22)';
            }}
            linkWidth={(link) => {
              const srcId = typeof link.source === 'object' ? link.source.id : link.source;
              const tgtId = typeof link.target === 'object' ? link.target.id : link.target;
              if (hoverNode && (srcId === hoverNode.id || tgtId === hoverNode.id)) return 2;
              return 1;
            }}
            nodeCanvasObject={(node, ctx, globalScale) => {
              // Draw node
              const label = node.name;
              const fontSize = node.val / 2;
              ctx.font = `${fontSize}px Inter, sans-serif`;

              // Background Circle
              ctx.beginPath();
              ctx.arc(node.x, node.y, node.val, 0, 2 * Math.PI, false);
              ctx.fillStyle = node.color;
              ctx.fill();

              // Highlight outline for hover
              if (hoverNode && node.id === hoverNode.id) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.stroke();
                
                // Glow effect
                ctx.shadowBlur = 15;
                ctx.shadowColor = node.color;
              } else {
                ctx.shadowBlur = 0;
              }

              // Only show text for larger nodes or when zoomed in/hovered
              const isHovered = hoverNode && (node.id === hoverNode.id || hoverNeighbors.has(node.id));
              if (globalScale > 1.5 || node.val > 8 || isHovered) {
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = (hoverNode && !isHovered) ? '#475569' : '#f8fafc';
                
                // Position text below bubble
                ctx.fillText(label, node.x, node.y + node.val + fontSize);
              }
            }}
            onNodeHover={handleNodeHover}
            cooldownTicks={100}
            onEngineStop={() => fgRef.current.zoomToFit(400, 50)}
          />
        )}
      </div>
    </TiltCard>
  );
}
