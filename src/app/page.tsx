import { Hero } from "@/components/home/Hero";
import { Packages } from "@/components/home/Packages";
import { Advantages } from "@/components/home/Advantages";
import { Process } from "@/components/home/Process";
import { LatestWorks } from "@/components/home/LatestWorks";
import { ConsultationSection } from "@/components/home/ConsultationSection";
import { ColorStudioSection } from "@/components/home/ColorStudioSection";

export const revalidate = 60;

export default function HomePage() {
  return (
    <>
      <Hero />
      <Packages />
      <ColorStudioSection />
      <Advantages />
      <Process />
      <LatestWorks />
      <ConsultationSection />
    </>
  );
}
