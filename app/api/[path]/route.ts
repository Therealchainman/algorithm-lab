import { NextResponse } from "next/server";
import { getMarkdown } from "@/lib/github";

type Params = {
  params: Promise<{ path: string }>;
};

export async function GET(_req: Request, { params }: Params) {
  try {
    const { path } = await params;
    const markdown = await getMarkdown(path);
    if (!markdown) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(markdown);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch markdown from GitHub" },
      { status: 500 }
    );
  }
}
