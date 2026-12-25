const requests = new Map<string, Promise<unknown>>()

export function loadJson<T>(url: string): Promise<T> {
  const pending = requests.get(url) as Promise<T> | undefined
  if (pending) return pending

  const request = fetch(url).then((response) => {
    if (!response.ok) throw new Error(`Request for ${url} failed with status ${response.status}`)
    return response.json() as Promise<T>
  })
  requests.set(url, request)
  request.catch(() => requests.delete(url))
  return request
}
