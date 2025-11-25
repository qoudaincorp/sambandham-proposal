import { Link, NavLink } from 'react-router-dom'

export default function NavBar() {
  return (
    <div className="nav">
      <div className="container nav-inner">
        <Link className="brand brand--tamil" to="/">
          <span className="brand__wordmark">SAMBANDHAM</span>
          <span className="brand__global">GLOBAL</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/browse" className="btn btn-secondary">Browse</NavLink>
          <NavLink to="/submit" className="btn btn-primary">Submit</NavLink>
        </nav>
      </div>

    </div>
  )
}
