// src/components/RevisionPartida.jsx
import React, { useState, useEffect, useRef } from 'react';
import { obtenerRespuestasPartida } from '../services/estadisticasService';

import '../styles/RevisionPartida.css';

// El servidor guarda la partida en segundo plano: si todavía no está, se reintenta unos segundos
const MAX_INTENTOS = 5;
const ESPERA_REINTENTO_MS = 1500;

const letraOpcion = (indice) =>
  typeof indice === 'number' && indice >= 0 ? String.fromCharCode(65 + indice) : '—';

export default function RevisionPartida({ partidaId, onError }) {
  // 'cronologico' = lista enlazada (primera → última) | 'reciente' = pila (última → primera)
  const [orden, setOrden] = useState('cronologico');
  const [respuestas, setRespuestas] = useState([]);
  // 'cargando' | 'listo' | 'sin-detalle' | 'error'
  const [estado, setEstado] = useState('cargando');

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    if (!partidaId) return;

    let active = true;
    let timer = null;
    let intentos = 0;
    setEstado('cargando');

    const cargar = async () => {
      try {
        const data = await obtenerRespuestasPartida(partidaId, orden);
        if (!active) return;
        setRespuestas(Array.isArray(data) ? data : []);
        setEstado('listo');
      } catch (error) {
        if (!active) return;
        const aunNoGuardada = /no guardada|no encontrada|404/i.test(error?.message || '');
        if (aunNoGuardada) {
          intentos += 1;
          if (intentos < MAX_INTENTOS) {
            timer = setTimeout(cargar, ESPERA_REINTENTO_MS);
            return;
          }
          // Ejemplo: una partida individual abandonada nunca se guarda
          setEstado('sin-detalle');
          return;
        }
        setEstado('error');
        if (onErrorRef.current) onErrorRef.current(error);
      }
    };

    cargar();

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [partidaId, orden]);

  const total = respuestas.length;
  const aciertos = respuestas.filter((r) => r.correcta).length;
  const porcentaje = total > 0 ? Math.round((aciertos * 100) / total) : 0;

  return (
    <section className="revision" aria-labelledby={`revision-heading-${partidaId}`}>
      <header className="revision__header">
        <h3 id={`revision-heading-${partidaId}`} className="revision__title">
          📝 Revisión de respuestas
        </h3>

        <div className="revision__toggle" role="group" aria-label="Orden de las respuestas">
          <button
            type="button"
            className={`revision__toggle-button ${
              orden === 'cronologico' ? 'revision__toggle-button--active' : ''
            }`}
            onClick={() => setOrden('cronologico')}
            aria-pressed={orden === 'cronologico'}
          >
            Cronológico
          </button>
          <button
            type="button"
            className={`revision__toggle-button ${
              orden === 'reciente' ? 'revision__toggle-button--active' : ''
            }`}
            onClick={() => setOrden('reciente')}
            aria-pressed={orden === 'reciente'}
          >
            Más reciente primero
          </button>
        </div>
      </header>

      {estado === 'cargando' && (
        <p className="revision__empty">Cargando el detalle de la partida...</p>
      )}

      {estado === 'sin-detalle' && (
        <p className="revision__empty">
          Esta partida no tiene detalle guardado (por ejemplo, si se abandonó antes de terminar).
        </p>
      )}

      {estado === 'error' && (
        <p className="revision__empty">No se pudo cargar el detalle de las respuestas.</p>
      )}

      {estado === 'listo' && (
        <>
          <p className="revision__summary">
            <strong>{total}</strong> respuestas · <strong>{aciertos}</strong> correctas ({porcentaje}%)
          </p>

          {total === 0 ? (
            <p className="revision__empty">Nadie respondió preguntas en esta partida.</p>
          ) : (
            <div className="revision__table-wrapper">
              <table className="revision__table">
                <thead>
                  <tr className="revision__row">
                    <th scope="col" className="revision__th">#</th>
                    <th scope="col" className="revision__th">Jugador</th>
                    <th scope="col" className="revision__th">Pregunta</th>
                    <th scope="col" className="revision__th">Elegida</th>
                    <th scope="col" className="revision__th">Resultado</th>
                    <th scope="col" className="revision__th">Tiempo</th>
                  </tr>
                </thead>
                <tbody>
                  {respuestas.map((r, index) => (
                    <tr key={`${r.preguntaId}-${r.jugador}-${index}`} className="revision__row">
                      <td className="revision__td">{index + 1}</td>
                      <td className="revision__td">{r.jugador}</td>
                      <td className="revision__td revision__td--question">{r.pregunta}</td>
                      <td className="revision__td">{letraOpcion(r.opcion)}</td>
                      <td className="revision__td">
                        <span
                          className={`revision__badge ${
                            r.correcta ? 'revision__badge--ok' : 'revision__badge--bad'
                          }`}
                        >
                          {r.correcta ? '✔ Correcta' : '✖ Incorrecta'}
                        </span>
                      </td>
                      <td className="revision__td revision__td--mono">
                        {(r.tiempoMs / 1000).toFixed(1)} s
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="revision__hint">
            ℹ️ <strong>Cronológico</strong> recorre la <strong>lista enlazada</strong> de respuestas.{' '}
            <strong>Más reciente primero</strong> usa una <strong>pila</strong> en el servidor (el
            último en entrar es el primero en salir).
          </p>
        </>
      )}
    </section>
  );
}
