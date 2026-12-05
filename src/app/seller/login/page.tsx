import { redirect } from "next/navigation";
import SellerLoginForm from "./SellerLoginForm";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function SellerLoginPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  // Scrub credentials left by an older GET submission before rendering the form.
  if (
    Object.prototype.hasOwnProperty.call(params, "email") ||
    Object.prototype.hasOwnProperty.call(params, "password")
  ) {
    redirect("/seller/login");
  }

  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  const initialError =
    error === "invalid"
      ? "Akun ini tidak berwenang sebagai penjual."
      : error === "unavailable"
        ? "Login belum tersedia. Coba lagi sebentar."
        : "";

  return <SellerLoginForm initialError={initialError} />;
}
