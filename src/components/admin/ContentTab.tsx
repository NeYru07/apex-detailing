import { categoryLabel } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import { CaseForm } from "./CaseForm";
import { CasesList } from "./CasesList";
import { ServiceCreateForm } from "./ServiceCreateForm";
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
          Название существующей услуги не редактируется: по нему главная находит
          услуги для комплексов. Удаление убирает услугу из калькулятора и
          прайса; старые заявки сохраняют название как текст.
        </p>
        <div className="mt-6">
          <ServiceCreateForm />
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {services.map((s) => (
            <ServiceForm key={s.id} service={s} />
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-display text-xl">Портфолио</h2>
        <CaseForm />
        <CasesList
          cases={cases.map((c) => ({
            id: c.id,
            carTitle: c.carTitle,
            category: c.category,
            categoryLabel: categoryLabel(c.category),
            workSummary: c.workSummary,
            materials: c.materials,
            duration: c.duration ?? "",
            imageUrl: c.imageUrl,
          }))}
        />
      </section>
    </div>
  );
}
