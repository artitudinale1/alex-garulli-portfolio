import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

const id = "6742c0a1b2c3d4e5f6071829";
const endpoint = "https://blog-api.invalid/graphql";
const post = {
  id,
  title: "Stored title",
  slug: "stored-slug",
  excerpt: "Excerpt",
  contentMarkdown: "Content",
  category: "CODE",
  tags: [],
  status: "PUBLISHED",
  publishedAt: "2026-11-01T00:00:00Z",
  coverImageUrl: null,
};

const events: string[] = [];
let sessionId = "4562699";
const modules: Record<string, Record<string, unknown>> = {
  "@/auth": { auth: async () => ({ user: { id: sessionId } }) },
  "@/lib/blog/posts": {
    blogGraphqlUrl: endpoint,
    getPublishedPosts: async () => { events.push("warm"); },
  },
  "next/cache": {
    updateTag: (tag: string) => events.push(`tag:${tag}`),
    revalidatePath: (path: string) => events.push(`path:${path}`),
  },
};

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (Object.hasOwn(modules, specifier)) return { url: `test:${specifier}`, shortCircuit: true };
    if (specifier.startsWith("@/lib/blog/")) {
      return nextResolve(new URL(`./${specifier.slice("@/lib/".length)}.ts`, import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.startsWith("test:")) return nextLoad(url, context);
    const values = modules[url.slice("test:".length)];
    return {
      format: "module",
      source: Object.keys(values).map((key) => `export const ${key} = globalThis.__blogDeleteMocks[${JSON.stringify(url.slice(5))}][${JSON.stringify(key)}];`).join("\n"),
      shortCircuit: true,
    };
  },
});

const mockGlobal = globalThis as typeof globalThis & { __blogDeleteMocks?: typeof modules };
mockGlobal.__blogDeleteMocks = modules;
const { deleteArticle } = await import("./blog/editor-actions.ts");
delete mockGlobal.__blogDeleteMocks;
hooks.deregister();

test("delete article uses the authenticated editor API and invalidates public caches only after success", async (t) => {
  const previousSecret = process.env.EDITOR_AUTH_SECRET;
  process.env.EDITOR_AUTH_SECRET = "test-only-editor-secret-1234567890";
  t.after(() => {
    if (previousSecret === undefined) delete process.env.EDITOR_AUTH_SECRET;
    else process.env.EDITOR_AUTH_SECRET = previousSecret;
  });

  let storedPost: typeof post | null = post;
  let deleted = true;
  t.mock.method(globalThis, "fetch", async (url: string, options: RequestInit) => {
    assert.equal(url, endpoint);
    assert.equal(options.method, "POST");
    assert.equal(options.cache, "no-store");
    assert.match(new Headers(options.headers).get("Authorization") ?? "", /^Bearer [\w.-]+$/);
    const { query, variables } = JSON.parse(String(options.body));
    assert.deepEqual(variables, { id });
    if (query.includes("query EditorPost(")) {
      events.push("read");
      return Response.json({ data: { editorPost: storedPost } });
    }
    assert.match(query, /mutation DeletePost\(\$id: ID!\)\s*\{\s*deletePost\(id: \$id\)\s*\}/);
    events.push("delete");
    return Response.json({ data: { deletePost: deleted } });
  });

  await t.test("invalid IDs and unauthorized users never reach GraphQL", async () => {
    assert.equal((await deleteArticle({ id })).ok, false);
    assert.equal((await deleteArticle("bad-id")).ok, false);
    sessionId = "123";
    assert.deepEqual(await deleteArticle(id), { ok: false, message: "This GitHub account cannot edit the blog." });
    sessionId = "4562699";
    assert.deepEqual(events.splice(0), []);
  });

  await t.test("a missing article is not deleted", async () => {
    storedPost = null;
    assert.deepEqual(await deleteArticle(id), { ok: false, message: "That article could not be found." });
    assert.deepEqual(events.splice(0), ["read"]);
  });

  await t.test("a false mutation result leaves caches untouched", async () => {
    storedPost = post;
    deleted = false;
    assert.deepEqual(await deleteArticle(id), { ok: false, message: "The blog API could not delete that article." });
    assert.deepEqual(events.splice(0), ["read", "delete"]);
  });

  for (const status of ["PUBLISHED", "DRAFT"]) {
    await t.test(`deletes a ${status.toLowerCase()} article and revalidates its stored URL`, async () => {
      storedPost = { ...post, status, publishedAt: status === "DRAFT" ? null : post.publishedAt };
      deleted = true;
      assert.deepEqual(await deleteArticle(id), { ok: true, notice: "Article deleted." });
      assert.deepEqual(events.splice(0), [
        "read", "delete", "tag:blog-posts", "path:/blog", "path:/sitemap.xml", "path:/blog/stored-slug", "warm",
      ]);
    });
  }
});
