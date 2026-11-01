const STATUS_MESSAGES = {
  400: "The request was not valid. Check the details and try again.",
  401: "You need to log in to continue.",
  403: "You do not have permission to do this.",
  404: "We could not find what you were looking for.",
  409: "This conflicts with something that already exists.",
  413: "The upload is too large.",
  422: "Some of the details are not valid.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "The server ran into a problem. Please try again.",
  502: "The server is waking up. Wait about a minute and try again.",
  503: "The server is waking up. Wait about a minute and try again.",
  504: "The server is taking too long to respond. Please try again in a moment.",
};

// Turns any axios error into a message a person can act on
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  if (error.code === "ERR_NETWORK") {
    return "Cannot reach the server. Check your connection and make sure the backend is running.";
  }
  if (error.code === "ECONNABORTED") return "The request timed out. Please try again.";

  const data = error.response?.data;
  if (data && typeof data === "object" && typeof data.message === "string" && data.message) {
    return data.message;
  }
  const status = error.response?.status;
  if (status && STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];
  if (status && status >= 500) return STATUS_MESSAGES[500];
  return error.message || fallback;
}

// Backend validation errors arrive as an array. This reads the common shapes:
//   [{ email: "Email is invalid" }]  or  [{ field: "email", message: "..." }]
export function getFieldErrors(error) {
  const list = error?.response?.data?.errors;
  const result = {};
  if (!Array.isArray(list)) return result;

  list.forEach((item) => {
    if (!item || typeof item !== "object") return;
    const key = item.field || item.path || item.param;
    const message = item.message || item.msg;
    if (key && typeof message === "string") {
      result[key] = message;
      return;
    }
    Object.entries(item).forEach(([name, value]) => {
      if (typeof value === "string") result[name] = value;
    });
  });
  return result;
}

// Puts backend validation errors under the matching form fields
export function applyServerErrors(error, setError) {
  Object.entries(getFieldErrors(error)).forEach(([name, message]) => {
    setError(name, { type: "server", message });
  });
}
