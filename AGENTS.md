<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep verified language offers and bundled catalogue metadata in `verified-catalog.ts`, with platform-specific evidence, region and verification date; this prevents unverified search metadata from confirming French availability.
- Use hosted cover asset pointers and bundled catalogue metadata for verified titles; this keeps browsing and detail pages independent of external catalogue outages.
- Language reports are write-only visitor submissions in Lovable Cloud, never automatic catalogue updates; this preserves privacy and the verified-language boundary.
- Anime proposals reuse the write-only language submission flow with a null catalogue ID and explicit pending status; visitor assertions cannot bypass verified French availability.
- Personal gallery videos are stored as private IndexedDB blobs and played with revocable object URLs; importing a file never changes verified catalogue languages or publishes a video.
