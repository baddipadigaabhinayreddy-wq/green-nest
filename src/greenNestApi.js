export async function getState() {
  const response = await fetch('/api/state')
  if (!response.ok) throw new Error('Could not connect to the GreenNest database.')
  return response.json()
}

export async function sendAction(type, payload) {
  const response = await fetch('/api/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, payload }),
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Could not save this change.')
  return result
}
