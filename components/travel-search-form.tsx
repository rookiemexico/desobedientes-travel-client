"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AirportAutocomplete } from "@/components/airport-autocomplete"
import { useSearchTravel } from "@/lib/api"
import { Loader2, Calendar, Users, DollarSign } from "lucide-react"
import { cn } from "@/lib/utils"

const searchSchema = z.object({
  origen: z.string().min(3, "Selecciona un aeropuerto de origen"),
  destino: z.string().min(3, "Selecciona un aeropuerto de destino"),
  fecha_ida: z.string().min(1, "Selecciona la fecha de ida"),
  fecha_vuelta: z.string().min(1, "Selecciona la fecha de vuelta"),
  flexible: z.boolean().default(false),
  adultos: z.number().min(1, "Mínimo 1 adulto").max(9, "Máximo 9 adultos"),
  menores: z.number().min(0).max(9, "Máximo 9 menores"),
  edades_menores: z.array(z.number().min(0).max(17)).optional(),
  presupuesto: z.number().min(1000, "Presupuesto mínimo $1,000"),
  moneda: z.enum(["MXN", "USD", "EUR"]),
  equipaje: z.string(),
  preferencias: z.string().optional(),
  notas: z.string().optional(),
  acepto_privacidad: z.boolean().refine((val) => val === true, "Debes aceptar el aviso de privacidad"),
})

type SearchFormData = z.infer<typeof searchSchema>

