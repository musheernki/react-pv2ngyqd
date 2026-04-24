import React from 'react';
import { useState, useEffect, useCallback, useRef } from 'react';

// ─── Mock Pricing Database ────────────────────────────────────────────────────
const PRICING_DB = {
  compute: {
    aws: {
      'us-east-1': { perVCPU: 0.048, perGB: 0.006, name: 'EC2 t3' },
      'us-west-2': { perVCPU: 0.052, perGB: 0.0065, name: 'EC2 t3' },
      'eu-west-1': { perVCPU: 0.056, perGB: 0.007, name: 'EC2 t3' },
      'ap-southeast-1': { perVCPU: 0.058, perGB: 0.0072, name: 'EC2 t3' },
      'ap-northeast-1': { perVCPU: 0.062, perGB: 0.0078, name: 'EC2 t3' },
    },
    azure: {
      'us-east-1': { perVCPU: 0.052, perGB: 0.0065, name: 'B-series VM' },
      'us-west-2': { perVCPU: 0.054, perGB: 0.0068, name: 'B-series VM' },
      'eu-west-1': { perVCPU: 0.058, perGB: 0.0073, name: 'B-series VM' },
      'ap-southeast-1': { perVCPU: 0.062, perGB: 0.0078, name: 'B-series VM' },
      'ap-northeast-1': { perVCPU: 0.066, perGB: 0.0083, name: 'B-series VM' },
    },
    gcp: {
      'us-east-1': { perVCPU: 0.044, perGB: 0.0059, name: 'N2 Standard' },
      'us-west-2': { perVCPU: 0.046, perGB: 0.0062, name: 'N2 Standard' },
      'eu-west-1': { perVCPU: 0.052, perGB: 0.007, name: 'N2 Standard' },
      'ap-southeast-1': { perVCPU: 0.056, perGB: 0.0075, name: 'N2 Standard' },
      'ap-northeast-1': { perVCPU: 0.058, perGB: 0.0078, name: 'N2 Standard' },
    },
  },
  storage: {
    aws: {
      'us-east-1': {
        perGBMonth: 0.023,
        perRequest: 0.000005,
        name: 'S3 Standard',
      },
      'us-west-2': {
        perGBMonth: 0.023,
        perRequest: 0.000005,
        name: 'S3 Standard',
      },
      'eu-west-1': {
        perGBMonth: 0.025,
        perRequest: 0.0000055,
        name: 'S3 Standard',
      },
      'ap-southeast-1': {
        perGBMonth: 0.025,
        perRequest: 0.0000055,
        name: 'S3 Standard',
      },
      'ap-northeast-1': {
        perGBMonth: 0.025,
        perRequest: 0.0000055,
        name: 'S3 Standard',
      },
    },
    azure: {
      'us-east-1': {
        perGBMonth: 0.018,
        perRequest: 0.000004,
        name: 'Blob Storage',
      },
      'us-west-2': {
        perGBMonth: 0.018,
        perRequest: 0.000004,
        name: 'Blob Storage',
      },
      'eu-west-1': {
        perGBMonth: 0.021,
        perRequest: 0.0000045,
        name: 'Blob Storage',
      },
      'ap-southeast-1': {
        perGBMonth: 0.022,
        perRequest: 0.0000048,
        name: 'Blob Storage',
      },
      'ap-northeast-1': {
        perGBMonth: 0.023,
        perRequest: 0.000005,
        name: 'Blob Storage',
      },
    },
    gcp: {
      'us-east-1': {
        perGBMonth: 0.02,
        perRequest: 0.0000043,
        name: 'Cloud Storage',
      },
      'us-west-2': {
        perGBMonth: 0.02,
        perRequest: 0.0000043,
        name: 'Cloud Storage',
      },
      'eu-west-1': {
        perGBMonth: 0.022,
        perRequest: 0.0000046,
        name: 'Cloud Storage',
      },
      'ap-southeast-1': {
        perGBMonth: 0.023,
        perRequest: 0.000005,
        name: 'Cloud Storage',
      },
      'ap-northeast-1': {
        perGBMonth: 0.024,
        perRequest: 0.0000052,
        name: 'Cloud Storage',
      },
    },
  },
  database: {
    aws: {
      'us-east-1': { perVCPU: 0.17, perGB: 0.022, name: 'RDS MySQL' },
      'us-west-2': { perVCPU: 0.18, perGB: 0.023, name: 'RDS MySQL' },
      'eu-west-1': { perVCPU: 0.2, perGB: 0.025, name: 'RDS MySQL' },
      'ap-southeast-1': { perVCPU: 0.22, perGB: 0.027, name: 'RDS MySQL' },
      'ap-northeast-1': { perVCPU: 0.23, perGB: 0.028, name: 'RDS MySQL' },
    },
    azure: {
      'us-east-1': { perVCPU: 0.155, perGB: 0.02, name: 'Azure SQL' },
      'us-west-2': { perVCPU: 0.16, perGB: 0.021, name: 'Azure SQL' },
      'eu-west-1': { perVCPU: 0.18, perGB: 0.023, name: 'Azure SQL' },
      'ap-southeast-1': { perVCPU: 0.2, perGB: 0.025, name: 'Azure SQL' },
      'ap-northeast-1': { perVCPU: 0.21, perGB: 0.026, name: 'Azure SQL' },
    },
    gcp: {
      'us-east-1': { perVCPU: 0.145, perGB: 0.018, name: 'Cloud SQL' },
      'us-west-2': { perVCPU: 0.15, perGB: 0.019, name: 'Cloud SQL' },
      'eu-west-1': { perVCPU: 0.17, perGB: 0.022, name: 'Cloud SQL' },
      'ap-southeast-1': { perVCPU: 0.19, perGB: 0.024, name: 'Cloud SQL' },
      'ap-northeast-1': { perVCPU: 0.2, perGB: 0.025, name: 'Cloud SQL' },
    },
  },
};

