import { useEffect, useState } from 'react'
import { ApprovalService } from '../services/ApprovalService'
import type { ApprovalAttachment } from '../types/approval'

interface Props {
  approvalId: number
  versaoId: number
  canEdit?: boolean
}

export function ApprovalAttachmentsPanel({ approvalId, versaoId, canEdit = false }: Props) {
  const [attachments, setAttachments] = useState<ApprovalAttachment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setAttachments([])

    ApprovalService.getAttachments(approvalId, versaoId)
      .then(data => {
        if (active) setAttachments(data)
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar anexos.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [approvalId, versaoId, refreshKey])

  return (
    <section className="mt-5 border-t border-slate-200 pt-5">
      <h3 className="text-xs font-semibold uppercase text-slate-500">
        Anexos
      </h3>

      {canEdit && (
        <div className="mt-3">
          <input
            type="file"
            aria-label="Adicionar anexo"
            accept=".pdf,.xls,.xlsx,.xlsm,.csv,.doc,.docx,.jpg,.jpeg,.png,.gif,.bmp,.tif,.tiff"
            disabled={uploading}
            onChange={async event => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              if (!file) return

              setUploading(true)
              setUploadError('')

              try {
                await ApprovalService.addAttachment(approvalId, versaoId, file)
                setRefreshKey(value => value + 1)
              } catch (err: unknown) {
                setUploadError(
                  err instanceof Error ? err.message : 'Erro ao adicionar anexo.',
                )
              } finally {
                setUploading(false)
              }
            }}
            className="w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-indigo-600"
          />

          {uploading && <p className="mt-2 text-sm">Adicionando...</p>}
          {uploadError && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {uploadError}
            </p>
          )}
        </div>
      )}

      {loading && <p className="mt-3 text-sm">Carregando...</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}

      {!loading && !error && (
        <ul className="mt-3 space-y-2">
          {attachments.map(item => (
            <li
              key={item.id}
              className="flex flex-wrap justify-between gap-2 rounded-xl border border-slate-200 p-3 text-sm"
            >
              <span>{item.nomeArquivo}</span>
              <span className="text-slate-500">
                {(item.tamanhoBytes / 1024).toLocaleString('pt-BR', {
                  maximumFractionDigits: 1,
                })} KB
              </span>

              {canEdit && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={async () => {
                    setUploading(true)
                    setUploadError('')

                    try {
                      await ApprovalService.removeAttachment(
                        approvalId,
                        versaoId,
                        item.id,
                      )
                      setRefreshKey(value => value + 1)
                    } catch (err: unknown) {
                      setUploadError(
                        err instanceof Error ? err.message : 'Erro ao remover anexo.',
                      )
                    } finally {
                      setUploading(false)
                    }
                  }}
                  className="text-[#e63719] disabled:opacity-50"
                >
                  Remover
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && attachments.length === 0 && (
        <p className="mt-3 text-sm text-slate-500">Nenhum anexo.</p>
      )}

      {import.meta.env.VITE_USE_APPROVAL_MOCKS === 'true' && (
        <p className="mt-2 text-xs text-slate-400">
          MOCK: somente metadados, sem arquivo para download.
        </p>
      )}
    </section>
  )
}
