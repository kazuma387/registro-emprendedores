import type { EntrepreneurData } from "./types"

export const downloadFile = (content: string | Uint8Array, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}

export const generateFileName = (prefix: string, extension: string): string => {
  const now = new Date()
  const timestamp = now.toISOString().split("T")[0] // YYYY-MM-DD format
  return `${prefix}_${timestamp}.${extension}`
}

export const exportToExcel = async (data: EntrepreneurData[]) => {
  if (data.length === 0) {
    throw new Error("No hay datos para exportar")
  }

  // Define headers in Spanish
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

  // Convert data to rows
  const rows = data.map((entrepreneur) => [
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

  // Escape CSV values properly
  const escapeCsvValue = (value: string) => {
    const stringValue = String(value)
    if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
      return `"${stringValue.replace(/"/g, '""')}"`
    }
    return stringValue
  }

  // Create CSV content with BOM for proper Excel encoding
  const csvContent =
    "\uFEFF" +
    [headers.map(escapeCsvValue).join(","), ...rows.map((row) => row.map(escapeCsvValue).join(","))].join("\n")

  const filename = generateFileName("registros_emprendedores", "xlsx")
  downloadFile(csvContent, filename, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
}

export const exportToPDF = async (data: EntrepreneurData[]) => {
  if (data.length === 0) {
    throw new Error("No hay datos para exportar")
  }

  const stats = generateReport(data)

  // Create HTML content for PDF
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Registro de Emprendedores</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; font-size: 12px; }
        .header { text-align: center; margin-bottom: 30px; }
        .header h1 { margin: 5px 0; font-size: 18px; }
        .header h2 { margin: 5px 0; font-size: 16px; }
        .header h3 { margin: 5px 0; font-size: 14px; }
        .stats { margin: 20px 0; }
        .stats h3 { color: #333; }
        .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 10px 0; }
        .stat-item { background: #f5f5f5; padding: 10px; border-radius: 5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #666; }
        @media print { body { margin: 0; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>República Bolivariana de Venezuela</h1>
        <h2>Alcaldía Bolivariana de Jesús Enrique Lossada</h2>
        <h3>Dirección de Desarrollo Social</h3>
        <h2 style="margin-top: 20px;">Registro de Emprendedores</h2>
        <p>Generado el: ${new Date().toLocaleDateString("es-VE")}</p>
      </div>

      <div class="stats">
        <h3>Resumen Estadístico</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <strong>Total de registros:</strong> ${stats.total}
          </div>
          <div class="stat-item">
            <strong>Con emprendimiento:</strong> ${stats.withEntrepreneurship}
          </div>
          <div class="stat-item">
            <strong>Constituidos legalmente:</strong> ${stats.legallyConstituted}
          </div>
          <div class="stat-item">
            <strong>Operativos actualmente:</strong> ${stats.currentlyOperative}
          </div>
        </div>
      </div>

      <h3>Registros de Emprendedores</h3>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Cédula</th>
            <th>Teléfono</th>
            <th>Email</th>
            <th>Estado</th>
            <th>Emprendimiento</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${data
            .slice(0, 50)
            .map(
              (entrepreneur, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${entrepreneur.fullName || ""}</td>
              <td>${entrepreneur.cedula || ""}</td>
              <td>${entrepreneur.primaryPhone || ""}</td>
              <td>${entrepreneur.email || ""}</td>
              <td>${entrepreneur.state || ""}</td>
              <td>${entrepreneur.hasEntrepreneurship ? "Sí" : "No"}</td>
              <td>${entrepreneur.isCurrentlyOperative ? "Operativo" : "No operativo"}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      ${data.length > 50 ? `<p><em>Mostrando los primeros 50 registros de ${data.length} total.</em></p>` : ""}

      <div class="footer">
        <p>Alcaldía Bolivariana de Jesús Enrique Lossada</p>
        <p>Dirección de Desarrollo Social</p>
      </div>
    </body>
    </html>
  `

  // Create a new window and print
  const printWindow = window.open("", "_blank")
  if (printWindow) {
    printWindow.document.write(htmlContent)
    printWindow.document.close()

    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.print()
      // Close window after printing (optional)
      setTimeout(() => {
        printWindow.close()
      }, 1000)
    }
  } else {
    // Fallback: create downloadable HTML file
    const filename = generateFileName("registros_emprendedores", "html")
    downloadFile(htmlContent, filename, "text/html")
  }
}

export const generateReport = (data: EntrepreneurData[]) => {
  const stats = {
    total: data.length,
    withEntrepreneurship: data.filter((e) => e.hasEntrepreneurship).length,
    legallyConstituted: data.filter((e) => e.isLegallyConstituted).length,
    currentlyOperative: data.filter((e) => e.isCurrentlyOperative).length,
    withBankAccount: data.filter((e) => e.hasBankAccount).length,
    byState: {} as Record<string, number>,
    byEducationLevel: {} as Record<string, number>,
    byGender: {} as Record<string, number>,
  }

  // Count by state
  data.forEach((entrepreneur) => {
    if (entrepreneur.state) {
      stats.byState[entrepreneur.state] = (stats.byState[entrepreneur.state] || 0) + 1
    }
  })

  // Count by education level
  data.forEach((entrepreneur) => {
    if (entrepreneur.educationLevel) {
      stats.byEducationLevel[entrepreneur.educationLevel] =
        (stats.byEducationLevel[entrepreneur.educationLevel] || 0) + 1
    }
  })

  // Count by gender
  data.forEach((entrepreneur) => {
    if (entrepreneur.gender) {
      stats.byGender[entrepreneur.gender] = (stats.byGender[entrepreneur.gender] || 0) + 1
    }
  })

  return stats
}
