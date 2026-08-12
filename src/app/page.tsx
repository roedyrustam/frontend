'use client'

import CodebaseCanvas from '@/components/CodebaseCanvas'
import { useSwarmStore } from '@/store/useSwarmStore'
import { Activity, Terminal, Shield, Wifi, WifiOff, Search, Loader2 } from 'lucide-react'
import { useState } from 'react'

export default function Home() {
  const isConnected = useSwarmStore((state) => state.isConnected)
  const drones = useSwarmStore((state) => state.drones)

  return (
    <main className="relative w-screen h-screen">
      {/* 3D Canvas Background */}
      <CodebaseCanvas />

      {/* Glassmorphism HUD Overlay */}
      <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between">
        
        {/* Top Header */}
        <header className="flex justify-between items-start">
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 backdrop-blur-md px-6 py-4 rounded-2xl shadow-[0_0_30px_rgba(0,240,255,0.1)]">
            <img src="/logo.jpg" alt="OmniSwarm Logo" className="w-12 h-12 rounded-lg object-cover" />
            <div>
              <h1 className="text-2xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">OMNISWARM OS</h1>
              <p className="text-xs text-cyan-200/60 uppercase tracking-widest flex items-center gap-2">
                Spatial WebXR Environment
                {isConnected ? (
                  <span className="flex items-center gap-1 text-green-400"><Wifi size={12}/> ONLINE</span>
                ) : (
                  <span className="flex items-center gap-1 text-red-400"><WifiOff size={12}/> OFFLINE</span>
                )}
              </p>
            </div>
          </div>

          {/* Center Search Bar */}
          <div className="flex-1 flex justify-center mx-4 pointer-events-auto">
            <RepoSearch />
          </div>

          {/* Metrics */}
          <div className="flex gap-4">
            <MetricCard icon={<Activity size={18} className="text-cyan-400" />} label="Active Drones" value={drones.length.toString()} />
            <MetricCard icon={<Terminal size={18} className="text-purple-400" />} label="Commits/s" value="1.4" />
            <MetricCard icon={<Shield size={18} className="text-green-400" />} label="System Health" value="98%" />
          </div>
        </header>

        {/* Bottom Panel */}
        <footer className="flex justify-between items-end">
          <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-xl w-80 pointer-events-auto">
            <h3 className="text-sm font-semibold text-white/80 uppercase mb-3 border-b border-white/10 pb-2">Swarm Telemetry</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {drones.map(drone => (
                <div key={drone.id} className="flex justify-between items-center text-xs">
                  <span className="text-cyan-300">{drone.id}</span>
                  <span className={`px-2 py-1 rounded-full bg-white/10 ${drone.status === 'analyzing' ? 'text-green-400' : 'text-purple-300'}`}>
                    {drone.status}
                  </span>
                </div>
              ))}
              {drones.length === 0 && <p className="text-xs text-white/40">Waiting for drone data...</p>}
            </div>
          </div>
          
          <div className="bg-cyan-500/10 border border-cyan-500/30 backdrop-blur-md px-6 py-3 rounded-full flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
            <span className="text-sm font-medium text-cyan-200">Listening to FS Mutators</span>
          </div>
        </footer>
      </div>

      {/* Selected File Details Panel */}
      <SelectedFilePanel />
    </main>
  )
}

function SelectedFilePanel() {
  const selected = useSwarmStore((state) => state.selectedBuilding)

  if (!selected) return null

  return (
    <div className="absolute right-6 top-24 w-80 bg-black/60 border border-cyan-500/30 backdrop-blur-xl p-5 rounded-2xl shadow-[0_0_40px_rgba(0,240,255,0.15)] pointer-events-auto transition-all animate-in fade-in slide-in-from-right-8">
      <div className="flex items-center gap-3 mb-4 border-b border-white/10 pb-3">
        <div className="p-2 bg-cyan-500/20 rounded-lg">
          <Terminal size={16} className="text-cyan-400" />
        </div>
        <h2 className="text-sm font-bold text-white tracking-wide truncate" title={selected.path}>
          {selected.path.split('\\').pop() || selected.path.split('/').pop()}
        </h2>
      </div>
      
      <div className="space-y-3 text-xs">
        <div className="flex justify-between">
          <span className="text-white/50">Path</span>
          <span className="text-white/90 truncate max-w-[150px]" title={selected.path}>{selected.path}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Size</span>
          <span className="text-cyan-300 font-mono">{(selected.size / 1024).toFixed(2)} KB</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Extension</span>
          <span className="text-purple-300 font-mono">{selected.ext || 'unknown'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Coordinates</span>
          <span className="text-white/70 font-mono">
            X:{selected.x.toFixed(1)} Z:{selected.z.toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-white/5 border border-white/10 backdrop-blur-md px-5 py-3 rounded-xl flex items-center gap-4">
      <div className="p-2 bg-white/5 rounded-lg border border-white/5">
        {icon}
      </div>
      <div>
        <p className="text-[10px] text-white/50 uppercase tracking-wider">{label}</p>
        <p className="text-lg font-bold text-white">{value}</p>
      </div>
    </div>
  )
}

function RepoSearch() {
  const [input, setInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isLoading = useSwarmStore(state => state.isLoading)
  const currentRepo = useSwarmStore(state => state.currentRepo)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'localhost:8080'
      const res = await fetch(`http://${API_URL}/api/target`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: input.trim() })
      })
      
      if (!res.ok) {
        console.error("Failed to load repo")
      } else {
        useSwarmStore.getState().setCurrentRepo(input.trim())
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsSubmitting(false)
      setInput('')
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <form onSubmit={handleSubmit} className="relative w-96 flex items-center group">
        <div className="absolute inset-0 bg-cyan-500/10 rounded-full blur-md group-hover:bg-cyan-500/20 transition-all duration-300 pointer-events-none"></div>
        <div className="relative flex items-center w-full bg-black/40 border border-white/20 backdrop-blur-xl rounded-full px-4 py-2 hover:border-cyan-500/50 transition-colors">
          <Search size={16} className="text-white/50 group-focus-within:text-cyan-400 mr-2 transition-colors" />
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste GitHub URL or local path..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder:text-white/30"
            disabled={isSubmitting || isLoading}
          />
          {(isSubmitting || isLoading) && (
            <Loader2 size={16} className="text-cyan-400 animate-spin ml-2" />
          )}
        </div>
      </form>
      <div className="text-[10px] text-white/40 uppercase tracking-widest flex items-center gap-1">
        Current Target: <span className="text-cyan-300 truncate max-w-[200px]" title={currentRepo}>{currentRepo}</span>
      </div>
    </div>
  )
}
