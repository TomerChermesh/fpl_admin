import axios from 'axios'
import { BASE_FPL_URL } from 'constants/api'
import type { PlayerSummary } from 'types/fpl/elements'

export const getLeagueCaptains = async (leagueID: number, gwID: number, excludedIds: number[] = []) => {
    try {
        const queryStr = excludedIds.map(id => `excluded=${id}`).join('&')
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

