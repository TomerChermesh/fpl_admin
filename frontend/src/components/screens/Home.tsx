import { useMediaQuery, useTheme, Box } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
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
          <SidebarPanel
            userTeamData={userTeamData}
            leagues={leagues}
            gws={gws}
            selectedLeague={selectedLeague}
            setSelectedLeague={setSelectedLeague}
            selectedGW={selectedGW}
            setSelectedGW={setSelectedGW}
            excludedPlayers={excludedPlayers}
            setExcludedPlayers={setExcludedPlayers}
            excludedTeams={excludedTeams}
            setExcludedTeams={setExcludedTeams}
            onCalculate={handleCalculate}
            onClearCache={handleClearCache}
            isMobile={isMobile}
            loading={loading}
            lastUpdated={lastUpdated}
            fromCache={fromCache}
            createReportImage={createReportImage}
          />

        <Box sx={{ minWidth: 0 }}>
          {(loading || error || (viewMode === 'summary' ? !summaryResult?.gw_summary : captains.length === 0)) ? (
            <RightPanelOverlay
              loading={loading}
              hasData={viewMode === 'summary' ? Boolean(summaryResult?.gw_summary) : captains.length > 0}
              error={error}
            />
          ) : viewMode === 'summary' && summaryResult?.gw_summary && selectedLeague?.name ? (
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
          ) : (
            <Box sx={mainGridSx}>
              {/* LEFT — captains + transfers (matches export) */}
              <Box sx={columnSx}>
                <SectionCard
                  title='Captains'
                >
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

                <SectionCard title='Transfers'>
                  <TransfersSummary stats={transferStats} totalTeams={effectiveTotalTeams} />
                </SectionCard>
              </Box>

              {/* RIGHT — interest score, pitch, chips (matches export) */}
              <Box sx={columnSx}>
                <InterestScoreCard interest={interest} loading={loading} />

                <LeagueTemplateCard
                  template={leagueTemplate}
                  templatiness={templatinessStats}
                  totalTeams={effectiveTotalTeams}
                  compact
                />

                <SectionCard title='Chips'>
                  <ChipsGrid chips={chips} loading={false} totalTeams={effectiveTotalTeams} />
                </SectionCard>
              </Box>
            </Box>
          )}
        </Box>
    </Box>
  )
}

export default Home
