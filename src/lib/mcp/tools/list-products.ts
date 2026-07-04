import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { mcpSupabase } from "../supabase";

export default defineTool({
  name: "list_products",
  title: "List products",
  description: "List products from the store catalog, optionally filtered by category.",
  inputSchema: {
    category: z.string().optional().describe("Filter by product category (exact match)."),
    limit: z.number().int().min(1).max(100).default(20).describe("Max number of products to return."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ category, limit }) => {
    const sb = mcpSupabase();
    let q = sb.from("products").select("id,name,category,price,rating,reviews_count,badge,stock,description").limit(limit);
    if (category) q = q.eq("category", category);
    const { data, error } = await q;
    if (error) return { content: [{ type: "text", text: `Error: ${error.message}` }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      structuredContent: { products: data ?? [] },
    };
  },
});
