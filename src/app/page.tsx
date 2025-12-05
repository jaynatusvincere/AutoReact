'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Loader2, Send } from 'lucide-react'

interface Particle {
  id: number
  x: number
  y: number
  size: number
  speedX: number
  speedY: number
  opacity: number
  color: string
}

export default function WhatsAppReactionTool() {
  const [url, setUrl] = useState('')
  const [react, setReact] = useState('😊')
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const [particles, setParticles] = useState<Particle[]>([])
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Initialize cosmic particles
  useEffect(() => {
    const particleCount = 200
    const newParticles: Particle[] = []
    const colors = ['#9333ea', '#a855f7', '#c084fc', '#e9d5ff', '#ffffff']
    
    for (let i = 0; i < particleCount; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 4 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.8 + 0.2,
        color: colors[Math.floor(Math.random() * colors.length)]
      })
    }
    
    setParticles(newParticles)
  }, [])

  // Animate cosmic particles
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    
    const animate = () => {
      // Create cosmic gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width / 2
      )
      gradient.addColorStop(0, 'rgba(147, 51, 234, 0.1)')
      gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.8)')
      gradient.addColorStop(1, 'rgba(0, 0, 0, 1)')
      
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      particles.forEach((particle) => {
        // Update position
        particle.x += particle.speedX
        particle.y += particle.speedY
        
        // Wrap around edges
        if (particle.x < 0) particle.x = canvas.width
        if (particle.x > canvas.width) particle.x = 0
        if (particle.y < 0) particle.y = canvas.height
        if (particle.y > canvas.height) particle.y = 0
        
        // Draw particle with glow
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        
        // Create gradient for each particle
        const particleGradient = ctx.createRadialGradient(
          particle.x, particle.y, 0,
          particle.x, particle.y, particle.size * 2
        )
        particleGradient.addColorStop(0, particle.color)
        particleGradient.addColorStop(1, 'transparent')
        
        ctx.fillStyle = particleGradient
        ctx.globalAlpha = particle.opacity
        ctx.fill()
        
        // Add glow effect
        ctx.shadowBlur = 20
        ctx.shadowColor = particle.color
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.globalAlpha = 1
      })
      
      // Draw cosmic connections
      particles.forEach((particle1, i) => {
        particles.slice(i + 1).forEach((particle2) => {
          const distance = Math.sqrt(
            Math.pow(particle1.x - particle2.x, 2) +
            Math.pow(particle1.y - particle2.y, 2)
          )
          
          if (distance < 120) {
            ctx.beginPath()
            ctx.moveTo(particle1.x, particle1.y)
            ctx.lineTo(particle2.x, particle2.y)
            ctx.strokeStyle = `rgba(147, 51, 234, ${0.15 * (1 - distance / 120)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        })
      })
      
      requestAnimationFrame(animate)
    }
    
    animate()
    
    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [particles])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!url.trim()) {
      setResult({ success: false, message: 'URL harus diisi' })
      return
    }

    if (!react.trim()) {
      setResult({ success: false, message: 'Emoji reaction harus diisi' })
      return
    }

    setIsLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/send-reaction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: url.trim(),
          emojis: [react.trim()]
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setResult({ 
          success: true, 
          message: `Reaction ${react} berhasil dikirim!` 
        })
      } else {
        setResult({ 
          success: false, 
          message: data.error || 'Gagal mengirim reaction' 
        })
      }
    } catch (error) {
      setResult({ 
        success: false, 
        message: 'Terjadi kesalahan. Silakan coba lagi.' 
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Cosmic Background Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0"
      />
      
      {/* Main Content */}
      <div className="relative z-20 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Main Card */}
          <Card className="shadow-2xl border border-purple-800/30 bg-black/60 backdrop-blur-md">
            <CardContent className="p-8">
              {/* Title */}
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                  Jay Auto React Ch
                </h1>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* URL Input */}
                <div className="space-y-2">
                  <Label htmlFor="url" className="text-sm font-medium text-purple-200">
                    Masukkan Url Pesan
                  </Label>
                  <Input
                    id="url"
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="bg-black/50 border-purple-700/50 text-white placeholder-purple-400/50 focus:border-purple-500 focus:ring-purple-500 h-12"
                    placeholder="Masukkan Url Pesan"
                    required
                  />
                </div>

                {/* Emoji Input */}
                <div className="space-y-2">
                  <Label htmlFor="react" className="text-sm font-medium text-purple-200">
                    Emoji Reaction
                  </Label>
                  <Input
                    id="react"
                    type="text"
                    value={react}
                    onChange={(e) => setReact(e.target.value)}
                    className="bg-black/50 border-purple-700/50 text-white placeholder-purple-400/50 focus:border-purple-500 focus:ring-purple-500 h-12 text-lg"
                    placeholder="Masukkan emoji (contoh: 😊, 😍, 🌹)"
                    maxLength={10}
                    required
                  />
                  <p className="text-xs text-purple-400">
                    💡 Ketik emoji apa saja yang Anda inginkan
                  </p>
                </div>

                {/* Action Button */}
                <div className="pt-4">
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white py-3 shadow-lg shadow-purple-600/25"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send React
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {/* Result Message */}
              {result && (
                <div 
                  className={`mt-6 p-4 rounded-lg text-sm backdrop-blur-sm ${
                    result.success 
                      ? 'bg-green-900/30 border border-green-700/50 text-green-300' 
                      : 'bg-red-900/30 border border-red-700/50 text-red-300'
                  }`}
                >
                  {result.message}
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Footer */}
          <div className="text-center mt-6 text-purple-400 text-sm">
            <p>© Jay Auto React</p>
          </div>
        </div>
      </div>
    </div>
  )
}