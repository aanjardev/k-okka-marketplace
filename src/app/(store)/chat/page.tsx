import { Conversations } from "@/components/conversations";
export default function Chat() {
  return (
    <main className="mx-auto max-w-6xl md:px-6 md:py-5">
      <h1 className="sr-only">Pesan</h1>
      <Conversations />
    </main>
  );
}
