// Simple Excel utilities for browser-based Excel generation
// This is a lightweight implementation that creates basic Excel files

export interface CellAddress {
  c: number // column
  r: number // row
}

export interface Range {
  s: CellAddress // start
  e: CellAddress // end
}

export const encodeCell = (cell: CellAddress): string => {
  const col = encodeCol(cell.c)
  const row = encodeRow(cell.r)
  return col + row
}

export const encodeCol = (col: number): string => {
  let result = ""
  while (col >= 0) {
    result = String.fromCharCode(65 + (col % 26)) + result
    col = Math.floor(col / 26) - 1
  }
  return result
}

export const encodeRow = (row: number): string => {
  return (row + 1).toString()
}

export const encodeRange = (range: Range): string => {
  return encodeCell(range.s) + ":" + encodeCell(range.e)
}

export const writeWorkbook = (workbook: any): Uint8Array => {
  // This is a simplified Excel file generator
  // In a real implementation, you would use a library like xlsx or exceljs
  // For now, we'll create a CSV-like format that Excel can open

  const worksheet = workbook.Sheets[workbook.SheetNames[0]]
  const range = worksheet["!ref"]

  if (!range) return new Uint8Array()

  const [start, end] = range.split(":")
  const startCell = decodeCell(start)
  const endCell = decodeCell(end)

  let csvContent = "\uFEFF" // BOM for UTF-8

  for (let r = startCell.r; r <= endCell.r; r++) {
    const row: string[] = []
    for (let c = startCell.c; c <= endCell.c; c++) {
      const cellRef = encodeCell({ c, r })
      const cell = worksheet[cellRef]
      const value = cell ? String(cell.v || "") : ""

      // Escape CSV values
      if (value.includes(",") || value.includes('"') || value.includes("\n")) {
        row.push(`"${value.replace(/"/g, '""')}"`)
      } else {
        row.push(value)
      }
    }
    csvContent += row.join(",") + "\n"
  }

  return new TextEncoder().encode(csvContent)
}

const decodeCell = (cellRef: string): CellAddress => {
  const match = cellRef.match(/^([A-Z]+)(\d+)$/)
  if (!match) throw new Error("Invalid cell reference")

  const colStr = match[1]
  const rowStr = match[2]

  let col = 0
  for (let i = 0; i < colStr.length; i++) {
    col = col * 26 + (colStr.charCodeAt(i) - 64)
  }
  col -= 1 // Convert to 0-based

  const row = Number.parseInt(rowStr) - 1 // Convert to 0-based

  return { c: col, r: row }
}
