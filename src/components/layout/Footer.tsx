import Link from "next/link";
import { cacheLife } from "next/cache";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 py-10 text-sm text-zinc-500">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
        <p>
          © <CopyrightYear /> APEX DETAILING. Защитная оклейка и детейлинг.
        </p>
        <nav className="flex gap-6">
          <Link href="/services" className="hover:text-accent">
            Услуги
          </Link>
          <Link href="/portfolio" className="hover:text-accent">
            Портфолио
          </Link>
          <Link href="/contacts" className="hover:text-accent">
            Контакты
          </Link>
        </nav>
      </div>
    </footer>
  );
}
