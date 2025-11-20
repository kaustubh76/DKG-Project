import { useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'

// Use environment variable or default to backend port 3000
const SOCKET_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000'

export function useWebSocket() {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [events, setEvents] = useState<any[]>([])

  useEffect(() => {
    const socketInstance = io(SOCKET_URL, {
      transports: ['websocket'],
    })

    socketInstance.on('connect', () => {
      console.log('WebSocket connected')
      setIsConnected(true)
    })

    socketInstance.on('disconnect', () => {
      console.log('WebSocket disconnected')
      setIsConnected(false)
    })

    socketInstance.on('event', (event: any) => {
      console.log('Received event:', event)
      setEvents((prev) => [event, ...prev].slice(0, 50))
    })

    socketInstance.on('reputation:update', (data: any) => {
      console.log('Reputation update:', data)
      setEvents((prev) => [{ type: 'reputation:update', data }, ...prev].slice(0, 50))
    })

    socketInstance.on('slashing:proposal', (data: any) => {
      console.log('Slashing proposal:', data)
      setEvents((prev) => [{ type: 'slashing:proposal', data }, ...prev].slice(0, 50))
    })

    socketInstance.on('staking:change', (data: any) => {
      console.log('Staking change:', data)
      setEvents((prev) => [{ type: 'staking:change', data }, ...prev].slice(0, 50))
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.disconnect()
    }
  }, [])

  const subscribeToAddress = (address: string) => {
    if (socket) {
      socket.emit('subscribe', { address })
    }
  }

  const unsubscribeFromAddress = (address: string) => {
    if (socket) {
      socket.emit('unsubscribe', { address })
    }
  }

  return {
    socket,
    isConnected,
    events,
    subscribeToAddress,
    unsubscribeFromAddress,
  }
}
