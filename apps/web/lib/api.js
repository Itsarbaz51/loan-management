const API_URL = process.env.NEXT_PUBLIC_API_URL;

let accessToken = null;
let refreshPromise = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const clearAccessToken = () => {
  accessToken = null;
};

export const api = async (endpoint, options = {}) => {
  const request = async (token) => {
    const headers = new Headers(options.headers || {});

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    if (
      options.body &&
      !(options.body instanceof FormData)
    ) {
      headers.set("Content-Type", "application/json");
    }

    return fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: "include",
    });
  };

  let response = await request(accessToken);

  if (
    response.status === 401 &&
    !endpoint.startsWith("/auth/")
  ) {
    try {
      if (!refreshPromise) {
        refreshPromise = fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        })
          .then(async (res) => {
            const result = await res.json();

            if (!res.ok) {
              throw new Error(result.message);
            }

            setAccessToken(result.accessToken);
            return result.accessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newToken = await refreshPromise;
      response = await request(newToken);
    } catch (error) {
      clearAccessToken();

      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }

      throw error;
    }
  }

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "API request failed");
  }

  return result;
};