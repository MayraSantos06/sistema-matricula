const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:60400/api'

export async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const payload = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new Error(payload?.erro || payload?.detail || payload?.message || payload?.title || 'Não foi possível concluir a solicitação.')
  return payload
}
