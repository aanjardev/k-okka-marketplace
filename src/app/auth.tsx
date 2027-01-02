"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Lock, ArrowRight, Store, User } from "@/components/icons";
import { authRequest, useMarket } from "@/components/market";
const titles: Record<string, string> = {
  login: "Masuk Pelanggan",
  seller: "Masuk Seller",
  register: "Buat akun",
  verify: "Verifikasi email",
  "forgot-password": "Lupa kata sandi",
  "reset-password": "Atur ulang kata sandi",
  admin: "Masuk Admin",
  "session-expired": "Sesi berakhir",
};
export default function Auth({ view: v }: { view: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const seller = v === "seller";
  const sellerFlow =
    seller ||
    (["register", "verify", "forgot-password", "reset-password"].includes(v) &&
      params.get("seller") === "1");
  const returnTo = params.get("next");
  const destination =
    returnTo &&
    /^\/seller\/[a-z0-9/-]+$/i.test(returnTo) &&
    returnTo !== "/seller/login"
      ? returnTo
      : "/seller";
  function authPath(path: string) {
    if (!sellerFlow) return path;
    const query = new URLSearchParams();
    if (path === "/login") path = "/seller/login";
    else query.set("seller", "1");
    if (destination !== "/seller") query.set("next", destination);
    return path + (query.size ? "?" + query : "");
  }
  const { google, local } = useMarket();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [show, toggle] = useState(false);
  const verify = v === "verify",
    reg = v === "register",
    forgot = v === "forgot-password",
    reset = v === "reset-password",
    admin = v === "admin";
  async function submit(f: FormData) {
    setError("");
    setBusy(true);
    try {
      const email = String(f.get("email")).trim();
      const password = String(f.get("pass"));
      if ((reg || reset) && password !== f.get("repeat"))
        throw Error("Konfirmasi kata sandi belum cocok.");
      if (reg) {
        await authRequest("sign-up/email", {
          name: f.get("name"),
          email,
          password,
        });
        sessionStorage.setItem("email", email);
        router.push(authPath("/verify"));
        return;
      }
      if (forgot) {
        await authRequest("email-otp/send-verification-otp", {
          email,
          type: "forget-password",
        });
        sessionStorage.setItem("email", email);
        router.push(authPath("/reset-password"));
        return;
      }
      if (reset || verify) {
        const email = sessionStorage.getItem("email");
        if (!email) throw Error("Silakan ulangi dari halaman masuk.");
        await authRequest(
          reset ? "email-otp/reset-password" : "email-otp/verify-email",
          { email, password, otp: f.get("code") },
        );
        router.replace(authPath("/login"));
        return;
      }
      await authRequest("sign-in/email", { email, password });
      if (seller || admin) {
        sessionStorage.removeItem("next");
        location.assign(admin ? "/admin" : destination);
        return;
      }
      const cart = JSON.parse(sessionStorage.getItem("kokka:guest") || "{}");
      if (Object.keys(cart).length) {
        const result = await fetch("/api/market", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "merge", cart }),
        });
        if (result.ok) sessionStorage.removeItem("kokka:guest");
      }
      const next = sessionStorage.getItem("next") || "/account";
      sessionStorage.removeItem("next");
      location.assign(
        /^\/checkout\?buy=[a-z0-9_-]+&qty=[1-9]\d?$/i.test(next)
          ? next
          : /^\/[a-z0-9/-]+$/i.test(next) &&
              !/^\/(?:seller|admin)(?:\/|$)/i.test(next) &&
              !next.startsWith("//")
            ? next
            : "/account",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal terhubung");
    } finally {
      setBusy(false);
    }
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
            {sellerFlow ? "K-OKKA SELLER CENTER" : "K-OKKA MARKETPLACE"}
          </span>
          <p className="mt-4 max-w-md text-4xl leading-tight font-extrabold">
            {sellerFlow
              ? "Kelola produk, pesanan, dan penjualan toko Anda."
              : admin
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
              {sellerFlow ? (
                <Store className="shrink-0" />
              ) : (
                <Lock className="shrink-0" />
              )}
              {verify || reset
                ? "Masukkan kode 6 digit. " +
                  (local
                    ? "Mode lokal, lihat terminal server."
                    : "Periksa email Anda.")
                : sellerFlow
                  ? reg
                    ? "Buat akun K-OkkA untuk mulai membuka toko."
                    : "Gunakan email pemilik atau staf toko untuk masuk ke Seller Center."
                  : admin
                    ? "Khusus administrator K-OkkA."
                    : "Masuk untuk berbelanja dan melacak pesanan Anda."}
            </p>
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                void submit(new FormData(e.currentTarget));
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
              {verify || reset ? (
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
                    {(v === "login" || seller) && (
                      <Link href={authPath("/forgot-password")}>
                        Lupa kata sandi?
                      </Link>
                    )}
                  </div>
                </>
              )}
              {error && (
                <p role="alert" className="text-destructive">
                  {error}
                </p>
              )}
              <button className="action" disabled={busy}>
                {verify
                  ? "Verifikasi"
                  : forgot
                    ? "Kirim kode"
                    : reset
                      ? "Simpan dan masuk"
                      : titles[v]}
                <ArrowRight />
              </button>
            </form>
            {(verify || reset) && (
              <button
                onClick={async () => {
                  try {
                    await authRequest("email-otp/send-verification-otp", {
                      email: sessionStorage.getItem("email"),
                      type: reset ? "forget-password" : "email-verification",
                    });
                    setError("Kode dikirim ulang.");
                  } catch {
                    setError("Coba lagi nanti.");
                  }
                }}
              >
                Kirim ulang kode
              </button>
            )}
            {google && (v === "login" || seller) && (
              <button
                className="outline-btn w-full"
                onClick={async () => {
                  const response = await authRequest("sign-in/social", {
                    provider: "google",
                    callbackURL: seller ? destination : "/account",
                  });
                  location.assign(response.url);
                }}
              >
                Masuk dengan Google
              </button>
            )}
            <Link
              className="block text-center font-bold text-primary"
              href={
                admin
                  ? "/"
                  : authPath(v === "login" || seller ? "/register" : "/login")
              }
            >
              {admin
                ? "Kembali ke toko"
                : seller
                  ? "Belum punya akun? Daftar untuk berjualan"
                  : v === "login"
                    ? "Belum punya akun? Daftar"
                    : "Kembali ke halaman masuk"}
            </Link>
            {(seller || v === "login") && (
              <div className="border-t border-surface-high pt-5">
                <Link
                  className="outline-btn w-full"
                  href={seller ? "/login" : "/seller/login"}
                >
                  {seller ? <User /> : <Store />}
                  {seller ? "Masuk sebagai pelanggan" : "Masuk sebagai seller"}
                </Link>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
