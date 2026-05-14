'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler,
} from 'chart.js';
import { Bar, Line, Doughnut, Radar } from 'react-chartjs-2';
import {
  Activity,
  Globe,
  Zap,
  TrendingUp,
  BarChart3,
  Filter,
  RotateCcw,
  Layers,
  Search,
  Table,
  LayoutDashboard,
  Database,
  GitBranch,
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend
);

// ─── GitHub-style Chart Theming ───
const gridColor = 'rgba(48, 54, 61, 0.6)';
const tickColor = '#8b949e';
const tooltipStyle = {
  backgroundColor: '#1c2128',
  titleColor: '#f0f6fc',
  bodyColor: '#8b949e',
  padding: 12,
  borderColor: '#30363d',
  borderWidth: 1,
  cornerRadius: 8,
  titleFont: { weight: 'bold' as const, size: 13 },
  bodyFont: { size: 12 },
  displayColors: true,
  boxPadding: 4,
} as const;

interface DataItem {
  _id: string;
  end_year: string | number;
  intensity: number | string;
  sector: string;
  topic: string;
  insight: string;
  region: string;
  start_year: string | number;
  country: string;
  relevance: number | string;
  pestle: string;
  source: string;
  likelihood: number | string;
  city?: string;
  swot?: string;
}

