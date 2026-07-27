import { useEffect } from 'react'
import { RouterProvider } from 'react-router'
import { router } from './app.routes'
import { useAuth } from '../features/auth/hook/useAuth'

const AppWrapper = () => {
  const { handleGetMe } = useAuth()

  useEffect(() => {
    // Resolve auth state on every page load / refresh
    handleGetMe()
  }, [handleGetMe])

  return <RouterProvider router={router} />
}

const App = () => <AppWrapper />

export default App