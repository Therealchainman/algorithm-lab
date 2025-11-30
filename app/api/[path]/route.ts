import { NextResponse } from "next/server";
import { getMarkdown } from "@/lib/github";

type Params = {
  params: { path: string };
};

export async function GET(_req: Request, { params }: Params) {
  try {
    const markdown = await getMarkdown(params.path);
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
