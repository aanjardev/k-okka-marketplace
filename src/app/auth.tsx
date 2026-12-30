"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Lock, ArrowRight } from "@/components/icons";
import { useProfile, useDemo } from "@/lib/demo";
const titles: Record<string, string> = {
  login: "Masuk",
  register: "Buat akun",
  verify: "Verifikasi email",
  "forgot-password": "Lupa kata sandi",
  "reset-password": "Atur ulang kata sandi",
  admin: "Masuk Admin",
  "session-expired": "Sesi berakhir",
};
export default function Auth({ view: v }: { view: string }) {
  const router = useRouter();
  const [profile, save] = useProfile();
  const [, setAdmin] = useDemo("admin", true);
  const [, sign] = useDemo("signed", false);
  const [next, setNext] = useDemo("continue", "/account");
  const [step, setStep] = useDemo("verification", "register");
  const [email, setEmail] = useDemo("email", profile.email);
  const [error, setError] = useState("");
  const [show, toggle] = useState(false);
  const verify = v === "verify",
    reg = v === "register",
    forgot = v === "forgot-password",
    reset = v === "reset-password",
    admin = v === "admin";
  function finish() {
    sign(true);
    setNext("/account");
    router.replace(next === "/checkout" ? next : "/account");
  }
  return (
    <main className="grid min-h-dvh bg-white md:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-primary md:block">
        <Image
          src="/images/piknik.webp"
          fill
          priority
          className="object-cover"
          alt="Bolu pisang K-OkkA"
        />
        <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-inverse via-inverse/25 to-transparent p-12 text-white">
          <span className="font-bold tracking-widest text-mint">
            K-OKKA MARKETPLACE
          </span>
          <p className="mt-4 max-w-md text-4xl leading-tight font-extrabold">
            {admin
              ? "Kelola toko dan pesanan dalam satu tempat."
              : "Bolu pisang untuk setiap momen."}
          </p>
        </div>
      </aside>
      <section className="m-auto w-full max-w-md space-y-6 p-6 text-sm">
        <Link href="/">
          <Image
            src="/images/brand.webp"
            width={130}
            height={56}
            alt="K-OkkA · Beranda"
          />
        </Link>
        <h1 className="mt-8 text-3xl font-extrabold">{titles[v]}</h1>
        {v === "session-expired" ? (
          <>
            <p>Masuk kembali untuk melanjutkan belanja.</p>
            <Link className="action" href="/login">
              Masuk kembali
            </Link>
          </>
        ) : (
          <>
            <p className="notice line">
              <Lock />
              {verify
                ? "Kode demo untuk " + email + " adalah 123456."
                : "Simulasi frontend. Gunakan data contoh dan kata sandi fiktif."}
            </p>
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const address = String(f.get("email"));
                if (admin) {
                  setAdmin(true);
                  return router.replace("/admin");
                }
                if (verify) {
                  if (f.get("code") !== "123456")
                    return setError("Kode salah. Coba 123456.");
                  if (step === "forgot-password")
                    return router.replace("/reset-password");
                  return finish();
                }
                if ((reset || reg) && f.get("pass") !== f.get("repeat"))
                  return setError("Konfirmasi kata sandi belum cocok.");
                if (reset) return router.replace("/login");
                setEmail(address);
                if (!forgot)
                  save({
                    ...profile,
                    email: address,
                    name: reg ? String(f.get("name")) : profile.name,
                  });
                if (reg || forgot) {
                  setStep(v);
                  return router.push("/verify");
                }
                finish();
              }}
            >
              {reg && (
                <label>
                  Nama lengkap
                  <input
                    required
                    name="name"
                    className="field"
                    maxLength={50}
                  />
                </label>
              )}
              {verify ? (
                <label>
                  Kode 6 digit
                  <input
                    required
                    name="code"
                    className="field text-center text-xl tracking-widest"
                    inputMode="numeric"
                    maxLength={6}
                    pattern="[0-9]{6}"
                  />
                </label>
              ) : (
                !reset && (
                  <label>
                    Email
                    <input
                      required
                      name="email"
                      type="email"
                      className="field"
                      placeholder="nama@example.com"
                    />
                  </label>
                )
              )}
              {!verify && !forgot && (
                <>
                  <label>
                    Kata sandi {reset ? "baru" : ""}
                    <input
                      required
                      type={show ? "text" : "password"}
                      name="pass"
                      autoComplete="off"
                      minLength={8}
                      className="field"
                      placeholder="Minimal 8 karakter"
                    />
                  </label>
                  {(reg || reset) && (
                    <label>
                      Konfirmasi kata sandi
                      <input
                        required
                        className="field"
                        type={show ? "text" : "password"}
                        name="repeat"
                        autoComplete="off"
                      />
                    </label>
                  )}
                  <div className="row text-xs font-bold text-primary">
                    <button type="button" onClick={() => toggle(!show)}>
                      {show ? "Sembunyikan" : "Lihat"} kata sandi
                    </button>
                    {v === "login" && (
                      <Link href="/forgot-password">Lupa kata sandi?</Link>
                    )}
                  </div>
                </>
              )}
              {error && (
                <p role="alert" className="text-destructive">
                  {error}
                </p>
              )}
              <button className="action">
                {verify
                  ? "Verifikasi"
                  : forgot
                    ? "Kirim kode demo"
                    : reset
                      ? "Simpan dan masuk"
                      : titles[v]}
                <ArrowRight />
              </button>
            </form>
            {verify && (
              <button
                onClick={() => setError("Kode demo dikirim ulang · 123456")}
              >
                Kirim ulang kode
              </button>
            )}
            {(admin || v === "login") && (
              <button
                className="outline-btn w-full"
                onClick={() => {
                  if (admin) {
                    setAdmin(true);
                    router.push("/admin");
                  } else finish();
                }}
              >
                Gunakan akun demo
              </button>
            )}
            <Link
              className="block text-center font-bold text-primary"
              href={admin ? "/" : v === "login" ? "/register" : "/login"}
            >
              {admin
                ? "Kembali ke toko"
                : v === "login"
                  ? "Belum punya akun? Daftar"
                  : "Kembali ke halaman masuk"}
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
