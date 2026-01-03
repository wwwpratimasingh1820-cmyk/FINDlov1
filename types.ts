
export interface Tool {
  name: string;
  description: string;
  free_tier: string;
  credit_card_required: boolean | "unknown";
  official_link: string;
  confidence_score: number;
}

export interface SearchResponse {
  results: Tool[];
  query_understood_as: string;
  sources_checked: number;
  source_links: SourceLink[];
}

export interface SourceLink {
  uri: string;
  title: string;
}
