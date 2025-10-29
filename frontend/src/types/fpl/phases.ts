type PhaseName =
  'Overall'
  | 'August'
  | 'September'
  | 'October'
  | 'November'
  | 'December'
  | 'January'
  | 'February'
  | 'March'
  | 'April'
  | 'May'

export interface Phase {
  id: number,
  name: PhaseName,
  start_event: number,
  stop_event: number
}
