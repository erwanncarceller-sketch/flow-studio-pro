import type { Metadata } from "next";
import Image from "next/image";
import { SITE } from "@/content/site";
export const metadata: Metadata = { alternates: { canonical: "/" } };
export default function HomePage() {
  return (
    <main className="shell simple-page" id="contenu" tabIndex={-1}>
      <p className="eyebrow">Nouveau projet</p>
      <h1>{SITE.name}</h1>
      <p className="lead">Remplacez ce contenu par une promesse précise, crédible et utile à votre public.</p>
      <Image className="demo-visual" src="/images/demo.svg" alt="" width={960} height={540} unoptimized priority />
    </main>
  );
}
