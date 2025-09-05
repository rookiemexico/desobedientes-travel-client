import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import timezone from "dayjs/plugin/timezone"
import "dayjs/locale/es"

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.locale("es")

export function formatCurrency(amount: number, currency = "MXN"): string {
  const currencyMap: Record<string, { symbol: string; locale: string }> = {
    MXN: { symbol: "$", locale: "es-MX" },
    USD: { symbol: "$", locale: "en-US" },
    EUR: { symbol: "€", locale: "es-ES" },
  }

  const config = currencyMap[currency] || currencyMap.MXN

  try {
    return new Intl.NumberFormat(config.locale, {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    // Fallback for unsupported currencies
    return `${config.symbol}${amount.toLocaleString()}`
  }
}

export function formatTime(time: string, timezone?: string): string {
  // Handle time with +1 day indicator
  const hasNextDay = time.includes("+1")
  const cleanTime = time.replace("+1", "")

  try {
    const formatted = dayjs(cleanTime, "HH:mm").format("HH:mm")
    return hasNextDay ? `${formatted}+1` : formatted
  } catch {
    return time
  }
}

export function formatDate(date: string | Date, format = "DD/MM/YYYY"): string {
  try {
    return dayjs(date).format(format)
  } catch {
    return typeof date === "string" ? date : date.toLocaleDateString()
  }
}

export function formatDateRange(startDate: string, endDate: string): string {
  try {
    const start = dayjs(startDate)
    const end = dayjs(endDate)

    if (start.year() === end.year()) {
      if (start.month() === end.month()) {
        return `${start.format("DD")}-${end.format("DD MMM YYYY")}`
      }
      return `${start.format("DD MMM")} - ${end.format("DD MMM YYYY")}`
    }

    return `${start.format("DD MMM YYYY")} - ${end.format("DD MMM YYYY")}`
  } catch {
    return `${startDate} - ${endDate}`
  }
}

export function getRelativeTime(date: string | Date): string {
  try {
    return dayjs(date).fromNow()
  } catch {
    return "Fecha inválida"
  }
}

export function parseAirlineCode(code: string): string {
  const airlineNames: Record<string, string> = {
    IB: "Iberia",
    AM: "Aeroméxico",
    LH: "Lufthansa",
    AF: "Air France",
    KL: "KLM",
    BA: "British Airways",
    LX: "Swiss",
    OS: "Austrian",
    TP: "TAP Portugal",
    AZ: "ITA Airways",
    TK: "Turkish Airlines",
    EK: "Emirates",
    QR: "Qatar Airways",
    JL: "JAL",
    NH: "ANA",
    KE: "Korean Air",
    QF: "Qantas",
    JQ: "Jetstar",
  }

  return airlineNames[code] || code
}

export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, "")

  // Ensure it starts with +
  if (!cleaned.startsWith("+")) {
    return `+${cleaned}`
  }

  return cleaned
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePhone(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s\-$$$$]{10,}$/
  return phoneRegex.test(phone)
}
