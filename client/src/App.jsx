import { useEffect, useState } from 'react'

function Splash({ onDone }) {
  useEffect(() => {
    const t = setTimeout(() => onDone(), 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{display:'grid', placeItems:'center', height:'70vh'}}>
      <h1>🔹 PWA Fácil</h1>
      <p>Cargando…</p>
    </div>
  )
}

function Home() {
  const [items, setItems] = useState([]);
  const [online, setOnline] = useState(navigator.onLine);
  const [geo, setGeo] = useState(null);
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);

    // botón "Instalar"
    const onBIP = (e) => { e.preventDefault(); setPrompt(e); };
    window.addEventListener('beforeinstallprompt', onBIP);

    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
      window.removeEventListener('beforeinstallprompt', onBIP);
    }
  }, []);

  async function cargar() {
    try {
      const res = await fetch('/api/items', { cache: 'no-store' });
      const data = await res.json();
      setItems(data);
      localStorage.setItem('items', JSON.stringify(data)); // datos locales
    } catch {
      const local = localStorage.getItem('items');
      setItems(local ? JSON.parse(local) : []);
    }
  }

  function pedirGeo() {
    navigator.geolocation.getCurrentPosition(pos => {
      const g = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setGeo(g);
      navigator.vibrate?.(50);
    });
  }

  async function notificar() {
    if (!('Notification' in window)) return alert('Tu navegador no soporta Notification');
    let perm = Notification.permission;
    if (perm === 'default') perm = await Notification.requestPermission();
    if (perm !== 'granted') return alert('Permiso denegado');
    new Notification('Hola 👋', { body: 'Esta es una notificación local' });
    navigator.serviceWorker?.controller?.postMessage({ type: 'notify', title: 'Desde SW', body: 'Notificación mostrada por el Service Worker' });
  }

  const list = items.length ? items : [
    { id: 1, titulo: 'Tarea pendiente' },
    { id: 2, titulo: 'Foco descompuesto' }
  ];

  return (
    <div className="app">
      <div className="header">
        <h1>Incidencias</h1>
        {prompt && <button className="install-btn" onClick={()=>prompt.prompt()}>Instalar</button>}
      </div>

      <div className="status-row">
        <span className={`dot ${online ? 'online' : ''}`}></span>
        <span>{online ? 'Online' : 'Offline'}</span>
        <a className="ssr-link" href="http://localhost:5174/ssr" target="_blank" rel="noreferrer" style={{marginLeft:'auto'}}>Ver SSR</a>
      </div>

      <div className="actions">
        <button className="card-btn" onClick={cargar}>
          <span className="bubble">📋</span> Cargar lista
        </button>
        <button className="card-btn" onClick={pedirGeo}>
          <span className="bubble">📍</span> Mi ubicación
        </button>
        <button className="card-btn" onClick={notificar}>
          <span className="bubble">🔔</span> Notificar
        </button>
      </div>

      {geo && (
        <div style={{margin:'0 6px 6px', color:'#9fb2c2', fontSize:13}}>
          Geo: {geo.lat.toFixed(5)}, {geo.lng.toFixed(5)}
        </div>
      )}

      <ul className="list">
        {list.map(i => (
          <li key={i.id} className="item">
            <div>
              <div className="item-title">{i.id}. {i.titulo}</div>
            </div>
            <div className="thumb">🗺️</div>
          </li>
        ))}
      </ul>

      <button className="fab" title="Cámara (demo)" onClick={()=>alert('Aquí abrirías la cámara o el flujo de reporte.')}>
        📷
      </button>
    </div>
  )
}

export default function App() {
  const [ready, setReady] = useState(false);
  return ready ? <Home/> : <Splash onDone={() => setReady(true)} />;
}
