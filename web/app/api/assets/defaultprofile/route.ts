import { readFile } from "node:fs/promises"
import path from "node:path"

export async function GET() {
  const filePath = path.join(process.cwd(), "..", "assets", "defaultprofile.png")
  const file = await readFile(filePath)
  return new Response(new Uint8Array(file), {
    headers: { "Content-Type": "image/png" },
  })
}
