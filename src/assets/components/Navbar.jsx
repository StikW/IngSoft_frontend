export default function Navbar() {
  return (
    <header className="container">
      <nav className="nav">
        <div className="nav-left">
          <button className="nav-btn active">SIGEU</button>
          <div className="nav-links">
            <a href="#" className="nav-link">Inicio</a>
            <a href="#" className="nav-link">Organizaciones</a>
            <a href="#" className="nav-link">Mis Eventos</a>
          </div>
        </div>
        <div className="nav-right">
          <button className="icon-btn">🔍</button>
          <button className="icon-btn">👤</button>
        </div>
      </nav>
    </header>
  );
}

