export default function DesertFallback() {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 28% 36%, rgba(56, 189, 248, 0.24) 0%, rgba(30, 58, 138, 0.28) 36%, rgba(4, 7, 15, 0.96) 76%, #04070f 100%)',
      }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.16) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#04070f]/40 via-transparent to-[#04070f]/95" />
    </div>
  );
}
