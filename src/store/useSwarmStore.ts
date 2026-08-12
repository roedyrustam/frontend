import { create } from 'zustand'

export interface Drone {
  id: string
  x: number
  y: number
  z: number
  status: string
  targetId: string
}

export interface Building {
  id: string
  path: string
  size: number
  ext: string
  x: number
  y: number
  z: number
}

interface SwarmState {
  drones: Drone[]
  buildings: Building[]
  isConnected: boolean
  isLoading: boolean
  currentRepo: string
  selectedBuilding: Building | null
  setDrones: (drones: Drone[]) => void
  setBuildings: (buildings: Building[]) => void
  setConnected: (status: boolean) => void
  setLoading: (status: boolean) => void
  setCurrentRepo: (repo: string) => void
  setSelectedBuilding: (b: Building | null) => void
}

export const useSwarmStore = create<SwarmState>((set) => ({
  drones: [],
  buildings: [],
  isConnected: false,
  isLoading: false,
  currentRepo: "C:\\swarm",
  selectedBuilding: null,
  setDrones: (drones) => set({ drones }),
  setBuildings: (buildings) => set({ buildings }),
  setConnected: (status) => set({ isConnected: status }),
  setLoading: (status) => set({ isLoading: status }),
  setCurrentRepo: (repo) => set({ currentRepo: repo }),
  setSelectedBuilding: (b) => set({ selectedBuilding: b }),
}))
