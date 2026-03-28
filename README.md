# PhysicaQuant

Interactive physics simulation dashboard built with **FastAPI** + **React** + **Plotly.js**.

## 🔬 Modules

| # | Module | Status | Description |
|---|--------|--------|-------------|
| 1 | **Quantum Infinite Square Well** | ✅ Complete | Solve the 1D TISE via finite difference method |
| 2 | Chaos Theory (Lorenz / Double Pendulum) | 🚧 Planned | Coupled ODEs, chaotic trajectories |
| 3 | EM Fields (Crossed E × B) | 🚧 Planned | Charged particle trajectory simulation |
| 4 | Curve Fitting Lab | 🚧 Planned | Statistical fitting with χ² analysis |

## ⚛ Module 1: Quantum Infinite Square Well

Numerically solves the **time-independent Schrödinger equation**:

```
-ℏ²/(2m) · d²ψ/dx² = E·ψ
```

using the **finite difference method**. The second derivative is discretized on N grid points, converting the differential equation into a tridiagonal Hamiltonian matrix eigenvalue problem solved with `scipy.linalg.eigh`.

### Features
- Interactive sliders for well width (0.1–10 nm) and particle mass (0.01–10 mₑ)
- Real-time wavefunction ψₙ(x) and probability density |ψₙ|² visualization
- Energy level diagram comparing numerical vs analytical solutions
- Accuracy validation with percent error display

## 🏗 Architecture

```
React + Plotly.js + Tailwind ──POST /simulate/quantum-well──▶ FastAPI ──▶ NumPy/SciPy Solver
                              ◀── JSON (x, ψₙ, |ψₙ|², Eₙ) ──┘
```

## 🚀 Quick Start

### Backend
```bash
cd backend
python -m pip install -r requirements.txt
python main.py
# → API running at http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# → App running at http://localhost:5173
```

## 🛠 Tech Stack
- **Backend**: Python, FastAPI, NumPy, SciPy
- **Frontend**: React, Vite, Plotly.js, Tailwind CSS v3
- **Physics**: Finite difference method, `scipy.linalg.eigh` eigensolver

## 📄 License
MIT
