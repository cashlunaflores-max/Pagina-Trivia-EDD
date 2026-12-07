// src/components/Ranking.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  obtenerRanking,
  obtenerEstadisticasJugador
} from '../services/estadisticasService';

import '../styles/Ranking.css';

const getMedal = (index) => {
  if (index === 0) return '🥇 1°';
  if (index === 1) return '🥈 2°';
  if (index === 2) return '🥉 3°';
  return `${index + 1}°`;
};

export default function Ranking({ playerName = '', onError }) {
  const [dificultad, setDificultad] = useState('');
  const [tipo, setTipo] = useState('');
  const [limite, setLimite] = useState(10);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);

  // Perfil (estadísticas) de un jugador
  const [busqueda, setBusqueda] = useState('');
  const [perfil, setPerfil] = useState(null);
  const [perfilMsg, setPerfilMsg] = useState('');
  const [loadingPerfil, setLoadingPerfil] = useState(false);

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // GET /api/ranking?dificultad=&tipo=&limite=
  const cargarRanking = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obtenerRanking({ dificultad, tipo, limite });
      setRanking(Array.isArray(data) ? data : []);
    } catch (error) {
      if (onErrorRef.current) onErrorRef.current(error);
    } finally {
      setLoading(false);
    }
  }, [dificultad, tipo, limite]);

  useEffect(() => {
    cargarRanking();
  }, [cargarRanking]);

  // GET /api/jugadores/{nombre}/estadisticas
  const verPerfil = useCallback(async (nombre) => {
    const limpio = (nombre || '').trim();
    if (!limpio) return;

    setLoadingPerfil(true);
    setPerfilMsg('');
    try {
      const data = await obtenerEstadisticasJugador(limpio);
      setPerfil(data);
    } catch (error) {
      setPerfil(null);
      // 404: el jugador todavía no tiene partidas guardadas (no es un error grave)
      if (/404|no hay partidas/i.test(error?.message || '')) {
        setPerfilMsg(`${limpio} aún no tiene partidas guardadas.`);
      } else if (onErrorRef.current) {
        onErrorRef.current(error);
      }
    } finally {
      setLoadingPerfil(false);
    }
  }, []);

  const handleBuscar = (e) => {
    e.preventDefault();
    verPerfil(busqueda);
  };

  const esYo = (nombre) =>
    Boolean(playerName) &&
    (nombre || '').trim().toLowerCase() === playerName.trim().toLowerCase();

  return (
    <section id="view-ranking" className="ranking" aria-labelledby="ranking-heading">
      <header className="ranking__header">
        <h2 id="ranking-heading" className="ranking__title">
          🏆 Ranking Global de Jugadores
        </h2>
        <button
          type="button"
          id="btn-refresh-ranking"
          className="ranking__button"
          onClick={cargarRanking}
          disabled={loading}
        >
          {loading ? 'Actualizando...' : 'Actualizar Ranking'}
        </button>
      </header>

      <div className="ranking__filters">
        <div className="ranking__field">
          <label htmlFor="ranking-filter-diff" className="ranking__label">
            Dificultad
          </label>
          <select
            id="ranking-filter-diff"
            className="ranking__select"
            value={dificultad}
            onChange={(e) => setDificultad(e.target.value)}
          >
            <option value="">Todas</option>
            <option value="easy">Fácil</option>
            <option value="medium">Media</option>
            <option value="hard">Difícil</option>
          </select>
        </div>

        <div className="ranking__field">
          <label htmlFor="ranking-filter-type" className="ranking__label">
            Tipo de partida
          </label>
          <select
            id="ranking-filter-type"
            className="ranking__select"
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="">Todas</option>
            <option value="INDIVIDUAL">Individual</option>
            <option value="MULTIJUGADOR">Multijugador</option>
          </select>
        </div>

        <div className="ranking__field">
          <label htmlFor="ranking-filter-limit" className="ranking__label">
            Mostrar
          </label>
          <select
            id="ranking-filter-limit"
            className="ranking__select"
            value={limite}
            onChange={(e) => setLimite(Number(e.target.value))}
          >
            <option value={5}>Top 5</option>
            <option value={10}>Top 10</option>
            <option value={20}>Top 20</option>
            <option value={50}>Top 50</option>
          </select>
        </div>
      </div>

      <div className="ranking__table-wrapper">
        <table className="ranking__table">
          <caption className="ranking__caption">
            Clasificación acumulada de todas las partidas guardadas
          </caption>
          <thead>
            <tr className="ranking__row">
              <th scope="col" className="ranking__th">Posición</th>
              <th scope="col" className="ranking__th">Jugador</th>
              <th scope="col" className="ranking__th">Partidas</th>
              <th scope="col" className="ranking__th">Victorias</th>
              <th scope="col" className="ranking__th">Puntos Totales</th>
              <th scope="col" className="ranking__th">Mejor Puntaje</th>
              <th scope="col" className="ranking__th">Perfil</th>
            </tr>
          </thead>
          <tbody id="ranking-body">
            {loading && ranking.length === 0 ? (
              <tr className="ranking__row">
                <td className="ranking__td ranking__empty" colSpan="7">
                  Cargando ranking...
                </td>
              </tr>
            ) : ranking.length === 0 ? (
              <tr className="ranking__row">
                <td className="ranking__td ranking__empty" colSpan="7">
                  Aún no hay partidas guardadas con esos filtros.
                </td>
              </tr>
            ) : (
              ranking.map((fila, index) => (
                <tr
                  key={`${fila.nombre}-${index}`}
                  className={`ranking__row ${index === 0 ? 'ranking__row--first' : ''} ${
                    esYo(fila.nombre) ? 'ranking__row--me' : ''
                  }`}
                >
                  <td className="ranking__td">{getMedal(fila.posicion ? fila.posicion - 1 : index)}</td>
                  <td className="ranking__td">
                    {fila.nombre}
                    {esYo(fila.nombre) && <span className="ranking__me-tag">Tú</span>}
                  </td>
                  <td className="ranking__td">{fila.partidas}</td>
                  <td className="ranking__td">{fila.victorias}</td>
                  <td className="ranking__td">
                    <span className="ranking__points">{fila.puntosTotales} pts</span>
                  </td>
                  <td className="ranking__td">{fila.mejorPuntaje} pts</td>
                  <td className="ranking__td">
                    <button
                      type="button"
                      className="ranking__link"
                      onClick={() => {
                        setBusqueda(fila.nombre);
                        verPerfil(fila.nombre);
                      }}
                    >
                      Ver
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="ranking__note">
        ℹ️ El servidor agrupa los puntos de cada jugador con una <strong>tabla hash</strong> propia
        y ordena el resultado con <strong>MergeSort</strong> (O(n log n)). El ranking agrupa por
        nombre y se actualiza cada pocos segundos.
      </p>

      <article className="ranking__profile" aria-labelledby="ranking-profile-heading">
        <header className="ranking__profile-header">
          <h3 id="ranking-profile-heading" className="ranking__profile-title">
            Perfil del jugador
          </h3>
          <form className="ranking__search" onSubmit={handleBuscar}>
            <input
              type="text"
              id="ranking-search-name"
              className="ranking__input"
              placeholder="Nombre del jugador"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <button
              type="submit"
              className="ranking__button"
              disabled={loadingPerfil || !busqueda.trim()}
            >
              {loadingPerfil ? 'Buscando...' : 'Buscar'}
            </button>
            {playerName && (
              <button
                type="button"
                className="ranking__button ranking__button--secondary"
                disabled={loadingPerfil}
                onClick={() => {
                  setBusqueda(playerName);
                  verPerfil(playerName);
                }}
              >
                Mi perfil
              </button>
            )}
          </form>
        </header>

        {perfil ? (
          <>
            <p className="ranking__profile-title" style={{ marginBottom: '0.875rem' }}>
              {perfil.nombre}
            </p>
            <div className="ranking__profile-grid">
              <div className="ranking__stat">
                <span className="ranking__stat-value">#{perfil.posicionRanking || '—'}</span>
                <span className="ranking__stat-label">Posición global</span>
              </div>
              <div className="ranking__stat">
                <span className="ranking__stat-value">{perfil.partidas}</span>
                <span className="ranking__stat-label">Partidas jugadas</span>
              </div>
              <div className="ranking__stat">
                <span className="ranking__stat-value">{perfil.victorias}</span>
                <span className="ranking__stat-label">Victorias</span>
              </div>
              <div className="ranking__stat">
                <span className="ranking__stat-value">{perfil.puntosTotales}</span>
                <span className="ranking__stat-label">Puntos totales</span>
              </div>
              <div className="ranking__stat">
                <span className="ranking__stat-value">{perfil.mejorPuntaje}</span>
                <span className="ranking__stat-label">Mejor puntaje</span>
              </div>
              <div className="ranking__stat">
                <span className="ranking__stat-value">{perfil.promedioPuntos}</span>
                <span className="ranking__stat-label">Promedio por partida</span>
              </div>
              <div className="ranking__stat">
                <span className="ranking__stat-value">
                  {perfil.aciertos}/{perfil.respondidas}
                </span>
                <span className="ranking__stat-label">Aciertos / respondidas</span>
              </div>
              <div className="ranking__stat">
                <span className="ranking__stat-value">{perfil.porcentajeAcierto}%</span>
                <span className="ranking__stat-label">Porcentaje de acierto</span>
              </div>
            </div>
          </>
        ) : (
          <p className="ranking__profile-msg">
            {perfilMsg ||
              'Busca un jugador por su nombre o pulsa "Ver" en el ranking para consultar sus estadísticas.'}
          </p>
        )}
      </article>
    </section>
  );
}
