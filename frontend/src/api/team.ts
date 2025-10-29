import axios from 'axios'
import { BASE_ENTRIES_URL } from 'constants/api'

export const getTeamData = async (teamID: number) => {
    try {
        let response = await axios.get(`${BASE_ENTRIES_URL}/${teamID}`);
        return response.data
    } catch (error) {
        return console.log(error);
    }
}
