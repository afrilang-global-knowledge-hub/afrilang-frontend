import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="text-neutral-600">The page you’re looking for doesn’t exist.</p>
      <Link href="/" className="text-brand underline underline-offset-4">
        Back to home
      </Link>
    </main>
  );
}
