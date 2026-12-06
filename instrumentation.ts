export async function register() {
  // The OpenTelemetry Node SDK only runs on the Node.js runtime
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { isLangfuseConfigured, setLangfuseSpanProcessor } = await import(
    "@/lib/telemetry"
  );

  // Without keys (locally, say) there's nowhere to send traces, so skip the
  // whole setup rather than have the exporter complain on every answer.
  if (!isLangfuseConfigured()) return;

  const [{ registerTelemetry }, { LangfuseSpanProcessor }, otel, sdk] =
    await Promise.all([
      import("ai"),
      import("@langfuse/otel"),
      import("@langfuse/vercel-ai-sdk"),
      import("@opentelemetry/sdk-node"),
    ]);

  const processor = new LangfuseSpanProcessor({
    environment: process.env.VERCEL_ENV ?? "development",
  });

  new sdk.NodeSDK({ spanProcessors: [processor] }).start();
  registerTelemetry(new otel.LangfuseVercelAiSdkIntegration());
  setLangfuseSpanProcessor(processor);
}
