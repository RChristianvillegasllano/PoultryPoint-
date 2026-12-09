export const minimumLoadingMs = 650

export async function withMinimumDuration<T>(request: () => Promise<T>): Promise<T> {
  const visible = new Promise<void>((resolve) => window.setTimeout(resolve, minimumLoadingMs))
  try {
    return await request()
  } finally {
    await visible
  }
}
