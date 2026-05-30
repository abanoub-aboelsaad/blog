import { readFile } from "node:fs/promises"
import path from "node:path"

export async function GET() {
  const filePath = path.join(process.cwd(), "..", "assets", "no-results.svg")
  const file = await readFile(filePath, "utf-8")
  return new Response(file, {
    headers: { "Content-Type": "image/svg+xml" },
  })
}
