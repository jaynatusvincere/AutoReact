import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { url, emojis } = body

    // Validasi input
    if (!url || !emojis || !Array.isArray(emojis) || emojis.length === 0) {
      return NextResponse.json(
        { error: 'URL dan emoji harus diisi' },
        { status: 400 }
      )
    }

    // Validasi format URL WhatsApp
    if (!url.includes('whatsapp.com/channel/') && !url.includes('chat.whatsapp.com/')) {
      return NextResponse.json(
        { error: 'URL tidak valid. Harus berupa URL saluran WhatsApp' },
        { status: 400 }
      )
    }

    // Validasi emoji
    const validEmojis = emojis.filter(emoji => {
      const trimmedEmoji = emoji.trim()
      return trimmedEmoji.length > 0 && trimmedEmoji.length <= 10
    })

    if (validEmojis.length === 0) {
      return NextResponse.json(
        { error: 'Tidak ada emoji valid yang ditemukan' },
        { status: 400 }
      )
    }

    // Kirim reaction untuk setiap emoji
    const results = []
    for (const emoji of validEmojis) {
      try {
        const apiUrl = `https://api-faa.my.id/faa/react-channel?url=${encodeURIComponent(url)}&react=${encodeURIComponent(emoji)}`
        
        console.log('Sending request to:', apiUrl)
        
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'User-Agent': 'Jay-Auto-React/1.0',
            'Accept': 'application/json',
            'Cache-Control': 'no-cache',
          },
          signal: AbortSignal.timeout(30000)
        })

        const responseText = await response.text()
        console.log('Response status:', response.status)
        console.log('Response text:', responseText)

        if (response.ok) {
          let data
          try {
            data = JSON.parse(responseText)
          } catch (parseError) {
            data = { success: true, message: 'Reaction sent successfully' }
          }
          
          results.push({
            emoji: emoji,
            success: true,
            data: data
          })
        } else {
          let errorData
          try {
            errorData = JSON.parse(responseText)
          } catch (parseError) {
            errorData = { error: responseText }
          }
          
          results.push({
            emoji: emoji,
            success: false,
            error: errorData.error || `HTTP ${response.status}: ${response.statusText}`
          })
        }

        if (validEmojis.length > 1) {
          await new Promise(resolve => setTimeout(resolve, 1000))
        }

      } catch (error) {
        console.error('Error sending reaction for emoji', emoji, ':', error)
        results.push({
          emoji: emoji,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        })
      }
    }

    const successCount = results.filter(r => r.success).length
    const totalCount = results.length

    return NextResponse.json({
      success: successCount > 0,
      message: successCount === totalCount 
        ? `Reaction ${validEmojis.join(', ')} berhasil dikirim!` 
        : `${successCount} dari ${totalCount} reaction berhasil dikirim`,
      results: results,
      successCount: successCount,
      totalCount: totalCount
    })

  } catch (error) {
    console.error('Error in send-reaction API:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan internal server' },
      { status: 500 }
    )
  }
}