const REGIONS = [
  { value: 'us-east-1', label: 'US East (N. Virginia)' },
  { value: 'us-west-2', label: 'US West (Oregon)' },
  { value: 'eu-west-1', label: 'Europe (Ireland)' },
  { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' },
  { value: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)' },
];

const PROVIDERS = [
  {
    id: 'aws',
    name: 'AWS',
    color: '#FF9900',
    bg: '#fff8ee',
    textColor: '#7A4800',
  },
  {
    id: 'azure',
    name: 'Azure',
    color: '#0078D4',
    bg: '#eef5ff',
    textColor: '#003D6B',
  },
  {
    id: 'gcp',
    name: 'GCP',
    color: '#34A853',
    bg: '#edfff3',
    textColor: '#1a5c2e',
  },
];

// ─── Price Calculator ─────────────────────────────────────────────────────────
function calculateCosts(config) {
  const { serviceType, cpu, ram, storage, region, hours, requests } = config;
  const results = {};

  PROVIDERS.forEach(({ id }) => {
    const db = PRICING_DB[serviceType]?.[id]?.[region];
    if (!db) {
      results[id] = 0;
      return;
    }

    let hourly = 0;
    if (serviceType === 'compute') {
      hourly = cpu * db.perVCPU + ram * db.perGB;
    } else if (serviceType === 'storage') {
      const monthly = storage * db.perGBMonth + (requests || 0) * db.perRequest;
      results[id] = { hourly: monthly / 730, monthly, name: db.name };
      return;
    } else if (serviceType === 'database') {
      hourly = cpu * db.perVCPU + ram * db.perGB;
    }

    const monthly = hourly * hours;
    results[id] = { hourly, monthly, name: db.name };
  });

  return results;
}

function getAISuggestion(costs, config) {
  const sorted = PROVIDERS.map((p) => ({
    ...p,
    monthly: costs[p.id]?.monthly || 0,
  })).sort((a, b) => a.monthly - b.monthly);
  const cheapest = sorted[0];
  const mostExpensive = sorted[sorted.length - 1];
  const savings = mostExpensive.monthly - cheapest.monthly;
  const pct =
    mostExpensive.monthly > 0
      ? ((savings / mostExpensive.monthly) * 100).toFixed(1)
      : 0;

  const tips = [];
  if (config.serviceType === 'compute' && config.hours < 400) {
    tips.push(
      'Consider spot/preemptible instances for non-critical workloads to save up to 70%.'
    );
  }
  if (config.serviceType === 'storage') {
    tips.push(
      'Enable lifecycle policies to move infrequently accessed data to archive tiers.'
    );
  }
  if (config.region === 'eu-west-1' || config.region === 'ap-northeast-1') {
    tips.push(
      'US regions typically offer 10-15% lower pricing. Consider latency trade-offs.'
    );
  }

  return { cheapest, savings, pct, tips };
}

// ─── SVG Bar Chart ────────────────────────────────────────────────────────────
function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.value), 0.01);
  const W = 560,
    H = 200,
    pad = 40,
    barW = 80,
    gap = 40;

  return (
    <svg
      viewBox={`0 0 ${W} ${H + 60}`}
      width="100%"
      style={{ display: 'block' }}
    >
      {data.map((d, i) => {
        const barH = Math.max((d.value / max) * (H - 20), 2);
        const x = pad + i * (barW + gap);
        const y = H - barH;
        return (
          <g key={d.id}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={barH}
              rx="6"
              fill={d.color}
              opacity="0.85"
            />
            <text
              x={x + barW / 2}
              y={y - 8}
              textAnchor="middle"
              fontSize="12"
              fill={d.color}
              fontWeight="600"
            >
              ${d.value.toFixed(2)}
            </text>
            <text
              x={x + barW / 2}
              y={H + 22}
              textAnchor="middle"
              fontSize="13"
              fill="#555"
              fontWeight="500"
            >
              {d.name}
            </text>
            {d.cheapest && (
              <text
                x={x + barW / 2}
                y={H + 40}
                textAnchor="middle"
                fontSize="10"
                fill={d.color}
                fontWeight="600"
              >
                ★ BEST
              </text>
            )}
          </g>
        );
      })}
      <line
        x1={pad - 10}
        y1={H}
        x2={W - pad + 10}
        y2={H}
        stroke="#ddd"
        strokeWidth="1"
      />
    </svg>
  );
}

