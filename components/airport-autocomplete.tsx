"use client"

import type React from "react"

import { useState, useEffect, useMemo, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import Fuse from "fuse.js"

interface Airport {
  iata: string
  icao?: string
  name: string
  city: string
  country: string
  lat?: number
  lon?: number
}

interface AirportAutocompleteProps {
  label: string
  placeholder: string
  value: string
  onChange: (value: string, airport?: Airport) => void
  error?: string
  required?: boolean
  className?: string
}

export function AirportAutocomplete({
  label,
  placeholder,
  value,
  onChange,
  error,
  required = false,
  className,
}: AirportAutocompleteProps) {
  const [airports, setAirports] = useState<Airport[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [suggestions, setSuggestions] = useState<Airport[]>([])
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // Load airports data
  useEffect(() => {
    const loadAirports = async () => {
      try {
        // Try to load from external URL first
        const externalUrl = process.env.NEXT_PUBLIC_AIRPORTS_URL
        if (externalUrl) {
          const response = await fetch(externalUrl)
          if (response.ok) {
            const data = await response.json()
            setAirports(data)
            return
          }
        }

        // Fallback to local data
        const response = await fetch("/data/airports.top-hubs.json")
        if (response.ok) {
          const data = await response.json()
          setAirports(data)
        }
      } catch (error) {
        console.error("Error loading airports:", error)
        // Use minimal fallback data
        setAirports([
          {
            iata: "MEX",
            name: "Aeropuerto Internacional de la Ciudad de México",
            city: "Ciudad de México",
            country: "México",
          },
          { iata: "MAD", name: "Aeropuerto Adolfo Suárez Madrid-Barajas", city: "Madrid", country: "España" },
          { iata: "BCN", name: "Aeropuerto Josep Tarradellas Barcelona-El Prat", city: "Barcelona", country: "España" },
        ])
      }
    }

    loadAirports()
  }, [])

  // Create Fuse instance for fuzzy search
  const fuse = useMemo(() => {
    if (airports.length === 0) return null

    return new Fuse(airports, {
      keys: [
        { name: "iata", weight: 0.4 },
        { name: "name", weight: 0.3 },
        { name: "city", weight: 0.2 },
        { name: "country", weight: 0.1 },
      ],
      threshold: 0.3,
      ignoreLocation: true,
      includeScore: true,
    })
  }, [airports])

  // Handle input change and search
  const handleInputChange = (inputValue: string) => {
    onChange(inputValue)

    if (!fuse || inputValue.length < 2) {
      setSuggestions([])
      setIsOpen(false)
      return
    }

    const results = fuse.search(inputValue)
    const filteredSuggestions = results
      .slice(0, 8) // Limit to 8 suggestions
      .map((result) => result.item)

    setSuggestions(filteredSuggestions)
    setIsOpen(filteredSuggestions.length > 0)
    setSelectedIndex(-1)
  }

  // Handle suggestion selection
  const handleSuggestionSelect = (airport: Airport) => {
    const displayValue = `${airport.city} (${airport.iata})`
    onChange(displayValue, airport)
    setIsOpen(false)
    setSuggestions([])
    setSelectedIndex(-1)
  }

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || suggestions.length === 0) return

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0))
        break
      case "ArrowUp":
        e.preventDefault()
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1))
        break
      case "Enter":
        e.preventDefault()
        if (selectedIndex >= 0) {
          handleSuggestionSelect(suggestions[selectedIndex])
        }
        break
      case "Escape":
        setIsOpen(false)
        setSelectedIndex(-1)
        inputRef.current?.blur()
        break
    }
  }

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const selectedElement = listRef.current.children[selectedIndex] as HTMLElement
      selectedElement?.scrollIntoView({ block: "nearest" })
    }
  }, [selectedIndex])

  return (
    <div className={cn("relative", className)}>
      <Label htmlFor={label} className="text-sm font-medium text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <div className="relative mt-1">
        <Input
          ref={inputRef}
          id={label}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true)
          }}
          onBlur={() => {
            // Delay closing to allow click on suggestions
            setTimeout(() => setIsOpen(false), 150)
          }}
          className={cn("w-full rounded-2xl", error && "border-destructive focus-visible:ring-destructive")}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          role="combobox"
        />

        {isOpen && suggestions.length > 0 && (
          <ul
            ref={listRef}
            className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-2xl border border-border bg-popover shadow-lg"
            role="listbox"
          >
            {suggestions.map((airport, index) => (
              <li
                key={airport.iata}
                className={cn(
                  "cursor-pointer px-4 py-3 text-sm transition-colors",
                  "hover:bg-accent hover:text-accent-foreground",
                  index === selectedIndex && "bg-accent text-accent-foreground",
                )}
                onClick={() => handleSuggestionSelect(airport)}
                role="option"
                aria-selected={index === selectedIndex}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">
                      {airport.city} ({airport.iata})
                    </div>
                    <div className="text-muted-foreground text-xs">{airport.name}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">{airport.country}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p className="mt-1 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
