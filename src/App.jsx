import { Routes, Route, NavLink } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import Home from './pages/Home.jsx'
import Browse from './pages/Browse.jsx'
import Submit from './pages/Submit.jsx'
import Admin from './pages/Admin.jsx'
import { AuthProvider } from './state/AuthContext.jsx'

export default function App () {
  return (
    <AuthProvider>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/submit" element={<Submit />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <footer className="site-footer">
        <p>&copy; {new Date().getFullYear()} Sambandham Global</p>
      </footer>
    </AuthProvider>
  )
}

function NotFound() {
  return (
    <div className="container">
      <h1>Page not found</h1>
      <p>Try the <NavLink to="/">home page</NavLink>.</p>
    </div>
  )
}
