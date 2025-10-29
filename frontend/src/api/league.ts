import axios from 'axios'
import { BASE_FPL_URL } from 'constants/api'

export const getLeagueCaptains = async (leagueID: number, gwID: number) => {
    try {
        let response = await axios.get(`${BASE_FPL_URL}/captains/${leagueID}/${gwID}`);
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