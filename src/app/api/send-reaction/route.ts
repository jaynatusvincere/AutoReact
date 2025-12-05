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

    // Validasi emoji - menggunakan pendekatan yang lebih sederhana
    const validEmojis = emojis.filter(emoji => {
      // Remove whitespace
      const trimmedEmoji = emoji.trim()
      // Check if emoji exists and is reasonable length (1-10 characters)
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
        
        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            'User-Agent': 'WhatsApp-Reaction-Tool/1.0',
            'Accept': 'application/json',
          },
        })

        if (response.ok) {
          const data = await response.json()
          results.push({
            emoji: emoji,
            success: true,
            data: data
          })
        } else {
          results.push({
            emoji: emoji,
            success: false,
            error: `Gagal mengirim reaction ${emoji}`
          })
        }

        // Add small delay between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500))

      } catch (error) {
        results.push({
          emoji: emoji,
          success: false,
          error: `Error mengirim reaction ${emoji}: ${error instanceof Error ? error.message : 'Unknown error'}`
        })
      }
    }

    // Count successful reactions
    const successCount = results.filter(r => r.success).length
    const totalCount = results.length

    // Kembalikan respons
    return NextResponse.json({
      success: successCount > 0,
      message: `${successCount} dari ${totalCount} reaction berhasil dikirim`,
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