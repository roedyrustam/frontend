'use client'

import { useEffect, useRef } from 'react'
import { useSwarmStore } from '@/store/useSwarmStore'

export default function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const setDrones = useSwarmStore((state) => state.setDrones)
  const setConnected = useSwarmStore((state) => state.setConnected)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    // Connect to the Go backend
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'localhost:8080'
    const ws = new WebSocket(`ws://${API_URL}/ws`)
    wsRef.current = ws

    ws.onopen = () => {
      console.log('Connected to OmniSwarm Event Stream')
      setConnected(true)
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'loading') {
          useSwarmStore.getState().setLoading(true)
        } else if (data.type === 'init_filesystem' && data.buildings) {
          useSwarmStore.getState().setBuildings(data.buildings)
          useSwarmStore.getState().setLoading(false)
        } else if (data.type === 'update' && data.drones) {
          setDrones(data.drones)
        }
      } catch (err) {
        console.error('Failed to parse websocket message', err)
      }
    }

    ws.onclose = () => {
      console.log('Disconnected from OmniSwarm Event Stream')
      setConnected(false)
    }

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close()
      }
    }
  }, [setDrones, setConnected])

  return <>{children}</>
}
