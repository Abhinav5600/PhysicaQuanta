import { useState } from 'react';
import Sidebar from './components/Sidebar';
import QuantumWellSimulator from './components/QuantumWellSimulator';
import './index.css';

export default function App() {
  const [currentModule, setCurrentModule] = useState('quantum-well');

  return (
    <div className="flex min-h-screen bg-void-950 bg-grid">
      {/* Background gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-quantum-500/[0.03] rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-plasma-500/[0.03] rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/3 w-72 h-72 bg-photon-500/[0.02] rounded-full blur-3xl" />
      </div>

      {/* Sidebar */}
      <Sidebar currentModule={currentModule} onModuleChange={setCurrentModule} />

      {/* Main Content */}
      <main className="flex-1 relative z-10">
        <div className="max-w-7xl mx-auto p-6 lg:p-8">
          {currentModule === 'quantum-well' && <QuantumWellSimulator />}

          {currentModule !== 'quantum-well' && (
            <div className="glass-card p-16 flex flex-col items-center justify-center text-center animate-fade-in">
              <div className="w-20 h-20 rounded-2xl bg-plasma-500/5 border border-plasma-500/10 flex items-center justify-center mb-5">
                <span className="text-4xl">🚀</span>
              </div>
              <h3 className="text-xl font-bold text-gray-300 mb-2">
                Coming Soon
              </h3>
              <p className="text-sm text-gray-500 max-w-md">
                This simulation module is under development. Check back soon!
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
