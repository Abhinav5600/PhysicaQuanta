import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Run the quantum infinite square well simulation.
 *
 * @param {Object} params
 * @param {number} params.well_width_nm - Well width in nanometers [0.1, 10]
 * @param {number} params.particle_mass_me - Particle mass in electron masses [0.01, 10]
 * @param {number} params.num_points - Grid points for finite difference [100, 1000]
 * @param {number} params.num_states - Number of eigenstates to compute [1, 10]
 * @returns {Promise<Object>} Simulation results
 */
export async function runQuantumWellSimulation(params) {
  const response = await api.post('/simulate/quantum-well', params);
  return response.data;
}

/**
 * Health check
 */
export async function healthCheck() {
  const response = await api.get('/health');
  return response.data;
}

export default api;
