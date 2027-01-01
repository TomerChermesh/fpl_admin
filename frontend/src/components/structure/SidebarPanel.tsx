import React from 'react'
import { Box, Button, ButtonBase, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Link, Menu, MenuItem, Typography } from '@mui/material'
import type { ClassicLeague } from 'types/fpl/leagues'
import type { TeamData, TeamSummary } from 'types/fpl/teams'
import type { PlayerSummary } from 'types/fpl/elements'
import type { InsightType } from 'components/structure/InsightTypeSelect'
import ExcludePlayersAutocomplete from './ExcludePlayersAutocomplete'
import ExcludeTeamsAutocomplete from './ExcludeTeamsAutocomplete'
import ShareReportButton from 'components/structure/ShareReportButton'
import type { ExportImage } from 'utils/exportImage'
import BuyMeCoffeeButton from './BuyMeCoffeeButton'
import InstallAppButton from './InstallAppButton'
import FeedbackButton from './FeedbackButton'
import CountUp from 'components/structure/CountUp'
import NotificationsDialog from './NotificationsDialog'
import { useGameweekNotifications } from 'utils/useGameweekNotifications'
import {
  ClearDataIcon,
  FeedbackIcon,
  GameweekIcon,
  InstallIcon,
  LeagueIcon,
  LeaveOutPlayersIcon,
  NotificationsIcon,
  LeaveOutTeamsIcon,
  PreviewIcon,
  ShareImageIcon,
  SummaryIcon,
  type AppIconProps,
} from 'components/structure/AppIcons'
import { GLASS, MINT, UP, captionSx, textShadow } from 'components/broadcast/tokens'
import { useBroadcastStatic } from 'components/broadcast/BroadcastContext'
import { riseSx, slideInSx } from 'components/broadcast/motion'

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

const CUT = '#0b3a40'

const iso2ToFlag = (iso2?: string): string => {
  if (!iso2) return ''
  const code: string = iso2.toUpperCase().replace(/[^A-Z]/g, '')
  if (code.length !== 2) return ''
  return String.fromCodePoint(...code.split('').map(c => 127397 + c.charCodeAt(0)))
}

/** The illustrated icon on a soft mint tile, like the report's strips */
const IconTile: React.FC<{ icon: React.FC<AppIconProps>; size?: number }> = ({ icon: Icon, size = 38 }) => (
  <Box
    sx={{
      width: size,
      height: size,
      flexShrink: 0,
      borderRadius: '11px',
      backgroundColor: 'rgba(166,240,242,0.14)',
      color: MINT,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Icon size={Math.round(size * 0.62)} cut={CUT} aria-hidden />
  </Box>
)

const Chevron = () => (
  <Box component='svg' viewBox='0 0 24 24' sx={{ width: 14, height: 14, flexShrink: 0, opacity: 0.7 }} aria-hidden>
    <path d='M9 5l7 7-7 7' stroke='#fff' strokeWidth='2.6' fill='none' strokeLinecap='round' strokeLinejoin='round' />
  </Box>
)

interface RowProps {
  icon: React.FC<AppIconProps>
  label: string
  value?: React.ReactNode
  index: number
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
  end?: React.ReactNode
  ariaLabel?: string
}

/** One setting: a glass strip with its icon, a small caption and the current choice */
const SettingRow: React.FC<RowProps> = ({ icon, label, value, index, onClick, end, ariaLabel }) => {
  const still = useBroadcastStatic()
  return (
    <Box sx={{ borderRadius: '14px', overflow: 'hidden', ...slideInSx(250 + index * 110, still) }}>
      <Box
        component={onClick ? ButtonBase : 'div'}
        onClick={onClick}
        aria-label={ariaLabel}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          minHeight: 56,
          py: 1,
          pl: 1,
          pr: 1.75,
          borderRadius: '14px',
          background: GLASS,
          color: '#fff',
          textAlign: 'left',
          justifyContent: 'flex-start',
        }}
      >
        <IconTile icon={icon} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ ...captionSx, fontSize: '0.62rem' }}>{label}</Typography>
          {value != null ? (
            <Typography
              component='div'
              sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.95rem', lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {value}
            </Typography>
          ) : null}
        </Box>
        {end ?? (onClick ? <Chevron /> : null)}
      </Box>
    </Box>
  )
}

