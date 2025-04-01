import { NextRequest, NextResponse } from "next/server";
import Airtable from "airtable";

/**
 * A single route that updates any table and any fields in Airtable.
 * 
 * Request body shape:
 * {
 *   "tableName": "teachers",
 *   "recordId": "recXYZ123",
 *   "fields": {
 *     // e.g. "flduN6dwwN5s8ClIX": "Module 3"
 *   }
 * }
 */
export async function POST(req: NextRequest) {
  try {
    const { tableName, recordId, fields } = await req.json();

    // Validate basic input
    if (!tableName || !recordId || !fields || typeof fields !== "object") {
      return NextResponse.json(
        { error: "Missing or invalid tableName, recordId, or fields" },
        { status: 400 }
      );
    }

    const apiKey = process.env.AIRTABLE_API_KEY;
    const baseId = process.env.AIRTABLE_BASE_ID;

    if (!apiKey || !baseId) {
      return NextResponse.json(
        { error: "Missing Airtable credentials" },
        { status: 500 }
      );
    }

    const base = new Airtable({ apiKey }).base(baseId);

    const [updatedRecord] = await base(tableName).update([
      {
        id: recordId,
        fields,
      },
    ]);

    return NextResponse.json({
      updated: updatedRecord._rawJson,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tableName = searchParams.get("tableName");
  const recordId = searchParams.get("recordId");

  if (!tableName || !recordId) {
    return NextResponse.json(
      { error: "Missing tableName or recordId" },
      { status: 400 }
    );
  }

  const apiKey = process.env.AIRTABLE_API_KEY;
  const baseId = process.env.AIRTABLE_BASE_ID;

  if (!apiKey || !baseId) {
    return NextResponse.json({ error: "Missing Airtable credentials" }, { status: 500 });
  }

  const base = new Airtable({ apiKey }).base(baseId);

  try {
    const record = await base(tableName).find(recordId);
    return NextResponse.json(record._rawJson);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