// ─── SVG Pie Chart ────────────────────────────────────────────────────────────
function PieChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;

  const cx = 80,
    cy = 80,
    r = 70;
  let angle = -Math.PI / 2;
  const slices = data.map((d) => {
    const start = angle;
    const sweep = (d.value / total) * 2 * Math.PI;
    angle += sweep;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(start + sweep);
    const y2 = cy + r * Math.sin(start + sweep);
    const large = sweep > Math.PI ? 1 : 0;
    return {
      ...d,
      x1,
      y1,
      x2,
      y2,
      large,
      pct: ((d.value / total) * 100).toFixed(1),
    };
  });

  return (
    <svg viewBox="0 0 260 160" width="100%" style={{ display: 'block' }}>
      {slices.map((s) => (
        <path
          key={s.id}
          d={`M${cx},${cy} L${s.x1},${s.y1} A${r},${r} 0 ${s.large},1 ${s.x2},${s.y2} Z`}
          fill={s.color}
          stroke="#fff"
          strokeWidth="2"
          opacity="0.9"
        />
      ))}
      {slices.map((s, i) => (
        <g key={s.id}>
          <rect
            x={170}
            y={20 + i * 40}
            width={12}
            height={12}
            rx="2"
            fill={s.color}
          />
          <text
            x={188}
            y={31 + i * 40}
            fontSize="12"
            fill="#444"
            fontWeight="500"
          >
            {s.name}
          </text>
          <text x={188} y={45 + i * 40} fontSize="11" fill="#888">
            {s.pct}% · ${s.value.toFixed(2)}
          </text>
        </g>
      ))}
    </svg>
  );
}

