import axios from 'axios'
import { BASE_FPL_URL } from 'constants/api'
import type { PlayerSummary } from 'types/fpl/elements'
import type { TeamSummary } from 'types/fpl/teams'

export const getLeagueCaptains = async (
    leagueID: number,
    gwID: number,
    excludedIds: number[] = [],
    excludedTeamIds: number[] = [],
) => {
    try {
        const params = new URLSearchParams()
        excludedIds.forEach(id => params.append('excluded', String(id)))
        excludedTeamIds.forEach(id => params.append('excluded_teams', String(id)))
        const queryStr = params.toString()
        const url = `${BASE_FPL_URL}/captains/${leagueID}/${gwID}${queryStr ? `?${queryStr}` : ''}`
        let response = await axios.get(url);
        return response.data
    } catch (error) {
        return console.log(error);
    }
}


export const getLeagueChips = async (leagueID: number, gwID: number) => {
    try {
        let response = await axios.get(`${BASE_FPL_URL}/chips/${leagueID}/${gwID}`);
        return response.data
    } catch (error) {
        return console.log(error);
    }
}


export const getLeagueInsights = async (leagueID: number, gwID: number) => {
    try {
        let response = await axios.get(`${BASE_FPL_URL}/insights/${leagueID}/${gwID}`);
        return response.data
    } catch (error) {
        return console.log(error);
    }
}

export const getLeagueTransferStats = async (leagueID: number, gwID: number) => {
    try {
        const response = await axios.get(`${BASE_FPL_URL}/transfers/${leagueID}/${gwID}`)
        return response.data
    } catch (error) {
        return console.log(error)
    }
}


export const getPlayers = async (): Promise<PlayerSummary[]> => {
    try {
        let response = await axios.get(`${BASE_FPL_URL}/players`);
        return response.data
    } catch (error) {
        console.log(error);
        return []
    }
}

export const getTeams = async (): Promise<TeamSummary[]> => {
    try {
        let response = await axios.get(`${BASE_FPL_URL}/teams`);
        return response.data
    } catch (error) {
        console.log(error);
        return []
    }
}

