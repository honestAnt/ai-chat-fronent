interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
  children?: React.ReactNode
}

export function EmptyState({ icon = '💬', title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-6">
      <div className="text-4xl mb-4">{icon}</div>
      <div className="text-lg font-medium mb-2">{title}</div>
      {description && <div className="text-dark-textSecondary text-sm mb-4">{description}</div>}
      {children}
    </div>
  )
}