import { listMarkdownFiles } from "@/lib/github";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const markdownFiles = await listMarkdownFiles();
    console.log("the number of markdown files: ", markdownFiles.length);
    return NextResponse.json(markdownFiles);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch markdown files from GitHub" },
      { status: 500 }
    );
  }
}