type ApiErrorShape = {
  code?: string;
  longMessage?: string;
  message?: string;
  errors?: { code?: string; longMessage?: string; message?: string }[];
};

/** The Clerk error code, from either an API response error or a ClerkError. */
export function errorCode(err: unknown): string | undefined {
  const e = err as ApiErrorShape | null;
  return e?.errors?.[0]?.code ?? e?.code;
}

/** A sentence we can show a parent. Falls back to a generic line. */
export function errorText(err: unknown): string {
  const e = err as ApiErrorShape | null;
  const first = e?.errors?.[0];
  return (
    first?.longMessage ??
    first?.message ??
    e?.longMessage ??
    "Something went wrong. Try again in a minute."
  );
}
