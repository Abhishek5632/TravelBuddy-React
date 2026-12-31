export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

  // session khatam: logout karke login dikhao
  if (token && (res.status === 401 || res.status === 403)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

export const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
