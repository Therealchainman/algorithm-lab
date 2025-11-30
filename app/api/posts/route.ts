import { NextResponse } from "next/server";
import { listPosts } from "@/lib/github";

export async function GET() {
  try {
    const posts = await listPosts();
    console.log("the number of posts: ", posts.length);
    return NextResponse.json(posts);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch posts from GitHub" },
      { status: 500 }
    );
  }
}