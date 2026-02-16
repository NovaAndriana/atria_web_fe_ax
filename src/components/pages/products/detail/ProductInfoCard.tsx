interface ProductInfoCardProps {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  iconColorClass?: string;
}

export default function ProductInfoCard({
  icon: Icon,
  title,
  subtitle,
  iconColorClass = "text-yellow-500",
}: ProductInfoCardProps) {
  return (
    <div className="flex items-center gap-3 px-3 py-4 rounded-sm border-b">
      <Icon className={`w-5 h-5 ${iconColorClass} flex-shrink-0`} />
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}
