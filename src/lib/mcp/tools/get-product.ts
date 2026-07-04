import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { mcpSupabase } from "../supabase";

export default defineTool({
  name: "get_product",
  title: "Get product",
  description: "Fetch a single product (with its variants, if any) by product ID.",
  inputSchema: {
    id: z.string().describe("The product's ID."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ id }) => {
    const sb = mcpSupabase();
    const [{ data: product, error: pErr }, { data: variants, error: vErr }] = await Promise.all([
      sb.from("products").select("*").eq("id", id).maybeSingle(),
      sb.from("product_variants").select("*").eq("product_id", id).order("sort_order"),
    ]);
    if (pErr) return { content: [{ type: "text", text: `Error: ${pErr.message}` }], isError: true };
    if (!product) return { content: [{ type: "text", text: "Product not found." }], isError: true };
    const payload = { product, variants: vErr ? [] : (variants ?? []) };
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    };
  },
});
