interface ResellerBalanceCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  description?: string;
  actionLinkText?: string;
  onActionClick?: () => void;
}

export function ResellerBalanceCard({
  title,
  value,
  icon,
  description,
  actionLinkText,
  onActionClick,
}: ResellerBalanceCardProps) {
  return (
    <div className="flex flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-sm h-full">
      <div className="flex items-center gap-3 mb-2">
        {icon && <div className="text-xl text-gray-600">{icon}</div>}
        <p className="text-sm font-semibold text-gray-700">{title}</p>
      </div>
      <div className="flex-grow mb-3">
        <p className="text-xl md:text-2xl font-bold text-green-600">{value}</p>
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </div>
      {actionLinkText && onActionClick && (
        <button
          onClick={onActionClick}
          className="text-sm font-semibold text-blue-600 hover:underline text-left p-0 mt-auto"
        >
          {actionLinkText}
        </button>
      )}
    </div>
  );
}
