import * as React from 'react'

/** Static: the export image renders every number at its final value and skips motion. */
export const BroadcastStaticContext = React.createContext(false)
export const useBroadcastStatic = () => React.useContext(BroadcastStaticContext)
