import React from 'react'
import { Box, Button, Divider, Link, Paper, Typography, useTheme } from '@mui/material'
import { DeleteSweepOutlined as DeleteSweepOutlinedIcon } from '@mui/icons-material'
import type { ClassicLeague } from 'types/fpl/leagues'
import type { TeamData, TeamSummary } from 'types/fpl/teams'
import type { PlayerSummary } from 'types/fpl/elements'
import LeagueSelect from 'components/structure/LeagueSelect'
import GWSelect from 'components/structure/GWSelect'
import InsightTypeSelect, { type InsightType } from 'components/structure/InsightTypeSelect'
import ExcludePlayersAutocomplete from './ExcludePlayersAutocomplete'
import ExcludeTeamsAutocomplete from './ExcludeTeamsAutocomplete'
import ShareReportButton from 'components/structure/ShareReportButton'
import type { ExportImage } from 'utils/exportImage'
import BuyMeCoffeeButton from './BuyMeCoffeeButton'
import InstallAppButton from './InstallAppButton'
import FeedbackButton from './FeedbackButton'
import { colors } from 'constants/colors'
import { smallLabelSx } from 'constants/theme'

interface SidebarPanelProps {
  userTeamData: TeamData | null
  leagues: ClassicLeague[]
  gws: number[]
  selectedLeague: ClassicLeague | null
  setSelectedLeague: (league: ClassicLeague | null) => void
  selectedGW: string
  setSelectedGW: (gw: string) => void
  excludedPlayers: PlayerSummary[]
  setExcludedPlayers: (players: PlayerSummary[]) => void
  excludedTeams: TeamSummary[]
  setExcludedTeams: (teams: TeamSummary[]) => void
  onCalculate: (mode: InsightType) => void
  onClearCache: () => void
  isMobile: boolean
  loading?: boolean
  lastUpdated: number | null
  fromCache: boolean
  /** Builds the image of the report on screen; null while there's no report. */
  createReportImage?: (() => Promise<ExportImage>) | null
  /** Optional controlled report type, so two copies of the panel (phone screen + sheet) stay in sync. */
  insightType?: InsightType
  onInsightTypeChange?: (type: InsightType) => void
}

const iso2ToFlag = (iso2?: string): string => {
  if (!iso2) return ''
  const code: string = iso2.toUpperCase().replace(/[^A-Z]/g, '')
  if (code.length !== 2) return ''
  return String.fromCodePoint(...code.split('').map(c => 127397 + c.charCodeAt(0)))
}

const formatNumber = (n: number): string => new Intl.NumberFormat().format(n)

const Field: React.FC<{ label: string; htmlFor: string; span?: 1 | 2; children: React.ReactNode }> = ({
  label,
  htmlFor,
  span = 1,
  children,
}) => (
  <Box sx={{ gridColumn: `span ${span}`, minWidth: 0 }}>
    <Typography
      component='label'
      htmlFor={htmlFor}
      sx={{
        ...smallLabelSx,
        display: 'block',
        mb: 0.75,
        fontSize: '0.85rem',
        color: 'text.secondary',
      }}
    >
      {label}
    </Typography>
    {children}
  </Box>
)