/** Preview / Summary as a two-way switch inside its row */
const ReportSwitch: React.FC<{ value: InsightType; onChange: (v: InsightType) => void }> = ({ value, onChange }) => (
  <Box role='radiogroup' aria-label='Report' sx={{ display: 'flex', gap: '3px', p: '3px', borderRadius: '10px', backgroundColor: 'rgba(0,30,36,0.55)', flexShrink: 0 }}>
    {(['preview', 'summary'] as const).map(v => {
      const on = v === value
      return (
        <ButtonBase
          key={v}
          role='radio'
          aria-checked={on}
          onClick={() => onChange(v)}
          sx={{
            px: 1.5,
            py: 0.75,
            borderRadius: '8px',
            fontFamily: 'PremierLeagueBold',
            fontSize: '0.8rem',
            color: on ? '#00333A' : '#fff',
            backgroundColor: on ? MINT : 'transparent',
            opacity: on ? 1 : 0.8,
            transition: 'background-color .2s, color .2s',
          }}
        >
          {v === 'preview' ? 'Preview' : 'Summary'}
        </ButtonBase>
      )
    })}
  </Box>
)

/** ‹ 18 › right in the gameweek row; the row itself opens the full list */
const GwStepper: React.FC<{ gws: number[]; value: string; onChange: (gw: string) => void }> = ({ gws, value, onChange }) => {
  const sorted = [...gws].sort((a, b) => a - b)
  const i = sorted.indexOf(Number(value))
  const step = (d: number) => (e: React.MouseEvent) => {
    e.stopPropagation()
    const next = sorted[i + d]
    if (next != null) onChange(String(next))
  }
  const arrow = (d: number, label: string, path: string) => (
    <IconButton size='small' aria-label={label} onClick={step(d)} disabled={i < 0 || sorted[i + d] == null} sx={{ color: '#fff', p: 0.5, '&.Mui-disabled': { color: 'rgba(255,255,255,0.3)' } }}>
      <Box component='svg' viewBox='0 0 24 24' sx={{ width: 16, height: 16 }} aria-hidden>
        <path d={path} stroke='currentColor' strokeWidth='2.8' fill='none' strokeLinecap='round' strokeLinejoin='round' />
      </Box>
    </IconButton>
  )
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
      {arrow(-1, 'Previous gameweek', 'M15 5l-7 7 7 7')}
      <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '1.3rem', minWidth: '2ch', textAlign: 'center' }}>{value || '—'}</Typography>
      {arrow(1, 'Next gameweek', 'M9 5l7 7-7 7')}
    </Box>
  )
}

const menuPaperSx = {
  mt: 0.75,
  borderRadius: '14px',
  backgroundColor: '#0b3a40',
  backgroundImage: 'none',
  color: '#fff',
  maxHeight: 360,
  border: '1px solid rgba(255,255,255,0.12)',
} as const
const menuItemSx = { fontFamily: 'PremierLeagueBold', fontSize: '0.9rem', py: 1.1, px: 2, '&.Mui-selected': { color: MINT, backgroundColor: 'rgba(166,240,242,0.12)' } } as const

/** A small illustrated button for the secondary actions */
const ActionTile: React.FC<{ icon: React.FC<AppIconProps>; label: string; onClick: () => void; disabled?: boolean; index: number }> = ({
  icon,
  label,
  onClick,
  disabled,
  index,
}) => {
  const still = useBroadcastStatic()
  return (
    <ButtonBase
      onClick={onClick}
      disabled={disabled}
      sx={{
        // Always a third of the row, so one or two tiles keep the same size as three
        flex: '0 1 calc((100% - 16px) / 3)',
        minWidth: 0,
        flexDirection: 'column',
        gap: 0.75,
        py: 1.25,
        px: 0.75,
        borderRadius: '14px',
        background: GLASS,
        color: '#fff',
        opacity: disabled ? 0.5 : 1,
        ...riseSx(900 + index * 90, still),
      }}
    >
      <IconTile icon={icon} size={34} />
      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.72rem', lineHeight: 1.2, textAlign: 'center' }}>{label}</Typography>
    </ButtonBase>
  )
}

