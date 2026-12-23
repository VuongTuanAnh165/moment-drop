import { parseReconHeaders } from '../utils/recon'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store, no-cache, must-revalidate')
  setResponseHeader(event, 'Pragma', 'no-cache')

  const headers = getHeaders(event)
  return parseReconHeaders(headers)
})
