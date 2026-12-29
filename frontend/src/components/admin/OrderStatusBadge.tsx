const STATUS_STYLES: Record<string, string> = {
  pending: 'border-[#f0d08a] bg-[#fff8e6] text-[#8a5a00]',
  confirmed: 'border-[#b8cdf5] bg-[#eef4ff] text-[#1f4fa8]',
  processing: 'border-[#d6c3f5] bg-[#f5efff] text-[#5b2d9e]',
  shipped: 'border-[#a9dbe8] bg-[#edf9fc] text-[#0e6680]',
  delivered: 'border-[#a7e3c1] bg-[#effbf4] text-[#1e7e46]',
  cancelled: 'border-[#ecc7c7] bg-[#fdf2f2] text-[#c0392b]',
};

interface OrderStatusBadgeProps {
  status: string;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-[0.72rem] font-bold tracking-wide uppercase ${
        STATUS_STYLES[status] ?? 'border-line bg-well text-muted'
      }`}
    >
      {status}
    </span>
  );
}
