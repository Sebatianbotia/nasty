import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

const DB_NAME = process.env.MONGODB_DB as string;
const COLLECTION = "historial_mesas";
const LIMIT = 10;

// ─────────────────────────────────────────
// GET /api/historial?page=N
// Devuelve el historial de mesas cerradas paginado de 10 en 10.
// Respuesta: { data, metadata: { totalRegistros, paginaActual, totalPaginas } }
// ─────────────────────────────────────────
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const search = searchParams.get("search") || "";
    const start = searchParams.get("start") || "";
    const end = searchParams.get("end") || "";
    
    const skip = (page - 1) * LIMIT;

    const client = await clientPromise;
    const db = client.db(DB_NAME);
    const col = db.collection(COLLECTION);

    // Construir query dinámica
    const query: Record<string, any> = {};

    if (search) {
      query.nombre = { $regex: search, $options: "i" };
    }

    if (start || end) {
      query.horaCierre = {};
      if (start) {
        query.horaCierre.$gte = new Date(`${start}T00:00:00.000Z`);
      }
      if (end) {
        query.horaCierre.$lte = new Date(`${end}T23:59:59.999Z`);
      }
    }

    const [data, totalRegistros] = await Promise.all([
      col
        .find(
          query,
          { projection: { _id: 1, nombre: 1, horaCierre: 1, total: 1 } }
        )
        .sort({ horaCierre: -1 })
        .skip(skip)
        .limit(LIMIT)
        .toArray(),
      col.countDocuments(query),
    ]);

    const totalPaginas = Math.ceil(totalRegistros / LIMIT);

    return NextResponse.json(
      {
        data,
        metadata: {
          totalRegistros,
          paginaActual: page,
          totalPaginas,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/historial]", error);
    return NextResponse.json(
      { error: "Error al obtener el historial." },
      { status: 500 }
    );
  }
}
