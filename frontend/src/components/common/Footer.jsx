export const Footer = ({ onNavigate }) => {
  const links = [['home', 'Home'], ['catalog', 'Catalog'], ['marketplace', 'Marketplace'], ['orders', 'Orders'], ['cart', 'Cart'], ['profile', 'Account']];
  return (
    <footer className="mt-auto border-t border-[#D8C3AE] bg-[#FFFCF8]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="font-semibold text-[#321B12]">CollegeCart <span className="font-normal text-[#715744]">· Campus marketplace</span></p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-[#633D29]" aria-label="Footer navigation">
          {links.map(([tab, label]) => <button key={tab} type="button" onClick={() => onNavigate?.(tab)} className="min-h-8 rounded underline-offset-4 hover:text-[#321B12] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#633D29]">{label}</button>)}
        </nav>
      </div>
    </footer>
  );
};
