// src/components/EstructurasPanel.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  obtenerEstructuras,
  obtenerPreguntasFalladas
} from '../services/estadisticasService';

import '../styles/Estructuras.css';

// Factor de carga máximo de la tabla hash del servidor (se redimensiona al superarlo)
const FACTOR_CARGA_MAXIMO = 0.75;

export default function EstructurasPanel({ adminKey = '', connected = false, onError }) {
  const [info, setInfo] = useState(null);
  const [falladas, setFalladas] = useState([]);
  const [loading, setLoading] = useState(false);

  // La clave se guarda en una ref para no recargar mientras el admin la escribe
  const keyRef = useRef(adminKey);
  useEffect(() => {
    keyRef.current = adminKey;
  }, [adminKey]);

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // GET /api/preguntas/estructuras (X-Admin-Key) + GET /api/estadisticas/preguntas
  const cargar = useCallback(async () => {
    const clave = keyRef.current?.trim();
    if (!clave) {
      if (onErrorRef.current) {
        onErrorRef.current(
          'Ingresa la clave de administrador y presiona Conectar para ver las estructuras.',
          '401'
        );
      }
      return;
    }

    setLoading(true);
    try {
      const [estructuras, fallos] = await Promise.all([
        obtenerEstructuras(clave),
        obtenerPreguntasFalladas(10)
      ]);
      setInfo(estructuras);
      setFalladas(Array.isArray(fallos) ? fallos : []);
    } catch (error) {
      if (onErrorRef.current) onErrorRef.current(error, '401');
    } finally {
      setLoading(false);
    }
  }, []);

  // Se carga sola cuando el panel de admin se conecta correctamente
  useEffect(() => {
    if (connected) cargar();
  }, [connected, cargar]);

  const categorias = info?.categorias ?? [];
  const cargaPorcentaje = info
    ? Math.min(100, Math.round((info.factorCargaTablaHash / FACTOR_CARGA_MAXIMO) * 100))
    : 0;

  return (
    <section id="view-structures" className="estructuras" aria-labelledby="structures-heading">
      <header className="estructuras__header">
        <div>
          <h3 id="structures-heading" className="estructuras__title">
            🧩 Estructuras de Datos del Servidor
          </h3>
          <p className="estructuras__subtitle">
            Estado en vivo de las estructuras propias que organizan el banco de preguntas.
          </p>
        </div>
        <button
          type="button"
          id="btn-refresh-structures"
          className="estructuras__button"
          onClick={cargar}
          disabled={loading || !connected}
        >
          {loading ? 'Actualizando...' : 'Actualizar Estructuras'}
        </button>
      </header>

      {!connected && !info ? (
        <p className="estructuras__empty">
          Conecta el panel con tu clave de administrador para ver el estado de las estructuras.
        </p>
      ) : !info ? (
        <p className="estructuras__empty">Cargando estructuras...</p>
      ) : (
        <>
          <div className="estructuras__grid">
            {/* Tabla hash */}
            <article className="estructuras__card">
              <h4 className="estructuras__card-title">Tabla hash</h4>
              <p className="estructuras__card-desc">
                Busca cada pregunta por su id en O(1). Se redimensiona al doble cuando supera el
                75 % de carga.
              </p>
              <div className="estructuras__metrics">
                <div className="estructuras__metric">
                  <span className="estructuras__metric-value">{info.tamanoTablaHash}</span>
                  <span className="estructuras__metric-label">Preguntas guardadas</span>
                </div>
                <div className="estructuras__metric">
                  <span className="estructuras__metric-value">{info.capacidadTablaHash}</span>
                  <span className="estructuras__metric-label">Casillas (capacidad)</span>
                </div>
              </div>
              <div className="estructuras__bar-label">
                <span>Factor de carga</span>
                <strong>{info.factorCargaTablaHash}</strong>
              </div>
              <div className="estructuras__bar" aria-hidden="true">
                <div className="estructuras__bar-fill" style={{ width: `${cargaPorcentaje}%` }} />
              </div>
            </article>

            {/* Árbol binario de búsqueda */}
            <article className="estructuras__card">
              <h4 className="estructuras__card-title">Árbol binario de búsqueda</h4>
              <p className="estructuras__card-desc">
                Cada nodo es una categoría con su lista de preguntas. El recorrido inorden las
                entrega en orden alfabético.
              </p>
              <div className="estructuras__metrics">
                <div className="estructuras__metric">
                  <span className="estructuras__metric-value">{categorias.length}</span>
                  <span className="estructuras__metric-label">Nodos (categorías)</span>
                </div>
                <div className="estructuras__metric">
                  <span className="estructuras__metric-value">{info.alturaArbol}</span>
                  <span className="estructuras__metric-label">Altura del árbol</span>
                </div>
              </div>
            </article>

            {/* Cola de persistencia */}
            <article className="estructuras__card">
              <h4 className="estructuras__card-title">Cola de guardado</h4>
              <p className="estructuras__card-desc">
                Las partidas terminadas esperan aquí a que un hilo aparte las guarde en MySQL sin
                frenar la API. En 0 todo está guardado.
              </p>
              <div className="estructuras__metrics">
                <div className="estructuras__metric">
                  <span className="estructuras__metric-value">
                    {info.eventosPendientesDeGuardar}
                  </span>
                  <span className="estructuras__metric-label">Partidas pendientes</span>
                </div>
                <div className="estructuras__metric">
                  <span className="estructuras__metric-value">{info.totalPreguntas}</span>
                  <span className="estructuras__metric-label">Total de preguntas</span>
                </div>
              </div>
            </article>
          </div>

          {/* Contenido del árbol */}
          <article className="estructuras__panel">
            <h4 className="estructuras__card-title">Nodos del árbol (recorrido inorden)</h4>
            <div className="estructuras__table-wrapper">
              <table className="estructuras__table">
                <thead>
                  <tr className="estructuras__row">
                    <th scope="col" className="estructuras__th">Categoría</th>
                    <th scope="col" className="estructuras__th">Total</th>
                    <th scope="col" className="estructuras__th">Easy</th>
                    <th scope="col" className="estructuras__th">Medium</th>
                    <th scope="col" className="estructuras__th">Hard</th>
                  </tr>
                </thead>
                <tbody>
                  {categorias.length === 0 ? (
                    <tr className="estructuras__row">
                      <td className="estructuras__td" colSpan="5">
                        El árbol todavía no tiene categorías.
                      </td>
                    </tr>
                  ) : (
                    categorias.map((c) => (
                      <tr key={c.nombre} className="estructuras__row">
                        <td className="estructuras__td">
                          <span className="estructuras__tag">{c.nombre}</span>
                        </td>
                        <td className="estructuras__td">
                          <strong>{c.total}</strong>
                        </td>
                        <td className="estructuras__td">{c.easy}</td>
                        <td className="estructuras__td">{c.medium}</td>
                        <td className="estructuras__td">{c.hard}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </article>

          {/* Preguntas más falladas (QuickSort) */}
          <article className="estructuras__panel">
            <h4 className="estructuras__card-title">Preguntas más falladas</h4>
            <p className="estructuras__card-desc">
              Se calculan con las respuestas guardadas y el servidor las ordena con{' '}
              <strong>QuickSort</strong> (O(n log n) en promedio).
            </p>
            <div className="estructuras__table-wrapper">
              <table className="estructuras__table">
                <thead>
                  <tr className="estructuras__row">
                    <th scope="col" className="estructuras__th">#</th>
                    <th scope="col" className="estructuras__th">Pregunta</th>
                    <th scope="col" className="estructuras__th">Categoría / Dif.</th>
                    <th scope="col" className="estructuras__th">Respuestas</th>
                    <th scope="col" className="estructuras__th">Aciertos</th>
                    <th scope="col" className="estructuras__th">% de error</th>
                  </tr>
                </thead>
                <tbody>
                  {falladas.length === 0 ? (
                    <tr className="estructuras__row">
                      <td className="estructuras__td" colSpan="6">
                        Aún no hay respuestas guardadas. Juega una partida completa para ver datos.
                      </td>
                    </tr>
                  ) : (
                    falladas.map((p, index) => (
                      <tr key={p.preguntaId} className="estructuras__row">
                        <td className="estructuras__td">{index + 1}</td>
                        <td className="estructuras__td estructuras__td--question">{p.pregunta}</td>
                        <td className="estructuras__td">
                          <span className="estructuras__tag">{p.categoria || '—'}</span>
                          <small className="estructuras__diff">{p.dificultad}</small>
                        </td>
                        <td className="estructuras__td">{p.respuestas}</td>
                        <td className="estructuras__td">{p.aciertos}</td>
                        <td className="estructuras__td">
                          <div className="estructuras__error-cell">
                            <strong>{p.porcentajeError}%</strong>
                            <div className="estructuras__bar estructuras__bar--small" aria-hidden="true">
                              <div
                                className="estructuras__bar-fill estructuras__bar-fill--danger"
                                style={{ width: `${Math.min(100, p.porcentajeError)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </>
      )}
    </section>
  );
}
