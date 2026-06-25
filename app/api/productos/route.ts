import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB as string;
const COLLECTION = "productos";

// ─────────────────────────────────────────
// GET /api/productos  → lista todos los productos
// ─────────────────────────────────────────
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const productos = await db.collection(COLLECTION).find({}).toArray();

    return NextResponse.json(productos, { status: 200 });
  } catch (error) {
    console.error("[GET /api/productos]", error);
    return NextResponse.json(
      { error: "Error al obtener los productos." },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────
// POST /api/productos  → crea un nuevo producto
// Body: { nombre: string; precio: number }
// ─────────────────────────────────────────
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nombre, precio } = body as { nombre: string; precio: number };

    if (!nombre || precio === undefined) {
      return NextResponse.json(
        { error: 'Los campos "nombre" y "precio" son obligatorios.' },
        { status: 400 }
      );
    }

    const nuevoProducto = { nombre, precio };

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const result = await db.collection(COLLECTION).insertOne(nuevoProducto);

    return NextResponse.json(
      { _id: result.insertedId, ...nuevoProducto },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/productos]", error);
    return NextResponse.json(
      { error: "Error al crear el producto." },
      { status: 500 }
    );
  }
}
