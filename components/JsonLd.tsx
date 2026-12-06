// Server-rendered JSON-LD. Structured data must be present in the
// initial HTML — crawlers and AI engines that do not execute
// JavaScript never see client-injected scripts (the previous
// useEffect-based version was invisible to them).
interface Props {
  schema: Record<string, unknown>;
}

export default function JsonLd({ schema }: Props) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
