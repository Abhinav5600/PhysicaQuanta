import Plot from './Plot';

/**
 * Energy Level Diagram — horizontal bars comparing numerical vs analytical eigenvalues.
 *
 * Physics context:
 * For the infinite square well, Eₙ = n²π²ℏ²/(2mL²).
 * The finite difference method introduces a small discretization error
 * that grows with n (higher modes sample fewer grid points per wavelength).
 */
export default function EnergyLevelDiagram({ energyLevels, analyticalEnergies, percentErrors }) {
  if (!energyLevels) return null;

  const labels = Object.keys(energyLevels);
  const numericalValues = Object.values(energyLevels);
  const analyticalValues = Object.values(analyticalEnergies);
  const errors = Object.values(percentErrors);

  return (
    <div className="glass-card p-5 animate-slide-up">
      <h3 className="text-sm font-bold text-gray-200 mb-1 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-energy-400" />
        Energy Level Diagram
      </h3>
      <p className="text-[11px] text-gray-500 mb-4">
        Comparing numerical eigenvalues (finite difference) with analytical solutions Eₙ = n²π²ℏ² / (2mL²)
      </p>

      <Plot
        data={[
          {
            type: 'bar',
            y: labels,
            x: numericalValues,
            orientation: 'h',
            name: 'Numerical (FDM)',
            marker: {
              color: numericalValues.map(
                (_, i) =>
                  `rgba(${40 + i * 30}, ${146 - i * 15}, 255, 0.85)`
              ),
              line: { color: 'rgba(40, 146, 255, 0.3)', width: 1 },
            },
            text: numericalValues.map((v, i) => `${v.toFixed(4)} eV (Δ${errors[i].toFixed(3)}%)`),
            textposition: 'auto',
            textfont: { size: 11, color: '#e5e7eb', family: 'Inter' },
            hovertemplate:
              '<b>%{y}</b><br>Numerical: %{x:.6f} eV<extra></extra>',
          },
          {
            type: 'scatter',
            y: labels,
            x: analyticalValues,
            mode: 'markers',
            name: 'Analytical (Exact)',
            marker: {
              symbol: 'diamond',
              size: 12,
              color: '#f59e0b',
              line: { color: '#fbbf24', width: 2 },
            },
            hovertemplate:
              '<b>%{y}</b><br>Analytical: %{x:.6f} eV<extra></extra>',
          },
        ]}
        layout={{
          height: 280,
          margin: { l: 50, r: 30, t: 10, b: 40 },
          paper_bgcolor: 'transparent',
          plot_bgcolor: 'transparent',
          font: { family: 'Inter', color: '#9ca3af', size: 11 },
          xaxis: {
            title: { text: 'Energy (eV)', standoff: 10 },
            gridcolor: 'rgba(255,255,255,0.04)',
            zerolinecolor: 'rgba(255,255,255,0.06)',
            color: '#9ca3af',
          },
          yaxis: {
            gridcolor: 'rgba(255,255,255,0.04)',
            color: '#e5e7eb',
            autorange: 'reversed',
          },
          legend: {
            orientation: 'h',
            y: -0.25,
            x: 0.5,
            xanchor: 'center',
            font: { size: 11 },
            bgcolor: 'transparent',
          },
          barmode: 'overlay',
          bargap: 0.3,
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

      {/* Error Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.06]">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-white/[0.03]">
              <th className="px-3 py-2 text-left text-gray-400 font-semibold">State</th>
              <th className="px-3 py-2 text-right text-gray-400 font-semibold">E_num (eV)</th>
              <th className="px-3 py-2 text-right text-gray-400 font-semibold">E_exact (eV)</th>
              <th className="px-3 py-2 text-right text-gray-400 font-semibold">Error (%)</th>
            </tr>
          </thead>
          <tbody>
            {labels.map((label, i) => (
              <tr key={label} className="border-t border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                <td className="px-3 py-2 font-mono text-quantum-400 font-semibold">{label}</td>
                <td className="px-3 py-2 text-right font-mono text-gray-300">
                  {numericalValues[i].toFixed(6)}
                </td>
                <td className="px-3 py-2 text-right font-mono text-energy-400">
                  {analyticalValues[i].toFixed(6)}
                </td>
                <td className="px-3 py-2 text-right font-mono">
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                      errors[i] < 0.01
                        ? 'bg-photon-500/10 text-photon-400'
                        : errors[i] < 0.1
                        ? 'bg-energy-500/10 text-energy-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}
                  >
                    {errors[i].toFixed(4)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
