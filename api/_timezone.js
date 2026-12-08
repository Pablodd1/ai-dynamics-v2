/**
 * Returns the UTC offset string ('-05:00' or '-04:00') for America/New_York
 * on the given YYYY-MM-DD calendar date.
 */
export function getNewYorkOffset(dateStr) {
  const probe = new Date(`${dateStr}T12:00:00Z`)
  if (Number.isNaN(probe.getTime())) {
    return '-05:00'
  }
  const tzPart = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    timeZoneName: 'shortOffset',
  })
    .formatToParts(probe)
    .find((part) => part.type === 'timeZoneName')?.value

  const match = tzPart?.match(/([+-])(\d{1,2})(?::(\d{2}))?/)
  if (!match) {
    return '-05:00'
  }
  const [, sign, hours, minutes = '00'] = match
  return `${sign}${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`
}
