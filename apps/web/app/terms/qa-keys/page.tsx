import { AiKeysManager } from "@/_pages/account/ai-keys/ui/ai-keys-manager";
export default async function P({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const { n } = await searchParams;
  const all = ["gemini", "openai", "claude", "other", "gemini"].map((p, i) => ({ id: `k${i}`, provider: p as never, model: i === 3 ? "my-custom-model" : "gpt-6-luna", baseUrl: null, last4: `A${i}Z9`, active: i === 0 }));
  return <div className="p-4"><AiKeysManager keys={all.slice(0, Number(n ?? 2))} locale="vi" /></div>;
}
