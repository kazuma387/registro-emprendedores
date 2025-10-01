import type { EntrepreneurData } from "./types"

const STORAGE_KEY = "entrepreneur_registrations"
const BACKUP_KEY = "entrepreneur_registrations_backup"

export interface StorageStats {
  totalRegistrations: number
  lastUpdated: string
  storageSize: number
}

export class EntrepreneurStorage {
  private static instance: EntrepreneurStorage
  private data: EntrepreneurData[] = []

  private constructor() {
    this.loadFromStorage()
  }

  public static getInstance(): EntrepreneurStorage {
    if (!EntrepreneurStorage.instance) {
      EntrepreneurStorage.instance = new EntrepreneurStorage()
    }
    return EntrepreneurStorage.instance
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        this.data = JSON.parse(stored)
      }
    } catch (error) {
      console.error("Error loading data from storage:", error)
      this.loadBackup()
    }
  }

  private loadBackup(): void {
    try {
      const backup = localStorage.getItem(BACKUP_KEY)
      if (backup) {
        this.data = JSON.parse(backup)
        this.saveToStorage() // Restore main storage
      }
    } catch (error) {
      console.error("Error loading backup data:", error)
      this.data = []
    }
  }

  private saveToStorage(): void {
    try {
      const dataString = JSON.stringify(this.data)
      localStorage.setItem(STORAGE_KEY, dataString)

      // Create backup
      localStorage.setItem(BACKUP_KEY, dataString)
    } catch (error) {
      console.error("Error saving data to storage:", error)
      throw new Error("No se pudo guardar la información. Verifique el espacio disponible.")
    }
  }

  public save(entrepreneur: EntrepreneurData): boolean {
    try {
      // Check if registration number already exists
      const existingIndex = this.data.findIndex((item) => item.registrationNumber === entrepreneur.registrationNumber)

      if (existingIndex >= 0) {
        // Update existing record
        this.data[existingIndex] = { ...entrepreneur, updatedAt: new Date().toISOString() }
      } else {
        // Add new record
        this.data.push({ ...entrepreneur, createdAt: new Date().toISOString() })
      }

      this.saveToStorage()
      return true
    } catch (error) {
      console.error("Error saving entrepreneur data:", error)
      return false
    }
  }

  public getAll(): EntrepreneurData[] {
    return [...this.data]
  }

  public getById(registrationNumber: string): EntrepreneurData | null {
    return this.data.find((item) => item.registrationNumber === registrationNumber) || null
  }

  public getByCedula(cedula: string): EntrepreneurData | null {
    return this.data.find((item) => item.cedula === cedula) || null
  }

  public search(query: string): EntrepreneurData[] {
    if (!query.trim()) return this.getAll()

    const searchTerm = query.toLowerCase().trim()
    return this.data.filter((entrepreneur) => {
      return (
        entrepreneur.fullName?.toLowerCase().includes(searchTerm) ||
        entrepreneur.cedula?.toLowerCase().includes(searchTerm) ||
        entrepreneur.email?.toLowerCase().includes(searchTerm) ||
        entrepreneur.registrationNumber?.toLowerCase().includes(searchTerm) ||
        entrepreneur.commercialName?.toLowerCase().includes(searchTerm) ||
        entrepreneur.state?.toLowerCase().includes(searchTerm) ||
        entrepreneur.municipality?.toLowerCase().includes(searchTerm)
      )
    })
  }

  public filter(filters: {
    state?: string
    hasEntrepreneurship?: boolean
    isLegallyConstituted?: boolean
    isCurrentlyOperative?: boolean
    educationLevel?: string
    gender?: string
  }): EntrepreneurData[] {
    return this.data.filter((entrepreneur) => {
      if (filters.state && entrepreneur.state !== filters.state) return false
      if (filters.hasEntrepreneurship !== undefined && entrepreneur.hasEntrepreneurship !== filters.hasEntrepreneurship)
        return false
      if (
        filters.isLegallyConstituted !== undefined &&
        entrepreneur.isLegallyConstituted !== filters.isLegallyConstituted
      )
        return false
      if (
        filters.isCurrentlyOperative !== undefined &&
        entrepreneur.isCurrentlyOperative !== filters.isCurrentlyOperative
      )
        return false
      if (filters.educationLevel && entrepreneur.educationLevel !== filters.educationLevel) return false
      if (filters.gender && entrepreneur.gender !== filters.gender) return false
      return true
    })
  }

  public delete(registrationNumber: string): boolean {
    try {
      const initialLength = this.data.length
      this.data = this.data.filter((item) => item.registrationNumber !== registrationNumber)

      if (this.data.length < initialLength) {
        this.saveToStorage()
        return true
      }
      return false
    } catch (error) {
      console.error("Error deleting entrepreneur data:", error)
      return false
    }
  }

  public getStats(): StorageStats {
    const dataString = JSON.stringify(this.data)
    return {
      totalRegistrations: this.data.length,
      lastUpdated: new Date().toISOString(),
      storageSize: new Blob([dataString]).size,
    }
  }

  public exportToJSON(): string {
    return JSON.stringify(this.data, null, 2)
  }

  public exportToCSV(): string {
    if (this.data.length === 0) return ""

    // Define CSV headers
    const headers = [
      "Número de Registro",
      "Fecha de Creación",
      "Cédula",
      "Nombres Completos",
      "Teléfono Principal",
      "Teléfono Secundario",
      "Correo Electrónico",
      "Fecha de Nacimiento",
      "Género",
      "Nivel Académico",
      "Estado",
      "Municipio",
      "Parroquia",
      "Tiene Emprendimiento",
      "Constituido Legalmente",
      "Año Registro Mercantil",
      "Nombre Comercial",
      "RIF",
      "Redes Sociales",
      "Operativo Actualmente",
      "Lugar de Operación",
      "Tiene Cuenta Bancaria",
      "Tiene Créditos Activos",
      "Métodos de Pago",
      "Necesidades de Capacitación",
      "Otras Necesidades",
    ]

    // Convert data to CSV rows
    const rows = this.data.map((entrepreneur) => [
      entrepreneur.registrationNumber || "",
      entrepreneur.creationDate || "",
      entrepreneur.cedula || "",
      entrepreneur.fullName || "",
      entrepreneur.primaryPhone || "",
      entrepreneur.secondaryPhone || "",
      entrepreneur.email || "",
      entrepreneur.birthDate || "",
      entrepreneur.gender || "",
      entrepreneur.educationLevel || "",
      entrepreneur.state || "",
      entrepreneur.municipality || "",
      entrepreneur.parish || "",
      entrepreneur.hasEntrepreneurship ? "Sí" : "No",
      entrepreneur.isLegallyConstituted ? "Sí" : "No",
      entrepreneur.mercantileRegistryYear?.toString() || "",
      entrepreneur.commercialName || "",
      entrepreneur.rif || "",
      entrepreneur.socialNetworks || "",
      entrepreneur.isCurrentlyOperative ? "Sí" : "No",
      entrepreneur.operationLocation || "",
      entrepreneur.hasBankAccount ? "Sí" : "No",
      entrepreneur.hasActiveCredits ? "Sí" : "No",
      entrepreneur.paymentMethods?.join("; ") || "",
      entrepreneur.trainingNeeds?.join("; ") || "",
      entrepreneur.otherNeeds || "",
    ])

    // Escape CSV values and join
    const escapeCsvValue = (value: string) => {
      if (value.includes(",") || value.includes('"') || value.includes("\n")) {
        return `"${value.replace(/"/g, '""')}"`
      }
      return value
    }

    const csvContent = [
      headers.map(escapeCsvValue).join(","),
      ...rows.map((row) => row.map(escapeCsvValue).join(",")),
    ].join("\n")

    return csvContent
  }

  public importFromJSON(jsonData: string): { success: boolean; imported: number; errors: string[] } {
    try {
      const importedData = JSON.parse(jsonData) as EntrepreneurData[]
      const errors: string[] = []
      let imported = 0

      if (!Array.isArray(importedData)) {
        return { success: false, imported: 0, errors: ["El archivo JSON debe contener un array de registros"] }
      }

      for (const entrepreneur of importedData) {
        try {
          if (this.save(entrepreneur)) {
            imported++
          } else {
            errors.push(`Error al importar registro: ${entrepreneur.registrationNumber || "Sin número"}`)
          }
        } catch (error) {
          errors.push(`Error al procesar registro: ${entrepreneur.registrationNumber || "Sin número"}`)
        }
      }

      return { success: imported > 0, imported, errors }
    } catch (error) {
      return { success: false, imported: 0, errors: ["Error al procesar el archivo JSON"] }
    }
  }

  public clearAll(): boolean {
    try {
      this.data = []
      this.saveToStorage()
      return true
    } catch (error) {
      console.error("Error clearing all data:", error)
      return false
    }
  }
}

// Export singleton instance
export const entrepreneurStorage = EntrepreneurStorage.getInstance()
