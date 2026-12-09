import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Navy "become a host" band on the home page. */
export function HostPromoBanner() {
  return (
    <section className="grid overflow-hidden rounded-2xl bg-secondary text-secondary-foreground md:grid-cols-2">
      <div className="flex flex-col justify-center gap-4 p-8 sm:p-12">
        <p className="text-label text-pink-200">Become a host</p>
        <h2 className="text-h2">Your car could be earning while you are not driving it</h2>
        <p className="max-w-prose text-body-lg text-secondary-foreground/85">
          List it in minutes, choose when it is available and set your own price. Every trip includes
          protection for you and your car.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild size="lg">
            <Link href="/list-your-car">List your car</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="text-secondary-foreground hover:bg-secondary-foreground/10 hover:text-secondary-foreground"
          >
            <Link href="/how-it-works#hosting">How hosting works</Link>
          </Button>
        </div>
      </div>
      <div className="relative min-h-64">
        <Image
          src="https://images.unsplash.com/photo-1541348263662-e068662d82af?auto=format&fit=crop&w=1200&q=80"
          alt=""
          fill
          sizes="(min-width: 768px) 620px, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
