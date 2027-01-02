"use client";
import { useMarket, LoginRequired } from "./market";
import { useSearchParams } from "next/navigation";
export function Tickets({
  admin = false,
  prefix,
}: {
  admin?: boolean;
  prefix?: string;
}) {
  const search = useSearchParams();
  const { user, tickets, run } = useMarket();
  if (!user) return <LoginRequired />;
  const visible = tickets.filter(
    (t) =>
      (admin || t.userId === user.id) &&
      (!prefix || t.subject.startsWith(prefix + " · ")),
  );
  return (
    <section className="panel space-y-4">
      {!admin && <h2 className="heading">Tiket bantuan</h2>}
      {admin && !visible.length && (
        <p>{prefix ? "Belum ada laporan." : "Belum ada tiket."}</p>
      )}
      {!admin && (
        <form
          className="form-stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            if (await run("ticket", Object.fromEntries(new FormData(form))))
              form.reset();
          }}
        >
          <label>
            Subjek
            <input
              className="field"
              required
              name="subject"
              maxLength={100}
              defaultValue={search.get("subject") ?? ""}
            />
          </label>
          <label>
            Pesan atau laporan
            <textarea className="field" required name="message" />
          </label>
          <button className="action">Kirim tiket</button>
        </form>
      )}
      {visible.map((t) => (
        <div key={t.id} className="space-y-3 border-t pt-4">
          <b>{t.subject}</b>
          <p>{t.message}</p>
          {t.response ? (
            <p className="notice">{t.response}</p>
          ) : admin ? (
            <form
              className="line"
              onSubmit={(e) => {
                e.preventDefault();
                void run("answer", {
                  id: t.id,
                  response: new FormData(e.currentTarget).get("response"),
                });
              }}
            >
              <input
                required
                className="field flex-1"
                name="response"
                placeholder="Jawaban"
              />
              <button className="action">Jawab</button>
            </form>
          ) : (
            <span className="chip">Menunggu jawaban</span>
          )}
        </div>
      ))}
    </section>
  );
}
