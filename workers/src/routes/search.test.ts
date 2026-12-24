import { createHash } from 'node:crypto';
import { expect, spyOn, test } from 'bun:test';
import type { Env } from '../index';
import { handleSearch } from './search';

test('public search bypasses the old cache and only reranks published blog matches', async () => {
  const query = 'published sources';
  const oldHash = createHash('sha256')
    .update(`q=${query}&limit=5&rerank=true&threshold=0`)
    .digest('hex')
    .slice(0, 24);
  const legacyKey = `search:v5:${oldHash}`;
  const cache = new Map([
    [legacyKey, JSON.stringify({
      query,
      results: [{ slug: 'vault:cached', excerpt: 'Legacy vault excerpt' }],
      meta: { cache: 'miss' },
    })],
  ]);
  const cacheReads: string[] = [];
  const cacheWrites: Promise<unknown>[] = [];
  const queryFilters: Array<VectorizeQueryOptions['filter']> = [];
  const matches = [
    { id: 'vault:live', score: 0.99, metadata: { source_type: 'blog', excerpt: 'Vault excerpt' } },
    { id: 'unknown', score: 0.98, metadata: { excerpt: 'Unclassified excerpt' } },
    { id: 'published-a', score: 0.91, metadata: { source_type: 'blog', title: 'Published A', excerpt: 'Public text A' } },
    { id: 'published-b', score: 0.88, metadata: { source_type: 'blog', title: 'Published B', excerpt: 'Public text B' } },
  ];
  const env = {
    CORPUS_VERSION: '5',
    NIM_BASE_URL: 'https://nim.test/v1',
    NIM_EMBED_MODEL: 'embed-model',
    NIM_RERANK_MODEL: 'rerank-model',
    NVIDIA_API_KEY: 'test-key',
    CACHE: {
      get: async (key: string) => {
        cacheReads.push(key);
        return cache.get(key) ?? null;
      },
      put: async (key: string, value: string) => {
        cache.set(key, value);
      },
    },
    CORPUS_INDEX: {
      query: async (_vector: number[], options: VectorizeQueryOptions) => {
        queryFilters.push(options.filter);
        return { count: matches.length, matches };
      },
    },
  } as unknown as Env;
  const ctx = {
    waitUntil: (promise: Promise<unknown>) => cacheWrites.push(promise),
  } as unknown as ExecutionContext;

  const rerankPrompts: string[] = [];
  const fetchMock = spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.endsWith('/embeddings')) {
      return Response.json({ data: [{ index: 0, embedding: [0.01] }] });
    }
    if (url.endsWith('/chat/completions')) {
      const payload = JSON.parse(String(init?.body));
      rerankPrompts.push(payload.messages.find((message: { role: string }) => message.role === 'user').content);
      return Response.json({ choices: [{ message: { content: '2,9' } }] });
    }
    throw new Error(`Unexpected fetch: ${url}`);
  });

  try {
    const url = new URL('https://worker.test/search');
    url.searchParams.set('q', query);
    const response = await handleSearch(new Request(url), env, ctx);
    const body = await response.json();
    await Promise.all(cacheWrites);

    expect(response.status).toBe(200);
    expect(body.meta).toMatchObject({ cache: 'miss', total_candidates: 2, reranked: true });
    expect(body.results.map((result: { slug: string }) => result.slug)).toEqual(['published-b', 'published-a']);
    expect(queryFilters).toEqual([{ source_type: 'blog' }]);
    expect(cacheReads).not.toContain(legacyKey);
    expect(cache.get(`search:public-blog:v5:${oldHash}`)).toBe(JSON.stringify(body));
    expect(rerankPrompts).toHaveLength(1);
    expect(rerankPrompts[0]).toContain('Public text A');
    expect(rerankPrompts[0]).toContain('Public text B');
    expect(rerankPrompts[0]).not.toContain('Vault excerpt');
    expect(rerankPrompts[0]).not.toContain('Unclassified excerpt');
  } finally {
    fetchMock.mockRestore();
  }
});
