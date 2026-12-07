// src/services/estadisticasService.js
import { apiRequest } from "../config/api";

// Arma "?a=1&b=2" ignorando valores vacíos
const armarQuery = (parametros) => {
    const params = new URLSearchParams();

    Object.entries(parametros).forEach(([clave, valor]) => {
        if (valor !== undefined && valor !== null && valor !== "") {
            params.append(clave, valor);
        }
    });

    const query = params.toString();
    return query ? `?${query}` : "";
};

// Ranking global de jugadores (el servidor los agrupa con una tabla hash y los ordena con MergeSort)
export const obtenerRanking = ({ dificultad = "", tipo = "", limite = 10 } = {}) =>
    apiRequest(`/api/ranking${armarQuery({ dificultad, tipo, limite })}`);

// Estadísticas acumuladas de un jugador
export const obtenerEstadisticasJugador = (nombre) =>
    apiRequest(`/api/jugadores/${encodeURIComponent(nombre)}/estadisticas`);

// Respuestas dadas en una partida: orden "cronologico" (lista enlazada) o "reciente" (pila)
export const obtenerRespuestasPartida = (id, orden = "cronologico") =>
    apiRequest(`/api/partidas/${encodeURIComponent(id)}/respuestas${armarQuery({ orden })}`);

// Preguntas más falladas (el servidor las ordena con QuickSort)
export const obtenerPreguntasFalladas = (limite = 10) =>
    apiRequest(`/api/estadisticas/preguntas${armarQuery({ limite })}`);

// Estado de las estructuras del banco de preguntas (requiere clave de administrador)
export const obtenerEstructuras = (adminKey) =>
    apiRequest("/api/preguntas/estructuras", { adminKey });
