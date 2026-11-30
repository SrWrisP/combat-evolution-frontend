import { API_URL } from "./api";

export interface WompiCheckoutInit {
  public_key: string;
  referencia: string;
  monto_centavos: number;
  moneda: string;
  firma_integridad: string;
  redirect_url: string;
  customer_email: string;
  customer_full_name: string;
  checkout_url: string;
}

export interface PagoVerificacion {
  pedido_id: string;
  estado_pedido: string;
  estado_pago: string;
  referencia: string;
  wompi_transaccion_id: string | null;
  metodo_pago: string | null;
  total: number | string;
}

export class WompiError extends Error {
  status?: number;
  detail?: string;

  constructor(message: string, status?: number, detail?: string) {
    super(message);
    this.name = "WompiError";
    this.status = status;
    this.detail = detail;
  }
}

export async function iniciarPagoWompi(
  pedidoId: string,
  token: string
): Promise<WompiCheckoutInit> {
  const res = await fetch(`${API_URL}/pagos/wompi/iniciar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ pedido_id: pedidoId }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const detailMsg =
      data && typeof data === "object" && "detail" in data && typeof data.detail === "string"
        ? data.detail
        : `Error al iniciar el pago con Wompi (HTTP ${res.status}).`;

    throw new WompiError(detailMsg, res.status, detailMsg);
  }

  return res.json();
}

export function redirigirACheckoutWompi(data: WompiCheckoutInit): void {
  const url = new URL(data.checkout_url);
  url.searchParams.set("public-key", data.public_key);
  url.searchParams.set("currency", data.moneda);
  url.searchParams.set("amount-in-cents", String(data.monto_centavos));
  url.searchParams.set("reference", data.referencia);
  url.searchParams.set("signature:integrity", data.firma_integridad);
  url.searchParams.set("redirect-url", data.redirect_url);
  url.searchParams.set("customer-data:email", data.customer_email);
  url.searchParams.set("customer-data:full-name", data.customer_full_name);

  window.location.href = url.toString();
}