export function TravelSearchForm() {
  const router = useRouter()
  const searchMutation = useSearchTravel()
  const [showMinorAges, setShowMinorAges] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      adultos: 2,
      menores: 0,
      presupuesto: 40000,
      moneda: (process.env.NEXT_PUBLIC_DEFAULT_CURRENCY as "MXN" | "USD" | "EUR") || "MXN",
      equipaje: "1_documentada",
      flexible: false,
      acepto_privacidad: false,
    },
  })

  const menoresCount = watch("menores")
  const flexible = watch("flexible")

  // Handle minor count change
  const handleMenoresChange = (value: number) => {
    setValue("menores", value)
    if (value > 0) {
      setShowMinorAges(true)
      // Initialize ages array
      const ages = Array(value).fill(8)
      setValue("edades_menores", ages)
    } else {
      setShowMinorAges(false)
      setValue("edades_menores", [])
    }
  }

  const onSubmit = async (data: SearchFormData) => {
    try {
      const searchRequest = {
        ...data,
        mode: (process.env.NEXT_PUBLIC_MODE as "cliente" | "house") || "cliente",
      }

      const result = await searchMutation.mutateAsync(searchRequest)
      router.push(`/results?searchId=${result.searchId}`)
    } catch (error) {
      console.error("Search error:", error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-foreground mb-2">Encuentra tu viaje perfecto</h2>
        <p className="text-muted-foreground">Completa los datos y obtén 3 opciones personalizadas</p>
      </div>

      {/* Origin and Destination */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AirportAutocomplete
          label="Origen"
          placeholder="¿Desde dónde viajas?"
          value={watch("origen") || ""}
          onChange={(value) => setValue("origen", value)}
          error={errors.origen?.message}
          required
        />
        <AirportAutocomplete
          label="Destino"
          placeholder="¿A dónde quieres ir?"
          value={watch("destino") || ""}
          onChange={(value) => setValue("destino", value)}
          error={errors.destino?.message}
          required
        />
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fecha_ida" className="text-sm font-medium text-foreground">
            Fecha de ida <span className="text-destructive">*</span>
          </Label>
          <div className="relative mt-1">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="fecha_ida"
              type="date"
              {...register("fecha_ida")}
              className={cn(
                "pl-10 rounded-2xl",
                errors.fecha_ida && "border-destructive focus-visible:ring-destructive",
              )}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
          {errors.fecha_ida && <p className="mt-1 text-sm text-destructive">{errors.fecha_ida.message}</p>}
        </div>

        <div>
          <Label htmlFor="fecha_vuelta" className="text-sm font-medium text-foreground">
            Fecha de vuelta <span className="text-destructive">*</span>
          </Label>
          <div className="relative mt-1">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="fecha_vuelta"
              type="date"
              {...register("fecha_vuelta")}
              className={cn(
                "pl-10 rounded-2xl",
                errors.fecha_vuelta && "border-destructive focus-visible:ring-destructive",
              )}
              min={watch("fecha_ida") || new Date().toISOString().split("T")[0]}
            />
          </div>
          {errors.fecha_vuelta && <p className="mt-1 text-sm text-destructive">{errors.fecha_vuelta.message}</p>}
        </div>
      </div>

      {/* Flexible dates */}
      <div className="flex items-center space-x-2">
        <Checkbox id="flexible" checked={flexible} onCheckedChange={(checked) => setValue("flexible", !!checked)} />
        <Label htmlFor="flexible" className="text-sm font-medium text-foreground cursor-pointer">
          Fechas flexibles ±3 días (mejores precios)
        </Label>
      </div>

      {/* Passengers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-sm font-medium text-foreground">
            Adultos <span className="text-destructive">*</span>
          </Label>
          <div className="relative mt-1">
            <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Select
              value={watch("adultos")?.toString()}
              onValueChange={(value) => setValue("adultos", Number.parseInt(value))}
            >
              <SelectTrigger className="pl-10 rounded-2xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    {num} {num === 1 ? "adulto" : "adultos"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {errors.adultos && <p className="mt-1 text-sm text-destructive">{errors.adultos.message}</p>}
        </div>

        <div>
          <Label className="text-sm font-medium text-foreground">Menores</Label>
          <div className="relative mt-1">
            <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Select
              value={menoresCount?.toString()}
              onValueChange={(value) => handleMenoresChange(Number.parseInt(value))}
            >
              <SelectTrigger className="pl-10 rounded-2xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    {num} {num === 1 ? "menor" : "menores"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Minor ages */}
      {showMinorAges && menoresCount > 0 && (
        <div>
          <Label className="text-sm font-medium text-foreground">Edades de los menores</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-1">
            {Array.from({ length: menoresCount }, (_, index) => (
              <Select
                key={index}
                value={watch("edades_menores")?.[index]?.toString()}
                onValueChange={(value) => {
                  const ages = watch("edades_menores") || []
                  ages[index] = Number.parseInt(value)
                  setValue("edades_menores", ages)
                }}
              >
                <SelectTrigger className="rounded-2xl">
                  <SelectValue placeholder="Edad" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 18 }, (_, age) => (
                    <SelectItem key={age} value={age.toString()}>
                      {age} {age === 1 ? "año" : "años"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ))}
          </div>
        </div>
      )}

      {/* Budget and Currency */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <Label htmlFor="presupuesto" className="text-sm font-medium text-foreground">
            Presupuesto aproximado <span className="text-destructive">*</span>
          </Label>
          <div className="relative mt-1">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="presupuesto"
              type="number"
              step="1000"
              min="1000"
              {...register("presupuesto", { valueAsNumber: true })}
              className={cn(
                "pl-10 rounded-2xl",
                errors.presupuesto && "border-destructive focus-visible:ring-destructive",
              )}
              placeholder="40,000"
            />
          </div>
          {errors.presupuesto && <p className="mt-1 text-sm text-destructive">{errors.presupuesto.message}</p>}
        </div>

        <div>
          <Label className="text-sm font-medium text-foreground">Moneda</Label>
          <Select value={watch("moneda")} onValueChange={(value: "MXN" | "USD" | "EUR") => setValue("moneda", value)}>
            <SelectTrigger className="mt-1 rounded-2xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MXN">MXN (Pesos)</SelectItem>
              <SelectItem value="USD">USD (Dólares)</SelectItem>
              <SelectItem value="EUR">EUR (Euros)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Baggage */}
      <div>
        <Label className="text-sm font-medium text-foreground">Equipaje incluido</Label>
        <Select value={watch("equipaje")} onValueChange={(value) => setValue("equipaje", value)}>
          <SelectTrigger className="mt-1 rounded-2xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="solo_mano">Solo equipaje de mano</SelectItem>
            <SelectItem value="1_documentada">1 maleta documentada</SelectItem>
            <SelectItem value="2_documentadas">2 maletas documentadas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Preferences */}
      <div>
        <Label htmlFor="preferencias" className="text-sm font-medium text-foreground">
          Preferencias (opcional)
        </Label>
        <Input
          id="preferencias"
          {...register("preferencias")}
          className="mt-1 rounded-2xl"
          placeholder="Ej: Iberia, hotel céntrico, vista al mar..."
        />
      </div>

      {/* Notes */}
      <div>
        <Label htmlFor="notas" className="text-sm font-medium text-foreground">
          Notas adicionales (opcional)
        </Label>
        <Textarea
          id="notas"
          {...register("notas")}
          className="mt-1 rounded-2xl resize-none"
          rows={3}
          placeholder="Cualquier información adicional que nos ayude a personalizar tu viaje..."
        />
      </div>

      {/* Privacy acceptance */}
      <div className="flex items-start space-x-2">
        <Checkbox
          id="acepto_privacidad"
          checked={watch("acepto_privacidad")}
          onCheckedChange={(checked) => setValue("acepto_privacidad", !!checked)}
          className="mt-1"
        />
        <Label htmlFor="acepto_privacidad" className="text-sm text-foreground cursor-pointer leading-relaxed">
          Acepto el{" "}
          <a href="/legal/privacy" target="_blank" className="text-accent hover:underline" rel="noreferrer">
            aviso de privacidad
          </a>{" "}
          y autorizo el tratamiento de mis datos personales para la cotización y gestión de mi viaje.
          <span className="text-destructive ml-1">*</span>
        </Label>
      </div>
      {errors.acepto_privacidad && <p className="text-sm text-destructive">{errors.acepto_privacidad.message}</p>}

      {/* Submit button */}
      <Button
        type="submit"
        disabled={searchMutation.isPending}
        className="w-full rounded-2xl bg-accent text-accent-foreground hover:bg-accent/90 py-6 text-lg font-medium transition-all hover:scale-[1.02]"
      >
        {searchMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Buscando opciones...
          </>
        ) : (
          "Buscar mi viaje perfecto"
        )}
      </Button>

      {searchMutation.isError && (
        <div className="rounded-2xl bg-destructive/10 border border-destructive/20 p-4 text-center">
          <p className="text-destructive font-medium">Error al buscar opciones</p>
          <p className="text-destructive/80 text-sm mt-1">Por favor, verifica tus datos e intenta nuevamente</p>
        </div>
      )}
    </form>
  )
}
