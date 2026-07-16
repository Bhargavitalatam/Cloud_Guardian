import { useState, useEffect, useCallback, useRef } from 'react'

const API_BASE = '/api'
const WS_URL = `ws://${window.location.host}/ws`

export function useWebSocket() {
  const [events, setEvents] = useState([])
  const [cluster, setCluster] = useState(null)
  const [connected, setConnected] = useState(false)
  const [timelineSteps, setTimelineSteps] = useState([])
  const [timelineActive, setTimelineActive] = useState(false)
  const [completedTimelines, setCompletedTimelines] = useState([])
  const wsRef = useRef(null)
  const reconnectRef = useRef(null)

  const connect = useCallback(() => {
    try {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        setConnected(true)
        if (reconnectRef.current) {
          clearTimeout(reconnectRef.current)
          reconnectRef.current = null
        }
      }

      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data)

        if (msg.type === 'initial') {
          setCluster(msg.data.cluster)
          setEvents(msg.data.events || [])
        } else if (msg.type === 'event') {
          setEvents(prev => [msg.data, ...prev].slice(0, 200))
        } else if (msg.type === 'cluster_update') {
          setCluster(msg.data)
        } else if (msg.type === 'metrics_update') {
          setCluster(prev => prev ? { ...prev, ...msg.data } : msg.data)
        } else if (msg.type === 'timeline_step') {
          setTimelineActive(true)
          setTimelineSteps(prev => [...prev, msg.data])
        } else if (msg.type === 'timeline_complete') {
          setCompletedTimelines(prev => [...prev, msg.data.timeline_id])
          setTimeout(() => {
            setTimelineSteps([])
            setTimelineActive(false)
            setCompletedTimelines([])
          }, 2500)
        }
      }

      ws.onclose = () => {
        setConnected(false)
        reconnectRef.current = setTimeout(connect, 3000)
      }

      ws.onerror = () => {
        ws.close()
      }
    } catch (err) {
      reconnectRef.current = setTimeout(connect, 3000)
    }
  }, [])

  useEffect(() => {
    connect()
    return () => {
      if (wsRef.current) wsRef.current.close()
      if (reconnectRef.current) clearTimeout(reconnectRef.current)
    }
  }, [connect])

  return {
    events, cluster, connected,
    timelineSteps, timelineActive, completedTimelines,
  }
}

export function useOperations() {
  const [loading, setLoading] = useState(null)
  const [operationRunning, setOperationRunning] = useState(false)

  const execute = useCallback(async (endpoint) => {
    setLoading(endpoint)
    setOperationRunning(true)
    try {
      const res = await fetch(`${API_BASE}/operations/${endpoint}`, { method: 'POST' })
      const data = await res.json()
      if (data.status === 'busy') {
        setOperationRunning(false)
        setLoading(null)
        return { status: 'busy' }
      }
      setLoading(null)
      return data
    } catch (err) {
      console.error(err)
      setLoading(null)
      setOperationRunning(false)
      return null
    }
  }, [])

  const markOperationDone = useCallback(() => {
    setOperationRunning(false)
  }, [])

  return { execute, loading, operationRunning, markOperationDone }
}
