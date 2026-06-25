import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB as string;
const HISTORIAL_COLLECTION = "historial_mesas";

function parseObjectId(id: string): ObjectId | null {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

// ─────────────────────────────────────────
// GET /api/historial/[id]
// Retorna los detalles de una mesa cerrada guardada en el historial
// ─────────────────────────────────────────
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const objectId = parseObjectId(id);

    if (!objectId) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const mesa = await db.collection(HISTORIAL_COLLECTION).findOne({ _id: objectId });

    if (!mesa) {
      return NextResponse.json(
        { error: "Registro de historial no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json(mesa, { status: 200 });
  } catch (error) {
    console.error("[GET /api/historial/[id]]", error);
    return NextResponse.json(
      { error: "Error al obtener detalles del historial." },
      { status: 500 }
    );
  }
}
