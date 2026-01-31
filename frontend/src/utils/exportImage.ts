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

// Load shirt images from API and convert to base64
const loadShirtImages = async (captains: { player: { team_code: number } }[]): Promise<Record<number, string>> => {
  const uniqueTeamCodes = [...new Set(captains.map(c => c.player.team_code))]
  const shirtImages: Record<number, string> = {}

  await Promise.all(
    uniqueTeamCodes.map(async (teamCode) => {
      try {
        const blob = await getPLTeamShirt(teamCode)
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result as string)
          reader.onerror = reject
          reader.readAsDataURL(blob)
        })
        shirtImages[teamCode] = base64
      } catch (error) {
        console.warn(`Failed to load shirt for team ${teamCode}:`, error)
      }
    })
  )

  return shirtImages
}

const waitImages = async (rootEl: HTMLElement) => {
  const imgs = Array.from(rootEl.querySelectorAll('img'))
  await Promise.all(
    imgs.map(async img => {
      try {
        if ('decode' in img) {
          await (img as HTMLImageElement).decode()
          return
        }
      } catch {}

      if ((img as HTMLImageElement).complete) return

      await new Promise<void>(resolve => {
        ;(img as HTMLImageElement).onload = () => resolve()
        ;(img as HTMLImageElement).onerror = () => resolve()
        setTimeout(() => resolve(), 2500)
      })
    })
  )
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
