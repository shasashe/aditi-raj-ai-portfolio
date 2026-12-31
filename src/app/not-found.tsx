import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-32">
      <p className="meta">404</p>
      <h1 className="display h2 mt-4">This page does not exist.</h1>
      <Link href="/" className="btn mt-8">Return home</Link>
    </div>
  );
}
