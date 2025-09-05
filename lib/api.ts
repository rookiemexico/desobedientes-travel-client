"use client"

import { useQuery, useMutation } from "@tanstack/react-query"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001"
const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === "true"

// Types
export interface SearchRequest {
  origen: string
  destino: string
  fecha_ida: string
  fecha_vuelta: string
  flexible: boolean
  adultos: number
  menores: number
  edades_menores?: number[]
  presupuesto: number
  moneda: string
  equipaje: string
  preferencias?: string
  notas?: string
  mode: "cliente" | "house"
}

export interface FlightInfo {
  aerolinea: string
  salida_local: string
  llegada_local: string
  escalas: number
  maletas: string
  politicas: string
}

export interface HotelInfo {
  nombre: string
  zona: string
  regimen: string
  politicas: string
}

export interface TravelOption {
  id: string
  tipo: "A" | "B" | "C"
  titulo: string
  vuelo: FlightInfo
  hotel: HotelInfo
  precio_total: number
  moneda: string
  etiquetas: string[]
}

export interface SearchResponse {
  searchId: string
  flex_dates?: Record<string, number>
  options: TravelOption[]
}

export interface CheckoutRequest {
  searchId: string
  optionId: string
  contacto: {
    nombre: string
    email: string
    whatsapp: string
  }
}

export interface CheckoutResponse {
  payment_url: string
  orderId: string
}

export interface OrderResponse {
  orderId: string
  status: "pagado_en_proceso" | "emitido_confirmado" | "fallido"
  pnr?: string
  tickets?: Array<{ numero: string; pasajero: string }>
  hotel_localizador?: string
  pdf_url?: string
}

// API functions with retry logic
async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

// Search travel options
export function useSearchTravel() {
  return useMutation<SearchResponse, Error, SearchRequest>({
    mutationFn: async (searchData) => {
      if (MOCK_MODE) {
        const { mockSearchResponse } = await import("./mocks")
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1500))
        return mockSearchResponse(searchData)
      }

      return apiRequest<SearchResponse>("/search", {
        method: "POST",
        body: JSON.stringify(searchData),
      })
    },
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  })
}

// Get search results
export function useSearchResults(searchId: string | null) {
  return useQuery<SearchResponse, Error>({
    queryKey: ["search-results", searchId],
    queryFn: async () => {
      if (!searchId) throw new Error("Search ID is required")

      if (MOCK_MODE) {
        const { mockSearchResponse } = await import("./mocks")
        return mockSearchResponse({ searchId } as any)
      }

      return apiRequest<SearchResponse>(`/search?id=${searchId}`)
    },
    enabled: !!searchId,
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Checkout
export function useCheckout() {
  return useMutation<CheckoutResponse, Error, CheckoutRequest>({
    mutationFn: async (checkoutData) => {
      if (MOCK_MODE) {
        const { mockCheckoutResponse } = await import("./mocks")
        await new Promise((resolve) => setTimeout(resolve, 1000))
        return mockCheckoutResponse(checkoutData)
      }

      return apiRequest<CheckoutResponse>("/checkout", {
        method: "POST",
        body: JSON.stringify(checkoutData),
      })
    },
    retry: 1,
  })
}

// Get order details
export function useOrder(orderId: string | null) {
  return useQuery<OrderResponse, Error>({
    queryKey: ["order", orderId],
    queryFn: async () => {
      if (!orderId) throw new Error("Order ID is required")

      if (MOCK_MODE) {
        const { mockOrderResponse } = await import("./mocks")
        return mockOrderResponse(orderId)
      }

      return apiRequest<OrderResponse>(`/order/${orderId}`)
    },
    enabled: !!orderId,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchInterval: (data) => {
      // Refetch every 5 seconds if order is still processing
      return data?.status === "pagado_en_proceso" ? 5000 : false
    },
  })
}

// Create alert
export function useCreateAlert() {
  return useMutation<{ success: boolean }, Error, any>({
    mutationFn: async (alertData) => {
      if (MOCK_MODE) {
        await new Promise((resolve) => setTimeout(resolve, 1000))
        return { success: true }
      }

      return apiRequest<{ success: boolean }>("/alerts", {
        method: "POST",
        body: JSON.stringify(alertData),
      })
    },
    retry: 1,
  })
}
