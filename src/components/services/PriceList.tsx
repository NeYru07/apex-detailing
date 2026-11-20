import type { Service } from "@/generated/prisma/client";
import { Reveal } from "@/components/ui/Reveal";
import { formatRub } from "@/lib/pricing";
import { groupByCategory } from "@/lib/service-categories";

export function PriceList({ services }: { services: Service[] }) {
  const groups = groupByCategory(services);

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <Reveal key={group.key}>
          <section className="glass overflow-hidden rounded-3xl">
            <header className="border-b border-white/10 px-6 py-5">
              <h3 className="font-display text-lg">{group.label}</h3>
              <p className="mt-1 text-sm text-zinc-400">{group.hint}</p>
            </header>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-medium">
                      Услуга
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right font-medium"
                    >
                      I класс
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right font-medium"
                    >
                      II класс
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right font-medium"
                    >
                      III класс
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-right font-medium"
                    >
                      Срок
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {group.items.map((s) => (
                    <tr key={s.id} className="transition hover:bg-white/[0.03]">
                      <th scope="row" className="px-6 py-4 font-normal">
                        <span className="font-medium">{s.title}</span>
                        <span className="mt-0.5 block text-xs text-zinc-500">
                          {s.description}
                        </span>
                      </th>
                      <td className="px-4 py-4 text-right tabular-nums">
                        {formatRub(s.priceClass1)}
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        {formatRub(s.priceClass2)}
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        {formatRub(s.priceClass3)}
                      </td>
                      <td className="px-6 py-4 text-right text-zinc-400">
                        {s.duration}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </Reveal>
      ))}
    </div>
  );
}
