import Link from 'next/link';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ErrorPage({ searchParams }: Props) {
  const params = await searchParams;
  const message = typeof params.error === 'string' ? params.error : 'Something went wrong.';

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-2 text-xl font-semibold text-red-800">Error</h1>
      <p className="mb-6 text-stone-600">{message}</p>
      <Link
        href="/"
        className="rounded bg-stone-800 px-4 py-2 text-white hover:bg-stone-900"
      >
        Back to home
      </Link>
    </div>
  );
}