// ─── Sparkline ────────────────────────────────────────────────────────────────
function Sparkline({ values, color }) {
  if (!values || values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const W = 80,
    H = 28;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * W;
      const y = H - ((v - min) / range) * H;
      return `${x},${y}`;
    })
    .join(' ');
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      style={{ display: 'block' }}
    >
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('compare');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [multiRegion, setMultiRegion] = useState(false);
  const [exportMsg, setExportMsg] = useState('');

  const [config, setConfig] = useState({
    serviceType: 'compute',
    cpu: 4,
    ram: 16,
    storage: 500,
    region: 'us-east-1',
    hours: 720,
    requests: 1000000,
  });

  const prevCostsRef = useRef(null);

  const upd = (key, val) => setConfig((c) => ({ ...c, [key]: val }));

  const computeMultiRegion = useCallback((cfg) => {
    return REGIONS.map((reg) => {
      const c = { ...cfg, region: reg.value };
      const costs = calculateCosts(c);
      const best = PROVIDERS.reduce((a, b) =>
        (costs[a.id]?.monthly || Infinity) < (costs[b.id]?.monthly || Infinity)
          ? a
          : b
      );
      return { region: reg.label, regionId: reg.value, costs, best };
    });
  }, []);

  const runComparison = () => {
    setLoading(true);
    setTimeout(() => {
      const costs = calculateCosts(config);
      const suggestion = getAISuggestion(costs, config);

      // Check for price alerts vs last run
      if (prevCostsRef.current) {
        const newAlerts = [];
        PROVIDERS.forEach((p) => {
          const prev = prevCostsRef.current[p.id]?.monthly || 0;
          const curr = costs[p.id]?.monthly || 0;
          const diff = Math.abs(curr - prev);
          if (prev > 0 && diff / prev > 0.05) {
            newAlerts.push({
              id: Date.now() + p.id,
              provider: p.name,
              color: p.color,
              change: (((curr - prev) / prev) * 100).toFixed(1),
              prev: prev.toFixed(2),
              curr: curr.toFixed(2),
            });
          }
        });
        if (newAlerts.length)
          setAlerts((a) => [...newAlerts, ...a].slice(0, 10));
      }
      prevCostsRef.current = costs;

      const mrData = multiRegion ? computeMultiRegion(config) : null;
      setResults({ costs, suggestion, mrData, config: { ...config } });

      setHistory((h) =>
        [
          {
            id: Date.now(),
            timestamp: new Date().toLocaleString(),
            config: { ...config },
            costs,
            suggestion,
          },
          ...h,
        ].slice(0, 20)
      );

      setLoading(false);
    }, 800);
  };

  const exportCSV = () => {
    if (!results) return;
    const rows = [
      ['Provider', 'Service', 'Region', 'Monthly Cost', 'Hourly Cost'],
      ...PROVIDERS.map((p) => [
        p.name,
        PRICING_DB[results.config.serviceType]?.[p.id]?.[results.config.region]
          ?.name || '',
        results.config.region,
        (results.costs[p.id]?.monthly || 0).toFixed(4),
        (results.costs[p.id]?.hourly || 0).toFixed(6),
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cloud-cost-report-${Date.now()}.csv`;
    a.click();
    setExportMsg('Report exported!');
    setTimeout(() => setExportMsg(''), 3000);
  };

  const cheapestMonthly = results
    ? Math.min(
        ...PROVIDERS.map((p) => results.costs[p.id]?.monthly || Infinity)
      )
    : null;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        background: '#f0f4f9',
        minHeight: '100vh',
      }}
    >
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0a1628 0%, #1a2d52 100%)',
          color: '#fff',
          padding: '20px 28px 0',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'rgba(99,179,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
            }}
          >
            ☁
          </div>
          <div>
            <div
              style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.3px' }}
            >
              CloudCost Optimizer
            </div>
            <div style={{ fontSize: 12, opacity: 0.6 }}>
              Real-time AWS · Azure · GCP price comparison
            </div>
          </div>
          {alerts.length > 0 && (
            <div
              style={{
                marginLeft: 'auto',
                background: '#ff6b35',
                borderRadius: 20,
                padding: '4px 12px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
              onClick={() => setTab('alerts')}
            >
              🔔 {alerts.length} alert{alerts.length > 1 ? 's' : ''}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
          {['compare', 'history', 'alerts', 'multi-region'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                background:
                  tab === t ? 'rgba(255,255,255,0.18)' : 'transparent',
                color: tab === t ? '#fff' : 'rgba(255,255,255,0.55)',
                border: 'none',
                borderRadius: '8px 8px 0 0',
                padding: '8px 16px',
                fontSize: 13,
                fontWeight: tab === t ? 600 : 400,
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.2s',
              }}
            >
              {t === 'multi-region'
                ? 'Multi-Region'
                : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '24px 28px', maxWidth: 1200, margin: '0 auto' }}>
        {/* ── COMPARE TAB ─────────────────────────────────────────── */}
        {tab === 'compare' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '320px 1fr',
              gap: 24,
              alignItems: 'start',
            }}
          >
            {/* Config Panel */}
            <div
              style={{
                background: '#fff',
                borderRadius: 14,
                padding: 22,
                boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  marginBottom: 18,
                  color: '#1a2d52',
                }}
              >
                ⚙ Configuration
              </div>

              <Label>Service Type</Label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
                {[
                  ['compute', '💻'],
                  ['storage', '🗄'],
                  ['database', '🗃'],
                ].map(([v, icon]) => (
                  <button
                    key={v}
                    onClick={() => upd('serviceType', v)}
                    style={{
                      flex: 1,
                      padding: '8px 4px',
                      border: `1.5px solid ${
                        config.serviceType === v ? '#1a2d52' : '#e8edf5'
                      }`,
                      borderRadius: 8,
                      background:
                        config.serviceType === v ? '#1a2d52' : '#f7f9fc',
                      color: config.serviceType === v ? '#fff' : '#666',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {icon} {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>

              {config.serviceType !== 'storage' && (
                <>
                  <Label>
                    vCPUs: <b>{config.cpu}</b>
                  </Label>
                  <input
                    type="range"
                    min={1}
                    max={64}
                    value={config.cpu}
                    onChange={(e) => upd('cpu', +e.target.value)}
                    style={sliderStyle}
                  />

                  <Label>
                    RAM (GB): <b>{config.ram}</b>
                  </Label>
                  <input
                    type="range"
                    min={1}
                    max={512}
                    value={config.ram}
                    onChange={(e) => upd('ram', +e.target.value)}
                    style={sliderStyle}
                  />
                </>
              )}

              <Label>
                Storage (GB): <b>{config.storage}</b>
              </Label>
              <input
                type="range"
                min={10}
                max={10000}
                value={config.storage}
                onChange={(e) => upd('storage', +e.target.value)}
                style={sliderStyle}
              />

              {config.serviceType !== 'storage' && (
                <>
                  <Label>
                    Usage Hours/Month: <b>{config.hours}</b>
                  </Label>
                  <input
                    type="range"
                    min={1}
                    max={744}
                    value={config.hours}
                    onChange={(e) => upd('hours', +e.target.value)}
                    style={sliderStyle}
                  />
                </>
              )}

              {config.serviceType === 'storage' && (
                <>
                  <Label>
                    Monthly Requests:{' '}
                    <b>{(config.requests / 1000).toFixed(0)}K</b>
                  </Label>
                  <input
                    type="range"
                    min={10000}
                    max={10000000}
                    step={10000}
                    value={config.requests}
                    onChange={(e) => upd('requests', +e.target.value)}
                    style={sliderStyle}
                  />
                </>
              )}

              <Label>Region</Label>
              <select
                value={config.region}
                onChange={(e) => upd('region', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid #e0e6f0',
                  fontSize: 13,
                  marginBottom: 18,
                  background: '#f7f9fc',
                }}
              >
                {REGIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 18,
                }}
              >
                <input
                  type="checkbox"
                  id="mr"
                  checked={multiRegion}
                  onChange={(e) => setMultiRegion(e.target.checked)}
                />
                <label
                  htmlFor="mr"
                  style={{ fontSize: 13, color: '#555', cursor: 'pointer' }}
                >
                  Compare all regions
                </label>
              </div>

              <button
                onClick={runComparison}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px 0',
                  borderRadius: 10,
                  background: loading
                    ? '#93a8c8'
                    : 'linear-gradient(135deg, #1a2d52, #2e4d8a)',
                  color: '#fff',
                  border: 'none',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: loading
                    ? 'none'
                    : '0 4px 14px rgba(26,45,82,0.25)',
                }}
              >
                {loading ? '⟳ Fetching prices...' : '🚀 Compare Prices'}
              </button>
            </div>

            {/* Results Panel */}
            <div>
              {!results ? (
                <div
                  style={{
                    background: '#fff',
                    borderRadius: 14,
                    padding: 40,
                    textAlign: 'center',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
                  }}
                >
                  <div style={{ fontSize: 48, marginBottom: 12 }}>☁</div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 600,
                      color: '#1a2d52',
                      marginBottom: 8,
                    }}
                  >
                    Configure & Compare
                  </div>
                  <div style={{ color: '#888', fontSize: 14 }}>
                    Set your infrastructure requirements and click "Compare
                    Prices" to see real-time cost analysis across AWS, Azure,
                    and GCP.
                  </div>
                </div>
              ) : (
                <div
                  style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
                >
                  {/* Provider Cards */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 14,
                    }}
                  >
                    {PROVIDERS.map((p) => {
                      const cost = results.costs[p.id];
                      const isCheapest =
                        cost && cost.monthly === cheapestMonthly;
                      return (
                        <div
                          key={p.id}
                          style={{
                            background: '#fff',
                            borderRadius: 14,
                            padding: 18,
                            border: isCheapest
                              ? `2px solid ${p.color}`
                              : '1.5px solid #eaeef5',
                            boxShadow: isCheapest
                              ? `0 4px 20px ${p.color}22`
                              : '0 2px 10px rgba(0,0,0,0.05)',
                            position: 'relative',
                            transition: 'all 0.2s',
                          }}
                        >
                          {isCheapest && (
                            <div
                              style={{
                                position: 'absolute',
                                top: -11,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                background: p.color,
                                color: '#fff',
                                fontSize: 10,
                                fontWeight: 700,
                                padding: '3px 10px',
                                borderRadius: 20,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              ★ BEST VALUE
                            </div>
                          )}
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              marginBottom: 12,
                            }}
                          >
                            <div
                              style={{
                                width: 32,
                                height: 32,
                                borderRadius: 8,
                                background: p.bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: 11,
                                color: p.color,
                              }}
                            >
                              {p.name}
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: 13,
                                  fontWeight: 700,
                                  color: '#1a2d52',
                                }}
                              >
                                {cost?.name || '—'}
                              </div>
                              <div style={{ fontSize: 11, color: '#999' }}>
                                {
                                  REGIONS.find(
                                    (r) => r.value === results.config.region
                                  )?.label
                                }
                              </div>
                            </div>
                          </div>
                          <div
                            style={{
                              fontSize: 28,
                              fontWeight: 800,
                              color: p.color,
                              marginBottom: 2,
                            }}
                          >
                            ${cost?.monthly.toFixed(2) || '—'}
                          </div>
                          <div
                            style={{
                              fontSize: 12,
                              color: '#999',
                              marginBottom: 10,
                            }}
                          >
                            /month
                          </div>
                          <div style={{ fontSize: 12, color: '#666' }}>
                            ${cost?.hourly.toFixed(4) || '—'} /hr
                          </div>
                          {results.suggestion.cheapest.id !== p.id && cost && (
                            <div
                              style={{
                                fontSize: 11,
                                color: '#e55',
                                marginTop: 6,
                              }}
                            >
                              +${(cost.monthly - cheapestMonthly).toFixed(2)} vs
                              best
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Charts Row */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        background: '#fff',
                        borderRadius: 14,
                        padding: 18,
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#1a2d52',
                          marginBottom: 12,
                        }}
                      >
                        Monthly Cost Comparison
                      </div>
                      <BarChart
                        data={PROVIDERS.map((p) => ({
                          id: p.id,
                          name: p.name,
                          value: results.costs[p.id]?.monthly || 0,
                          color: p.color,
                          cheapest:
                            results.costs[p.id]?.monthly === cheapestMonthly,
                        }))}
                      />
                    </div>
                    <div
                      style={{
                        background: '#fff',
                        borderRadius: 14,
                        padding: 18,
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#1a2d52',
                          marginBottom: 12,
                        }}
                      >
                        Cost Distribution
                      </div>
                      <PieChart
                        data={PROVIDERS.map((p) => ({
                          id: p.id,
                          name: p.name,
                          value: results.costs[p.id]?.monthly || 0,
                          color: p.color,
                        }))}
                      />
                    </div>
                  </div>

                  {/* AI Suggestion */}
                  <div
                    style={{
                      background:
                        'linear-gradient(135deg, #1a2d52 0%, #2e4d8a 100%)',
                      borderRadius: 14,
                      padding: 22,
                      color: '#fff',
                      boxShadow: '0 4px 20px rgba(26,45,82,0.2)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 14,
                      }}
                    >
                      <span style={{ fontSize: 22 }}>🤖</span>
                      <div style={{ fontSize: 15, fontWeight: 700 }}>
                        AI Cost Recommendation
                      </div>
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        gap: 16,
                        marginBottom: 16,
                      }}
                    >
                      <MetricBox
                        label="Best Provider"
                        value={results.suggestion.cheapest.name}
                        sub={`$${results.costs[
                          results.suggestion.cheapest.id
                        ]?.monthly.toFixed(2)}/mo`}
                      />
                      <MetricBox
                        label="Potential Savings"
                        value={`$${results.suggestion.savings.toFixed(2)}`}
                        sub="vs most expensive"
                      />
                      <MetricBox
                        label="Savings %"
                        value={`${results.suggestion.pct}%`}
                        sub="cost reduction possible"
                      />
                    </div>
                    {results.suggestion.tips.length > 0 && (
                      <div>
                        <div
                          style={{
                            fontSize: 13,
                            opacity: 0.7,
                            marginBottom: 8,
                          }}
                        >
                          Optimization Tips:
                        </div>
                        {results.suggestion.tips.map((tip, i) => (
                          <div
                            key={i}
                            style={{
                              display: 'flex',
                              gap: 8,
                              fontSize: 13,
                              marginBottom: 6,
                            }}
                          >
                            <span style={{ opacity: 0.6 }}>→</span>
                            <span style={{ opacity: 0.9 }}>{tip}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Detail Table */}
                  <div
                    style={{
                      background: '#fff',
                      borderRadius: 14,
                      padding: 18,
                      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 14,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#1a2d52',
                        }}
                      >
                        Detailed Pricing Breakdown
                      </div>
                      <button
                        onClick={exportCSV}
                        style={{
                          background: '#f0f4f9',
                          border: '1px solid #d8e3f0',
                          borderRadius: 8,
                          padding: '6px 14px',
                          fontSize: 12,
                          color: '#1a2d52',
                          cursor: 'pointer',
                          fontWeight: 600,
                        }}
                      >
                        ⬇ Export CSV{' '}
                        {exportMsg && (
                          <span style={{ color: '#22c55e' }}>{exportMsg}</span>
                        )}
                      </button>
                    </div>
                    <table
                      style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        fontSize: 13,
                      }}
                    >
                      <thead>
                        <tr style={{ borderBottom: '2px solid #f0f4f9' }}>
                          {[
                            'Provider',
                            'Service',
                            'Hourly',
                            'Daily',
                            'Monthly',
                            'Yearly',
                            'Status',
                          ].map((h) => (
                            <th
                              key={h}
                              style={{
                                padding: '8px 10px',
                                textAlign: 'left',
                                color: '#888',
                                fontWeight: 600,
                                fontSize: 12,
                              }}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {PROVIDERS.map((p) => {
                          const c = results.costs[p.id];
                          const isBest = c?.monthly === cheapestMonthly;
                          return (
                            <tr
                              key={p.id}
                              style={{
                                borderBottom: '1px solid #f5f7fb',
                                background: isBest
                                  ? `${p.color}08`
                                  : 'transparent',
                              }}
                            >
                              <td style={{ padding: '10px 10px' }}>
                                <span
                                  style={{ fontWeight: 700, color: p.color }}
                                >
                                  {p.name}
                                </span>
                              </td>
                              <td
                                style={{ padding: '10px 10px', color: '#555' }}
                              >
                                {c?.name || '—'}
                              </td>
                              <td
                                style={{
                                  padding: '10px 10px',
                                  color: '#333',
                                  fontFamily: 'monospace',
                                }}
                              >
                                ${c?.hourly.toFixed(6) || '—'}
                              </td>
                              <td
                                style={{
                                  padding: '10px 10px',
                                  color: '#333',
                                  fontFamily: 'monospace',
                                }}
                              >
                                ${c ? (c.hourly * 24).toFixed(4) : '—'}
                              </td>
                              <td
                                style={{
                                  padding: '10px 10px',
                                  color: '#333',
                                  fontFamily: 'monospace',
                                  fontWeight: 700,
                                }}
                              >
                                ${c?.monthly.toFixed(2) || '—'}
                              </td>
                              <td
                                style={{
                                  padding: '10px 10px',
                                  color: '#333',
                                  fontFamily: 'monospace',
                                }}
                              >
                                ${c ? (c.monthly * 12).toFixed(0) : '—'}
                              </td>
                              <td style={{ padding: '10px 10px' }}>
                                {isBest ? (
                                  <span
                                    style={{
                                      background: `${p.color}20`,
                                      color: p.color,
                                      fontSize: 11,
                                      fontWeight: 700,
                                      padding: '3px 8px',
                                      borderRadius: 20,
                                    }}
                                  >
                                    ★ BEST
                                  </span>
                                ) : (
                                  <span style={{ color: '#e55', fontSize: 12 }}>
                                    +$
                                    {c
                                      ? (c.monthly - cheapestMonthly).toFixed(2)
                                      : '—'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Multi-Region Results */}
                  {results.mrData && (
                    <div
                      style={{
                        background: '#fff',
                        borderRadius: 14,
                        padding: 18,
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#1a2d52',
                          marginBottom: 14,
                        }}
                      >
                        🌍 Multi-Region Price Comparison
                      </div>
                      <table
                        style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          fontSize: 13,
                        }}
                      >
                        <thead>
                          <tr style={{ borderBottom: '2px solid #f0f4f9' }}>
                            <th
                              style={{
                                padding: '8px 10px',
                                textAlign: 'left',
                                color: '#888',
                                fontSize: 12,
                              }}
                            >
                              Region
                            </th>
                            {PROVIDERS.map((p) => (
                              <th
                                key={p.id}
                                style={{
                                  padding: '8px 10px',
                                  textAlign: 'right',
                                  color: p.color,
                                  fontSize: 12,
                                }}
                              >
                                {p.name}
                              </th>
                            ))}
                            <th
                              style={{
                                padding: '8px 10px',
                                textAlign: 'center',
                                color: '#888',
                                fontSize: 12,
                              }}
                            >
                              Best
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.mrData.map((row) => (
                            <tr
                              key={row.regionId}
                              style={{ borderBottom: '1px solid #f5f7fb' }}
                            >
                              <td
                                style={{
                                  padding: '10px 10px',
                                  color: '#333',
                                  fontSize: 12,
                                }}
                              >
                                {row.region}
                              </td>
                              {PROVIDERS.map((p) => {
                                const v = row.costs[p.id]?.monthly || 0;
                                const isBest = row.best.id === p.id;
                                return (
                                  <td
                                    key={p.id}
                                    style={{
                                      padding: '10px 10px',
                                      textAlign: 'right',
                                      fontFamily: 'monospace',
                                      fontWeight: isBest ? 700 : 400,
                                      color: isBest ? p.color : '#555',
                                    }}
                                  >
                                    ${v.toFixed(2)}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  padding: '10px 10px',
                                  textAlign: 'center',
                                }}
                              >
                                <span
                                  style={{
                                    background: `${
                                      PROVIDERS.find(
                                        (p) => p.id === row.best.id
                                      )?.color
                                    }20`,
                                    color: PROVIDERS.find(
                                      (p) => p.id === row.best.id
                                    )?.color,
                                    fontSize: 11,
                                    fontWeight: 700,
                                    padding: '3px 8px',
                                    borderRadius: 20,
                                  }}
                                >
                                  {row.best.name}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── HISTORY TAB ─────────────────────────────────────────── */}
        {tab === 'history' && (
          <div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: '#1a2d52',
                marginBottom: 18,
              }}
            >
              📋 Comparison History ({history.length})
            </div>
            {history.length === 0 ? (
              <Empty msg="No comparisons yet. Run your first comparison!" />
            ) : (
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                {history.map((h) => {
                  const min = Math.min(
                    ...PROVIDERS.map((p) => h.costs[p.id]?.monthly || Infinity)
                  );
                  const best = PROVIDERS.find(
                    (p) => h.costs[p.id]?.monthly === min
                  );
                  return (
                    <div
                      key={h.id}
                      style={{
                        background: '#fff',
                        borderRadius: 14,
                        padding: 20,
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: 12,
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 700,
                              color: '#1a2d52',
                              marginBottom: 3,
                            }}
                          >
                            {h.config.serviceType.charAt(0).toUpperCase() +
                              h.config.serviceType.slice(1)}{' '}
                            —{' '}
                            {
                              REGIONS.find((r) => r.value === h.config.region)
                                ?.label
                            }
                          </div>
                          <div style={{ fontSize: 12, color: '#999' }}>
                            {h.timestamp}
                          </div>
                        </div>
                        <span
                          style={{
                            background: `${best?.color}20`,
                            color: best?.color,
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: 20,
                          }}
                        >
                          ★ {best?.name} wins at ${min.toFixed(2)}/mo
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 16 }}>
                        {config.serviceType !== 'storage' && (
                          <>
                            <Chip label="vCPU" val={h.config.cpu} />
                            <Chip label="RAM" val={`${h.config.ram}GB`} />
                          </>
                        )}
                        <Chip label="Storage" val={`${h.config.storage}GB`} />
                        {h.config.serviceType !== 'storage' && (
                          <Chip label="Hours" val={h.config.hours} />
                        )}
                        <div
                          style={{
                            marginLeft: 'auto',
                            display: 'flex',
                            gap: 20,
                          }}
                        >
                          {PROVIDERS.map((p) => (
                            <div key={p.id} style={{ textAlign: 'center' }}>
                              <div
                                style={{
                                  fontSize: 12,
                                  color: p.color,
                                  fontWeight: 700,
                                }}
                              >
                                {p.name}
                              </div>
                              <div
                                style={{
                                  fontSize: 14,
                                  fontWeight: 800,
                                  color: '#1a2d52',
                                }}
                              >
                                ${h.costs[p.id]?.monthly.toFixed(2)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── ALERTS TAB ─────────────────────────────────────────── */}
        {tab === 'alerts' && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, color: '#1a2d52' }}>
                🔔 Price Change Alerts ({alerts.length})
              </div>
              {alerts.length > 0 && (
                <button
                  onClick={() => setAlerts([])}
                  style={{
                    background: '#fff0f0',
                    border: '1px solid #ffc5c5',
                    color: '#c00',
                    borderRadius: 8,
                    padding: '6px 14px',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  Clear all
                </button>
              )}
            </div>
            {alerts.length === 0 ? (
              <Empty msg="No price alerts yet. Price changes >5% between comparisons will appear here." />
            ) : (
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                {alerts.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      background: '#fff',
                      borderRadius: 12,
                      padding: 16,
                      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: +a.change > 0 ? '#fff0f0' : '#f0fff4',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 20,
                      }}
                    >
                      {+a.change > 0 ? '📈' : '📉'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#1a2d52',
                        }}
                      >
                        <span style={{ color: a.color }}>{a.provider}</span>{' '}
                        price changed
                      </div>
                      <div style={{ fontSize: 12, color: '#888' }}>
                        ${a.prev} → ${a.curr}
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 800,
                        color: +a.change > 0 ? '#e55' : '#22c55e',
                      }}
                    >
                      {+a.change > 0 ? '+' : ''}
                      {a.change}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── MULTI-REGION TAB ─────────────────────────────────────── */}
        {tab === 'multi-region' && (
          <div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: '#1a2d52',
                marginBottom: 18,
              }}
            >
              🌍 Multi-Region Cost Heat Map
            </div>
            {!results?.mrData ? (
              <Empty msg='Enable "Compare all regions" in the config panel and run a comparison to see multi-region analysis.' />
            ) : (
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
              >
                {PROVIDERS.map((p) => {
                  const vals = results.mrData.map(
                    (r) => r.costs[p.id]?.monthly || 0
                  );
                  const minV = Math.min(...vals),
                    maxV = Math.max(...vals);
                  return (
                    <div
                      key={p.id}
                      style={{
                        background: '#fff',
                        borderRadius: 14,
                        padding: 20,
                        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          marginBottom: 16,
                        }}
                      >
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 6,
                            background: `${p.color}20`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 11,
                            fontWeight: 800,
                            color: p.color,
                          }}
                        >
                          {p.name}
                        </div>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: '#1a2d52',
                          }}
                        >
                          {p.name} Regional Pricing
                        </div>
                        <Sparkline values={vals} color={p.color} />
                      </div>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(5, 1fr)',
                          gap: 10,
                        }}
                      >
                        {results.mrData.map((row) => {
                          const v = row.costs[p.id]?.monthly || 0;
                          const intensity =
                            maxV > minV ? (v - minV) / (maxV - minV) : 0;
                          const alpha = 0.1 + intensity * 0.5;
                          return (
                            <div
                              key={row.regionId}
                              style={{
                                background: `rgba(${hexToRgb(
                                  p.color
                                )},${alpha})`,
                                borderRadius: 10,
                                padding: '12px 8px',
                                textAlign: 'center',
                                border: `1px solid rgba(${hexToRgb(
                                  p.color
                                )},0.2)`,
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 11,
                                  color: '#555',
                                  marginBottom: 4,
                                }}
                              >
                                {row.region.split('(')[1]?.replace(')', '') ||
                                  row.region}
                              </div>
                              <div
                                style={{
                                  fontSize: 16,
                                  fontWeight: 800,
                                  color: p.color,
                                }}
                              >
                                ${v.toFixed(2)}
                              </div>
                              {row.best.id === p.id && (
                                <div
                                  style={{
                                    fontSize: 10,
                                    color: p.color,
                                    fontWeight: 700,
                                    marginTop: 3,
                                  }}
                                >
                                  ★ BEST
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

function Label({ children }) {
  return (
    <div
      style={{
        fontSize: 12,
        fontWeight: 600,
        color: '#888',
        marginBottom: 6,
        marginTop: 4,
        textTransform: 'uppercase',
        letterSpacing: '0.4px',
      }}
    >
      {children}
    </div>
  );
}

function MetricBox({ label, value, sub }) {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.12)',
        borderRadius: 10,
        padding: '12px 14px',
      }}
    >
      <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 800 }}>{value}</div>
      <div style={{ fontSize: 11, opacity: 0.6, marginTop: 2 }}>{sub}</div>
    </div>
  );
}

function Chip({ label, val }) {
  return (
    <div
      style={{
        background: '#f0f4f9',
        borderRadius: 6,
        padding: '4px 10px',
        fontSize: 12,
      }}
    >
      <span style={{ color: '#888' }}>{label}:</span>{' '}
      <span style={{ fontWeight: 600, color: '#1a2d52' }}>{val}</span>
    </div>
  );
}

function Empty({ msg }) {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 14,
        padding: 40,
        textAlign: 'center',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      }}
    >
      <div style={{ fontSize: 36, marginBottom: 12 }}>📭</div>
      <div style={{ color: '#888', fontSize: 14 }}>{msg}</div>
    </div>
  );
}

const sliderStyle = {
  width: '100%',
  marginBottom: 16,
  accentColor: '#1a2d52',
};
