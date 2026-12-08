interface PageHeaderProps {
  title: string;
}

/** Grey rounded header with the page title (dark red) and the CIC logo. Figma: "Header". */
export default function PageHeader({ title }: PageHeaderProps) {
  return (
    <header className="flex h-[69px] w-full items-center justify-between overflow-hidden rounded-pill bg-surface px-4 shadow-lip">
      <h1 className="whitespace-nowrap text-title font-extrabold text-brand">{title}</h1>
      <img
        src="/cic-logo.png"
        alt="Canadian International College"
        className="h-[45px] w-[120px] shrink-0 object-cover"
      />
    </header>
  );
}
