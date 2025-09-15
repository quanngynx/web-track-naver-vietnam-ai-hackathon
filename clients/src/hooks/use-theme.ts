import { useContext } from "react"
import { ThemeProviderContext, type ThemeProviderState } from "../stores/contexts/theme-context"

/**
 * useTheme
 *
 * This hook provides access to the ThemeProviderState, allowing
 * components to consume and interact with the theme state.
 *
 * It must be used within a ThemeProvider, otherwise it will
 * throw an error.
 *
 * @returns {ThemeProviderState} The context value of the theme.
 * @throws {Error} If used outside of a ThemeProvider.
 */
export const useTheme: () => ThemeProviderState = () => {
  const context = useContext(ThemeProviderContext)
 
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
 
  return context
}