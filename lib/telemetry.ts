import type { LangfuseSpanProcessor } from "@langfuse/otel";

// instrumentation.ts and the route handlers are bundled apart, so a plain
// module export would give each its own copy. The processor lives on
// globalThis instead, the same way the AI SDK keeps its telemetry.
const store = globalThis as { langfuseSpanProcessor?: LangfuseSpanProcessor };

export function setLangfuseSpanProcessor(processor: LangfuseSpanProcessor) {
  store.langfuseSpanProcessor = processor;
}

// A serverless function can be frozen as soon as the response ends, taking any
// spans still waiting in the batch with it
export async function flushTraces() {
  await store.langfuseSpanProcessor?.forceFlush();
}
