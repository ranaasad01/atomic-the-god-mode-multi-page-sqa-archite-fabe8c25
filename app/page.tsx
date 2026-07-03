import LanguageToggle from "@/components/LanguageToggle";
import LocaleProvider from "@/components/LocaleProvider";
import MatrixNav from "@/components/MatrixNav";
import QuantumSphereCanvas from "@/components/QuantumSphereCanvas";

export default function Home() {
  return (
    <main className="min-h-screen">
      <LanguageToggle />
      <LocaleProvider />
      <MatrixNav />
      <QuantumSphereCanvas />
    </main>
  );
}
