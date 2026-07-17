import { useState, useEffect, useCallback, useRef } from 'react'

const API_BASE = '/api'

function getWsUrl() {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/ws`
}

export function useWebSocket() {
  const [events, setEvents] = useState([])
  const [cluster, setCluster] = useState(null)
  const [connected, setConnected] = useState(false)
  const [timelineSteps, setTimelineSteps] = useState([])
  const [timelineActive, setTimelineActive] = useState(false)
  const [completedTimelines, setCompletedTimelines] = useState([])
  const [mode, setMode] = useState('ws')
  const wsRef = useRef(null)
  const reconnectRef = useRef(null)
  const pollRef = useRef(null)
  const mountedRef = useRef(true)

  const processMessage = useCallback((msg) => {
    if (!mountedRef.current) return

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
        if (mountedRef.current) {
          setTimelineSteps([])
          setTimelineActive(false)
          setCompletedTimelines([])
        }
      }, 2500)
    } else if (msg.type === 'steps_batch') {
      for (const step of msg.steps) {
        processMessage(step)
      }
    }
  }, [])

  const pollTimeline = useCallback(async () => {
    if (!mountedRef.current) return
    try {
      const res = await fetch(`${API_BASE}/timeline`)
      if (res.ok) {
        const data = await res.json()
        if (data.cluster) {
          setCluster(data.cluster)
        }
        for (const msg of data.steps) {
          processMessage(msg)
        }
      }
    } catch (e) {
      // polling error, will retry
    }
  }, [processMessage])

  const startPolling = useCallback(() => {
    if (pollRef.current) return
    setMode('poll')

    fetch(`${API_BASE}/status`)
      .then(r => r.json())
      .then(data => {
        if (mountedRef.current) {
          setCluster(data.cluster)
          setEvents(data.events || [])
          setConnected(true)
        }
      })
      .catch(() => {})

    pollRef.current = setInterval(() => {
      if (mountedRef.current) pollTimeline()
    }, 800)
  }, [pollTimeline])

  const startWs = useCallback(() => {
    try {
      const ws = new WebSocket(getWsUrl())
      wsRef.current = ws

      ws.onopen = () => {
        setConnected(true)
        setMode('ws')
        if (reconnectRef.current) {
          clearTimeout(reconnectRef.current)
          reconnectRef.current = null
        }
      }

      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data)
        processMessage(msg)
      }

      ws.onclose = () => {
        setConnected(false)
        reconnectRef.current = setTimeout(() => {
          if (mountedRef.current) startPolling()
        }, 2000)
      }

      ws.onerror = () => {
        ws.close()
      }
    } catch (err) {
      startPolling()
    }
  }, [processMessage, startPolling])

  useEffect(() => {
    mountedRef.current = true

    const testWs = new WebSocket(getWsUrl())
    let wsWorked = false

    testWs.onopen = () => {
      wsWorked = true
      testWs.close()
      if (mountedRef.current) startWs()
    }

    testWs.onerror = () => {
      testWs.close()
      if (mountedRef.current && !wsWorked) startPolling()
    }

    testWs.onclose = () => {
      if (mountedRef.current && !wsWorked) startPolling()
    }

    return () => {
      mountedRef.current = false
      if (wsRef.current) wsRef.current.close()
      if (reconnectRef.current) clearTimeout(reconnectRef.current)
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    events, cluster, connected, mode,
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
