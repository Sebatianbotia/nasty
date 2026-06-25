import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB as string;
const COLLECTION = "mesas";

// ─────────────────────────────────────────
// GET /api/mesas
// Devuelve SOLO las mesas con estado "abierta".
// Proyecta únicamente: _id, nombre, horaApertura.
// ─────────────────────────────────────────
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(DB_NAME);

    const mesas = await db
      .collection(COLLECTION)
      .find(
        { estado: "abierta" },
        { projection: { _id: 1, nombre: 1, horaApertura: 1 } }
      )
      .toArray();

    return NextResponse.json(mesas, { status: 200 });
  } catch (error) {
    console.error("[GET /api/mesas]", error);
    return NextResponse.json(
      { error: "Error al obtener las mesas." },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────
// POST /api/mesas
// Crea una nueva mesa en estado "abierta".
// Body: { nombre: string }
// ─────────────────────────────────────────
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nombre } = body as { nombre: string };

    if (!nombre) {
      return NextResponse.json(
        { error: 'El campo "nombre" es obligatorio.' },
        { status: 400 }
      );
    }

    const nuevaMesa = {
      nombre,
      estado: "abierta" as const,
      horaApertura: new Date(),
      horaCierre: null,
      productosAgregados: [],
      total: 0,
    };

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const result = await db.collection(COLLECTION).insertOne(nuevaMesa);

    return NextResponse.json(
      { _id: result.insertedId, ...nuevaMesa },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/mesas]", error);
    return NextResponse.json(
      { error: "Error al crear la mesa." },
      { status: 500 }
    );
  }
}
