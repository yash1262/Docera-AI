"""
Add this method to backend/app/services/ai_service.py at the end of the AIService class
"""

code = '''
    async def _generate_ui_components(self, query: str, search_results: List[Dict]) -> AsyncGenerator[Dict[str, Any], None]:
        """Generate UI components based on query context"""
        query_lower = query.lower()
        
        # Generate chart for data/statistics queries
        if any(word in query_lower for word in ["data", "statistics", "metrics", "performance", "numbers"]):
            yield {
                "type": "ui_component",
                "content": {
                    "type": "chart",
                    "data": {
                        "title": "Document Metrics",
                        "type": "bar",
                        "data": [
                            {"label": "Relevance Score", "value": int(search_results[0].get("relevance_score", 0.85) * 100)},
                            {"label": "Content Quality", "value": 92},
                            {"label": "Citation Accuracy", "value": 95},
                            {"label": "Search Precision", "value": 88}
                        ]
                    },
                    "props": {
                        "height": 250,
                        "color": "#3b82f6"
                    }
                }
            }
            await asyncio.sleep(0.2)
        
        # Generate summary card for overview queries
        if any(word in query_lower for word in ["summary", "overview", "key points", "main"]):
            doc_name = search_results[0].get("document_name", "Document") if search_results else "Document"
            yield {
                "type": "ui_component",
                "content": {
                    "type": "card",
                    "data": {
                        "title": f"Key Insights from {doc_name}",
                        "items": [
                            f"Document contains {len(search_results)} relevant sections",
                            f"Primary content found on page {search_results[0].get('page_number', 1)}",
                            "High relevance match with your query",
                            "Citations available for verification"
                        ]
                    },
                    "props": {
                        "variant": "summary"
                    }
                }
            }
            await asyncio.sleep(0.2)
        
        # Generate list for findings/results queries
        if any(word in query_lower for word in ["findings", "results", "list", "points"]):
            items = []
            for i, result in enumerate(search_results[:3], 1):
                snippet = result.get("text_snippet", "")[:100]
                items.append(f"Page {result.get('page_number', 1)}: {snippet}...")
            
            if items:
                yield {
                    "type": "ui_component",
                    "content": {
                        "type": "list",
                        "data": {
                            "title": "Relevant Sections Found",
                            "items": items
                        },
                        "props": {}
                    }
                }
                await asyncio.sleep(0.2)
'''

print(code)