import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("media");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Aucun fichier media n'a ete envoye." },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const sessionId = randomUUID();
    const extension = file.name.split(".").pop() || "webm";
    const uploadsDir = join(process.cwd(), "uploads", "coach-sessions");

    await mkdir(uploadsDir, { recursive: true });

    const fileName = `${sessionId}.${extension}`;
    const filePath = join(uploadsDir, fileName);

    await writeFile(filePath, buffer);

    return NextResponse.json({
      sessionId,
      fileName,
      fileSize: file.size,
      mimeType: file.type,
      storedAt: filePath,
    });
  } catch {
    return NextResponse.json(
      { error: "Le serveur n'a pas pu stocker le media." },
      { status: 500 },
    );
  }
}
