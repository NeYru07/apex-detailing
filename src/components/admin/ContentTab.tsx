import { categoryLabel } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import { CaseCreateForm } from "./CaseCreateForm";
import { CasesList } from "./CasesList";
import { ServiceForm } from "./ServiceForm";

export async function ContentTab() {
  const [services, cases] = await Promise.all([
    prisma.service.findMany({
      orderBy: [{ category: "asc" }, { priceClass1: "asc" }],
    }),
    prisma.portfolioCase.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-16">
      <section>
        <h2 className="font-display text-xl">Услуги и цены</h2>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Название не редактируется: по нему главная находит услуги для
          комплексов. Удаление услуги убирает её из калькулятора и прайса;
          старые заявки сохраняют название как текст.
        </p>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {services.map((s) => (
            <ServiceForm key={s.id} service={s} />
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-xl">Портфолио</h2>
        <CaseCreateForm />
        <CasesList
          cases={cases.map((c) => ({
            id: c.id,
            carTitle: c.carTitle,
            categoryLabel: categoryLabel(c.category),
            imageUrl: c.imageUrl,
          }))}
        />
      </section>
    </div>
  );
}
