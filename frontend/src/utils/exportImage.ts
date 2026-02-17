import React from 'react'
import { createRoot } from 'react-dom/client'
import ExportPreview from '../components/export/ExportPreview'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import { domToPng } from 'modern-screenshot'
import { colors } from 'constants/colors'
import { getPLTeamShirt } from 'api/team'

interface ExportData {
  leagueName: string
  gameweek: string
  captains: Captain[]
  chips: Chip[]
  totalTeams: number
  isDarkMode?: boolean
}

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

const loadShirtImage = async (teamCode: number): Promise<string | null> => {
  try {
    const blob = await getPLTeamShirt(teamCode)
    if (!blob || blob.size === 0) return null

    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        if (result && result.startsWith('data:image')) {
          resolve(result)
        } else {
          reject(new Error('Invalid base64 result'))
        }
      }
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

const loadShirtImages = async (captains: { player: { team_code: number } }[]): Promise<Record<number, string>> => {
  const uniqueTeamCodes = [...new Set(captains.map(c => c.player.team_code))]
  const shirtImages: Record<number, string> = {}

  await Promise.allSettled(
    uniqueTeamCodes.map(async (teamCode) => {
      // Retry up to 3 times with timeout
      for (let attempt = 1; attempt <= 3; attempt++) {
        const base64 = await Promise.race([
          loadShirtImage(teamCode),
          new Promise<string | null>(resolve => setTimeout(() => resolve(null), 10000))
        ])
        
        if (base64) {
          shirtImages[teamCode] = base64
          return
        }
        
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 500 * attempt))
        }
      }
    })
  )

  return shirtImages
}

const waitImages = async (rootEl: HTMLElement) => {
  const imgs = Array.from(rootEl.querySelectorAll('img'))
  
  await Promise.all(
    imgs.map((img) => {
      const htmlImg = img as HTMLImageElement
      if (htmlImg.complete) return Promise.resolve()
      
      return new Promise<void>(resolve => {
        htmlImg.onload = () => resolve()
        htmlImg.onerror = () => resolve()
        setTimeout(resolve, 2000)
      })
    })
  )
  
  await nextFrame()
  await new Promise(resolve => setTimeout(resolve, 300))
}

const downloadDataUrl = (dataUrl: string, filename: string) => {
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export const exportLeagueInsightsImage = async (data: ExportData): Promise<void> => {
  const container = document.createElement('div')

  try {
    const shirtImages = await loadShirtImages(data.captains)

    container.style.position = 'fixed'
    container.style.left = '0'
    container.style.top = '0'
    container.style.width = '600px'
    container.style.opacity = '0'
    container.style.pointerEvents = 'none'
    container.style.zIndex = '-1'
    document.body.appendChild(container)

    const root = createRoot(container)
    root.render(
      React.createElement(ExportPreview, {
        leagueName: data.leagueName,
        gameweek: data.gameweek,
        captains: data.captains,
        chips: data.chips,
        totalTeams: data.totalTeams,
        isDarkMode: data.isDarkMode ?? false,
        shirtImages
      })
    )

    // commit + layout + paint
    await nextFrame()
    await nextFrame()

    // fonts
    if (document.fonts?.ready) await document.fonts.ready

    const exportElement = container.querySelector('#export-preview') as HTMLElement | null
    if (!exportElement) throw new Error('Export preview element not found')

    await waitImages(exportElement)
    await nextFrame()

    const bgColor = data.isDarkMode ? colors.RICH_BLACK : colors.MOONSTONE
    const dataUrl = await domToPng(exportElement, {
      scale: 2,
      backgroundColor: bgColor
    })

    const filename = `FPL_${data.leagueName.replace(/[^a-z0-9]/gi, '_')}_GW${data.gameweek}.png`
    downloadDataUrl(dataUrl, filename)

    root.unmount()
  } finally {
    if (container.parentNode) container.parentNode.removeChild(container)
  }
}
