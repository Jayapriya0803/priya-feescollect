/** Reads a JSON or classic HTML form body, so auth works even where page scripts fail. */
export async function readBody(req: Request): Promise<{ data: Record<string, string>; isForm: boolean }> {
  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) return { data: await req.json().catch(() => ({})), isForm: false };
  const fd = await req.formData().catch(() => null);
  const data: Record<string, string> = {};
  fd?.forEach((v, k) => { if (typeof v === "string") data[k] = v; });
  return { data, isForm: true };
}

/** For form posts: redirect (303) to a page; errors go back as ?e= message. */
export function formRedirect(req: Request, path: string, error?: string) {
  const url = new URL(path, req.url);
  if (error) url.searchParams.set("e", error);
  return new Response(null, { status: 303, headers: { Location: url.pathname + url.search } });
}
