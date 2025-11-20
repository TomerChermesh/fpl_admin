import { CssBaseline, ThemeProvider } from '@mui/material'
import type { Theme } from '@mui/material/styles'
import Layout from 'components/structure/Layout'
import { LIGHT_THEME } from 'constants/theme'
import React, { useState } from 'react'
import MainAppBar from 'components/structure/MainAppBar'
import './App.css'
import { Routing } from 'Routing'
import Footer from "./components/structure/Footer";

function App() {
  const [theme, setTheme] = useState<Theme>(LIGHT_THEME)


  return (
    <div>
      <ThemeProvider theme={theme}>
        <CssBaseline/>
        <MainAppBar setTheme={setTheme}/>
        <Layout>
          <Routing/>
        </Layout>
        <Footer/>
      </ThemeProvider>
    </div>
  )
}

export default App
