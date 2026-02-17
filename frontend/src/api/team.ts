import axios from 'axios'
import { BASE_ENTRIES_URL, BASE_FPL_URL } from 'constants/api'

export const getTeamData = async (teamID: number) => {
    try {
        let response = await axios.get(`${BASE_ENTRIES_URL}/${teamID}`);
        return response.data
    } catch (error) {
        return console.log(error);
    }
}

export const getPLTeamShirt = async (teamCode: number): Promise<Blob> => {
    try {
        const response = await axios.get(`${BASE_FPL_URL}/shirt/${teamCode}`, {
            responseType: 'blob',
            timeout: 10000
        });
        return response.data
    } catch (error) {
        console.error('Failed to get team shirt:', error)
        throw error
    }
}