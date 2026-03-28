"""
Quantum Infinite Square Well Solver
=====================================

Solves the 1D time-independent Schrödinger equation for a particle
confined in an infinite square well potential using the finite difference method.

Physics
-------
The TISE in 1D:  -ℏ²/(2m) · d²ψ/dx² = E·ψ

Inside the well [0, L], V(x) = 0.  At the boundaries, ψ(0) = ψ(L) = 0.

Finite Difference Approximation
-------------------------------
Discretize x on N interior points: x_i = i·Δx, Δx = L/(N+1), i = 1..N

The second derivative becomes:
    ψ''(x_i) ≈ [ψ(x_{i+1}) - 2ψ(x_i) + ψ(x_{i-1})] / Δx²

Substituting into the TISE gives the matrix eigenvalue problem:
    H · ψ = E · ψ

where H is an N×N tridiagonal matrix:
    H_ii   =  ℏ²/(m·Δx²)          (diagonal)
    H_i,i±1 = -ℏ²/(2m·Δx²)        (off-diagonal)

We solve this with scipy.linalg.eigh (optimized for symmetric matrices)
to get eigenvalues (energy levels) and eigenvectors (wavefunctions).

Analytical Solutions (for validation)
-------------------------------------
    E_n = n²·π²·ℏ² / (2·m·L²)
    ψ_n(x) = √(2/L) · sin(n·π·x/L)

Units
-----
- Well width L in nanometers (input), converted to meters internally
- Particle mass in units of electron mass mₑ (input)
- Energy output in electron-volts (eV)
- Wavefunctions normalized so ∫|ψ|²dx = 1
"""

import numpy as np
from scipy import linalg

# Physical constants (SI)
HBAR = 1.054571817e-34    # Reduced Planck constant [J·s]
M_E = 9.1093837015e-31    # Electron mass [kg]
EV = 1.602176634e-19      # Electron-volt [J]
NM = 1e-9                 # Nanometer [m]


def solve_infinite_square_well(
    well_width_nm: float = 1.0,
    particle_mass_me: float = 1.0,
    num_points: int = 500,
    num_states: int = 4,
) -> dict:
    """
    Solve the infinite square well using the finite difference method.

    Parameters
    ----------
    well_width_nm : float
        Width of the well in nanometers. Range: [0.1, 10.0]
    particle_mass_me : float
        Particle mass in units of electron mass. Range: [0.01, 10.0]
    num_points : int
        Number of interior grid points. More points = higher accuracy.
        Range: [100, 1000]
    num_states : int
        Number of energy eigenstates to return. Range: [1, 10]

    Returns
    -------
    dict with keys:
        - x: list[float] — x-coordinates in nm (includes boundary points)
        - wavefunctions: dict[str, list[float]] — {"n=1": [...], "n=2": [...], ...}
        - probability_densities: dict[str, list[float]] — |ψ|² for each state
        - energy_levels_eV: dict[str, float] — numerical energy eigenvalues
        - analytical_energies_eV: dict[str, float] — exact analytical energies
        - percent_errors: dict[str, float] — relative error (%) for each level
        - parameters: dict — echo of input parameters
    """
    # Convert to SI units
    L = well_width_nm * NM         # well width [m]
    m = particle_mass_me * M_E     # particle mass [kg]

    # Build the spatial grid (interior points only for the eigenvalue problem)
    # Boundary points ψ(0)=0 and ψ(L)=0 are enforced implicitly
    N = num_points
    dx = L / (N + 1)
    x_interior = np.linspace(dx, L - dx, N)  # N interior points

    # ─── Build the Hamiltonian matrix ───
    #
    # H_ii     =  ℏ² / (m · dx²)        [kinetic energy diagonal]
    # H_i,i±1  = -ℏ² / (2m · dx²)       [kinetic energy off-diagonal]
    #
    # This is a symmetric tridiagonal matrix, so we use scipy.linalg.eigh
    # which is optimized for Hermitian/symmetric matrices.

    coeff = HBAR**2 / (2.0 * m * dx**2)

    diagonal = np.full(N, 2.0 * coeff)             # main diagonal
    off_diagonal = np.full(N - 1, -1.0 * coeff)    # super/sub diagonal

    # Construct the full tridiagonal matrix
    H = np.diag(diagonal) + np.diag(off_diagonal, k=1) + np.diag(off_diagonal, k=-1)

    # ─── Solve the eigenvalue problem ───
    #
    # eigh returns eigenvalues in ascending order, which is exactly
    # what we want: E₁ < E₂ < E₃ < ...
    # We only need the first `num_states` eigenpairs.

    eigenvalues, eigenvectors = linalg.eigh(
        H,
        subset_by_index=[0, num_states - 1]  # only compute what we need
    )

    # ─── Prepare the full x-grid (including boundary zeros) ───
    x_full = np.concatenate(([0.0], x_interior, [L]))  # N+2 points
    x_full_nm = x_full / NM  # convert back to nm for output

    # ─── Process each eigenstate ───
    wavefunctions = {}
    probability_densities = {}
    energy_levels_eV = {}
    analytical_energies_eV = {}
    percent_errors = {}

    for i in range(num_states):
        n = i + 1  # quantum number (1-indexed)
        label = f"n={n}"

        # Energy eigenvalue → eV
        E_numerical = eigenvalues[i] / EV
        energy_levels_eV[label] = round(E_numerical, 6)

        # Analytical energy for comparison
        E_analytical = (n**2 * np.pi**2 * HBAR**2) / (2.0 * m * L**2) / EV
        analytical_energies_eV[label] = round(E_analytical, 6)

        # Percent error
        error = abs(E_numerical - E_analytical) / E_analytical * 100
        percent_errors[label] = round(error, 4)

        # Eigenvector (interior points only) → add boundary zeros
        psi_interior = eigenvectors[:, i]

        # Normalize: ∫|ψ|²dx = 1  (trapezoidal approximation)
        norm = np.sqrt(np.trapezoid(psi_interior**2, x_interior))
        psi_interior = psi_interior / norm

        # Fix sign convention: make ψ positive near x=0 for n=odd
        # This matches the analytical sin(nπx/L) convention
        if psi_interior[1] < 0:
            psi_interior = -psi_interior

        # Full wavefunction with boundary zeros
        psi_full = np.concatenate(([0.0], psi_interior, [0.0]))

        wavefunctions[label] = [round(float(v), 8) for v in psi_full]
        probability_densities[label] = [round(float(v**2), 8) for v in psi_full]

    return {
        "x": [round(float(v), 6) for v in x_full_nm],
        "wavefunctions": wavefunctions,
        "probability_densities": probability_densities,
        "energy_levels_eV": energy_levels_eV,
        "analytical_energies_eV": analytical_energies_eV,
        "percent_errors": percent_errors,
        "parameters": {
            "well_width_nm": well_width_nm,
            "particle_mass_me": particle_mass_me,
            "num_points": num_points,
            "num_states": num_states,
        },
    }