const listOf = (names: string[]) => (names.length === 0 ? 'None' : names.length <= 2 ? names.join(', ') : `${names.slice(0, 2).join(', ')} +${names.length - 2}`)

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
  const still = useBroadcastStatic()
  const [localType, setLocalType] = React.useState<InsightType>('preview')
  const insightType = controlledType ?? localType
  const setInsightType = onInsightTypeChange ?? setLocalType
  const [leagueAnchor, setLeagueAnchor] = React.useState<HTMLElement | null>(null)
  const [gwAnchor, setGwAnchor] = React.useState<HTMLElement | null>(null)
  const [leaveOut, setLeaveOut] = React.useState<'teams' | 'players' | null>(null)
  const notifications = useGameweekNotifications()
  const [notifyOpen, setNotifyOpen] = React.useState(false)
  const notifyValue =
    notifications.support === 'needs-install'
      ? 'Add to Home Screen first'
      : notifications.support === 'unsupported'
        ? 'Not available in this browser'
        : [notifications.topics.deadline && 'Teams locked', notifications.topics.results && 'Gameweek done'].filter(Boolean).join(' · ') || 'Off'
  // Keeps the dialog's content while it fades out
  const [leaveOutKind, setLeaveOutKind] = React.useState<'teams' | 'players'>('teams')
  React.useEffect(() => {
    if (leaveOut) setLeaveOutKind(leaveOut)
  }, [leaveOut])

  const hero = userTeamData ? (
    <Box sx={{ color: '#fff', textShadow, mb: 2, ...riseSx(0, still) }}>
      <Typography sx={captionSx}>Your team</Typography>
      <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: isMobile ? '1.75rem' : '1.55rem', lineHeight: 1.1, overflowWrap: 'anywhere' }}>
        {userTeamData.name} {iso2ToFlag(userTeamData.player_region_iso_code_short)}
      </Typography>
      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem', opacity: 0.9, mt: 0.25 }}>
        {userTeamData.player_first_name} {userTeamData.player_last_name} · {userTeamData.years_active} yrs in FPL
      </Typography>
      <Box sx={{ display: 'flex', gap: 3, mt: 1.25 }}>
        <Box>
          <Typography sx={{ ...captionSx, fontSize: '0.62rem' }}>Overall rank</Typography>
          <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: isMobile ? '1.75rem' : '1.55rem', lineHeight: 1 }}>
            <CountUp value={userTeamData.summary_overall_rank} thousands durationMs={1100} />
          </Typography>
        </Box>
        <Box>
          <Typography sx={{ ...captionSx, fontSize: '0.62rem' }}>Points</Typography>
          <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: isMobile ? '1.75rem' : '1.55rem', lineHeight: 1, color: UP }}>
            <CountUp value={userTeamData.summary_overall_points} thousands durationMs={1100} />
          </Typography>
        </Box>
      </Box>
    </Box>
  ) : (
    <Box sx={{ color: '#fff', textShadow, mb: 2 }}>
      <Typography sx={captionSx}>Your team</Typography>
      <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '1.4rem', lineHeight: 1.15 }}>No team loaded</Typography>
      <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.85rem', opacity: 0.9, mt: 0.5 }}>
        Go back to the sign-in page and enter your FPL team ID. The logo takes you there too.
      </Typography>
    </Box>
  )

  const updated =
    fromCache && lastUpdated !== null
      ? `Updated ${new Date(lastUpdated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${new Date(lastUpdated).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
      : null

  const sortedLeagues = leagues
  const sortedGws = [...gws].sort((a, b) => b - a)

  return (
    <Box
      component='aside'
      aria-label='Report settings'
      sx={{
        color: '#fff',
        alignSelf: 'start',
        minWidth: 0,
        ...(isMobile ? {} : { position: 'sticky', top: 24, maxHeight: 'calc(100vh - 48px)', overflowY: 'auto', pr: 0.5 }),
      }}
    >
      {hero}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <SettingRow
          icon={LeagueIcon}
          label='League'
          value={selectedLeague?.name ?? 'Pick a league'}
          index={0}
          onClick={e => setLeagueAnchor(e.currentTarget)}
          ariaLabel={`League: ${selectedLeague?.name ?? 'none'}. Change league`}
        />
        <SettingRow
          icon={GameweekIcon}
          label='Gameweek'
          value={selectedGW ? `Gameweek ${selectedGW}` : 'Pick a gameweek'}
          index={1}
          onClick={e => setGwAnchor(e.currentTarget)}
          end={<GwStepper gws={gws} value={selectedGW} onChange={setSelectedGW} />}
          ariaLabel={`Gameweek ${selectedGW}. Pick a gameweek`}
        />
        <SettingRow
          icon={insightType === 'summary' ? SummaryIcon : PreviewIcon}
          label='Report'
          index={2}
          end={<ReportSwitch value={insightType} onChange={setInsightType} />}
        />
        <SettingRow
          icon={LeaveOutTeamsIcon}
          label='Leave out teams'
          value={listOf(excludedTeams.map(t => t.short_name))}
          index={3}
          onClick={() => setLeaveOut('teams')}
        />
        <SettingRow
          icon={LeaveOutPlayersIcon}
          label='Leave out players'
          value={listOf(excludedPlayers.map(p => p.name))}
          index={4}
          onClick={() => setLeaveOut('players')}
        />
        <SettingRow
          icon={NotificationsIcon}
          label='Notifications'
          value={notifyValue}
          index={5}
          onClick={() => setNotifyOpen(true)}
          ariaLabel={`Notifications: ${notifyValue}. Change`}
        />
      </Box>

      <Box sx={{ mt: 2, ...riseSx(900, still) }}>
        <ButtonBase
          onClick={() => onCalculate(insightType)}
          disabled={loading}
          sx={{
            width: '100%',
            height: 52,
            borderRadius: '14px',
            backgroundColor: MINT,
            color: '#00333A',
            fontFamily: 'PremierLeagueHeavy',
            fontSize: '1.05rem',
            boxShadow: '0 10px 24px rgba(0,40,46,0.3)',
            opacity: loading ? 0.7 : 1,
            '&:hover': { backgroundColor: '#c3f6f7' },
          }}
        >
          {loading ? 'Loading…' : 'Get insights'}
        </ButtonBase>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, mt: 1.25, px: 1 }}>
        {updated ? <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.75rem', opacity: 0.85 }}>{updated}</Typography> : null}
        <ButtonBase
          onClick={onClearCache}
          disabled={loading || !userTeamData}
          sx={{ display: 'flex', alignItems: 'center', gap: 0.5, borderRadius: '8px', px: 0.75, py: 0.5, color: '#fff', opacity: loading || !userTeamData ? 0.5 : 0.85 }}
        >
          <Box sx={{ color: MINT, display: 'flex' }}>
            <ClearDataIcon size={15} cut={CUT} aria-hidden />
          </Box>
          <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.75rem' }}>Clear saved data</Typography>
        </ButtonBase>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2 }}>
        {createReportImage !== undefined ? (
          <ShareReportButton
            createImage={createReportImage}
            disabled={loading}
            renderTrigger={({ onClick, disabled, label }) => <ActionTile icon={ShareImageIcon} label={label} onClick={onClick} disabled={disabled} index={0} />}
          />
        ) : null}
        <InstallAppButton renderTrigger={install => <ActionTile icon={InstallIcon} label='Install app' onClick={install} index={1} />} />
        <FeedbackButton
          leagueId={selectedLeague?.id ?? null}
          gw={Number(selectedGW) || null}
          renderTrigger={open => <ActionTile icon={FeedbackIcon} label='Feedback' onClick={open} index={2} />}
        />
      </Box>
      <Box sx={{ mt: 1.25, '& > *': { mb: '0 !important' } }}>
        <BuyMeCoffeeButton />
      </Box>

      {isMobile && (
        <Typography sx={{ fontFamily: 'PremierLeagueRegular', mt: 2, fontSize: '0.72rem', lineHeight: 1.6, opacity: 0.85, textAlign: 'center', textShadow }}>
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

      <Menu anchorEl={leagueAnchor} open={Boolean(leagueAnchor)} onClose={() => setLeagueAnchor(null)} slotProps={{ paper: { sx: { ...menuPaperSx, minWidth: leagueAnchor?.offsetWidth } } }}>
        {sortedLeagues.map(l => (
          <MenuItem
            key={l.id}
            selected={l.id === selectedLeague?.id}
            sx={menuItemSx}
            onClick={() => {
              setSelectedLeague(l)
              setLeagueAnchor(null)
            }}
          >
            {l.name}
          </MenuItem>
        ))}
      </Menu>
      <Menu anchorEl={gwAnchor} open={Boolean(gwAnchor)} onClose={() => setGwAnchor(null)} slotProps={{ paper: { sx: { ...menuPaperSx, minWidth: gwAnchor?.offsetWidth } } }}>
        {sortedGws.map(gw => (
          <MenuItem
            key={gw}
            selected={String(gw) === selectedGW}
            sx={menuItemSx}
            onClick={() => {
              setSelectedGW(String(gw))
              setGwAnchor(null)
            }}
          >
            Gameweek {gw}
          </MenuItem>
        ))}
      </Menu>

      <Dialog open={leaveOut !== null} onClose={() => setLeaveOut(null)} fullWidth maxWidth='xs'>
        <DialogTitle sx={{ fontFamily: 'PremierLeagueBold', pb: 0.5 }}>{leaveOutKind === 'teams' ? 'Leave out teams' : 'Leave out players'}</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.85rem', color: 'text.secondary', mb: 1.5 }}>
            {leaveOutKind === 'teams'
              ? 'Players from these Premier League clubs count as not playing: their captaincy passes to the vice-captain and the bench fills in.'
              : 'These players count as not playing: their captaincy passes to the vice-captain and the bench fills in.'}
          </Typography>
          {leaveOutKind === 'teams' ? (
            <ExcludeTeamsAutocomplete id='leave-out-teams' excludedTeams={excludedTeams} setExcludedTeams={setExcludedTeams} isMobile={isMobile} />
          ) : (
            <ExcludePlayersAutocomplete id='leave-out-players' excludedPlayers={excludedPlayers} setExcludedPlayers={setExcludedPlayers} isMobile={isMobile} />
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setLeaveOut(null)} sx={{ textTransform: 'none', fontFamily: 'PremierLeagueBold' }}>
            Done
          </Button>
        </DialogActions>
      </Dialog>

      <NotificationsDialog open={notifyOpen} onClose={() => setNotifyOpen(false)} {...notifications} />
    </Box>
  )
}

export default SidebarPanel
