const rawBase = (import.meta.env.VITE_BASE_URL_SERVER as string | undefined) ?? ''
export const BASE_URL_SERVER = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase