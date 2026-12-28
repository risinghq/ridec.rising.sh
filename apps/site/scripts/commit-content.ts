/**
 * Commits the changed content to `master` through the API of GitHub, which signs it. The branch
 * takes only signed commits. Such a commit starts no workflow, so this also starts the one that
 * checks and deploys.
 */
import { $ } from "bun";
import { existsSync } from "node:fs";

const CONTENT = ["apps/site/src/data", "apps/site/src/articles", "apps/site/src/assets/posters"];

const { GITHUB_TOKEN, GITHUB_REPOSITORY, CONTENT_BRANCH = "master" } = process.env;
if (!GITHUB_TOKEN || !GITHUB_REPOSITORY) throw new Error("Needs the variables of a workflow run");

async function ask(path: string, body: unknown): Promise<Response> {
  const response = await fetch(`https://api.github.com/${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${GITHUB_TOKEN}` },
    body: JSON.stringify(body),
  });
  if (!response.ok)
    throw new Error(`${path} answered ${response.status}: ${await response.text()}`);

  return response;
}

async function changedFiles(): Promise<string[]> {
  const root = (await $`git rev-parse --show-toplevel`.text()).trim();
  process.chdir(root);

  const changed =
    await $`git ls-files -z --modified --deleted --others --exclude-standard ${CONTENT}`.text();
  return [...new Set(changed.split("\0").filter(Boolean))];
}

async function commit(paths: string[]): Promise<string> {
  const kept = paths.filter((path) => existsSync(path));
  const additions = await Promise.all(
    kept.map(async (path) => ({
      path,
      contents: Buffer.from(await Bun.file(path).arrayBuffer()).toString("base64"),
    })),
  );

  const input = {
    branch: { repositoryNameWithOwner: GITHUB_REPOSITORY, branchName: CONTENT_BRANCH },
    expectedHeadOid: (await $`git rev-parse HEAD`.text()).trim(),
    message: { headline: "content: sync from the editor" },
    fileChanges: {
      additions,
      deletions: paths.filter((path) => !kept.includes(path)).map((path) => ({ path })),
    },
  };
  const query = `mutation ($input: CreateCommitOnBranchInput!) {
    createCommitOnBranch(input: $input) { commit { url } }
  }`;

  const response = await ask("graphql", { query, variables: { input } });
  const { data, errors } = await response.json();
  if (errors) throw new Error(JSON.stringify(errors));

  return data.createCommitOnBranch.commit.url;
}

const paths = await changedFiles();
if (paths.length === 0) {
  console.log("Nothing changed");
} else {
  console.log(await commit(paths));
  await ask(`repos/${GITHUB_REPOSITORY}/actions/workflows/ci.yml/dispatches`, {
    ref: CONTENT_BRANCH,
  });
}
