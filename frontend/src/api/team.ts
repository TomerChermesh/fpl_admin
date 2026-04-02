import axios from 'axios'
import { BASE_ENTRIES_URL, BASE_FPL_URL } from 'constants/api'

export interface EntrySearchResult {
  entry: number
  entry_name: string
  player_name: string
}

export const getTeamData = async (teamID: number) => {
    try {
        let response = await axios.get(`${BASE_ENTRIES_URL}/${teamID}`);
        return response.data
    } catch (error) {
        return console.log(error);
    }
}

export const searchByName = async (name: string): Promise<EntrySearchResult[]> => {
  const response = await axios.get<EntrySearchResult[]>(`${BASE_FPL_URL}/search-by-name`, { params: { name } })
  return response.data
}

export const getLeagueEntries = async (leagueId: number): Promise<EntrySearchResult[]> => {
  const response = await axios.get<EntrySearchResult[]>(`${BASE_FPL_URL}/league-entries/${leagueId}`)
  return response.data
}