export default function Dashboard() {
  const [data, setData] = useState<DataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'overview' | 'table'>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const [filters, setFilters] = useState({
    end_year: '', topic: '', sector: '', region: '',
    pestle: '', source: '', swot: '', country: '', city: ''
  });

  const [options, setOptions] = useState({
    end_years: new Set<string>(), topics: new Set<string>(),
    sectors: new Set<string>(), regions: new Set<string>(),
    pestles: new Set<string>(), sources: new Set<string>(),
    countries: new Set<string>(), cities: new Set<string>(),
    swots: new Set<string>(),
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });

      const response = await fetch(`/api/data?${queryParams}`);
      const result: DataItem[] = await response.json();
      setData(result);

      if (options.topics.size === 0 && result.length > 0) {
        const newOptions = {
          end_years: new Set<string>(), topics: new Set<string>(),
          sectors: new Set<string>(), regions: new Set<string>(),
          pestles: new Set<string>(), sources: new Set<string>(),
          countries: new Set<string>(), cities: new Set<string>(),
          swots: new Set<string>(),
        };
        result.forEach(item => {
          if (item.end_year) newOptions.end_years.add(String(item.end_year));
          if (item.topic) newOptions.topics.add(item.topic);
          if (item.sector) newOptions.sectors.add(item.sector);
          if (item.region) newOptions.regions.add(item.region);
          if (item.pestle) newOptions.pestles.add(item.pestle);
          if (item.source) newOptions.sources.add(item.source);
          if (item.country) newOptions.countries.add(item.country);
          if (item.city) newOptions.cities.add(item.city);
          if (item.swot) newOptions.swots.add(item.swot);
        });
        setOptions(newOptions);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      end_year: '', topic: '', sector: '', region: '',
      pestle: '', source: '', swot: '', country: '', city: ''
    });
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

  // ─── Data Processing ───
  const processed = useMemo(() => {
    // Sector Intensity
    const sectorMap: Record<string, { total: number; count: number }> = {};
    data.forEach(item => {
      if (item.sector && item.intensity) {
        const v = Number(item.intensity);
        if (!isNaN(v)) {
          if (!sectorMap[item.sector]) sectorMap[item.sector] = { total: 0, count: 0 };
          sectorMap[item.sector].total += v;
          sectorMap[item.sector].count += 1;
        }
      }
    });
    const sectorLabels = Object.keys(sectorMap).slice(0, 12);
    const sectorValues = sectorLabels.map(s => +(sectorMap[s].total / sectorMap[s].count).toFixed(1));

    // Year Trends
    const yearMap: Record<string, { relevance: number; likelihood: number; count: number }> = {};
    data.forEach(item => {
      const year = String(item.start_year || item.end_year);
      if (year && year !== 'undefined' && year !== '') {
        const rel = Number(item.relevance);
        const lik = Number(item.likelihood);
        if (!isNaN(rel) && !isNaN(lik)) {
          if (!yearMap[year]) yearMap[year] = { relevance: 0, likelihood: 0, count: 0 };
          yearMap[year].relevance += rel;
          yearMap[year].likelihood += lik;
          yearMap[year].count += 1;
        }
      }
    });
    const sortedYears = Object.keys(yearMap).sort().slice(0, 20);

    // Region Distribution
    const regionMap: Record<string, number> = {};
    data.forEach(item => {
      if (item.region) regionMap[item.region] = (regionMap[item.region] || 0) + 1;
    });
    const topRegions = Object.entries(regionMap).sort((a, b) => b[1] - a[1]).slice(0, 7);

    // PESTLE
    const pestleMap: Record<string, { intensity: number; count: number }> = {};
    data.forEach(item => {
      if (item.pestle) {
        const v = Number(item.intensity) || 0;
        if (!pestleMap[item.pestle]) pestleMap[item.pestle] = { intensity: 0, count: 0 };
        pestleMap[item.pestle].intensity += v;
        pestleMap[item.pestle].count += 1;
      }
    });
    const pestleLabels = Object.keys(pestleMap);

    // KPIs
    const totalInsights = data.length;
    const avgIntensity = data.reduce((a, c) => a + (Number(c.intensity) || 0), 0) / (totalInsights || 1);
    const avgRelevance = data.reduce((a, c) => a + (Number(c.relevance) || 0), 0) / (totalInsights || 1);
    const uniqueCountries = new Set(data.filter(d => d.country).map(d => d.country)).size;

    return {
      sectorLabels, sectorValues,
      sortedYears, yearMap,
      topRegions,
      pestleLabels, pestleMap,
      totalInsights, avgIntensity, avgRelevance, uniqueCountries,
    };
  }, [data]);

  // ─── Table data (filtered by search) ───
  const tableData = useMemo(() => {
    if (!searchQuery.trim()) return data.slice(0, 50);
    const q = searchQuery.toLowerCase();
    return data.filter(item =>
      item.topic?.toLowerCase().includes(q) ||
      item.sector?.toLowerCase().includes(q) ||
      item.region?.toLowerCase().includes(q) ||
      item.country?.toLowerCase().includes(q) ||
      item.source?.toLowerCase().includes(q) ||
      item.insight?.toLowerCase().includes(q)
    ).slice(0, 50);
  }, [data, searchQuery]);

  if (loading && data.length === 0) {
    return (
      <div className="loader-container">
        <div className="loader-ring"></div>
        <div className="loader-text">Fetching insights from database…</div>
      </div>
    );
  }

  const {
    sectorLabels, sectorValues,
    sortedYears, yearMap,
    topRegions,
    pestleLabels, pestleMap,
    totalInsights, avgIntensity, avgRelevance, uniqueCountries,
  } = processed;

  // GitHub-inspired color palette for charts
  const chartColors = ['#58a6ff', '#bc8cff', '#39d2c0', '#3fb950', '#d29922', '#f85149', '#f0883e', '#56d4dd', '#db61a2', '#79c0ff', '#a5d6ff', '#7ee787'];

  const barColors = sectorLabels.map((_, i) => chartColors[i % chartColors.length]);

  return (
    <div className="dashboard-container">
      {/* ─── Header ─── */}
      <header className="header">
        <div className="header-left">
          <div className="header-logo">
            <Layers size={17} color="#fff" />
          </div>
          <h1>Blackcoffer <span>Analytics</span></h1>
        </div>
        <div className="header-badge">
          <span className="dot"></span>
          Live — {totalInsights.toLocaleString()} records
        </div>
      </header>

      {/* ─── Main ─── */}
      <div className="main-content">
        {/* ─── Sidebar ─── */}
        <aside className="sidebar">
          <div className="filter-card">
            <div className="filter-card-title">
              <Filter size={13} />
              Filters {activeFilterCount > 0 && <span style={{ 
                background: 'rgba(56,139,253,0.15)', 
                color: '#58a6ff', 
                padding: '1px 7px', 
                borderRadius: '9999px', 
                fontSize: '11px',
                marginLeft: '4px'
              }}>{activeFilterCount}</span>}
            </div>

            {[
              { key: 'end_year', label: 'End Year', opts: options.end_years },
              { key: 'topic', label: 'Topic', opts: options.topics },
              { key: 'sector', label: 'Sector', opts: options.sectors },
              { key: 'region', label: 'Region', opts: options.regions },
              { key: 'pestle', label: 'PESTLE', opts: options.pestles },
              { key: 'source', label: 'Source', opts: options.sources },
              { key: 'country', label: 'Country', opts: options.countries },
              { key: 'city', label: 'City', opts: options.cities },
              { key: 'swot', label: 'SWOT', opts: options.swots },
            ].map(({ key, label, opts }) => (
              <div className="filter-group" key={key}>
                <label className="filter-label">{label}</label>
                <select
                  className="filter-select"
                  value={filters[key as keyof typeof filters]}
                  onChange={e => handleFilterChange(key, e.target.value)}
                >
                  <option value="">All</option>
                  {Array.from(opts).sort().map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}

            <button className="reset-btn" onClick={clearFilters}>
              <RotateCcw size={13} style={{ marginRight: 6, verticalAlign: '-2px' }} />
              Reset All Filters
            </button>
          </div>
        </aside>

        {/* ─── Dashboard Content ─── */}
        <div className="dashboard-grid">

          {/* ─── View Tabs (GitHub-style) ─── */}
          <div className="view-tabs">
            <button
              className={`view-tab ${activeView === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveView('overview')}
            >
              <LayoutDashboard size={15} />
              Overview
            </button>
            <button
              className={`view-tab ${activeView === 'table' ? 'active' : ''}`}
              onClick={() => setActiveView('table')}
            >
              <Table size={15} />
              Records
              <span className="tab-count">{totalInsights.toLocaleString()}</span>
            </button>
          </div>

          {activeView === 'overview' ? (
            <>
              {/* ─── KPI Row ─── */}
              <div className="kpi-grid">
                <div className="kpi-card accent">
                  <div className="kpi-icon accent">
                    <Activity size={20} />
                  </div>
                  <div className="kpi-info">
                    <div className="kpi-value">{totalInsights.toLocaleString()}</div>
                    <div className="kpi-label">Total Insights</div>
                  </div>
                </div>
                <div className="kpi-card emerald">
                  <div className="kpi-icon emerald">
                    <Zap size={20} />
                  </div>
                  <div className="kpi-info">
                    <div className="kpi-value">{avgIntensity.toFixed(1)}</div>
                    <div className="kpi-label">Avg Intensity</div>
                  </div>
                </div>
                <div className="kpi-card cyan">
                  <div className="kpi-icon cyan">
                    <TrendingUp size={20} />
                  </div>
                  <div className="kpi-info">
                    <div className="kpi-value">{avgRelevance.toFixed(1)}</div>
                    <div className="kpi-label">Avg Relevance</div>
                  </div>
                </div>
                <div className="kpi-card amber">
                  <div className="kpi-icon amber">
                    <Globe size={20} />
                  </div>
                  <div className="kpi-info">
                    <div className="kpi-value">{uniqueCountries}</div>
                    <div className="kpi-label">Countries</div>
                  </div>
                </div>
              </div>

              {/* ─── Charts Row 1 ─── */}
              <div className="charts-row">
                {/* Bar Chart */}
                <div className="chart-card">
                  <div className="chart-header">
                    <h3 className="chart-title">
                      <BarChart3 size={15} style={{ marginRight: 8, color: '#58a6ff' }} />
                      Intensity by Sector
                    </h3>
                    <span className="chart-badge">{sectorLabels.length} sectors</span>
                  </div>
                  <div className="chart-container">
                    <Bar
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          tooltip: tooltipStyle,
                        },
                        scales: {
                          y: {
                            grid: { color: gridColor },
                            ticks: { color: tickColor, font: { size: 11 } },
                            border: { display: false },
                          },
                          x: {
                            grid: { display: false },
                            ticks: { color: tickColor, maxRotation: 45, minRotation: 45, font: { size: 10 } },
                            border: { display: false },
                          },
                        },
                      }}
                      data={{
                        labels: sectorLabels,
                        datasets: [{
                          label: 'Avg Intensity',
                          data: sectorValues,
                          backgroundColor: barColors,
                          borderRadius: 4,
                          borderSkipped: false,
                          maxBarThickness: 36,
                        }],
                      }}
                    />
                  </div>
                </div>

                {/* Line Chart */}
                <div className="chart-card">
                  <div className="chart-header">
                    <h3 className="chart-title">
                      <TrendingUp size={15} style={{ marginRight: 8, color: '#3fb950' }} />
                      Trends Over Time
                    </h3>
                    <span className="chart-badge">{sortedYears.length} years</span>
                  </div>
                  <div className="chart-container">
                    <Line
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: 'index', intersect: false },
                        plugins: {
                          legend: {
                            labels: {
                              color: tickColor,
                              usePointStyle: true,
                              pointStyle: 'circle',
                              padding: 16,
                              font: { size: 11 }
                            }
                          },
                          tooltip: tooltipStyle,
                        },
                        scales: {
                          y: {
                            grid: { color: gridColor },
                            ticks: { color: tickColor, font: { size: 11 } },
                            border: { display: false },
                          },
                          x: {
                            grid: { color: gridColor },
                            ticks: { color: tickColor, font: { size: 11 } },
                            border: { display: false },
                          },
                        },
                      }}
                      data={{
                        labels: sortedYears,
                        datasets: [
                          {
                            label: 'Relevance',
                            data: sortedYears.map(y => +(yearMap[y].relevance / yearMap[y].count).toFixed(2)),
                            borderColor: '#3fb950',
                            backgroundColor: 'rgba(63, 185, 80, 0.06)',
                            borderWidth: 2,
                            tension: 0.4,
                            fill: true,
                            pointRadius: 3,
                            pointBackgroundColor: '#3fb950',
                            pointBorderWidth: 0,
                          },
                          {
                            label: 'Likelihood',
                            data: sortedYears.map(y => +(yearMap[y].likelihood / yearMap[y].count).toFixed(2)),
                            borderColor: '#58a6ff',
                            backgroundColor: 'rgba(56, 139, 253, 0.06)',
                            borderWidth: 2,
                            tension: 0.4,
                            fill: true,
                            pointRadius: 3,
                            pointBackgroundColor: '#58a6ff',
                            pointBorderWidth: 0,
                          },
                        ],
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* ─── Charts Row 2 ─── */}
              <div className="charts-row">
                {/* Doughnut */}
                <div className="chart-card">
                  <div className="chart-header">
                    <h3 className="chart-title">
                      <Globe size={15} style={{ marginRight: 8, color: '#39d2c0' }} />
                      Regional Distribution
                    </h3>
                    <span className="chart-badge">{topRegions.length} regions</span>
                  </div>
                  <div className="chart-container" style={{ display: 'flex', justifyContent: 'center' }}>
                    <Doughnut
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: 'right',
                            labels: {
                              color: tickColor,
                              padding: 14,
                              usePointStyle: true,
                              pointStyle: 'circle',
                              font: { size: 11 },
                            },
                          },
                          tooltip: tooltipStyle,
                        },
                        cutout: '72%',
                        elements: { arc: { borderWidth: 2, borderColor: '#161b22' } },
                      }}
                      data={{
                        labels: topRegions.map(r => r[0]),
                        datasets: [{
                          data: topRegions.map(r => r[1]),
                          backgroundColor: ['#58a6ff', '#39d2c0', '#3fb950', '#d29922', '#f85149', '#bc8cff', '#f0883e'],
                          hoverOffset: 6,
                        }],
                      }}
                    />
                  </div>
                </div>

                {/* Radar */}
                <div className="chart-card">
                  <div className="chart-header">
                    <h3 className="chart-title">
                      <Activity size={15} style={{ marginRight: 8, color: '#bc8cff' }} />
                      PESTLE Analysis
                    </h3>
                    <span className="chart-badge">{pestleLabels.length} factors</span>
                  </div>
                  <div className="chart-container" style={{ display: 'flex', justifyContent: 'center' }}>
                    <Radar
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                          r: {
                            angleLines: { color: 'rgba(48, 54, 61, 0.6)' },
                            grid: { color: 'rgba(48, 54, 61, 0.6)' },
                            pointLabels: { color: '#8b949e', font: { size: 11, weight: 'normal' as const } },
                            ticks: { display: false },
                          },
                        },
                        plugins: {
                          legend: { display: false },
                          tooltip: tooltipStyle,
                        },
                      }}
                      data={{
                        labels: pestleLabels,
                        datasets: [{
                          label: 'Avg Intensity',
                          data: pestleLabels.map(p => +(pestleMap[p].intensity / pestleMap[p].count).toFixed(2)),
                          backgroundColor: 'rgba(188, 140, 255, 0.1)',
                          borderColor: '#bc8cff',
                          borderWidth: 2,
                          pointBackgroundColor: '#bc8cff',
                          pointBorderColor: '#161b22',
                          pointBorderWidth: 2,
                          pointRadius: 4,
                          pointHoverRadius: 6,
                        }],
                      }}
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* ─── Table View ─── */
            <>
              {/* Search */}
              <div className="search-box">
                <Search size={14} color="#6e7681" />
                <input
                  type="text"
                  placeholder="Search by topic, sector, region, country..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <span className="search-shortcut">/</span>
              </div>

              <div className="table-card">
                <div className="table-header">
                  <div className="table-title">
                    <Database size={15} />
                    Data Records
                  </div>
                  <span className="table-count">
                    {tableData.length} of {totalInsights.toLocaleString()}
                  </span>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Topic</th>
                        <th>Sector</th>
                        <th>Region</th>
                        <th>Country</th>
                        <th>Intensity</th>
                        <th>Relevance</th>
                        <th>Likelihood</th>
                        <th>PESTLE</th>
                        <th>Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.length > 0 ? tableData.map((item, i) => (
                        <tr key={item._id || i}>
                          <td title={item.topic}>{item.topic || '—'}</td>
                          <td>
                            {item.sector ? (
                              <span className="tag-badge blue">{item.sector}</span>
                            ) : '—'}
                          </td>
                          <td>{item.region || '—'}</td>
                          <td>{item.country || '—'}</td>
                          <td>
                            <span style={{ color: '#58a6ff', fontWeight: 600 }}>
                              {item.intensity || '—'}
                            </span>
                          </td>
                          <td>
                            <span style={{ color: '#3fb950', fontWeight: 600 }}>
                              {item.relevance || '—'}
                            </span>
                          </td>
                          <td>
                            <span style={{ color: '#d29922', fontWeight: 600 }}>
                              {item.likelihood || '—'}
                            </span>
                          </td>
                          <td>
                            {item.pestle ? (
                              <span className="tag-badge purple">{item.pestle}</span>
                            ) : '—'}
                          </td>
                          <td title={item.source}>{item.source || '—'}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={9}>
                            <div className="empty-state">
                              <Search size={32} className="empty-state-icon" />
                              <div className="empty-state-text">No matching records</div>
                              <div className="empty-state-sub">Try adjusting your search or filters</div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ─── Footer ─── */}
      <div className="footer-bar">
        <div className="footer-stat">
          <div className="dot-indicator blue" />
          {processed.sectorLabels.length} Sectors
        </div>
        <div className="footer-stat">
          <div className="dot-indicator green" />
          {uniqueCountries} Countries
        </div>
        <div className="footer-stat">
          <div className="dot-indicator purple" />
          {processed.pestleLabels.length} PESTLE Factors
        </div>
        <div className="footer-stat">
          <div className="dot-indicator orange" />
          {processed.topRegions.length} Regions
        </div>
      </div>
    </div>
  );
}
