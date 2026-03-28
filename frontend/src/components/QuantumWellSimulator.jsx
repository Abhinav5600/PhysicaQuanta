import { useState, useCallback } from 'react';
import Plot from './Plot';
import {
  HiOutlinePlay,
  HiOutlineArrowPath,
  HiOutlineAdjustmentsHorizontal,
  HiOutlineEye,
  HiOutlineInformationCircle,
} from 'react-icons/hi2';
import { runQuantumWellSimulation } from '../api/simulationApi';
import EnergyLevelDiagram from './EnergyLevelDiagram';

// Wavefunction plot colors (chosen for visual contrast on dark bg)
const STATE_COLORS = [
  '#2892ff', // n=1 quantum blue
  '#a855f7', // n=2 plasma purple
  '#10b981', // n=3 photon green
  '#f59e0b', // n=4 energy amber
  '#ef4444', // n=5 red
  '#ec4899', // n=6 pink
  '#06b6d4', // n=7 cyan
  '#8b5cf6', // n=8 violet
  '#f97316', // n=9 orange
  '#14b8a6', // n=10 teal
];

export default function QuantumWellSimulator() {
  // Simulation parameters
  const [wellWidth, setWellWidth] = useState(1.0);
  const [particleMass, setParticleMass] = useState(1.0);
  const [numPoints, setNumPoints] = useState(500);
  const [numStates, setNumStates] = useState(4);

  // Display mode
  const [showProbability, setShowProbability] = useState(false);

  // Simulation state
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runSimulation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await runQuantumWellSimulation({
        well_width_nm: wellWidth,
        particle_mass_me: particleMass,
        num_points: numPoints,
        num_states: numStates,
      });
      setResults(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          'Simulation failed. Is the backend running?'
      );
    } finally {
      setLoading(false);
    }
  }, [wellWidth, particleMass, numPoints, numStates]);

  const resetParams = () => {
    setWellWidth(1.0);
    setParticleMass(1.0);
    setNumPoints(500);
    setNumStates(4);
    setResults(null);
    setError(null);
  };

  // Build Plotly traces from results
  const buildWavefunctionTraces = () => {
    if (!results) return [];
    const data = showProbability
      ? results.probability_densities
      : results.wavefunctions;
    const x = results.x;

    return Object.entries(data).map(([label, values], idx) => ({
      x,
      y: values,
      type: 'scatter',
      mode: 'lines',
      name: showProbability ? `|ψ|² ${label}` : `ψ ${label}`,
      line: {
        color: STATE_COLORS[idx % STATE_COLORS.length],
        width: 2.5,
        shape: 'spline',
      },
      fill: showProbability ? 'tozeroy' : undefined,
      fillcolor: showProbability
        ? `${STATE_COLORS[idx % STATE_COLORS.length]}18`
        : undefined,
      hovertemplate: `<b>${label}</b><br>x = %{x:.3f} nm<br>${
        showProbability ? '|ψ|²' : 'ψ'
      } = %{y:.6f}<extra></extra>`,
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ─── Header ─── */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-quantum-500/10 border border-quantum-500/20 flex items-center justify-center">
              <span className="text-lg">⚛</span>
            </span>
            Infinite Square Well
          </h2>
          <p className="text-sm text-gray-400 mt-2 max-w-2xl leading-relaxed">
            Solve the 1D time-independent Schrödinger equation using the{' '}
            <span className="text-quantum-400 font-medium">finite difference method</span>.
            The second derivative is discretized on a grid, converting the differential equation
            into a tridiagonal matrix eigenvalue problem solved with{' '}
            <span className="font-mono text-xs bg-white/[0.06] px-1.5 py-0.5 rounded text-gray-300">
              scipy.linalg.eigh
            </span>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* ─── Controls Panel ─── */}
        <div className="xl:col-span-1 space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-gray-200 mb-4 flex items-center gap-2">
              <HiOutlineAdjustmentsHorizontal className="w-4 h-4 text-quantum-400" />
              Simulation Parameters
            </h3>

            {/* Well Width */}
            <div className="mb-5">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-gray-400">
                  Well Width (L)
                </label>
                <span className="text-xs font-mono bg-quantum-500/10 text-quantum-400 px-2 py-0.5 rounded-lg font-semibold">
                  {wellWidth.toFixed(2)} nm
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.05"
                value={wellWidth}
                onChange={(e) => setWellWidth(parseFloat(e.target.value))}
                className="slider-quantum"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                <span>0.1 nm</span>
                <span>10 nm</span>
              </div>
            </div>

            {/* Particle Mass */}
            <div className="mb-5">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-gray-400">
                  Particle Mass (m)
                </label>
                <span className="text-xs font-mono bg-plasma-500/10 text-plasma-400 px-2 py-0.5 rounded-lg font-semibold">
                  {particleMass.toFixed(2)} m<sub>e</sub>
                </span>
              </div>
              <input
                type="range"
                min="0.01"
                max="10"
                step="0.01"
                value={particleMass}
                onChange={(e) => setParticleMass(parseFloat(e.target.value))}
                className="slider-quantum"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                <span>0.01 mₑ</span>
                <span>10 mₑ</span>
              </div>
            </div>

            {/* Num Points */}
            <div className="mb-5">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-gray-400">
                  Grid Points (N)
                </label>
                <span className="text-xs font-mono bg-photon-500/10 text-photon-400 px-2 py-0.5 rounded-lg font-semibold">
                  {numPoints}
                </span>
              </div>
              <input
                type="range"
                min="100"
                max="1000"
                step="50"
                value={numPoints}
                onChange={(e) => setNumPoints(parseInt(e.target.value))}
                className="slider-quantum"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                <span>100 (fast)</span>
                <span>1000 (precise)</span>
              </div>
            </div>

            {/* Num States */}
            <div className="mb-5">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-gray-400">
                  Energy States (n)
                </label>
                <span className="text-xs font-mono bg-energy-500/10 text-energy-400 px-2 py-0.5 rounded-lg font-semibold">
                  {numStates}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={numStates}
                onChange={(e) => setNumStates(parseInt(e.target.value))}
                className="slider-quantum"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-1">
                <span>1 (ground)</span>
                <span>10</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={runSimulation}
                disabled={loading}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <HiOutlineArrowPath className="w-4 h-4 animate-spin" />
                    Solving...
                  </>
                ) : (
                  <>
                    <HiOutlinePlay className="w-4 h-4" />
                    Run Simulation
                  </>
                )}
              </button>
              <button
                onClick={resetParams}
                className="px-4 py-3 rounded-xl border border-white/[0.08] text-gray-400 
                           hover:text-white hover:border-white/[0.15] transition-all duration-200 text-sm"
                title="Reset parameters"
              >
                <HiOutlineArrowPath className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ─── Physics Note ─── */}
          <div className="glass-card p-4">
            <div className="flex items-start gap-2.5">
              <HiOutlineInformationCircle className="w-5 h-5 text-quantum-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-gray-300 mb-1">
                  Physics Insight
                </h4>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Energy scales as <span className="font-mono text-quantum-400">E ∝ n²/L²</span>.
                  A wider well compresses energy levels closer together. A heavier
                  particle lowers all energies. Watch how the spacing changes as
                  you adjust the sliders — this is the quantum confinement effect
                  used in quantum dots and semiconductor nanostructures.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Plots Panel ─── */}
        <div className="xl:col-span-2 space-y-6">
          {error && (
            <div className="glass-card p-4 border-red-500/30 bg-red-500/5 animate-slide-up">
              <p className="text-sm text-red-400 font-medium">{error}</p>
              <p className="text-xs text-gray-500 mt-1">
                Make sure the backend is running:{' '}
                <code className="bg-white/[0.06] px-1.5 py-0.5 rounded text-gray-400">
                  python main.py
                </code>
              </p>
            </div>
          )}

          {!results && !error && (
            <div className="glass-card p-16 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-2xl bg-quantum-500/5 border border-quantum-500/10 flex items-center justify-center mb-5 animate-float">
                <span className="text-4xl">🔬</span>
              </div>
              <h3 className="text-lg font-bold text-gray-300 mb-2">
                Ready to Simulate
              </h3>
              <p className="text-sm text-gray-500 max-w-md">
                Adjust the parameters on the left and click{' '}
                <span className="text-quantum-400 font-semibold">Run Simulation</span> to
                solve the Schrödinger equation and visualize the quantum states.
              </p>
            </div>
          )}

          {results && (
            <>
              {/* Wavefunction / Probability Density Plot */}
              <div className="glass-card p-5 animate-slide-up">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-gray-200 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-quantum-400" />
                    {showProbability
                      ? 'Probability Density |ψₙ(x)|²'
                      : 'Wavefunctions ψₙ(x)'}
                  </h3>
                  <button
                    onClick={() => setShowProbability(!showProbability)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg 
                               bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06]
                               text-xs text-gray-400 hover:text-white transition-all duration-200"
                  >
                    <HiOutlineEye className="w-3.5 h-3.5" />
                    {showProbability ? 'Show ψ(x)' : 'Show |ψ|²'}
                  </button>
                </div>

                <Plot
                  data={buildWavefunctionTraces()}
                  layout={{
                    height: 400,
                    margin: { l: 60, r: 30, t: 10, b: 50 },
                    paper_bgcolor: 'transparent',
                    plot_bgcolor: 'transparent',
                    font: { family: 'Inter', color: '#9ca3af', size: 11 },
                    xaxis: {
                      title: { text: 'Position x (nm)', standoff: 10 },
                      gridcolor: 'rgba(255,255,255,0.04)',
                      zerolinecolor: 'rgba(255,255,255,0.08)',
                      color: '#9ca3af',
                    },
                    yaxis: {
                      title: {
                        text: showProbability ? '|ψ(x)|²' : 'ψ(x)',
                        standoff: 10,
                      },
                      gridcolor: 'rgba(255,255,255,0.04)',
                      zerolinecolor: 'rgba(255,255,255,0.08)',
                      color: '#9ca3af',
                    },
                    legend: {
                      orientation: 'h',
                      y: -0.2,
                      x: 0.5,
                      xanchor: 'center',
                      font: { size: 11 },
                      bgcolor: 'transparent',
                    },
                    hovermode: 'x unified',
                    shapes: [
                      // Well boundaries (vertical lines at x=0 and x=L)
                      {
                        type: 'line',
                        x0: 0, x1: 0,
                        y0: 0, y1: 1,
                        yref: 'paper',
                        line: { color: 'rgba(255,255,255,0.15)', width: 2, dash: 'dash' },
                      },
                      {
                        type: 'line',
                        x0: results.parameters.well_width_nm,
                        x1: results.parameters.well_width_nm,
                        y0: 0, y1: 1,
                        yref: 'paper',
                        line: { color: 'rgba(255,255,255,0.15)', width: 2, dash: 'dash' },
                      },
                    ],
                    annotations: [
                      {
                        x: 0,
                        y: 1.02,
                        yref: 'paper',
                        text: 'V=∞',
                        showarrow: false,
                        font: { size: 10, color: '#6b7280' },
                      },
                      {
                        x: results.parameters.well_width_nm,
                        y: 1.02,
                        yref: 'paper',
                        text: 'V=∞',
                        showarrow: false,
                        font: { size: 10, color: '#6b7280' },
                      },
                    ],
                  }}
                  config={{
                    displayModeBar: true,
                    modeBarButtonsToRemove: ['lasso2d', 'select2d'],
                    displaylogo: false,
                    responsive: true,
                  }}
                  useResizeHandler
                  className="w-full"
                />
              </div>

              {/* Energy Level Diagram */}
              <EnergyLevelDiagram
                energyLevels={results.energy_levels_eV}
                analyticalEnergies={results.analytical_energies_eV}
                percentErrors={results.percent_errors}
              />

              {/* ─── Summary Stats ─── */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animate-slide-up">
                <StatCard
                  label="Ground State E₁"
                  value={`${results.energy_levels_eV['n=1']?.toFixed(4)} eV`}
                  color="quantum"
                />
                <StatCard
                  label="Well Width"
                  value={`${results.parameters.well_width_nm} nm`}
                  color="plasma"
                />
                <StatCard
                  label="Grid Points"
                  value={results.parameters.num_points}
                  color="photon"
                />
                <StatCard
                  label="Max Error"
                  value={`${Math.max(...Object.values(results.percent_errors)).toFixed(4)}%`}
                  color="energy"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  const colorClasses = {
    quantum: 'border-quantum-500/20 text-quantum-400',
    plasma: 'border-plasma-500/20 text-plasma-400',
    photon: 'border-photon-500/20 text-photon-400',
    energy: 'border-energy-500/20 text-energy-400',
  };

  return (
    <div className={`glass-card p-4 border ${colorClasses[color]}`}>
      <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold mb-1">
        {label}
      </p>
      <p className={`text-lg font-bold font-mono ${colorClasses[color]?.split(' ')[1]}`}>
        {value}
      </p>
    </div>
  );
}
