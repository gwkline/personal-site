/** A Home section title at full scale, with one quiet link beside it. */
export const ChapterHeader = ({
  action,
  title,
}: {
  action?: React.ReactNode;
  title: string;
}) => (
  <header className="flex items-end justify-between gap-4">
    <h2 className="font-heading font-semibold text-3xl max-[22rem]:text-2xl sm:text-5xl lg:text-6xl">
      {title}
    </h2>
    {action ? <div className="shrink-0 sm:pb-1">{action}</div> : null}
  </header>
);
