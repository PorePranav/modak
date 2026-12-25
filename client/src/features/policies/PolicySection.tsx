import type { Props } from '../../types/types';

type PolicySectionProps = Props & {
  title: string;
};

export default function PolicySection({ title, children }: PolicySectionProps) {
  return (
    <section>
      <h2 className="text-lg font-extrabold">{title}</h2>
      <div className="mt-2 space-y-3 leading-relaxed [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
