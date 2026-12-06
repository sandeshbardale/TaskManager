/**
 * Convert an Axios / FastAPI error into a clean, user-friendly message.
 */
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;

  if (!error.response) {
    if (error.request || error.code === "ERR_NETWORK" || error.message === "Network Error") {
      return "Cannot reach the server. Please try again.";
    }
    return typeof error.message === "string" && error.message ? error.message : fallback;
  }

  const { status, data } = error.response;
  const detail = data?.detail;

  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const messages = detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item.msg === "string") {
          const field = Array.isArray(item.loc)
            ? item.loc.filter((part) => part !== "body").join(".")
            : "";
          return field ? `${field}: ${item.msg}` : item.msg;
        }
        return null;
      })
      .filter(Boolean);

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  if (status === 401) return "Incorrect email or password.";
  if (status === 404) return "The requested item was not found.";
  if (status === 409) return "This item already exists.";
  if (status >= 500) return "Server error. Please try again later.";

  return fallback;
}
