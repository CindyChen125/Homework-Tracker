export const NOTICE_BODY_LIMIT = 16000

export interface WeeklyNotice {
  week_number: number
  starts_on: string
  ends_on: string
  body: string
}

function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    && value >= '0001-01-01'
    && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value
}

const dateShort = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const dateFull = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export function noticeDateRange(start: string, end: string) {
  if (start === end) return dateFull.format(new Date(end))
  const startFormat = start.slice(0, 4) === end.slice(0, 4) ? dateShort : dateFull
  return `${startFormat.format(new Date(start))} – ${dateFull.format(new Date(end))}`
}

export function validateNotice(notice: WeeklyNotice) {
  if (!Number.isInteger(notice.week_number) || notice.week_number < 1 || notice.week_number > 53) {
    throw new Error('Enter a week number from 1 to 53.')
  }
  if (!validDate(notice.starts_on) || !validDate(notice.ends_on)) throw new Error('Enter valid start and end dates.')
  if (notice.ends_on < notice.starts_on) throw new Error('The end date must be on or after the start date.')
  if (!notice.body.trim() || notice.body.length > NOTICE_BODY_LIMIT) {
    throw new Error('Enter notice content of up to 16,000 characters.')
  }
}
