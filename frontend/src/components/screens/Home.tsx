import { useMediaQuery, useTheme, Box } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { keyframes } from '@mui/material/styles'
import type { RootState } from 'types/store'
import type { TeamData } from 'types/fpl/teams'
import { getLeagueAll, getLeagueSummary, getGwUserPicks, gwPicksToMultiplierMap, isLeagueRequestCanceled } from 'api/league'
import type { InterestScore, LeagueSummaryResult, LeagueTemplate, TemplatinessStats } from 'api/league'
import type { InsightType } from 'components/structure/InsightTypeSelect'
import type { Captain, PlayerSummary } from 'types/fpl/elements'
import type { TeamSummary } from 'types/fpl/teams'
import type { Chip } from 'types/fpl/chips'
import type { LeagueTransferStats } from 'types/fpl/transfers'
import CaptainsGrid from 'components/structure/CaptainsGrid'
import LeagueTemplateCard from 'components/structure/LeagueTemplateCard'
import ChipsGrid from 'components/structure/ChipsGrid'
import TransfersSummary from 'components/structure/TransfersSummary'
import InterestScoreCard from 'components/structure/InterestScoreCard'
import SidebarPanel from 'components/structure/SidebarPanel'
import RightPanelOverlay from 'components/structure/RightPanelOverlay'
import SectionCard from 'components/structure/SectionCard'
import GwSummaryView from 'components/structure/GwSummary'
import MobileReportBar from 'components/structure/MobileReportBar'
import MobileSettingsSheet from 'components/structure/MobileSettingsSheet'
import MobileTabBar, { MOBILE_TABS, MOBILE_TAB_BAR_HEIGHT, SUMMARY_TABS, type AnyTab, type TabDef } from 'components/structure/MobileTabBar'
import { characterListSx } from 'components/structure/CharacterRow'
import SummaryCaptainsTable from 'components/structure/SummaryCaptainsTable'
import GwScoresCard from 'components/structure/GwScoresCard'
import BenchWarmers from 'components/structure/BenchWarmers'
import TransferVerdicts from 'components/structure/TransferVerdicts'
import type { ClassicLeague } from '../../types/fpl/leagues'
import {
  buildCacheKey,
  buildSummaryCacheKey,
  clearUserInsightsCache,
  getCachedInsights,
  getCachedSummary,
  setCachedInsights,
  setCachedSummary,
  type CachedInsights,
} from 'utils/insightsCache'
import { resolveLeagueTeamCount } from 'utils/leagueTeamCount'
import { PAGE_MAX_WIDTH, columnSx, mainGridSx } from 'constants/layout'
import { createLeagueInsightsImage, createSummaryImage, type ExportImage } from 'utils/exportImage'


