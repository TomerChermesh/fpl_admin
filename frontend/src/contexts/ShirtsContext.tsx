import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { BASE_FPL_URL } from 'constants/api'

export type ShirtsMap = Record<string, string>

const ShirtsContext = createContext<ShirtsMap>({})

export const ShirtsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shirts, setShirts] = useState<ShirtsMap>({})
  const fetched = useRef(false)

  useEffect(() => {
    if (fetched.current) return
    fetched.current = true
    axios
      .get<ShirtsMap>(`${BASE_FPL_URL}/shirts`)
      .then(res => setShirts(res.data))
      .catch(() => {})
  }, [])

  return <ShirtsContext.Provider value={shirts}>{children}</ShirtsContext.Provider>
}

export const useShirts = () => useContext(ShirtsContext)
