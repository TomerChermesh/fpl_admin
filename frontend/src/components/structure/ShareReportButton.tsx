import * as React from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  useTheme,
} from '@mui/material'
import DownloadIcon from '@mui/icons-material/Download'
import IosShareIcon from '@mui/icons-material/IosShare'
import ShareIcon from '@mui/icons-material/Share'
import { colors } from 'constants/colors'
import { canShareImage, downloadImage, shareImage, type ExportImage } from 'utils/exportImage'

interface Props {
  /** Builds the report image. Null while there's no report to share. */
  createImage: (() => Promise<ExportImage>) | null
  disabled?: boolean
}

const isMobileDevice = () => /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent)
const isApple = () => /iPhone|iPad|iPod|Macintosh/i.test(navigator.userAgent)

/**
 * One button for the whole report image.
 * Phones: builds the image, shows it, then opens the phone's share sheet
 * (send to WhatsApp, save to photos, etc.). Desktop: downloads the PNG.
 */
const ShareReportButton: React.FC<Props> = ({ createImage, disabled }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const mobile = React.useMemo(isMobileDevice, [])
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [prepared, setPrepared] = React.useState<ExportImage | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!prepared) return
    const url = URL.createObjectURL(prepared.blob)
    setPreviewUrl(url)
    return () => {
      URL.revokeObjectURL(url)
      setPreviewUrl(null)
    }
  }, [prepared])

  const handleClick = async () => {
    if (!createImage) return
    setBusy(true)
    setError(null)
    try {
      const image = await createImage()
      // Safari needs a fresh tap for navigator.share() after the slow image build,
      // so phones get a preview dialog whose button opens the share sheet.
      if (mobile) setPrepared(image)
      else downloadImage(image)
    } catch (e) {
      console.error('Image export failed:', e)
      setError("Couldn't create the image. Try again.")
    } finally {
      setBusy(false)
    }
  }

  const handleShare = async () => {
    if (!prepared) return
    setBusy(true)
    try {
      if (canShareImage(prepared)) {
        const shared = await shareImage(prepared)
        if (shared) setPrepared(null)
      } else {
        downloadImage(prepared)
        setPrepared(null)
      }
    } catch (e) {
      console.error('Image share failed:', e)
      setError("Couldn't open sharing. The image was downloaded instead.")
      downloadImage(prepared)
      setPrepared(null)
    } finally {
      setBusy(false)
    }
  }

  const ShareGlyph = isApple() ? IosShareIcon : ShareIcon
  const label = mobile ? 'Share image' : 'Download image'

  return (
    <>
      <Button
        variant='outlined'
        fullWidth
        onClick={handleClick}
        disabled={disabled || busy || !createImage}
        startIcon={mobile ? <ShareGlyph /> : <DownloadIcon />}
        sx={{
          fontFamily: 'PremierLeagueBold',
          textTransform: 'none',
          fontSize: '0.9rem',
          py: 1,
          color: isDark ? colors.MOONSTONE : colors.RICH_BLACK,
          borderColor: isDark ? 'rgba(49,175,180,0.5)' : 'rgba(0,51,58,0.35)',
          '&:hover': {
            borderColor: isDark ? colors.MOONSTONE : colors.RICH_BLACK,
            backgroundColor: isDark ? 'rgba(49,175,180,0.08)' : 'rgba(0,51,58,0.04)',
          },
        }}
      >
        {busy && !prepared ? 'Creating image…' : label}
      </Button>
      {error && (
        <Typography
          role='alert'
          fontFamily='PremierLeagueRegular'
          sx={{ mt: 0.75, fontSize: '0.8rem', color: 'error.main', textAlign: 'center' }}
        >
          {error}
        </Typography>
      )}

      <Dialog open={Boolean(prepared)} onClose={() => !busy && setPrepared(null)} fullWidth maxWidth='xs'>
        <DialogTitle sx={{ fontFamily: 'PremierLeagueBold', pb: 1 }}>Your image is ready</DialogTitle>
        <DialogContent>
          {previewUrl && (
            <Box
              component='img'
              src={previewUrl}
              alt='The report image you are about to share'
              sx={{ display: 'block', width: '100%', height: 'auto', borderRadius: 1.5, border: 1, borderColor: 'divider' }}
            />
          )}
          <Typography fontFamily='PremierLeagueRegular' sx={{ mt: 1.5, fontSize: '0.9rem', color: 'text.secondary' }}>
            Send it to your league chat or save it to your photos.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPrepared(null)} disabled={busy} sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={handleShare}
            disabled={busy}
            startIcon={<ShareGlyph />}
            sx={{
              textTransform: 'none',
              fontFamily: 'PremierLeagueBold',
              bgcolor: isDark ? colors.MOONSTONE : colors.RICH_BLACK,
              color: isDark ? colors.ALMOST_BLACK : colors.WHITE,
              '&:hover': { bgcolor: isDark ? '#3fc2c7' : colors.ALMOST_BLACK },
            }}
          >
            Share
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default ShareReportButton
