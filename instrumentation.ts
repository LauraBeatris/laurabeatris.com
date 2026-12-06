import { setLangfuseSpanProcessor } from "@/lib/telemetry";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // No keys locally: skip setup rather than have the exporter complain on every answer
  if (!process.env.LANGFUSE_PUBLIC_KEY || !process.env.LANGFUSE_SECRET_KEY) {
    return;
  }

  const [
    { registerTelemetry },
    { LangfuseSpanProcessor },
    { LangfuseVercelAiSdkIntegration },
    { NodeTracerProvider },
  ] = await Promise.all([
    import("ai"),
    import("@langfuse/otel"),
    import("@langfuse/vercel-ai-sdk"),
    import("@opentelemetry/sdk-trace-node"),
  ]);

  const processor = new LangfuseSpanProcessor({
    environment: process.env.VERCEL_ENV ?? "development",
  });

  new NodeTracerProvider({ spanProcessors: [processor] }).register();
  registerTelemetry(new LangfuseVercelAiSdkIntegration());
  setLangfuseSpanProcessor(processor);
}
