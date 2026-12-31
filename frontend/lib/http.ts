const CONNECTION_PROBLEM = "The answer couldn't be loaded. Check your connection and try again.";

export class RequestError extends Error {
  name = "RequestError";
}

export async function postJson<T>(url: string, body: unknown, signal: AbortSignal): Promise<T> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    const data = await response.json();
    if (!response.ok) throw new RequestError(data.message ?? CONNECTION_PROBLEM);
    return data;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(CONNECTION_PROBLEM, { cause: error });
  }
}
