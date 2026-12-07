import { apiRequest } from "../config/api";

const RUTA = "/api/preguntas";

// Obtener preguntas para administración
export const obtenerPreguntasAdmin = (
    categoria = "",
    dificultad = "",
    adminKey
) => {
    const params = new URLSearchParams();

    if (categoria) params.append("categoria", categoria);
    if (dificultad) params.append("dificultad", dificultad);

    const query = params.toString();
    const endpoint = query ? `${RUTA}?${query}` : RUTA;

    return apiRequest(endpoint, { adminKey });
};

// Crear pregunta
export const crearPregunta = (pregunta, adminKey) =>
    apiRequest(RUTA, {
        method: "POST",
        body: pregunta,
        adminKey
    });

// Eliminar pregunta
export const eliminarPregunta = (id, adminKey) =>
    apiRequest(`${RUTA}/${id}`, {
        method: "DELETE",
        adminKey
    });