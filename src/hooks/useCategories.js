import { useSiteData } from '../context/SiteDataContext'

export function useCategories({ includeInactive = false } = {}) {
  const { categories, allCategories, categoriesLoading, categoriesError, refreshCategories } =
    useSiteData()
  return {
    categories: includeInactive ? allCategories : categories,
    loading: categoriesLoading,
    error: categoriesError,
    refresh: refreshCategories,
  }
}
