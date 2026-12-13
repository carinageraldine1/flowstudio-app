export function isUserLoggedIn() {
  try {
    const raw = localStorage.getItem("flow_user");
    const parsed = raw ? JSON.parse(raw) : null;
    return Boolean(parsed?.isLoggedIn);
  } catch {
    return false;
  }
}

export function goToStudioOrLogin(navigate) {
  if (isUserLoggedIn()) {
    navigate("/upload");
  } else {
    navigate("/login", { state: { redirectTo: "/upload" } });
  }
}