// ── Phone motion: tabs slide in from the side you swiped to, items arrive one by one ──
const slideFromRight = keyframes`from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; }`
const slideFromLeft = keyframes`from { opacity: 0; transform: translateX(-28px); } to { opacity: 1; transform: none; }`
const riseIn = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; }`
const popIn = keyframes`0% { opacity: 0; transform: scale(0.6); } 70% { opacity: 1; transform: scale(1.06); } 100% { transform: scale(1); }`

const staggerDelays = (selector: string, step: number, count = 16) =>
  Object.fromEntries(
    Array.from({ length: count }, (_, i) => [`& ${selector}:nth-of-type(${i + 1})`, { animationDelay: `${120 + i * step}ms` }]),
  )

const tabMotionSx = (direction: 'left' | 'right' | 'none') => ({
  '@media (prefers-reduced-motion: no-preference)': {
    ...(direction !== 'none' && {
      animation: `${direction === 'right' ? slideFromRight : slideFromLeft} 260ms cubic-bezier(0.22, 1, 0.36, 1) both`,
    }),
    // Captains and chips rows (each row sets its own delay)
    '& .motion-row': { animation: `${riseIn} 360ms cubic-bezier(0.22, 1, 0.36, 1) both` },
    // Transfer cards
    '& .transfers-grid > *': { animation: `${riseIn} 380ms cubic-bezier(0.22, 1, 0.36, 1) both` },
    ...staggerDelays('.transfers-grid > *', 70),
    // Template players pop onto the pitch, row by row
    '& .template-player': { animation: `${popIn} 420ms cubic-bezier(0.22, 1, 0.36, 1) both`, animationDelay: '150ms' },
    ...staggerDelays('.template-player', 60, 5),
    // Chips grid rows on desktop (Data Grid)
    '& .MuiDataGrid-row': { animation: `${riseIn} 360ms cubic-bezier(0.22, 1, 0.36, 1) both` },
    ...staggerDelays('.MuiDataGrid-row', 50, 8),
  },
})

// Desktop: the two columns' cards rise in one after another, then their contents animate
const desktopMotionSx = {
  ...tabMotionSx('none'),
  '@media (prefers-reduced-motion: no-preference)': {
    ...tabMotionSx('none')['@media (prefers-reduced-motion: no-preference)'],
    '& .report-column > *': { animation: `${riseIn} 420ms cubic-bezier(0.22, 1, 0.36, 1) both` },
    '& .report-column > *:nth-of-type(2)': { animationDelay: '90ms' },
    '& .report-column > *:nth-of-type(3)': { animationDelay: '180ms' },
  },
}

/** Phone Awards tab: character rows as one list per card */
const awardsListSx = {
  ...characterListSx,
  '& .character-row': { ...characterListSx['& .character-row'], py: 0.75 },
  '& .character-row:first-of-type': { pt: 0 },
  '& .character-row:last-of-type': { borderBottom: 0, pb: 0 },
} as const

const Home: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const userTeamData: TeamData | null = useSelector((state: RootState) => state.user.teamData)

  const leagues: ClassicLeague[] =
    userTeamData?.leagues.classic
      ?.filter((l: any): boolean => l.league_type === 'x')
      .sort((a: any, b: any) => a.name.localeCompare(b.name)) ?? []

  const gws: number[] = [...(userTeamData?.entered_events ?? [])].sort((a: number, b: number) => b - a)

  const [selectedLeague, setSelectedLeague] = useState<ClassicLeague | null>(leagues.length > 0 ? leagues[0] as ClassicLeague : null)
  const [selectedGW, setSelectedGW] = useState<string>(gws.length > 0 ? gws[0].toString() : '')
  const [excludedPlayers, setExcludedPlayers] = useState<PlayerSummary[]>([])
  const [excludedTeams, setExcludedTeams] = useState<TeamSummary[]>([])

  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [captains, setCaptains] = useState<Captain[]>([])
  const [chips, setChips] = useState<Chip[]>([])
  const [transferStats, setTransferStats] = useState<LeagueTransferStats | null>(null)
  const [interest, setInterest] = useState<InterestScore | null>(null)
  const [lastUpdated, setLastUpdated] = useState<number | null>(null)
  const [fromCache, setFromCache] = useState<boolean>(false)
  const [captainMultiplierTotal, setCaptainMultiplierTotal] = useState(0)
  const [userPickMultipliers, setUserPickMultipliers] = useState<Record<number, number>>({})
  const [viewerInLeague, setViewerInLeague] = useState(false)
  const [leagueTemplate, setLeagueTemplate] = useState<LeagueTemplate | null>(null)
  const [templatinessStats, setTemplatinessStats] = useState<TemplatinessStats | null>(null)
  const [leagueTotalTeams, setLeagueTotalTeams] = useState(0)
  const [summaryResult, setSummaryResult] = useState<LeagueSummaryResult | null>(null)
  const [viewMode, setViewMode] = useState<InsightType>('preview')
  const [pendingType, setPendingType] = useState<InsightType>('preview')

  // Phone only: the report opens as its own screen, one section per tab (?view=…), so the
  // phone's back button steps through tabs and back to the settings. Desktop ignores this.
  const [searchParams, setSearchParams] = useSearchParams()
  const [sheetOpen, setSheetOpen] = useState(false)
  const viewParam = searchParams.get('view')
  // Preview and Summary each have their own tabs; a tab the other mode lacks falls back to the first
  const tabsFor = (mode: InsightType): TabDef[] => (mode === 'summary' ? SUMMARY_TABS : MOBILE_TABS)
  const tabs = tabsFor(viewMode)
  const activeTab: AnyTab = tabs.some(t => t.value === viewParam) ? (viewParam as AnyTab) : tabs[0].value
  const goToTab = React.useCallback(
    (tab: AnyTab, replace = false) => setSearchParams({ view: tab }, { replace }),
    [setSearchParams],
  )

  const fetchGenerationRef = React.useRef(0)
  const abortControllerRef = React.useRef<AbortController | null>(null)

  const cancelInFlightFetch = React.useCallback(() => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    fetchGenerationRef.current += 1
    setLoading(false)
  }, [])

  React.useEffect(() => () => cancelInFlightFetch(), [cancelInFlightFetch])

  const handleClearCache = React.useCallback(() => {
    if (!userTeamData) return
    cancelInFlightFetch()
    clearUserInsightsCache(userTeamData.id)
    setCaptains([])
    setChips([])
    setTransferStats(null)
    setInterest(null)
    setError('')
    setLastUpdated(null)
    setFromCache(false)
    setCaptainMultiplierTotal(0)
    setLeagueTemplate(null)
    setTemplatinessStats(null)
    setSummaryResult(null)
  }, [userTeamData, cancelInFlightFetch])

  const applyCachedInsights = React.useCallback((cached: CachedInsights) => {
    setCaptains(cached.captains)
    setChips(cached.chips)
    setTransferStats(cached.transfers)
    setInterest(cached.interest ?? null)
    setLastUpdated(cached.timestamp)
    setCaptainMultiplierTotal(cached.captain_multiplier_total ?? 0)
    setViewerInLeague(Boolean(cached.viewer_in_league))
    setLeagueTemplate(cached.league_template ?? null)
    setTemplatinessStats(cached.templatiness ?? null)
    setLeagueTotalTeams(cached.total_teams ?? resolveLeagueTeamCount(0, cached.captains))
    if (Array.isArray(cached.userGwPicks)) {
      setUserPickMultipliers(gwPicksToMultiplierMap(cached.userGwPicks))
    } else if (cached.userPickElementIds?.length) {
      setUserPickMultipliers(
        gwPicksToMultiplierMap(cached.userPickElementIds.map((id) => ({ element: id, multiplier: 1 }))),
      )
    } else {
      setUserPickMultipliers({})
    }
  }, [])

  const selectedLeagueId = selectedLeague?.id

  useEffect(() => {
    cancelInFlightFetch()

    if (selectedLeagueId == null || !selectedGW || !userTeamData) {
      setCaptains([])
      setChips([])
      setTransferStats(null)
      setError('')
      setLastUpdated(null)
      setFromCache(false)
      setCaptainMultiplierTotal(0)
      setUserPickMultipliers({})
      setViewerInLeague(false)
      setLeagueTemplate(null)
      setTemplatinessStats(null)
      setLeagueTotalTeams(0)
      setSummaryResult(null)
      return
    }
    const excludedIds = excludedPlayers.map(p => p.id)
    const excludedTeamIds = excludedTeams.map(t => t.id)
    const cacheKeyArgs = [userTeamData.id, Number(selectedLeagueId), Number(selectedGW), excludedIds, excludedTeamIds] as const
    const cacheKey = buildCacheKey(...cacheKeyArgs)
    setSummaryResult(getCachedSummary(buildSummaryCacheKey(...cacheKeyArgs)))
    const cached = getCachedInsights(cacheKey)
    if (cached) {
      applyCachedInsights(cached)
      setFromCache(true)
      setError('')
      if (!Array.isArray(cached.userGwPicks)) {
        getGwUserPicks(userTeamData.id, Number(selectedGW)).then((rows) => {
          setUserPickMultipliers(gwPicksToMultiplierMap(rows))
          const { timestamp: _ts, ...rest } = cached
          setCachedInsights(cacheKey, { ...rest, userGwPicks: rows })
        })
      }
    } else {
      setCaptains([])
      setChips([])
      setTransferStats(null)
      setInterest(null)
      setError('')
      setLastUpdated(null)
      setFromCache(false)
      setCaptainMultiplierTotal(0)
      setUserPickMultipliers({})
      setViewerInLeague(false)
      setLeagueTemplate(null)
      setTemplatinessStats(null)
      setLeagueTotalTeams(0)
    }
  }, [selectedLeagueId, selectedGW, userTeamData, applyCachedInsights, excludedPlayers, excludedTeams, cancelInFlightFetch])

  const handleCalculate = (mode: InsightType) => {
    setViewMode(mode)
    if (isMobile) {
      // From the settings screen: push the report screen. From the sheet: stay on the report.
      // Re-running from the sheet keeps the open tab
      const nextTabs = tabsFor(mode)
      const keepTab = nextTabs.some(t => t.value === viewParam) ? (viewParam as AnyTab) : nextTabs[0].value
      setSearchParams({ view: keepTab }, { replace: Boolean(viewParam) })
      setSheetOpen(false)
    }
    if (mode === 'summary') handleSummary()
    else handlePreview()
  }

  const handleSummary = async (forceRefresh = false) => {
    if (!selectedLeague || !selectedGW || !userTeamData) return

    const leagueId: number = Number(selectedLeague.id)
    const gwId: number = Number(selectedGW)
    const excludedIds: number[] = excludedPlayers.map(p => p.id)
    const excludedTeamIds: number[] = excludedTeams.map(t => t.id)
    const cacheKey = buildSummaryCacheKey(userTeamData.id, leagueId, gwId, excludedIds, excludedTeamIds)

    if (!forceRefresh) {
      const cached = getCachedSummary(cacheKey)
      if (cached) {
        cancelInFlightFetch()
        setSummaryResult(cached)
        setLastUpdated(cached.timestamp)
        setFromCache(true)
        setError('')
        return
      }
    }

    cancelInFlightFetch()
    const controller = new AbortController()
    abortControllerRef.current = controller
    const generation = fetchGenerationRef.current

    setLoading(true)
    setError('')
    setFromCache(false)
    try {
      const result = await getLeagueSummary(leagueId, gwId, excludedIds, excludedTeamIds, controller.signal)
      if (generation !== fetchGenerationRef.current) return
      setSummaryResult(result)
      setCachedSummary(cacheKey, result)
      setLastUpdated(Date.now())
    } catch (e: unknown) {
      if (isLeagueRequestCanceled(e) || generation !== fetchGenerationRef.current) return
      setError(e instanceof Error ? e.message : 'Failed to fetch')
      setSummaryResult(null)
      setLastUpdated(null)
    } finally {
      if (generation === fetchGenerationRef.current) {
        setLoading(false)
        abortControllerRef.current = null
      }
    }
  }

  const handlePreview = async (forceRefresh = false) => {
    if (!selectedLeague || !selectedGW || !userTeamData) return

    const leagueId: number = Number(selectedLeague.id)
    const gwId: number = Number(selectedGW)
    const excludedIds: number[] = excludedPlayers.map(p => p.id)
    const excludedTeamIds: number[] = excludedTeams.map(t => t.id)
    const cacheKey = buildCacheKey(userTeamData.id, leagueId, gwId, excludedIds, excludedTeamIds)

    if (!forceRefresh) {
      const cached = getCachedInsights(cacheKey)
      if (cached) {
        cancelInFlightFetch()
        applyCachedInsights(cached)
        setFromCache(true)
        setError('')
        if (!Array.isArray(cached.userGwPicks)) {
          getGwUserPicks(userTeamData.id, gwId).then((rows) => {
            setUserPickMultipliers(gwPicksToMultiplierMap(rows))
            const { timestamp: _ts, ...rest } = cached
            setCachedInsights(cacheKey, { ...rest, userGwPicks: rows })
          })
        }
        return
      }
    }

    cancelInFlightFetch()
    const controller = new AbortController()
    abortControllerRef.current = controller
    const generation = fetchGenerationRef.current

    setLoading(true)
    setError('')
    setFromCache(false)
    try {
      const [result, userPicks] = await Promise.all([
        getLeagueAll(leagueId, gwId, excludedIds, excludedTeamIds, userTeamData.id, controller.signal),
        getGwUserPicks(userTeamData.id, gwId, controller.signal),
      ])

      if (generation !== fetchGenerationRef.current) return

      setCaptains(result.captains)
      setChips(result.chips)
      setTransferStats(result.transfers)
      setInterest(result.interest ?? null)
      setCaptainMultiplierTotal(result.captain_multiplier_total ?? 0)
      setViewerInLeague(Boolean(result.viewer_in_league))
      setLeagueTemplate(result.league_template ?? null)
      setTemplatinessStats(result.templatiness ?? null)
      setLeagueTotalTeams(result.total_teams ?? resolveLeagueTeamCount(0, result.captains))
      setUserPickMultipliers(gwPicksToMultiplierMap(userPicks))
      setCachedInsights(cacheKey, { ...result, userGwPicks: userPicks })
      setLastUpdated(Date.now())
    } catch (e: unknown) {
      if (isLeagueRequestCanceled(e) || generation !== fetchGenerationRef.current) return
      const message = e instanceof Error ? e.message : 'Failed to fetch'
      setError(message)
      setCaptains([])
      setChips([])
      setTransferStats(null)
      setInterest(null)
      setLastUpdated(null)
      setCaptainMultiplierTotal(0)
      setUserPickMultipliers({})
      setViewerInLeague(false)
      setLeagueTemplate(null)
      setTemplatinessStats(null)
      setLeagueTotalTeams(0)
    } finally {
      if (generation === fetchGenerationRef.current) {
        setLoading(false)
        abortControllerRef.current = null
      }
    }
  }

  const effectiveTotalTeams = resolveLeagueTeamCount(
    (leagueTotalTeams || selectedLeague?.rank_count) ?? 0,
    captains,
  )


  // Builds the image for the report on screen; the sidebar's Share / Download button calls it.
  const isDarkMode = theme.palette.mode === 'dark'
  const leagueName = selectedLeague?.name
  let createReportImage: (() => Promise<ExportImage>) | null = null
  if (!loading && !error && leagueName && selectedGW) {
    if (viewMode === 'summary' && summaryResult?.gw_summary) {
      const result = summaryResult
      const summary = summaryResult.gw_summary
      createReportImage = () =>
        createSummaryImage({
          leagueName,
          gameweek: selectedGW,
          captains: result.captains,
          totalTeams: resolveLeagueTeamCount((result.total_teams || selectedLeague?.rank_count) ?? 0, result.captains),
          summary,
          isDarkMode,
          leagueTemplate: result.league_template,
          templatiness: result.templatiness,
        })
    } else if (viewMode !== 'summary' && captains.length > 0) {
      createReportImage = () =>
        createLeagueInsightsImage({
          leagueName,
          gameweek: selectedGW,
          captains,
          chips,
          totalTeams: resolveLeagueTeamCount(effectiveTotalTeams, captains),
          isDarkMode,
          interest,
          leagueTemplate,
          templatiness: templatinessStats,
          transferStats,
        })
    }
  }

  const sidebarProps = {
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
    onCalculate: handleCalculate,
    onClearCache: handleClearCache,
    isMobile,
    loading,
    lastUpdated,
    fromCache,
    // On phones the share button lives in the report bar instead
    createReportImage: isMobile ? undefined : createReportImage,
    insightType: pendingType,
    onInsightTypeChange: setPendingType,
  }

  const hasReport = viewMode === 'summary' ? Boolean(summaryResult?.gw_summary) : captains.length > 0
  const showOverlay = loading || Boolean(error) || !hasReport

  const overlay = <RightPanelOverlay loading={loading} hasData={hasReport} error={error} />

  const summaryView =
    viewMode === 'summary' && summaryResult?.gw_summary && selectedLeague?.name ? (
      <GwSummaryView
        leagueName={selectedLeague.name}
        gameweek={selectedGW}
        captains={summaryResult.captains}
        totalTeams={resolveLeagueTeamCount(
          (summaryResult.total_teams || selectedLeague.rank_count) ?? 0,
          summaryResult.captains,
        )}
        summary={summaryResult.gw_summary}
        leagueTemplate={summaryResult.league_template}
        templatiness={summaryResult.templatiness}
      />
    ) : null

  const captainsCard = (
    <SectionCard title='Captains'>
      <CaptainsGrid
        captains={captains}
        loading={false}
        totalTeams={effectiveTotalTeams}
        gameweek={selectedGW}
        captainMultiplierTotal={captainMultiplierTotal}
        userPickMultipliers={userPickMultipliers}
        viewerInLeague={viewerInLeague}
      />
    </SectionCard>
  )
  const transfersCard = (
    <SectionCard title='Transfers'>
      <TransfersSummary stats={transferStats} totalTeams={effectiveTotalTeams} />
    </SectionCard>
  )
  const interestCard = <InterestScoreCard interest={interest} loading={loading} />
  const templateCard = (
    <LeagueTemplateCard template={leagueTemplate} templatiness={templatinessStats} totalTeams={effectiveTotalTeams} compact />
  )
  const chipsCard = (
    <SectionCard title='Chips'>
      <ChipsGrid chips={chips} loading={false} totalTeams={effectiveTotalTeams} />
    </SectionCard>
  )

  // ── Phone layout ──────────────────────────────────────────────
  const onReportScreen = isMobile && Boolean(viewParam) && (loading || Boolean(error) || hasReport)

  const swipeStart = React.useRef<{ x: number; y: number } | null>(null)
  const activeTabIndex = tabs.findIndex(tab => tab.value === activeTab)
  const lastTabIndex = React.useRef(activeTabIndex)
  const tabDirection: 'left' | 'right' | 'none' =
    activeTabIndex > lastTabIndex.current ? 'right' : activeTabIndex < lastTabIndex.current ? 'left' : 'none'
  React.useEffect(() => {
    lastTabIndex.current = activeTabIndex
  }, [activeTabIndex])
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    swipeStart.current = { x: t.clientX, y: t.clientY }
  }
  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    const index = tabs.findIndex(tab => tab.value === activeTab)
    const next = tabs[index + (dx < 0 ? 1 : -1)]
    if (next) goToTab(next.value)
  }

  if (isMobile && onReportScreen) {
    const captainsCompactCard = (
      <SectionCard title='Captains'>
        <CaptainsGrid
          captains={captains}
          loading={false}
          totalTeams={effectiveTotalTeams}
          gameweek={selectedGW}
          captainMultiplierTotal={captainMultiplierTotal}
          userPickMultipliers={userPickMultipliers}
          viewerInLeague={viewerInLeague}
          compact
        />
      </SectionCard>
    )
    const chipsCompactCard = (
      <SectionCard title='Chips'>
        <ChipsGrid chips={chips} loading={false} totalTeams={effectiveTotalTeams} compact />
      </SectionCard>
    )
    const templateTallCard = (
      <LeagueTemplateCard template={leagueTemplate} templatiness={templatinessStats} totalTeams={effectiveTotalTeams} compact tall />
    )
    const transfersCompactCard = (
      <SectionCard title='Transfers'>
        <TransfersSummary stats={transferStats} totalTeams={effectiveTotalTeams} compact />
      </SectionCard>
    )
    const scoreTilesCard = <InterestScoreCard interest={interest} loading={loading} layout='tiles' />
    // Summary (finished gameweek): the same tab pattern, with its own sections
    const summary = summaryResult?.gw_summary
    const summaryTeams = summaryResult
      ? resolveLeagueTeamCount((summaryResult.total_teams || selectedLeague?.rank_count) ?? 0, summaryResult.captains)
      : 0
    const summaryCards: Record<string, React.ReactNode> = summary && summaryResult
      ? {
          captains: (
            <SectionCard title='Captains'>
              <SummaryCaptainsTable captains={summaryResult.captains} totalTeams={summaryTeams} compact />
            </SectionCard>
          ),
          scores: <GwScoresCard gameweek={selectedGW} summary={summary} split />,
          awards: (
            // Two parts, two cards: bench calls and transfer calls
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <SectionCard title='Bench Watch'>
                <Box sx={awardsListSx}>
                  <BenchWarmers gaffer={summary.bench_gaffer} sheep={summary.bench_sheep} bare />
                </Box>
              </SectionCard>
              {summary.transfer_hero !== undefined ? (
                <SectionCard title='Transfer Verdict'>
                  <Box sx={awardsListSx}>
                    <TransferVerdicts hero={summary.transfer_hero ?? null} flop={summary.transfer_flop ?? null} bare />
                  </Box>
                </SectionCard>
              ) : null}
            </Box>
          ),
          template: (
            <LeagueTemplateCard
              template={summaryResult.league_template ?? null}
              templatiness={summaryResult.templatiness ?? null}
              totalTeams={summaryTeams}
              compact
              tall
              showGwPoints
              templateGwPoints={summary.template_gw_points}
              leagueAvgPoints={summary.avg}
            />
          ),
        }
      : {}
    const previewCards: Record<string, React.ReactNode> = {
      captains: captainsCompactCard,
      chips: chipsCompactCard,
      transfers: transfersCompactCard,
      template: templateTallCard,
      interest: scoreTilesCard,
    }
    const tabCard = (viewMode === 'summary' ? summaryCards : previewCards)[activeTab]
    // Tabs stay available while the report loads, so the skeleton follows the open tab
    const showTabs = (loading || !showOverlay) && !error
    return (
      <Box sx={{ px: 2, mt: 2, pb: showTabs ? `calc(${MOBILE_TAB_BAR_HEIGHT + 16}px + env(safe-area-inset-bottom))` : 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <MobileReportBar
          leagueName={selectedLeague?.name}
          gameweek={selectedGW}
          typeLabel={viewMode === 'summary' ? 'Summary' : 'Preview'}
          onEdit={() => setSheetOpen(true)}
          createReportImage={createReportImage}
          loading={loading}
        />
        {showOverlay ? (
          <RightPanelOverlay loading={loading} hasData={hasReport} error={error} mobileTab={activeTab} />
        ) : (
          <Box key={activeTab} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} sx={{ minWidth: 0, ...tabMotionSx(tabDirection) }}>
            {tabCard}
          </Box>
        )}
        {showTabs && <MobileTabBar value={activeTab} onChange={tab => goToTab(tab)} tabs={tabs} />}
        <MobileSettingsSheet open={sheetOpen} onOpen={() => setSheetOpen(true)} onClose={() => setSheetOpen(false)}>
          <SidebarPanel {...sidebarProps} />
        </MobileSettingsSheet>
      </Box>
    )
  }

  if (isMobile) {
    return (
      <Box sx={{ px: 2, mt: 2, pb: 2 }}>
        <SidebarPanel {...sidebarProps} />
      </Box>
    )
  }

  // ── Desktop layout (unchanged) ────────────────────────────────
  return (
    <Box
      sx={{
        maxWidth: PAGE_MAX_WIDTH,
        mx: 'auto',
        mt: { xs: 2, md: 3 },
        px: { xs: 2, md: 3 },
        pb: { xs: 2, md: 4 },
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '300px minmax(0, 1fr)' },
        gap: 3,
      }}
    >
      <SidebarPanel {...sidebarProps} />

      <Box sx={{ minWidth: 0 }}>
        {showOverlay ? (
          overlay
        ) : summaryView ? (
          summaryView
        ) : (
          <Box key={`${selectedLeague?.id}-${selectedGW}-${lastUpdated ?? ''}`} sx={{ ...mainGridSx, ...desktopMotionSx }}>
            {/* LEFT — captains + transfers (matches export) */}
            <Box className='report-column' sx={columnSx}>
              {captainsCard}
              {transfersCard}
            </Box>

            {/* RIGHT — interest score, pitch, chips (matches export) */}
            <Box className='report-column' sx={columnSx}>
              {interestCard}
              {templateCard}
              {chipsCard}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default Home
