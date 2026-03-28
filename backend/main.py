"""
PhysicaQuant — FastAPI Backend
================================

REST API that runs physics simulations and returns results as JSON.
Currently supports: Quantum Infinite Square Well (Module 1).
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from schemas import QuantumWellRequest, QuantumWellResponse
from solvers.quantum_well import solve_infinite_square_well

app = FastAPI(
    title="PhysicaQuant API",
    description="Interactive physics simulation backend",
    version="0.1.0",
)

# CORS — allow the React dev server and common deployment origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:5174",   # Vite fallback port
        "http://localhost:3000",   # fallback
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok", "service": "PhysicaQuant API"}


@app.post("/simulate/quantum-well", response_model=QuantumWellResponse)
async def simulate_quantum_well(request: QuantumWellRequest):
    """
    Run the infinite square well simulation.

    Solves the 1D TISE using finite difference method and returns:
    - Wavefunctions ψₙ(x) for n=1 to num_states
    - Probability densities |ψₙ(x)|²
    - Numerical and analytical energy levels in eV
    - Percent errors for validation
    """
    try:
        result = solve_infinite_square_well(
            well_width_nm=request.well_width_nm,
            particle_mass_me=request.particle_mass_me,
            num_points=request.num_points,
            num_states=request.num_states,
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Simulation failed: {str(e)}",
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
