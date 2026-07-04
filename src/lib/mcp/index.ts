import { defineMcp } from "@lovable.dev/mcp-js";
import listProducts from "./tools/list-products";
import getProduct from "./tools/get-product";
import searchProducts from "./tools/search-products";

export default defineMcp({
  name: "storefront-mcp",
  title: "Storefront MCP",
  version: "0.1.0",
  instructions:
    "Read-only access to the storefront catalog. Use `search_products` to find items by keyword, `list_products` to browse (optionally by category), and `get_product` to fetch full details and variants for a specific product ID.",
  tools: [listProducts, getProduct, searchProducts],
});
