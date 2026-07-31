import axios, { AxiosError, AxiosInstance, AxiosResponse } from "axios";

/**
 * Cliente HTTP único de la landing.
 *
 * Convención de la casa: las respuestas públicas vienen envueltas en
 * `{ state, data, error, message }` (condición 5 del análisis del CMS: la API
 * nativa de Payload queda privada, y la capa de lectura pública sí mantiene el
 * envoltorio). `ApiResponse<T>` es genérico, así que el envoltorio no pierde
 * tipos en ningún punto.
 */
const baseRequest: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  last_page: number;
}

export interface ApiResponse<T> {
  state?: number;
  status?: number;
  data?: T;
  error?: unknown;
  message?: string;
  meta?: PaginationMeta;
}

export interface RequestConfig {
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  /** Override puntual del backend, para no abrir instancias axios paralelas. */
  baseURL?: string;
  /** Segundos de revalidación de Next. El contenido del CMS se sirve con ISR. */
  revalidate?: number;
}

interface ErrorResponse {
  status?: number;
  message?: string;
}

/**
 * A diferencia de los services de `suite-web-comite` (problema P10 del
 * análisis), aquí el error SE LANZA. Devolver `error.response` — que puede ser
 * `undefined` — convierte un fallo de red en un "todo bien, sin datos".
 */
export class HttpError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

baseRequest.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ErrorResponse>) => {
    const status = error.response?.status ?? error.response?.data?.status;
    const message =
      error.response?.data?.message ?? error.message ?? "Error de red";
    return Promise.reject(new HttpError(message, status, error));
  },
);

export const http = {
  get: <T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> =>
    baseRequest
      .get<ApiResponse<T>>(url, {
        params: config?.params,
        headers: config?.headers,
        baseURL: config?.baseURL,
      })
      .then((res) => res.data),

  post: <T>(
    url: string,
    data: unknown,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> =>
    baseRequest
      .post<ApiResponse<T>>(url, data, {
        params: config?.params,
        headers: config?.headers,
        baseURL: config?.baseURL,
      })
      .then((res) => res.data),
};

export default baseRequest;
