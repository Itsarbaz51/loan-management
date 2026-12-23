const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ============================================
// PARSE API RESPONSE
// ============================================

const parseResponse = async (response) => {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return {
      message: text,
    };
  }
};

// ============================================
// GET RESPONSE DATA
// ============================================

const getData = (result) => {
  return result?.data ?? result;
};

// ============================================
// CREATE API ERROR
// ============================================

const createError = (result, status) => {
  const data = getData(result);

  const error = new Error(
    data?.message || result?.message || "API request failed",
  );

  error.status = status;
  error.data = result;

  return error;
};

// ============================================
// CHECK AUTH ENDPOINT
// ============================================

const isAuthEndpoint = (endpoint) => {
  return endpoint.startsWith("/auth/");
};

// ============================================
// EXPIRE SESSION
// ============================================

const expireSession = () => {
  if (typeof window === "undefined") return;

  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
};

// ============================================
// NOTIFY PERMISSION CHANGE
// ============================================

const notifyPermissionChange = () => {
  if (typeof window === "undefined") return;

  window.dispatchEvent(new CustomEvent("auth:permissions-changed"));
};

// ============================================
// MAIN API FUNCTION
// ============================================

export const api = async (endpoint, options = {}) => {
  if (!API_URL) {
    throw new Error("API URL is not configured");
  }

  const headers = new Headers(options.headers || {});

  // Set content type for JSON requests

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const baseURL = API_URL.replace(/\/+$/, "");

  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  let response;

  // ==========================================
  // SEND API REQUEST
  // ==========================================

  try {
    response = await fetch(`${baseURL}${path}`, {
      ...options,

      headers,

      credentials: "include",

      cache: "no-store",
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error("Unable to connect to server. Please try again.", {
      cause: error,
    });
  }

  // ==========================================
  // PARSE RESPONSE
  // ==========================================

  const result = await parseResponse(response);

  // ==========================================
  // HANDLE API ERROR
  // ==========================================

  if (!response.ok) {
    const error = createError(result, response.status);

    // Expired authentication session

    if (response.status === 401 && !isAuthEndpoint(path)) {
      expireSession();
    }

    // Permission denied

    if (response.status === 403 && !isAuthEndpoint(path)) {
      notifyPermissionChange();
    }

    throw error;
  }

  // ==========================================
  // RETURN RESPONSE
  // ==========================================

  return result;
};
