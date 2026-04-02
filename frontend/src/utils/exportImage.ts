import React from 'react'
import { createRoot } from 'react-dom/client'
import ExportPreview from '../components/export/ExportPreview'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import type { LeagueTransferStats } from 'types/fpl/transfers'
import { domToPng } from 'modern-screenshot'
import { colors } from 'constants/colors'
import { shirtImageSrc } from 'utils/shirtSrc'

interface ExportData {
  leagueName: string
  gameweek: string
  captains: Captain[]
  chips: Chip[]
  transferStats?: LeagueTransferStats | null
  totalTeams: number
  isDarkMode?: boolean
}

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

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
    const shirtImages: Record<number, string> = {}
    for (const c of data.captains) {
      const tid = c.player.team
      if (typeof tid === 'number') {
        shirtImages[tid] = shirtImageSrc(tid)
      }
    }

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
        transferStats: data.transferStats ?? null,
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
