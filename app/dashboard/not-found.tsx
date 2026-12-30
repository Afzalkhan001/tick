import Link from "next/link";

export default function NotFound() {
  return (
    <div className="lead">
      <h1>We can't find that page.</h1>
      <p>
        If you were after a statement, it may not be ready yet.{" "}
        <Link href="/dashboard/statements">See all statements</Link>
      </p>
    </div>
  );
}
