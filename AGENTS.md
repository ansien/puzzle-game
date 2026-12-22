# Pocket Tidy

Commit, push and publish every completed change, including documentation
and configuration changes. Before ending each session, repeat this process
for any remaining work from the session. No separate reminder is needed.

1. Review the diff and run checks appropriate to the change. Stage only
   files or hunks belonging to the task. Preserve unrelated work.
2. Commit with a descriptive message and push to `origin/main`. Never force
   push. If working on a feature branch, follow the repository's merge
   process to get the change onto `main`.
3. The push to `main` triggers the **Publish Pocket Tidy** workflow in
   `.github/workflows/pages.yml`. Verify that the run for the pushed commit
   passes checks and deploys to [GitHub Pages](https://andries.io/puzzle-game/).
4. Report the commit and deployment status. If a step fails, fix it and retry
   when possible. Clearly report any remaining blocker and unpublished work.

Skip empty commits and duplicate deployments when nothing has changed.
