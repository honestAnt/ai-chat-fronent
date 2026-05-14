import JSONBig from 'json-bigint'

const BASE_URL = '/abioclaw/v1'

const headers = {
  'Content-Type': 'application/json',
  'X-Tenant-Id': '1',
}

const JSONBigInt = JSONBig({ storeAsString: true })

async function parseResponse(response: Response) {
  const text = await response.text()
  try {
    // Use json-bigint to parse, preserving large numbers
    const json = JSONBigInt.parse(text)
    return json
  } catch {
    return text
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  // Don't use URLSearchParams to avoid encoding issues
  const url = `${BASE_URL}${path}`
  const res = await fetch(url, {
    method: 'GET',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse(res)
  // Handle wrapped response { code, data, message }
  if (json && json.data !== undefined) {
    return json.data
  }
  return json
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse(res)
  // Handle wrapped response { code, data, message }
  if (json && json.data !== undefined) {
    return json.data
  }
  return json
}

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'DELETE',
    headers,
  })
  if (!res.ok) throw new Error(`API Error: ${res.status}`)
  const json = await parseResponse(res)
  // Handle wrapped response { code, data, message }
  if (json && json.data !== undefined) {
    return json.data
  }
  return json
}