import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-muted flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="text-6xl font-bold text-muted-foreground font-display">404</p>
        <h1 className="mt-4 text-2xl font-bold text-foreground">Page Not Found</h1>
        <p className="mt-2 text-muted-foreground">The page you are looking for does not exist or has been moved.</p>
        <Link href="/" className="mt-6 inline-block px-6 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
