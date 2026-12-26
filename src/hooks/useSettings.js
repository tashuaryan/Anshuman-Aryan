import { useSiteData } from '../context/SiteDataContext'

export function useSettings() {
  const { settings, settingsLoading, settingsError, refreshSettings } = useSiteData()
  return {
    settings,
    loading: settingsLoading,
    error: settingsError,
    refresh: refreshSettings,
  }
}
