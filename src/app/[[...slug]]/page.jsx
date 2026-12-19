import { ResortApp } from '@/components/ResortApp';

export default async function ResortRoutePage({ params }) {
  const resolved = await params;
  return <ResortApp initialSlug={resolved?.slug || []} />;
}
