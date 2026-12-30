export function CategoryRadarChart({
  categories,
  compareCategories = null,
  primaryLabel = 'Current',
  compareLabel = 'Previous',
  activeCategoryId = null,
  onSelectCategory = null
}) {
  if (!categories || categories.length < 3) return null;

  const width = 400;
  const height = 324;
  const cx = width / 2;
  const cy = height / 2;
  const maxR = 88;
  const count = categories.length;

  const angleFor = (idx) => (Math.PI * 2 * idx) / count - Math.PI / 2;

  const pointAt = (idx, ratio) => {
    const a = angleFor(idx);
    return {
      x: cx + Math.cos(a) * maxR * ratio,
      y: cy + Math.sin(a) * maxR * ratio,
      cos: Math.cos(a),
      sin: Math.sin(a)
    };
  };

  const rings = [0.25, 0.5, 0.75, 1];

  function buildPoints(list) {
    return categories.map((cat, idx) => {
      const match = list.find((c) => c.categoryId === cat.categoryId) || cat;
      const pct = match.maxScore > 0 ? Math.min(1, match.score / match.maxScore) : 0;
      return pointAt(idx, Math.max(0.08, pct));
    });
  }

  const dataPoints = buildPoints(categories);
  const polygonPath = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const comparePoints = compareCategories ? buildPoints(compareCategories) : null;
  const comparePath = comparePoints
    ? comparePoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    : null;

  const summaryDesc = categories
    .map((c) => {
      const pct = c.maxScore > 0 ? Math.round((c.score / c.maxScore) * 100) : 0;
      return `${c.name}: ${pct}%`;
    })
    .join(', ');

  function splitLabel(name) {
    if (name.includes('&')) {
      const parts = name.split('&');
      return [`${parts[0].trim()} &`, parts.slice(1).join('&').trim()];
    }
    const words = name.split(' ');
    if (words.length >= 3) {
      const mid = Math.ceil(words.length / 2);
      return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
    }
    return [name];
  }

  return (
    <figure className="radar-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', maxWidth: `${width}px`, height: 'auto' }}
        role="img"
        aria-labelledby="radar-title radar-desc"
      >
        <title id="radar-title">{count}-Dimension Alignment Radar Chart</title>
        <desc id="radar-desc">{summaryDesc}</desc>

        {rings.map((r) => {
          const pts = categories
            .map((_, idx) => {
              const p = pointAt(idx, r);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return <polygon key={r} points={pts} fill="none" stroke="#DCD4C4" strokeWidth="1" />;
        })}

        {categories.map((cat, idx) => {
          const end = pointAt(idx, 1);
          const labelPos = pointAt(idx, 1.18);
          const lines = splitLabel(cat.name);
          const anchor =
            labelPos.cos > 0.25 ? 'start' : labelPos.cos < -0.25 ? 'end' : 'middle';
          const baseDy = labelPos.sin < -0.5 ? -4 : labelPos.sin > 0.5 ? 6 : 0;
          const isActive = activeCategoryId === cat.categoryId;

          return (
            <g
              key={cat.categoryId}
              className={onSelectCategory ? 'radar-axis-interactive' : undefined}
              onClick={onSelectCategory ? () => onSelectCategory(cat) : undefined}
              style={onSelectCategory ? { cursor: 'pointer' } : undefined}
            >
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke={isActive ? '#23382D' : '#DCD4C4'}
                strokeWidth={isActive ? '1.8' : '1'}
              />
              <text
                x={labelPos.x}
                y={labelPos.y + baseDy}
                textAnchor={anchor}
                dominantBaseline="middle"
                fill={isActive ? '#23382D' : '#16211B'}
                fontSize="11"
                fontWeight={isActive ? '700' : '600'}
                fontFamily="Commissioner, sans-serif"
              >
                {lines.map((line, lIdx) => (
                  <tspan
                    key={lIdx}
                    x={labelPos.x}
                    dy={lIdx === 0 ? 0 : 13}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}

        {comparePath && (
          <polygon
            points={comparePath}
            fill="rgba(184, 134, 59, 0.14)"
            stroke="#B8863B"
            strokeWidth="2"
            strokeDasharray="5 3"
          />
        )}

        <polygon
          points={polygonPath}
          fill="rgba(35, 56, 45, 0.22)"
          stroke="#23382D"
          strokeWidth="2.5"
        />

        {dataPoints.map((p, idx) => {
          const cat = categories[idx];
          const isActive = activeCategoryId === cat.categoryId;
          return (
            <circle
              key={cat.categoryId}
              cx={p.x}
              cy={p.y}
              r={isActive ? '7' : '4.5'}
              fill={isActive ? '#23382D' : '#B8863B'}
              stroke="#FBF8F2"
              strokeWidth="1.8"
              style={onSelectCategory ? { cursor: 'pointer' } : undefined}
              onClick={onSelectCategory ? () => onSelectCategory(cat) : undefined}
            />
          );
        })}
      </svg>
      <figcaption className="mono-num meta-muted" style={{ textAlign: 'center', marginTop: 4 }}>
        {comparePath
          ? `${primaryLabel} (solid) vs ${compareLabel} (dashed)`
          : `${count}-Dimension Balance · Click any point to inspect`}
      </figcaption>
    </figure>
  );
}
