import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RevalidateBody = {
  paths?: unknown;
  tags?: unknown;
};

/**
 * Tags ISR que define lib/wordpress.ts:
 * "posts", "post-{slug}", "categories", "salas", "sala-{slug}",
 * "coaches", "coach-{slug}"
 */
const asStringList = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0
      )
    : [];

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-revalidate-secret");
  if (
    !process.env.REVALIDATE_SECRET ||
    secret !== process.env.REVALIDATE_SECRET
  ) {
    return NextResponse.json(
      { ok: false, error: "unauthorized" },
      { status: 401 }
    );
  }

  let body: RevalidateBody = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_json" },
      { status: 400 }
    );
  }

  const paths = asStringList(body.paths);
  const tags = asStringList(body.tags);

  if (paths.length === 0 && tags.length === 0) {
    return NextResponse.json(
      { ok: false, error: "no_paths_or_tags" },
      { status: 400 }
    );
  }

  const revalidated: string[] = [];
  const revalidatedTags: string[] = [];

  for (const path of paths) {
    try {
      revalidatePath(path);
      revalidated.push(path);
    } catch {
      // continuar con los demás
    }
  }

  for (const tag of tags) {
    try {
      revalidateTag(tag);
      revalidatedTags.push(tag);
    } catch {
      // continuar con los demás
    }
  }

  return NextResponse.json({ ok: true, revalidated, tags: revalidatedTags });
}
