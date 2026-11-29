import { NextRequest, NextResponse } from "next/server";
import { signOrderDownloadToken } from "@/lib/doc-generator";
import { getClientPortalRecords } from "@/lib/lead-store";
import { getAuthenticatedSession } from "@/lib/security";

export async function GET(req: NextRequest) {
  const session = getAuthenticatedSession(req);
  if (!session || session.role !== "client" || !session.clientEmail) {
    return NextResponse.json(
      { error: "Please sign in with a Client Portal account." },
      { status: 401 }
    );
  }

  const { orders, appointments } = await getClientPortalRecords(
    session.clientEmail
  );

  const sanitizedOrders = orders.map((o) => ({
    id: o.id,
    createdAt: o.createdAt,
    serviceId: o.serviceId,
    serviceName: o.serviceName,
    category: o.category,
    totalPrice: o.totalPrice,
    addOns: o.addOns,
    status: o.status,
    documentTitle: o.documentTitle,
    accessToken: signOrderDownloadToken(o.id),
  }));

  return NextResponse.json({
    displayName: session.name,
    clientEmail: session.clientEmail,
    orders: sanitizedOrders,
    appointments,
  });
}
