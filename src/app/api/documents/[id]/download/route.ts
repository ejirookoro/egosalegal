import { NextRequest, NextResponse } from "next/server";
import {
  renderPrintableHtml,
  renderWordDocBuffer,
  verifyOrderDownloadToken,
} from "@/lib/doc-generator";
import { getDocumentOrderById } from "@/lib/lead-store";
import { isAdminAuthorized } from "@/lib/security";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const token = req.nextUrl.searchParams.get("token") || "";
  const format = req.nextUrl.searchParams.get("format") || "html";

  const authorized =
    isAdminAuthorized(req) || verifyOrderDownloadToken(id, token);
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const order = await getDocumentOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Document order not found." }, { status: 404 });
  }

  const slug = order.serviceId.replace(/[^a-z0-9-]/gi, "-");

  if (format === "doc" || format === "docx") {
    const buffer = renderWordDocBuffer(order);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/msword; charset=utf-8",
        "Content-Disposition": `attachment; filename="EgosaLegal-${slug}-${order.id}.doc"`,
      },
    });
  }

  const wordUrl = `/api/documents/${order.id}/download?format=doc&token=${encodeURIComponent(
    token
  )}`;
  const html = renderPrintableHtml(order, wordUrl);
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
