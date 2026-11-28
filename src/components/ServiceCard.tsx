import { Icon } from './Icon.tsx';
import type { IconName } from './Icon.tsx';

export function ServiceCard({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <div className="group grid h-full grid-cols-[56px_1fr] gap-x-4 rounded-card-sm bg-white p-5.5 pb-6 transition-[translate,box-shadow] duration-200 ease-calm md:block md:rounded-card md:px-7 md:pt-6.5 md:pb-7 pointer-fine:hover:-translate-y-1 pointer-fine:hover:shadow-card">
      <span className="row-span-2 grid size-14 place-items-center rounded-tile-sm bg-sky text-navy transition-[translate] duration-200 ease-calm md:mb-5.5 md:size-15 md:rounded-tile pointer-fine:group-hover:-translate-y-0.5">
        <Icon name={icon} className="size-7" strokeWidth={1.9} />
      </span>
      <h3 className="text-[1.3125rem] leading-tight font-extrabold text-navy">{title}</h3>
      <p className="mt-1 text-base md:mt-2.5 md:text-[1.03125rem]">{text}</p>
    </div>
  );
}
