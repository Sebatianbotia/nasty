import { NextResponse } from "next/server";
import { ObjectId, Document } from "mongodb";
import clientPromise from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB as string;
const COLLECTION = "mesas";

// Tipo que representa un producto dentro de la mesa
interface ProductoAgregado {
  idProducto: string;
  nombre: string;
  precio: number;
  cantidad?: number;
}

// Tipo que representa el documento completo de una mesa
interface Mesa {
  _id?: ObjectId;
  productosAgregados: ProductoAgregado[];
  total: number;
  nombre?: string;
  estado?: string;
}
// Helper para convertir el id string a ObjectId con validación
function parseObjectId(id: string): ObjectId | null {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

// ─────────────────────────────────────────
// GET /api/mesas/[id]
// Devuelve el documento completo de la mesa.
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
    const mesa = await db.collection<Mesa>(COLLECTION).findOne({ _id: objectId });

    if (!mesa) {
      return NextResponse.json(
        { error: "Mesa no encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json(mesa, { status: 200 });
  } catch (error) {
    console.error("[GET /api/mesas/[id]]", error);
    return NextResponse.json(
      { error: "Error al obtener la mesa." },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────
// POST /api/mesas/[id]
// Agrega un producto a la mesa e incrementa el total.
// Body: { idProducto: string; nombre: string; precio: number }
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
    const { idProducto, nombre, precio } = body as ProductoAgregado;

    if (!idProducto || !nombre || precio === undefined) {
      return NextResponse.json(
        {
          error:
            'Los campos "idProducto", "nombre" y "precio" son obligatorios.',
        },
        { status: 400 }
      );
    }

    const productoAgregado: ProductoAgregado = { idProducto, nombre, precio };

    const client = await clientPromise;
    const db = client.db(DB_NAME);

    // Intentar incrementar la cantidad si el producto ya existe
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let result = await db.collection(COLLECTION).updateOne(
      { _id: objectId, "productosAgregados.idProducto": idProducto },
      {
        $inc: { "productosAgregados.$.cantidad": 1, total: precio } as any,
      }
    );

    // Si matchedCount es 0, significa que la mesa existe pero el producto no estaba agregado,
    // o que la mesa no existe. Hacemos updateOne sin el filtro del array.
    if (result.matchedCount === 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      result = await db.collection(COLLECTION).updateOne(
        { _id: objectId },
        {
          $push: { productosAgregados: { ...productoAgregado, cantidad: 1 } } as any,
          $inc: { total: precio },
        }
      );

      if (result.matchedCount === 0) {
        return NextResponse.json(
          { error: "Mesa no encontrada." },
          { status: 404 }
        );
      }
    }

    return NextResponse.json(
      { message: "Producto agregado correctamente.", productoAgregado },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/mesas/[id]]", error);
    return NextResponse.json(
      { error: "Error al agregar el producto a la mesa." },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────
// DELETE /api/mesas/[id]
// Elimina completamente la mesa sin mandarla al historial (Cancelar Mesa)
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

    const result = await db.collection(COLLECTION).deleteOne({ _id: objectId });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Mesa no encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Mesa cancelada correctamente." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/mesas/[id]]", error);
    return NextResponse.json(
      { error: "Error al cancelar la mesa." },
      { status: 500 }
    );
  }
}
