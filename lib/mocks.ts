import type { SearchRequest, SearchResponse, CheckoutRequest, CheckoutResponse, OrderResponse } from "./api"

export function mockSearchResponse(searchData: SearchRequest | { searchId: string }): SearchResponse {
  const searchId = "searchId" in searchData ? searchData.searchId : `srch_${Date.now()}`

  return {
    searchId,
    flex_dates: {
      "2025-11-08": 38200,
      "2025-11-09": 37800,
      "2025-11-10": 38500,
      "2025-11-11": 39200,
      "2025-11-12": 40100,
    },
    options: [
      {
        id: "opt_A",
        tipo: "A",
        titulo: "Eficiente",
        vuelo: {
          aerolinea: "IB",
          salida_local: "10:25",
          llegada_local: "05:50+1",
          escalas: 0,
          maletas: "1 mano + 1 documentada",
          politicas: "Cambios con cargo",
        },
        hotel: {
          nombre: "Hotel Centro Madrid",
          zona: "Centro Histórico",
          regimen: "Solo alojamiento",
          politicas: "Cancelación 72h",
        },
        precio_total: 38500,
        moneda: "MXN",
        etiquetas: ["Reembolsable parcial"],
      },
      {
        id: "opt_B",
        tipo: "B",
        titulo: "Confort",
        vuelo: {
          aerolinea: "AM",
          salida_local: "14:15",
          llegada_local: "08:30+1",
          escalas: 0,
          maletas: "1 mano + 2 documentadas",
          politicas: "Cambios permitidos",
        },
        hotel: {
          nombre: "Hotel Boutique Salamanca",
          zona: "Salamanca",
          regimen: "Desayuno incluido",
          politicas: "Cancelación 48h",
        },
        precio_total: 45200,
        moneda: "MXN",
        etiquetas: ["Totalmente reembolsable", "Asientos preferenciales"],
      },
      {
        id: "opt_C",
        tipo: "C",
        titulo: "Flexible",
        vuelo: {
          aerolinea: "LH",
          salida_local: "08:45",
          llegada_local: "14:20+1",
          escalas: 1,
          maletas: "1 mano + 2 documentadas",
          politicas: "Cambios sin cargo",
        },
        hotel: {
          nombre: "Gran Hotel Lujo",
          zona: "Paseo de la Castellana",
          regimen: "Media pensión",
          politicas: "Cancelación 24h",
        },
        precio_total: 52800,
        moneda: "MXN",
        etiquetas: ["Totalmente flexible", "Business lounge", "Upgrade gratuito"],
      },
    ],
  }
}

export function mockCheckoutResponse(checkoutData: CheckoutRequest): CheckoutResponse {
  return {
    payment_url: `https://checkout.stripe.com/pay/cs_test_${Date.now()}`,
    orderId: `ord_${Date.now()}`,
  }
}

export function mockOrderResponse(orderId: string): OrderResponse {
  // Simulate different order states based on orderId
  const timestamp = Number.parseInt(orderId.replace("ord_", ""))
  const now = Date.now()
  const elapsed = now - timestamp

  if (elapsed < 10000) {
    // First 10 seconds - processing
    return {
      orderId,
      status: "pagado_en_proceso",
    }
  } else if (elapsed < 60000) {
    // After 10 seconds - confirmed
    return {
      orderId,
      status: "emitido_confirmado",
      pnr: "ABC123",
      tickets: [
        { numero: "123-4567890123", pasajero: "Juan Pérez" },
        { numero: "123-4567890124", pasajero: "María García" },
      ],
      hotel_localizador: "HX-7788",
      pdf_url: `https://cdn.desobedientes.com/paquetes/${orderId}.pdf`,
    }
  } else {
    // Simulate occasional failures for testing
    return {
      orderId,
      status: "fallido",
    }
  }
}
