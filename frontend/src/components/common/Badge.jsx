export const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary: 'bg-[#633D29]/10 text-[#633D29] border-[#633D29]/25',
    accent: 'bg-[#E8D5C1]/25 text-[#321B12] border-[#E8D5C1]/60',
    cyan: 'bg-[#E8D5C1]/25 text-[#321B12] border-[#E8D5C1]/60',
    contrast: 'bg-[#633D29]/10 text-[#633D29] border-[#633D29]/25',
    burgundy: 'bg-[#633D29]/10 text-[#633D29] border-[#633D29]/25',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    slate: 'bg-slate-100 text-[#633D29] border-[#D8C3AE]',
    neutral: 'bg-slate-100 text-[#633D29] border-[#D8C3AE]'
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        variants[variant] || variants.primary
      } ${className}`}
    >
      {children}
    </span>
  );
};
