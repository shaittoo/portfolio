import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[80svh] w-full max-w-5xl flex-col justify-center px-4 py-24 sm:px-6">
      <p className="caption-4 font-mono text-muted">404</p>
      <h1 className="heading-3 sm:heading-2 hero-gradient mt-2 max-w-[680px] pb-1">This page doesn’t exist.</h1>
      <p className="body-3 mt-4 text-muted">The link may be old, or the case study isn’t written yet.</p>
      <Link
        href="/"
        className="focus-ring button-md mt-8 inline-flex w-fit rounded-full bg-foreground px-3 py-2 text-background transition-[opacity,transform] duration-300 ease-out-soft hover:opacity-85 active:scale-[0.98]"
      >
        Back to the homepage
      </Link>
    </main>
  );
}
