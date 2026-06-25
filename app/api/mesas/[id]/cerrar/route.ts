import { NextResponse } from "next/server";
import { ObjectId, WithId, Document } from "mongodb";
import clientPromise from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB as string;
const MESAS_COLLECTION = "mesas";
const HISTORIAL_COLLECTION = "historial_mesas";

// Helper para convertir el id string a ObjectId con validación
function parseObjectId(id: string): ObjectId | null {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

// ─────────────────────────────────────────
// POST /api/mesas/[id]/cerrar
// 1. Busca la mesa por id.
// 2. Modifica su estado a "cerrada" y añade horaCierre.
// 3. Inserta el documento modificado en "historial_mesas".
// 4. Elimina el documento original de "mesas".
// ─────────────────────────────────────────
export async function POST(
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

    // 1. Busca el documento completo de la mesa
    const mesa: WithId<Document> | null = await db
      .collection(MESAS_COLLECTION)
      .findOne({ _id: objectId });

    if (!mesa) {
      return NextResponse.json(
        { error: "Mesa no encontrada." },
        { status: 404 }
      );
    }

    // 2. Construye el documento de historial con los cambios de cierre
    const mesaCerrada = {
      ...mesa,
      estado: "cerrada",
      horaCierre: new Date(),
    };

    // 3. Inserta en la colección de historial
    await db.collection(HISTORIAL_COLLECTION).insertOne(mesaCerrada);

    // 4. Elimina el documento original de la colección activa
    await db.collection(MESAS_COLLECTION).deleteOne({ _id: objectId });

    return NextResponse.json(
      {
        message: `Mesa "${mesa.nombre}" cerrada correctamente y enviada al historial.`,
        historial: mesaCerrada,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/mesas/[id]/cerrar]", error);
    return NextResponse.json(
      { error: "Error al cerrar la mesa." },
      { status: 500 }
    );
  }
}
