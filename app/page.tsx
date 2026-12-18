import Welcome from "@/components/Welcome";
import ShimmerQuote from "@/components/ShimmerQuote";
import BootcampFooter from "@/components/BootcampFooter";
import CloudParallax from "@/components/CloudParallax";

export default function Home() {
  const motto = process.env.NEXT_PUBLIC_MOTTO;

  return (
    <>
      <CloudParallax />

      <main className="relative z-10 min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center px-6">
          {motto ? <ShimmerQuote text={motto} /> : <Welcome />}
        </div>

        <BootcampFooter />
      </main>
    </>
  );
}
