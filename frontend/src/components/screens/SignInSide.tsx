import { Box, Button, Dialog, DialogContent, IconButton, Slide, Typography, useMediaQuery, useTheme } from '@mui/material'
import type { TransitionProps } from '@mui/material/transitions'
import { TbPhoto, TbX } from 'react-icons/tb'
import { colors } from 'constants/colors'
import { cardShadow, radius } from 'constants/theme'
import React from 'react'
import LoginCard from 'components/structure/LoginCard'
import sampleReportLight from 'assets/images/sample-report-light.jpg'
import sampleReportDark from 'assets/images/sample-report-dark.jpg'

const REPORT_SECTIONS = [
  { title: 'Captains', text: 'Who everyone captained, with percentages and triple captains.' },
  { title: 'Chips', text: 'Bench Boost, Free Hit, Triple Captain and Wildcard use across the league.' },
  { title: 'Transfers', text: 'The busiest managers, the most-bought and most-sold players, and who took points hits.' },
  { title: 'Interest Score', text: 'A 0–100 score for how eventful the week was, with a short written summary.' },
  { title: 'League Template XI', text: "The league's most-started players on a pitch, and how alike everyone's teams are." },
  { title: 'Image export', text: 'Share the report as an image to the group chat, or download it.' },
]

const SlideUp = React.forwardRef(function SlideUp(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction='up' ref={ref} {...props} />
})

const SignInSide: React.FC = () => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const ink = isDark ? colors.WHITE : colors.ALMOST_BLACK
  const softInk = isDark ? 'rgba(255,255,255,0.72)' : 'rgba(0,34,41,0.78)'
  // Phones: the opening fits one screen; the sample report and the section list open in a sheet
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [sampleOpen, setSampleOpen] = React.useState(false)

  const sampleFigure = (
    <Box component='figure' sx={{ m: 0 }}>
      <Box
        component='img'
        src={isDark ? sampleReportDark : sampleReportLight}
        alt='A gameweek report: captains table, Interest Score and the League Template XI on a pitch'
        sx={{
          display: 'block',
          width: '100%',
          height: 'auto',
          borderRadius: `${radius.card}px`,
          border: `6px solid ${isDark ? colors.ALMOST_BLACK : colors.RICH_BLACK}`,
          boxShadow: isDark ? '0 20px 48px rgba(0,0,0,0.5)' : '0 24px 56px rgba(0,51,58,0.35)',
        }}
      />
      <Typography
        component='figcaption'
        sx={{
          fontFamily: 'PremierLeagueRegular',
          mt: 1.25,
          fontSize: '0.85rem',
          color: softInk
        }}>
        Sample report for a 41-manager league, gameweek 17.
      </Typography>
    </Box>
  )

  const reportSections = (
      <Box
        component='section'
        aria-labelledby='report-sections-title'
        sx={{
          mt: { xs: 0, md: 9 },
          p: { xs: 3, sm: 4 },
          borderRadius: `${radius.card}px`,
          backgroundColor: isDark ? colors.ALMOST_BLACK : colors.WHITE,
          boxShadow: isDark ? cardShadow.dark : cardShadow.light,
        }}
      >
        <Typography
          id='report-sections-title'
          component='h2'
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: { xs: '1.25rem', sm: '1.4rem' },
            mb: 3,
            color: 'text.primary'
          }}>
          What's in the report
        </Typography>
        <Box
          component='dl'
          sx={{
            m: 0,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' },
            columnGap: 4,
            rowGap: 3,
          }}
        >
          {REPORT_SECTIONS.map(s => (
            <Box key={s.title}>
              <Typography
                component='dt'
                sx={{
                  fontFamily: 'PremierLeagueBold',
                  fontSize: '1rem',
                  mb: 0.5,
                  color: isDark ? colors.MOONSTONE : colors.RICH_BLACK
                }}>
                {s.title}
              </Typography>
              <Typography
                component='dd'
                sx={{
                  fontFamily: 'PremierLeagueRegular',
                  m: 0,
                  fontSize: '0.95rem',
                  lineHeight: 1.55,
                  color: 'text.secondary'
                }}>
                {s.text}
              </Typography>
            </Box>
          ))}
        </Box>
        <Typography
          sx={{
            fontFamily: 'PremierLeagueRegular',
            mt: 3.5,
            pt: 2.5,
            fontSize: '0.85rem',
            color: 'text.secondary',
            borderTop: 1,
            borderColor: 'divider'
          }}>
          Works with classic leagues of up to 50 managers. Bigger leagues use the current top 50.
        </Typography>
      </Box>
  )

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: 'auto',
        px: { xs: 2, sm: 4 },
        pt: { xs: 3, md: 7 },
        pb: { xs: 3, md: 6 },
      }}
    >
      {/* Opening: the offer and the sign-in on the left, a real report on the right */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 7fr)' },
          gap: { xs: 4, md: 6 },
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 480 }}>
          <Box>
            <Typography
              component='h1'
              sx={{
                fontFamily: 'PremierLeagueHeavy',
                fontSize: { xs: '1.85rem', sm: '2.6rem', md: '2.9rem' },
                lineHeight: 1.08,
                color: ink,
                mb: 2,
                textWrap: 'balance'
              }}>
              See how your{' '}
              <Box component='span' sx={{ whiteSpace: 'nowrap' }}>mini-league</Box>{' '}
              played the gameweek
            </Typography>
            <Typography
              sx={{
                fontFamily: 'PremierLeagueRegular',
                fontSize: { xs: '1rem', sm: '1.05rem' },
                lineHeight: 1.55,
                color: softInk
              }}>
              Captains, chips, transfers and the league's most-owned XI, for any gameweek this season.
              All you need is your public FPL team ID. No account, no password.
            </Typography>
          </Box>
          <LoginCard />
          {isMobile && (
            <Button
              onClick={() => setSampleOpen(true)}
              startIcon={<TbPhoto size={18} />}
              sx={{
                alignSelf: 'center',
                mt: -1,
                fontFamily: 'PremierLeagueBold',
                textTransform: 'none',
                color: ink,
              }}
            >
              See a sample report
            </Button>
          )}
        </Box>

        {!isMobile && sampleFigure}
      </Box>

      {!isMobile && reportSections}

      {isMobile && (
        <Dialog
          open={sampleOpen}
          onClose={() => setSampleOpen(false)}
          fullScreen
          slots={{ transition: SlideUp }}
          aria-labelledby='sample-report-title'
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, pt: 'calc(12px + env(safe-area-inset-top))', pb: 1 }}>
            <Typography id='sample-report-title' sx={{ fontFamily: 'PremierLeagueBold', fontSize: '1.15rem' }}>
              Sample report
            </Typography>
            <IconButton onClick={() => setSampleOpen(false)} aria-label='Close'>
              <TbX size={22} />
            </IconButton>
          </Box>
          <DialogContent sx={{ px: 2, pt: 1, pb: 'calc(24px + env(safe-area-inset-bottom))', display: 'flex', flexDirection: 'column', gap: 3 }}>
            {sampleFigure}
            {reportSections}
          </DialogContent>
        </Dialog>
      )}
    </Box>
  )
}

export default SignInSide
