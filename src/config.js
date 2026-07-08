export const RANGE_METERS = 200
export const CHECKIN_SECONDS = 60
export const FACE_MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models'

export const STORAGE_KEYS = {
  OFFICE: 'geo_att_office',
  EMPLOYEE: 'geo_att_employee',
  SESSIONS: 'geo_att_sessions'
}

export const FACE_STEPS = [
  { key: 'front', label: 'Front' },
  { key: 'left', label: 'Left' },
  { key: 'right', label: 'Right' }
]

// Quick-access shortcuts (sirf convenience ke liye, employee koi bhi custom site name daal sakta hai)
export const QUICK_SITES = [
  { name: 'Gmail', url: 'https://mail.google.com' },
  { name: 'Google Sheets', url: 'https://sheets.google.com' },
  { name: 'Slack', url: 'https://slack.com' },
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'Zoom', url: 'https://zoom.us' }
]