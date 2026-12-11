const API_URL = process.env.NEXT_PUBLIC_API_URL;

let accessToken = null;
let refreshPromise = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const clearAccessToken = () => {
  accessToken = null;
};

const parseResponse = async (response) => {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
};

const getData = (result) => result?.data ?? result;

const createError = (result, status) => {
  const data = getData(result);

  const error = new Error(
    data?.message || result?.message || "API request failed",
  );

  error.status = status;

  return error;
};

const isAuthEndpoint = (endpoint) => endpoint.startsWith("/auth/");

const expireSession = () => {
  clearAccessToken();

  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
};

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        const error = createError(result, response.status);

        // Expire only when refresh credentials are invalid.
        if ([401, 403].includes(response.status)) {
          expireSession();
        }

        throw error;
      }

      const data = getData(result);

      if (!data?.accessToken) {
        throw new Error("Access token missing in refresh response");
      }

      setAccessToken(data.accessToken);

      return data.accessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

export const api = async (endpoint, options = {}) => {
  const request = async (token) => {
    const headers = new Headers(options.headers || {});

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    if (options.body && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    return fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: "include",
    });
  };

  let response = await request(accessToken);

  // Refresh only for unauthorized non-auth API requests.
  if (response.status === 401 && !isAuthEndpoint(endpoint)) {
    const newToken = await refreshAccessToken();

    response = await request(newToken);

    // Retry also failed: session is no longer authorized.
    if (response.status === 401) {
      expireSession();
    }
  }

  const result = await parseResponse(response);

  if (!response.ok) {
    throw createError(result, response.status);
  }

  return result;
};
