import { useEffect, useState } from 'react'
import { auth } from './services/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import Auth from './components/Auth'
import BoardPage from './pages/BoardPage'
import './App.css'


export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  if (loading) {
    return <div className="loader">Завантаження...</div>
  }

  return (
    <div className="app">
      {user ? <BoardPage /> : <Auth />}
    </div>
  )
}