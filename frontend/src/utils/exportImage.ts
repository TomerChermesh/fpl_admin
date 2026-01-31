import React from 'react'
import { createRoot } from 'react-dom/client'
import ExportPreview from '../components/export/ExportPreview'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import { domToPng } from 'modern-screenshot'
import { colors } from 'constants/colors'

interface ExportData {
  leagueName: string
  gameweek: string
  captains: Captain[]
  chips: Chip[]
  totalTeams: number
  isDarkMode?: boolean
}

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

// Convert image URL to base64 to avoid CORS issues
const imageToBase64 = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url, { mode: 'cors' })
    const blob = await response.blob()
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch (error) {
    console.warn('Failed to convert image to base64:', url, error)
    // Fallback: return original URL
    return url
  }
}

// Convert all external images to base64
const convertImagesToBase64 = async (rootEl: HTMLElement): Promise<void> => {
  const imgs = Array.from(rootEl.querySelectorAll('img'))
  await Promise.all(
    imgs.map(async img => {
      const imgElement = img as HTMLImageElement
      const src = imgElement.src

      // Skip if already base64 or data URL
      if (src.startsWith('data:') || src.startsWith('blob:')) {
        return
      }

      // Skip if it's a local asset (already bundled)
      if (!src.startsWith('http://') && !src.startsWith('https://')) {
        return
      }

      try {
        const base64 = await imageToBase64(src)
        imgElement.src = base64
        // Wait for the new image to load
        await new Promise<void>((resolve) => {
          if (imgElement.complete) {
            resolve()
          } else {
            imgElement.onload = () => resolve()
            imgElement.onerror = () => resolve()
            setTimeout(() => resolve(), 2000)
          }
        })
      } catch (error) {
        console.warn('Failed to convert image:', src, error)
      }
    })
  )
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
        isDarkMode: data.isDarkMode ?? false
      })
    )

    // commit + layout + paint
    await nextFrame()
    await nextFrame()

    // fonts
    if (document.fonts?.ready) await document.fonts.ready

    const exportElement = container.querySelector('#export-preview') as HTMLElement | null
    if (!exportElement) throw new Error('Export preview element not found')

    // Convert external images to base64 first
    await convertImagesToBase64(exportElement)
    await nextFrame()
    
    // Wait for all images to load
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
