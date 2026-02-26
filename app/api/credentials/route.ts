import { NextResponse } from "next/server";
import { MOCK_CREDENTIALS } from "@/lib/mock-data";

export async function GET() {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 600));
    return NextResponse.json(MOCK_CREDENTIALS);
}
