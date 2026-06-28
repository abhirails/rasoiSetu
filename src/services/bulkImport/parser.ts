import * as XLSX from 'xlsx'

/**
 * Parses an Excel file from an ArrayBuffer.
 * Returns a dictionary of sheet names and their corresponding JSON rows.
 */
export function parseExcelFile(arrayBuffer: ArrayBuffer): Record<string, any[]> {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const parsedSheets: Record<string, any[]> = {}

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName]
    // Use defval: '' so that missing fields are included as empty strings rather than omitted.
    parsedSheets[sheetName] = XLSX.utils.sheet_to_json(worksheet, { defval: '' })
  }

  return parsedSheets
}
