import { ColorStudio } from "@/components/studio/ColorStudio";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ColorStudioSection() {
  return (
    <section id="color-studio" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHeading
        eyebrow="Цветная оклейка"
        title="Примерьте новый цвет"
        subtitle="Выберите оттенок и отделку, посмотрите автомобиль со всех сторон. Понравилось: запишитесь на расчёт."
      />
      <div className="mt-14">
        <ColorStudio />
      </div>
    </section>
  );
}
