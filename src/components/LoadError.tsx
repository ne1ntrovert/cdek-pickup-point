interface LoadErrorProps {
  onRetry: () => void
}

export function LoadError({ onRetry }: LoadErrorProps) {
  return (
    <div className="notice notice--error" role="alert">
      <p className="notice__title">Не удалось загрузить список пунктов выдачи</p>
      <p className="notice__text">Проверьте подключение к интернету и попробуйте ещё раз.</p>
      <button type="button" className="button button--secondary" onClick={onRetry}>
        Повторить загрузку
      </button>
    </div>
  )
}
