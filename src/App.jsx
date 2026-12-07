// src/App.jsx
import { useState, useEffect, useCallback, useRef } from 'react'; // [FIX 2] + useRef
import './App.css';
import './styles/Navbar.css';
import './styles/Footer.css';
import { BASE_URL } from './config/api';
import UserLogin from './components/UserLogin';
import Menu from './components/Menu';
import Lobby from './components/Lobby';
import GameBoard from './components/GameBoard';
import Results from './components/Results';
import History from './components/History';
import AdminPanel from './components/AdminPanel';
import Ranking from './components/Ranking';
import { obtenerPartida } from './services/partidaService'; // [FIX 2]
import { jugadorSigueEnPartida } from './services/partidaUtils';
export default function App() {
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem('trivia-player-name') || ''
  );
  // Controla si ya ingresó su nombre al entrar (estilo Haxball: una sola vez al inicio)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState('menu');
  // Sesión activa de partida: { jugadorId, token, partidaId }
  const [session, setSession] = useState(null);
  const [partida, setPartida] = useState(null);
  // [FIX 2] Guarda el estado visual del tablero (respuesta elegida, colores del mazo) por partida,
  // para que no se pierda al ir a Historial/Admin y volver. No provoca renders.
  const gameUiCacheRef = useRef({});
  const [adminKey, setAdminKey] = useState(
    () => sessionStorage.getItem('trivia-admin-key') || ''
  );
  const [apiError, setApiError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem('trivia-theme') === 'dark'
  );
  useEffect(() => {
    const htmlEl = document.documentElement;
    if (isDarkMode) {
      htmlEl.setAttribute('data-theme', 'dark');
      localStorage.setItem('trivia-theme', 'dark');
    } else {
      htmlEl.removeAttribute('data-theme');
      localStorage.setItem('trivia-theme', 'light');
    }
  }, [isDarkMode]);
  const toggleTheme = () => setIsDarkMode((prev) => !prev);
  const showError = useCallback((error, fallbackCode = 'API') => {
    const message =
      typeof error === 'string'
        ? error
        : error?.message || 'Ocurrió un error inesperado con el servidor.';
    const matchCode = message.match(/\b(400|401|403|404|409|500|511)\b/);
    setApiError({
      code: matchCode ? matchCode[1] : fallbackCode,
      message
    });
  }, []);
  // Aviso informativo (no es un error): reutiliza el mismo bloque de alerta con variante 'info'
  const showNotice = useCallback((message) => {
    setApiError({ code: null, message, variant: 'info' });
  }, []);

  const clearError = useCallback(() => setApiError(null), []);
  useEffect(() => {
    if (currentView !== 'gameboard') {
      const screenFx = document.getElementById('screen-fx');
      if (screenFx) screenFx.classList.remove('screen-fx-urgent');
    }
  }, [currentView]);
  const handleLoginSuccess = (name) => {
    clearError();
    setPlayerName(name);
    localStorage.setItem('trivia-player-name', name);
    setIsLoggedIn(true);
    setCurrentView('menu');
  };
  const handleSessionStart = ({ jugadorId, token, partida: nuevaPartida }, nombreUsado) => {
    clearError();
    if (nombreUsado) {
      setPlayerName(nombreUsado);
      localStorage.setItem('trivia-player-name', nombreUsado);
    }
    setSession({
      jugadorId,
      token,
      partidaId: nuevaPartida.id
    });
    setPartida(nuevaPartida);
    if (nuevaPartida.tipo === 'INDIVIDUAL' || nuevaPartida.estado === 'EN_CURSO') {
      setCurrentView('gameboard');
    } else {
      setCurrentView('lobby');
    }
  };
  const handleResetMatch = () => {
    clearError();
    setSession(null);
    setPartida(null);
    gameUiCacheRef.current = {}; // [FIX 2] limpiar el estado visual guardado al terminar/salir
    setCurrentView('menu');
  };

  // El anfitrión expulsó al jugador: se limpia la partida y se muestra un aviso
  // (el aviso va después del reset porque handleResetMatch llama a clearError)
  const handleKicked = () => {
    handleResetMatch();
    showNotice('El anfitrión te expulsó de la partida.');
  };
  // [FIX 2] Ahora es async: antes de decidir a qué vista ir, consulta el estado real de la partida
  // (mientras estabas en Historial/Admin no había SSE ni polling y `partida` pudo quedar vieja)
  const handleGoToSalas = async () => {
    clearError();
    if (partida && session) {
      let estadoActual = partida;
      try {
        const fresco = await obtenerPartida(session.partidaId);
        if (fresco) {
          estadoActual = fresco;
          setPartida(fresco);
        }
      } catch {
        // Si la consulta falla, se usa el último estado local como antes
      }
      // Si mientras estabas en Historial/Admin te expulsaron, ya no formas parte de la partida
      if (!jugadorSigueEnPartida(estadoActual, session.jugadorId)) {
        handleKicked();
        return;
      }
      if (estadoActual.estado === 'FINALIZADA') setCurrentView('results');
      else if (estadoActual.estado === 'EN_CURSO') setCurrentView('gameboard');
      else setCurrentView('lobby');
    } else {
      setCurrentView('menu');
    }
  };
  return (
    <div className="app">
      <div id="screen-fx" className="screen-fx"></div>
      <header className="navbar"> {/* Header de la pagina, contiene navbar (barra de navegador) y el logo mas el nombre de la pagina */}
        <div className="navbar__brand"> {/* Contiene el Logo y tambien el nombre de la pagina */}
          <span className="navbar__logo" aria-hidden="true">{/* Oculta un elemento puramente decorativo del árbol de accesibilidad para que el lector de pantalla lo ignore */}
            <img
              src="src/assets/lightlogo.jpeg"
              alt="Trivia Z Logo"
              className="navbar__logo-img logo-variant--light"
            />{/* Imagen del logo modo claro */}
            <img
              src="src/assets/nightlogo.jpeg"
              alt="Trivia Z Logo"
              className="navbar__logo-img logo-variant--dark"
            />{/* Imagen del logo modo oscuro */}
          </span>
          <h1 className="navbar__title">
            Trivia<span className="navbar__title--highlight">Z</span>{/* Nombre de la pagina (titulo) */}
          </h1>
        </div>
        <nav className="navbar__nav" aria-label="Navegación de componentes">{/* Barra del navegador, aria-label, proporciona una etiqueta descriptiva invisible para lectores de pantalla en elementos que no tienen texto claro por sí solos */}
          <ul className="navbar__list"> {/* Lista para la barra del navegador */}
            {isLoggedIn && (
              <>
                <li className="navbar__item"> {/* Nombre del jugador */}
                  {/* Etiqueta fija del jugador: no regresa al login */}
                  <span
                    className="navbar__link navbar__link--active"
                    style={{ cursor: 'default' }}
                    title="Jugador conectado"
                  >
                    👤 {playerName}
                  </span>
                </li>
                <li className="navbar__item"> {/* Modalidades de jugo: Individual, Multijugador */}
                  <button
                    type="button"
                    className={`navbar__link ${
                      ['menu', 'lobby', 'gameboard', 'results'].includes(currentView)
                        ? 'navbar__link--active'
                        : ''
                    }`}
                    onClick={handleGoToSalas}
                  >
                    Jugar / Salas
                  </button>
                </li>
                <li className="navbar__item"> {/* Historial de partidas */}
                  <button
                    type="button"
                    className={`navbar__link ${currentView === 'history' ? 'navbar__link--active' : ''}`}
                    onClick={() => {
                      clearError();
                      setCurrentView('history');
                    }}
                  >
                    Historial Global
                  </button>
                </li>
                <li className="navbar__item"> {/* Ranking global de jugadores */}
                  <button
                    type="button"
                    className={`navbar__link ${currentView === 'ranking' ? 'navbar__link--active' : ''}`}
                    onClick={() => {
                      clearError();
                      setCurrentView('ranking');
                    }}
                  >
                    🏆 Ranking
                  </button>
                </li>
                <li className="navbar__item"> {/* Panel de administrador (para crear preguntas) */}
                  <button
                    type="button"
                    className={`navbar__link navbar__link--admin ${
                      currentView === 'admin' ? 'navbar__link--active' : ''
                    }`}
                    onClick={() => {
                      clearError();
                      setCurrentView('admin');
                    }}
                  >
                    Panel Admin
                  </button>
                </li>
              </>
            )}
            <li className="navbar__item"> {/* Boton para cambiar entre modo oscuro a modo claro */}
              <button
                type="button"
                id="btn-theme-toggle"
                className="navbar__link"
                onClick={toggleTheme}
                aria-label="Cambiar entre modo claro y oscuro" /* proporciona una etiqueta descriptiva invisible para lectores de pantalla en elementos que no tienen texto claro por sí solos */
              >
                {isDarkMode ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}
              </button>
            </li>
          </ul>
        </nav>
      </header>
      <main className="app__main"> {/* Renderizado del main en la pagina principal */}
        <aside
          className={`alert ${apiError?.variant === 'info' ? 'alert--info' : 'alert--error'} ${apiError ? '' : 'alert--hidden'}`}
          role="alert"
          aria-live="assertive" /* Indica que si el contenido de este elemento cambia , el lector de pantalla debe interrumpir lo que esté leyendo y anunciarlo de inmediato */
          id="api-alert"
        > {/* Aside si existe algun error en la API  */}
          <strong className="alert__status">
            {apiError?.variant === 'info' ? (
              'Aviso:'
            ) : (
              <>
                Error <span className="alert__code">{apiError?.code}</span>: {/* Codigo de error si hay una falla en la API */}
              </>
            )}
          </strong>
          <p className="alert__message">{apiError?.message}</p>
          <button
            type="button"
            className="alert__close"
            aria-label="Cerrar alerta" /* Proporciona una etiqueta descriptiva invisible para lectores de pantalla */
            onClick={clearError}
          >
            &times;
          </button>
        </aside>
        {/* CONTROLADOR PARA EL RENDERIZADO DE LA PAGINA */}
        {!isLoggedIn ? (
          <UserLogin
            initialName={playerName}
            onLoginSuccess={handleLoginSuccess}
          />
        ) /* Si el usuario no ingreso aun el nombre, muestra el componente UserLogin */ : (
          <>
            {/* Primera pagina que se muestra despues de ingresar el nombre */}
            {/* Muestra el componente menu de la pagina */}
            {currentView === 'menu' && (
              <Menu
                playerName={playerName}
                onSessionCreated={handleSessionStart}
                onError={showError}
              />
            )}
            {/* Muestra el componente Lobby al seleccionar un modo de juego */}
            {currentView === 'lobby' && partida && session && (
              <Lobby
                partida={partida}
                session={session}
                onUpdatePartida={setPartida}
                onStartMatch={() => setCurrentView('gameboard')}
                onLeaveLobby={handleResetMatch}
                onKicked={handleKicked}
                onError={showError}
              />
            )}
            {/* Muestra el componente GameBoard al inciar */}
            {currentView === 'gameboard' && partida && session && (
              <GameBoard
                partida={partida}
                session={session}
                onUpdatePartida={setPartida}
                onFinishMatch={() => setCurrentView('results')}
                onError={showError}
                onKicked={handleKicked}
                onLeaveMatch={handleResetMatch}
                uiCache={gameUiCacheRef} // [FIX 2] nueva prop
              />
            )}
            {/* Muestra el componente Results una vez la partida terminada */}
            {currentView === 'results' && partida && (
              <Results
                partida={partida}
                session={session}
                onBackToMenu={handleResetMatch}
                onError={showError}
              />
            )}
            {/* Muestra el componente historial / TO DO */}
            {currentView === 'history' && <History onError={showError} />}
            {/* Muestra el ranking global de jugadores */}
            {currentView === 'ranking' && (
              <Ranking playerName={playerName} onError={showError} />
            )}
            {/* Muestra el componente admin en panel admin */}
            {currentView === 'admin' && (
              <AdminPanel
                adminKey={adminKey}
                onAdminKeyChange={(key) => {
                  setAdminKey(key);
                  sessionStorage.setItem('trivia-admin-key', key);
                }}
                onError={showError}
                onClearError={clearError}
              />
            )}
          </>
        )}
      </main>
      <footer className="footer"> {/* Footer de la pagina */}
        <p className="footer__text">
          Trivia Z &bull; Conectado a <code className="footer__code">{BASE_URL}</code>
        </p>
      </footer>
    </div>
  );
}
