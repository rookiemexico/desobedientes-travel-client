"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface WhatsAppButtonProps {
  message?: string
  className?: string
  children: ReactNode
}

export function WhatsAppButton({
  message = process.env.NEXT_PUBLIC_WHATSAPP_PREFILL || "Hola, quiero cotizar mi viaje.",
  className,
  children,
}: WhatsAppButtonProps) {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+5215555555555"

  const handleClick = () => {
    // Normalize phone number to E.164 format
    const normalizedNumber = whatsappNumber.replace(/[^\d+]/g, "")
    const encodedMessage = encodeURIComponent(message)
    const whatsappUrl = `https://wa.me/${normalizedNumber}?text=${encodedMessage}`

    window.open(whatsappUrl, "_blank", "noopener,noreferrer")
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        "inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      type="button"
    >
      {children}
    </button>
  )
}