const SidebarPanel: React.FC<SidebarPanelProps> = ({
  userTeamData,
  leagues,
  gws,
  selectedLeague,
  setSelectedLeague,
  selectedGW,
  setSelectedGW,
  excludedPlayers,
  setExcludedPlayers,
  excludedTeams,
  setExcludedTeams,
  onCalculate,
  onClearCache,
  isMobile,
  loading = false,
  lastUpdated,
  fromCache,
  createReportImage,
  insightType: controlledType,
  onInsightTypeChange,
}) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const [localType, setLocalType] = React.useState<InsightType>('preview')
  const insightType = controlledType ?? localType
  const setInsightType = onInsightTypeChange ?? setLocalType

  const teamHeader = userTeamData ? (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant='h4'
        fontWeight='bold'
        fontFamily='PremierLeagueHeavy'
        sx={{ fontSize: { xs: '1.1rem', md: '1.25rem' }, lineHeight: 1.2 }}
      >
        {userTeamData.name} {iso2ToFlag(userTeamData.player_region_iso_code_short)}
      </Typography>
      <Typography
        variant='h6'
        fontFamily='PremierLeagueBold'
        sx={{ fontSize: { xs: '0.8rem', md: '0.875rem' }, mt: 0.5 }}
      >
        {userTeamData.player_first_name} {userTeamData.player_last_name}{' '}
        <span style={{ opacity: 0.65 }}>| {userTeamData.years_active}y pro</span>
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 0.25, mt: 0.75 }}>
        <Typography fontFamily='PremierLeagueRegular' sx={{ fontSize: { xs: '0.75rem', md: '0.8rem' } }}>
          <b>Rank</b> {formatNumber(userTeamData.summary_overall_rank)}
        </Typography>
        <Typography fontFamily='PremierLeagueRegular' sx={{ fontSize: { xs: '0.75rem', md: '0.8rem' } }}>
          <b>Points</b> {formatNumber(userTeamData.summary_overall_points)}
        </Typography>
      </Box>
    </Box>
  ) : (
    <Box sx={{ textAlign: 'center', py: 0.5 }}>
      <Typography
        variant='h6'
        fontFamily='PremierLeagueBold'
        sx={{ mb: 0.5, fontSize: { xs: '1rem', sm: '1.1rem' } }}
      >
        No team loaded
      </Typography>
      <Typography
        variant='body1'
        fontFamily='PremierLeagueRegular'
        sx={{ fontSize: { xs: '0.75rem', sm: '0.8rem' } }}
      >
        Go back to the sign-in page and enter your FPL team ID. The logo takes you there too.
      </Typography>
    </Box>
  )

  const lastUpdatedText = fromCache && lastUpdated !== null ? (
    <Typography
      variant='caption'
      fontFamily='PremierLeagueRegular'
      color={isDark ? colors.WHITE : colors.ALMOST_BLACK}
      sx={{ display: 'block', textAlign: 'center', mt: 1, fontSize: '0.75rem', opacity: 0.75 }}
    >
      Last updated: {new Date(lastUpdated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} at {new Date(lastUpdated).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
    </Typography>
  ) : null

  return (
    <Paper
      component='aside'
      sx={{
        p: { xs: 2, sm: 2.5 },
        alignSelf: 'start',
        ...(isMobile
          ? {}
          : {
              position: 'sticky',
              top: theme.spacing(3),
              maxHeight: `calc(100vh - ${theme.spacing(6)})`,
              overflowY: 'auto',
            }),
      }}
    >
      {teamHeader}
      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
        <Field label='League' htmlFor='sidebar-league' span={isMobile ? 1 : 2}>
          <LeagueSelect
            id='sidebar-league'
            leagues={leagues}
            selectedLeague={selectedLeague}
            setSelectedLeague={setSelectedLeague}
          />
        </Field>
        <Field label='Gameweek' htmlFor='sidebar-gw'>
          <GWSelect id='sidebar-gw' gws={gws} selectedGW={selectedGW} setSelectedGW={setSelectedGW} />
        </Field>
        <Field label='Type' htmlFor='sidebar-type'>
          <InsightTypeSelect id='sidebar-type' value={insightType} onChange={setInsightType} />
        </Field>
        <Field label='Exclude teams' htmlFor='sidebar-exclude-teams' span={isMobile ? 1 : 2}>
          <ExcludeTeamsAutocomplete
            id='sidebar-exclude-teams'
            excludedTeams={excludedTeams}
            setExcludedTeams={setExcludedTeams}
            isMobile={isMobile}
          />
        </Field>
        <Field label='Exclude players' htmlFor='sidebar-exclude-players' span={2}>
          <ExcludePlayersAutocomplete
            id='sidebar-exclude-players'
            excludedPlayers={excludedPlayers}
            setExcludedPlayers={setExcludedPlayers}
            isMobile={isMobile}
          />
        </Field>
      </Box>

      <Box sx={{ mt: 2.5 }}>
        <Button
          variant='contained'
          size='large'
          onClick={() => onCalculate(insightType)}
          disabled={loading}
          fullWidth
          sx={{
            fontFamily: 'PremierLeagueBold',
            bgcolor: isDark ? colors.MOONSTONE : colors.RICH_BLACK,
            color: isDark ? colors.ALMOST_BLACK : colors.WHITE,
            '&:hover': { bgcolor: isDark ? '#3fc2c7' : colors.ALMOST_BLACK },
            fontSize: { xs: '0.875rem', sm: '1rem' },
          }}
        >
          {loading ? 'Loading…' : 'Get insights'}
        </Button>
        {lastUpdatedText}
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 0.75 }}>
          <Button
            size='small'
            onClick={onClearCache}
            disabled={loading || !userTeamData}
            startIcon={<DeleteSweepOutlinedIcon sx={{ fontSize: '1rem !important' }} />}
            sx={{
              fontFamily: 'PremierLeagueRegular',
              fontSize: '0.8rem',
              textTransform: 'none',
              color: 'text.secondary',
              '&:hover': { color: 'text.primary' },
            }}
          >
            Clear cached data
          </Button>
        </Box>
      </Box>

      <Divider sx={{ my: 2 }} />
      {createReportImage !== undefined && (
        <Box sx={{ mb: 1.5 }}>
          <ShareReportButton createImage={createReportImage} disabled={loading} />
        </Box>
      )}
      <InstallAppButton />
      <FeedbackButton leagueId={selectedLeague?.id ?? null} gw={Number(selectedGW) || null} />
      <BuyMeCoffeeButton />
      {isMobile && (
        <Typography
          fontFamily='PremierLeagueRegular'
          sx={{ mt: 2, fontSize: '0.72rem', lineHeight: 1.6, color: 'text.secondary', textAlign: 'center' }}
        >
          © 2026 by{' '}
          <Link href='https://tomerchermesh.com' target='_blank' rel='noopener noreferrer' color='inherit' underline='always'>
            Tomer Chermesh
          </Link>
          {' · '}
          <Link href='/privacy' color='inherit' underline='always'>
            Privacy
          </Link>
          <br />
          All data from the official FPL API
        </Typography>
      )}
    </Paper>
  )
}

export default SidebarPanel
