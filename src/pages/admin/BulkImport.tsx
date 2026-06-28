import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Download,
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Play,
  RotateCcw
} from 'lucide-react'
import { triggerDownloadBulkImportTemplate } from '@/services/bulkImport/template'
import { parseExcelFile } from '@/services/bulkImport/parser'
import { validateExcelData } from '@/services/bulkImport/validator'
import { normalizeExcelData } from '@/services/bulkImport/normalizer'
import { invokeBulkImportEdgeFunction } from '@/services/bulkImport/client'
import type { ValidationError, ImportReport, ImportMode, NormalizedRecipePayload } from '@/services/bulkImport/types'

type StepId = 'download' | 'upload' | 'validate' | 'import' | 'results'

export default function BulkImport() {
  const [step, setStep] = useState<StepId>('download')
  const [fileName, setFileName] = useState<string>('')
  const [parsedData, setParsedData] = useState<Record<string, any[]> | null>(null)
  const [normalizedPayload, setNormalizedPayload] = useState<NormalizedRecipePayload | null>(null)
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([])
  const [importMode, setImportMode] = useState<ImportMode>('sync')
  const [importing, setImporting] = useState<boolean>(false)
  const [importReport, setImportReport] = useState<ImportReport | null>(null)
  const [fatalError, setFatalError] = useState<string | null>(null)

  // Stepper Header helper
  const stepsList: { id: StepId; label: string }[] = [
    { id: 'download', label: '1. Template' },
    { id: 'upload', label: '2. Upload' },
    { id: 'validate', label: '3. Preview & Validate' },
    { id: 'import', label: '4. Import' },
    { id: 'results', label: '5. Complete' }
  ]

  // File Upload parsing handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    setFatalError(null)

    try {
      const buffer = await file.arrayBuffer()
      const rawSheets = parseExcelFile(buffer)
      
      const errors = validateExcelData(rawSheets)
      const payload = normalizeExcelData(rawSheets)
      
      setParsedData(rawSheets)
      setNormalizedPayload(payload)
      setValidationErrors(errors)
      setStep('validate')
    } catch (err) {
      console.error(err)
      setFatalError(err instanceof Error ? err.message : 'Error parsing uploaded Excel workbook.')
    }
  }

  // Trigger Edge Function Import
  const handleStartImport = async () => {
    if (!normalizedPayload) return
    setImporting(true)
    setFatalError(null)
    setImportReport(null)

    try {
      const report = await invokeBulkImportEdgeFunction(importMode, normalizedPayload)
      setImportReport(report)
      setStep('results')
    } catch (err) {
      console.error(err)
      setFatalError(err instanceof Error ? err.message : 'Edge Function import call failed.')
    } finally {
      setImporting(false)
    }
  }

  // Reset to start over
  const handleReset = () => {
    setFileName('')
    setParsedData(null)
    setNormalizedPayload(null)
    setValidationErrors([])
    setImportReport(null)
    setFatalError(null)
    setStep('download')
  }

  // Blocker errors count helper
  const blockerCount = validationErrors.filter(e => e.severity === 'error').length
  const warningCount = validationErrors.filter(e => e.severity === 'warning').length

  return (
    <div className="p-8 max-w-5xl mx-auto text-white">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to="/admin/recipes" className="text-sm text-gray-500 hover:text-gray-300 transition">
          ← Back to Recipes
        </Link>
        <h1 className="text-2xl font-bold">Bulk Recipe Importer</h1>
      </div>

      {/* Stepper Status Bar */}
      <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-8">
        {stepsList.map((s, i) => {
          const isActive = step === s.id
          const isDone = stepsList.findIndex(x => x.id === step) > i
          return (
            <React.Fragment key={s.id}>
              {i > 0 && <ChevronRight className="w-4 h-4 text-gray-700" />}
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  isActive ? 'bg-saffron-500 text-white' :
                  isDone ? 'bg-green-600/30 text-green-400 border border-green-500/30' :
                  'bg-gray-800 text-gray-500'
                }`}>
                  {i + 1}
                </span>
                <span className={`text-sm font-medium ${
                  isActive ? 'text-white' : isDone ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {s.label.split('. ')[1]}
                </span>
              </div>
            </React.Fragment>
          )
        })}
      </div>

      {/* ERROR MESSAGE CARD */}
      {fatalError && (
        <div className="mb-6 bg-red-950/40 border border-red-500/30 rounded-2xl p-4 flex gap-3 text-red-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Execution Failure</p>
            <p className="text-sm mt-1">{fatalError}</p>
          </div>
        </div>
      )}

      {/* STEP 1: DOWNLOAD TEMPLATE */}
      {step === 'download' && (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-saffron-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-saffron-400">
            <Download className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold mb-3">Download Excel Template</h2>
          <p className="text-gray-400 text-sm leading-relaxed mb-6">
            Get the structured Excel template that maps to the RasoiSetu Recipe Knowledge Graph schema. 
            The spreadsheet includes separate tabs for ingredients, steps, SEO, nutrition, culture, variants, and occasions.
          </p>
          <button
            onClick={triggerDownloadBulkImportTemplate}
            className="inline-flex items-center gap-2 px-6 py-3 bg-saffron-500 hover:bg-saffron-600 text-white rounded-xl font-semibold transition"
          >
            <Download className="w-5 h-5" /> Download Template (.xlsx)
          </button>

          <div className="border-t border-gray-800/60 mt-8 pt-6 text-left">
            <h4 className="text-sm font-semibold text-gray-300 mb-2">Instructions:</h4>
            <ul className="text-xs text-gray-500 space-y-2 list-disc list-inside">
              <li>Do not delete or modify the names of the sheets.</li>
              <li>Keep `recipe_slug` column values identical across tabs to link sub-items.</li>
              <li>Required fields must be populated in the main `Recipes` sheet.</li>
            </ul>
          </div>

          <div className="flex justify-end mt-8">
            <button
              onClick={() => setStep('upload')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-400 hover:text-saffron-300 transition"
            >
              Skip to upload <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: UPLOAD EXCEL */}
      {step === 'upload' && (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 max-w-2xl mx-auto">
          <h2 className="text-lg font-bold mb-2">Upload Excel Workbook</h2>
          <p className="text-gray-400 text-sm mb-6">
            Select the populated `.xlsx` spreadsheet workbook containing your recipes and child data.
          </p>

          <label className="border-2 border-dashed border-gray-800 hover:border-saffron-500/50 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer transition bg-gray-950/40 group">
            <UploadCloud className="w-12 h-12 text-gray-600 group-hover:text-saffron-400 transition mb-4 animate-pulse" />
            <span className="font-semibold text-sm text-gray-300 mb-1">Click to browse files</span>
            <span className="text-xs text-gray-500">Spreadsheets in .xlsx format up to 10MB</span>
            <input
              type="file"
              accept=".xlsx"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <div className="flex justify-between mt-8">
            <button
              onClick={() => setStep('download')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-300 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PREVIEW & VALIDATE */}
      {step === 'validate' && parsedData && normalizedPayload && (
        <div className="space-y-6 animate-fadeIn">
          <h2 className="text-xl font-bold">Import Data Preview <span className="text-sm font-normal text-gray-500 font-mono">({fileName})</span></h2>

          {/* Counts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Recipes', count: normalizedPayload.recipes.length, icon: '🍛' },
              { label: 'Ingredients', count: normalizedPayload.ingredients.length, icon: '🥬' },
              { label: 'Steps', count: normalizedPayload.steps.length, icon: '🔥' },
              { label: 'FAQs', count: normalizedPayload.faqs.length, icon: '❓' },
              { label: 'Nutrition', count: normalizedPayload.nutrition.length, icon: '📊' },
              { label: 'SEO Config', count: normalizedPayload.seo.length, icon: '📈' },
              { label: 'Culture & Hist', count: normalizedPayload.culture_history.length, icon: '📜' },
              { label: 'Variants', count: normalizedPayload.variants.length, icon: '🌿' }
            ].map(x => (
              <div key={x.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center gap-3">
                <span className="text-2xl">{x.icon}</span>
                <div>
                  <div className="text-2xl font-bold text-white">{x.count}</div>
                  <div className="text-xs text-gray-500">{x.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Validation Report */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6">
            <h3 className="text-md font-bold mb-4 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-saffron-400" />
              Validation Report
            </h3>

            {validationErrors.length === 0 ? (
              <div className="flex items-center gap-3 text-green-400 bg-green-950/20 border border-green-500/20 rounded-2xl p-4">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-sm">Validations Passed</p>
                  <p className="text-xs text-gray-400 mt-0.5">Everything looks structurally correct and ready to import!</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary Alert */}
                <div className={`p-4 rounded-2xl flex gap-3 text-sm ${
                  blockerCount > 0
                    ? 'bg-red-950/20 border border-red-500/25 text-red-300'
                    : 'bg-yellow-950/20 border border-yellow-500/25 text-yellow-300'
                }`}>
                  {blockerCount > 0 ? (
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  )}
                  <div>
                    <p className="font-semibold">
                      {blockerCount > 0 ? 'Blocking Errors Found' : 'Warnings Detected'}
                    </p>
                    <p className="text-xs mt-1">
                      {blockerCount > 0
                        ? `Found ${blockerCount} structural error(s) that must be resolved in Excel before importing.`
                        : `Found ${warningCount} warning(s). You can proceed, but review the details below.`}
                    </p>
                  </div>
                </div>

                {/* Errors List */}
                <div className="max-h-[300px] overflow-auto divide-y divide-gray-800/60 border border-gray-800 rounded-2xl bg-gray-950/40">
                  {validationErrors.map((err, i) => (
                    <div key={i} className="p-3 flex items-start gap-2.5 text-xs">
                      {err.severity === 'error' ? (
                        <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                      )}
                      <div>
                        <div className="font-semibold text-gray-300">
                          Sheet: <span className="text-saffron-400">{err.sheet}</span>
                          {err.row && ` | Row: ${err.row}`}
                          {err.column && ` | Column: ${err.column}`}
                        </div>
                        <div className="text-gray-500 mt-0.5">{err.message}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Stepper Actions */}
          <div className="flex items-center justify-between mt-8">
            <button
              onClick={() => setStep('upload')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-300 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Upload
            </button>

            <button
              onClick={() => setStep('import')}
              disabled={blockerCount > 0}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition ${
                blockerCount > 0
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700/50'
                  : 'bg-saffron-500 hover:bg-saffron-600 text-white'
              }`}
            >
              Continue to Import <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: IMPORT SETUP & PROGRESS */}
      {step === 'import' && normalizedPayload && (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 max-w-2xl mx-auto">
          <h2 className="text-lg font-bold mb-2">Run Ingestion System</h2>
          <p className="text-gray-400 text-sm mb-6">
            Configure import preferences and execute the migration pipeline.
          </p>

          <div className="space-y-6">
            {/* Mode selection card */}
            <div className="border border-gray-800 bg-gray-950/40 rounded-2xl p-5 space-y-4">
              <h4 className="text-sm font-semibold text-gray-300">Import Mode:</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => setImportMode('sync')}
                  disabled={importing}
                  className={`p-4 rounded-xl border text-left transition ${
                    importMode === 'sync'
                      ? 'border-saffron-500/60 bg-saffron-500/5 text-white'
                      : 'border-gray-800 bg-gray-900/40 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  <div className="font-semibold text-sm">Sync Mode (Default)</div>
                  <div className="text-xs text-gray-500 mt-1">Cleans existing recipe details and overwrites with fresh values. Prevents duplicates.</div>
                </button>

                <button
                  onClick={() => setImportMode('append')}
                  disabled={importing}
                  className={`p-4 rounded-xl border text-left transition ${
                    importMode === 'append'
                      ? 'border-saffron-500/60 bg-saffron-500/5 text-white'
                      : 'border-gray-800 bg-gray-900/40 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  <div className="font-semibold text-sm">Append Mode</div>
                  <div className="text-xs text-gray-500 mt-1">Inserts new records and adds to existing child lists without running deletions.</div>
                </button>
              </div>
            </div>

            {/* Ingestion warning */}
            {importMode === 'sync' && (
              <div className="p-4 bg-yellow-950/20 border border-yellow-500/20 text-yellow-300 rounded-2xl flex gap-3 text-xs leading-relaxed">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-yellow-500" />
                <div>
                  <p className="font-semibold">Warning: Destructive Sync</p>
                  <p className="text-gray-400 mt-0.5">This will delete existing child rows (steps, ingredients, nutrition, media, etc.) for the imported recipe slugs before replacing them. Make sure your Excel contains complete data.</p>
                </div>
              </div>
            )}

            {/* Run controls */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-800/60">
              <button
                onClick={() => setStep('validate')}
                disabled={importing}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-300 transition disabled:opacity-40"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Validation
              </button>

              <button
                onClick={handleStartImport}
                disabled={importing}
                className="inline-flex items-center gap-2 px-6 py-3 bg-saffron-500 hover:bg-saffron-600 disabled:bg-saffron-300 text-white font-semibold rounded-xl transition"
              >
                {importing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Ingesting Database...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" /> Execute Import
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: RESULTS */}
      {step === 'results' && importReport && (
        <div className="space-y-6 max-w-2xl mx-auto animate-fadeIn">
          {/* Header Card */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 text-center">
            <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-green-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold mb-2">Import Completed Successfully</h2>
            <p className="text-gray-400 text-sm leading-relaxed max-w-md mx-auto">
              All recipe data and their relational database links have been loaded onto the server.
            </p>
          </div>

          {/* Details breakdown */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-sm text-gray-300 border-b border-gray-800 pb-2">Ingested Record Stats:</h3>
            <div className="grid grid-cols-2 gap-4 text-sm font-medium">
              <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-800/60">
                <span className="text-gray-500">Recipes Upserted:</span>
                <span className="float-right text-saffron-400 font-mono">{importReport.details.recipes}</span>
              </div>
              <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-800/60">
                <span className="text-gray-500">Ingredients Linked:</span>
                <span className="float-right text-saffron-400 font-mono">{importReport.details.ingredients_linked}</span>
              </div>
              <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-800/60">
                <span className="text-gray-500">Steps Linked:</span>
                <span className="float-right text-saffron-400 font-mono">{importReport.details.steps_linked}</span>
              </div>
              <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-800/60">
                <span className="text-gray-500">FAQs Linked:</span>
                <span className="float-right text-saffron-400 font-mono">{importReport.details.faqs_linked}</span>
              </div>
              <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-800/60">
                <span className="text-gray-500">SEO Cards Linked:</span>
                <span className="float-right text-saffron-400 font-mono">{importReport.details.seo_linked}</span>
              </div>
              <div className="bg-gray-950/40 p-3 rounded-xl border border-gray-800/60">
                <span className="text-gray-500">Culture & History:</span>
                <span className="float-right text-saffron-400 font-mono">{importReport.details.culture_history_linked}</span>
              </div>
            </div>

            {/* Imported Slugs list */}
            {importReport.imported_recipes.length > 0 && (
              <div className="pt-2">
                <span className="text-xs text-gray-500 block mb-2 font-semibold">Imported Slugs:</span>
                <div className="flex flex-wrap gap-2">
                  {importReport.imported_recipes.map(slug => (
                    <span key={slug} className="px-2.5 py-1 bg-gray-800 border border-gray-700/60 rounded-lg text-xs font-mono text-gray-300">
                      {slug}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Complete controls */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-800/60">
            <Link
              to="/admin/recipes"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-gray-300 transition"
            >
              View Recipes Table
            </Link>

            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white font-semibold rounded-xl transition"
            >
              <RotateCcw className="w-4 h-4" /> Import Another File
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
