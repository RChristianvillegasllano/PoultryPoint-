import { useState, useEffect, memo } from 'react'

function LiveClockBadgeComponent() {
  const [time, setTime] = useState<string>(() => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  })

  useEffect(() => {
    const updateTime = () => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }
    const timer = setInterval(updateTime, 30000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="pill">
      <span className="dot" aria-hidden="true" />
      <span>Live · {time}</span>
    </div>
  )
}

export const LiveClockBadge = memo(LiveClockBadgeComponent)

