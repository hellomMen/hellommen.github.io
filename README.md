# Rollzivo

HTML5 gaming portal. All games in the public catalog are loaded from the official GameMonetize JSON feed and embedded on demand in official hosted game iframes.

- Feed: https://rss.gamemonetize.com/rssfeed.php?format=json&category=All&type=html5&amount=300&page=1
- Publisher documentation: https://gamemonetize.com/faq
- Developer SDK documentation: https://gamemonetize.com/sdk
- GameMonetize privacy: https://gamemonetize.com/privacypolicy

The SDK belongs inside each developer's hosted game. Rollzivo does not initialize another SDK, invent game IDs, request ads itself, or proxy game traffic. The existing verified `ads.txt` must remain unchanged. Before enabling any additional ad or analytics tags, confirm GameMonetize's publisher consent requirements and obtain an appropriate consent management solution where needed; the game launch notice is not a CMP.

## Deployment

1. Configure Settings → Pages → Source → GitHub Actions.
2. Run **Update games and deploy Rollzivo** under Actions if needed. The workflow refreshes the official catalog daily and rejects partial feeds under 201 valid games.
3. Check the Publisher dashboard for actual impressions and revenue; an approved domain and a valid embed do not guarantee ad inventory.
