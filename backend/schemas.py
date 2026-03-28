"""
Pydantic schemas for PhysicaQuant API request/response validation.
"""

from pydantic import BaseModel, Field


class QuantumWellRequest(BaseModel):
    """Request schema for the infinite square well simulation."""

    well_width_nm: float = Field(
        default=1.0,
        ge=0.1,
        le=10.0,
        description="Width of the potential well in nanometers.",
    )
    particle_mass_me: float = Field(
        default=1.0,
        ge=0.01,
        le=10.0,
        description="Particle mass in units of electron mass (mₑ).",
    )
    num_points: int = Field(
        default=500,
        ge=100,
        le=1000,
        description="Number of interior grid points for finite difference discretization.",
    )
    num_states: int = Field(
        default=4,
        ge=1,
        le=10,
        description="Number of quantum states (energy levels) to compute.",
    )


class QuantumWellResponse(BaseModel):
    """Response schema for the infinite square well simulation."""

    x: list[float] = Field(description="Spatial grid in nanometers.")
    wavefunctions: dict[str, list[float]] = Field(
        description='Wavefunctions ψₙ(x) keyed by "n=1", "n=2", etc.'
    )
    probability_densities: dict[str, list[float]] = Field(
        description='Probability densities |ψₙ(x)|² keyed by "n=1", etc.'
    )
    energy_levels_eV: dict[str, float] = Field(
        description="Numerical energy eigenvalues in eV."
    )
    analytical_energies_eV: dict[str, float] = Field(
        description="Analytical energy eigenvalues in eV for comparison."
    )
    percent_errors: dict[str, float] = Field(
        description="Percent error between numerical and analytical energies."
    )
    parameters: dict = Field(
        description="Echo of input parameters used for the simulation."
    )
