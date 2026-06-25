import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB as string;
const COLLECTION = "mesas";

// Helper para convertir el id string a ObjectId con validación
function parseObjectId(id: string): ObjectId | null {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

// ─────────────────────────────────────────
// POST /api/mesas/[id]/restar
// Resta una unidad de un producto agregado a la mesa.
// Si la cantidad llega a 0, elimina el producto del arreglo.
// Body: { idProducto: string; precio: number }
// ─────────────────────────────────────────
export async function POST(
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
    const { idProducto, precio } = body;

    if (!idProducto || precio === undefined) {
      return NextResponse.json(
        { error: 'Los campos "idProducto" y "precio" son obligatorios.' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // 1. Restamos la cantidad y el precio usando findOneAndUpdate para obtener el documento resultante
    const result = await db.collection(COLLECTION).findOneAndUpdate(
      { _id: objectId, "productosAgregados.idProducto": idProducto },
      { $inc: { "productosAgregados.$.cantidad": -1, total: -precio } as any },
      { returnDocument: "after" }
    );

    if (!result) {
      return NextResponse.json(
        { error: "Mesa o producto no encontrado." },
        { status: 404 }
      );
    }

    // 2. Verificamos si la cantidad llegó a 0 para eliminar (pull) el producto del array
    const productos = result.productosAgregados || [];
    const productoActualizado = productos.find((p: any) => p.idProducto === idProducto);

    if (productoActualizado && productoActualizado.cantidad <= 0) {
      await db.collection(COLLECTION).updateOne(
        { _id: objectId },
        { $pull: { productosAgregados: { idProducto } } as any }
      );
    }

    return NextResponse.json(
      { message: "Unidad restada correctamente." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/mesas/[id]/restar]", error);
    return NextResponse.json(
      { error: "Error al restar el producto de la mesa." },
      { status: 500 }
    );
  }
}
