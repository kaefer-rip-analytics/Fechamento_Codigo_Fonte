import { useHistory } from '../hooks/useHistory'

interface Props {
  entidade: string
  registroId: string
  onFechar: () => void
}

export function HistoryPanel({
  entidade,
  registroId,
  onFechar,
}: Props) {
  const { historicos, carregando, erro } = useHistory(
    entidade,
    registroId,
  )

  return (
    <section className="my-4 rounded border bg-white p-4">
      <header className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">Histórico</h2>
        <button type="button" onClick={onFechar}>
          Fechar
        </button>
      </header>

      {carregando && <p>Carregando...</p>}
      {erro && <p role="alert">{erro}</p>}

      {!carregando && !erro && historicos.length === 0 && (
        <p>Nenhum histórico encontrado.</p>
      )}

      {historicos.map(h => (
        <article key={h.id} className="mb-3 rounded border p-3">
          <p><strong>{h.acao}</strong> · Registro #{h.id}</p>
          <p>Responsável: {h.nomeResponsavel}</p>
          <p>
            Data (UTC): {new Date(h.dataEvento).toLocaleString(
              'pt-BR',
              { timeZone: 'UTC' },
            )}
          </p>

          {h.motivo && <p>Motivo: {h.motivo}</p>}

          {h.valoresAnteriores && (
            <details>
              <summary>Valores anteriores</summary>
              <pre className="overflow-auto whitespace-pre-wrap">
                {h.valoresAnteriores}
              </pre>
            </details>
          )}

          {h.valoresNovos && (
            <details>
              <summary>Valores novos</summary>
              <pre className="overflow-auto whitespace-pre-wrap">
                {h.valoresNovos}
              </pre>
            </details>
          )}
        </article>
      ))}
    </section>
  )
}
