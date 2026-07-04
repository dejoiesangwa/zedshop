import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { mcpSupabase } from "../supabase";

export default defineTool({
  name: "search_products",
  title: "Search products",
  description: "Search products by keyword across name, description, and category.",
  inputSchema: {
    query: z.string().min(1).describe("Search keyword."),
    limit: z.number().int().min(1).max(50).default(10),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, limit }) => {
    const sb = mcpSupabase();
    const like = `%${query.replace(/[%_]/g, "")}%`;
    const { data, error } = await sb
      .from("products")
      .select("id,name,category,price,rating,badge,stock")
      .or(`name.ilike.${like},description.ilike.${like},category.ilike.${like}`)
      .limit(limit);
    if (error) return { content: [{ type: "text", text: `Error: ${error.message}` }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      structuredContent: { results: data ?? [] },
    };
  },
});
