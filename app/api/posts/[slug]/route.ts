// src/app/api/posts/[slug]/route.ts
import { NextResponse } from "next/server";
import { getPost } from "@/lib/github";

type Params = {
  params: { slug: string };
};

export async function GET(_req: Request, { params }: Params) {
  try {
    const post = await getPost(params.slug);
    if (!post) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(post);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch post from GitHub" },
      { status: 500 }
    );
  }
}
