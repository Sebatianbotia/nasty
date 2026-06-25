import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB as string;
const COLLECTION = "productos";

// Helper para convertir el id string a ObjectId con validación
function parseObjectId(id: string): ObjectId | null {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

// ─────────────────────────────────────────
// PUT /api/productos/[id]
// Actualiza nombre y/o precio de un producto.
// Body: { nombre?: string; precio?: number }
// ─────────────────────────────────────────
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const objectId = parseObjectId(id);

    if (!objectId) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const body = await request.json();
    const { nombre, precio } = body as { nombre?: string; precio?: number };

    if (nombre === undefined && precio === undefined) {
      return NextResponse.json(
        { error: 'Se requiere al menos "nombre" o "precio" para actualizar.' },
        { status: 400 }
      );
    }

    const campos: Record<string, unknown> = {};
    if (nombre !== undefined) campos.nombre = nombre;
    if (precio !== undefined) campos.precio = precio;

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const result = await db
      .collection(COLLECTION)
      .updateOne({ _id: objectId }, { $set: campos });

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Producto actualizado correctamente." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[PUT /api/productos/[id]]", error);
    return NextResponse.json(
      { error: "Error al actualizar el producto." },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────
// DELETE /api/productos/[id]
// Elimina físicamente el producto de la colección.
// ─────────────────────────────────────────
export async function DELETE(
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

    const result = await db
      .collection(COLLECTION)
      .deleteOne({ _id: objectId });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Producto eliminado correctamente." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/productos/[id]]", error);
    return NextResponse.json(
      { error: "Error al eliminar el producto." },
      { status: 500 }
    );
  }
}
