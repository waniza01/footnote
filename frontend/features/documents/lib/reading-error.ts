export class ReadingError extends Error {
  name = "ReadingError";
}

export function describeReadingError(error: unknown): string {
  if (error instanceof ReadingError) return error.message;
  console.warn(error);
  return "This file couldn't be read. It may be damaged. Please try another one.";
}
