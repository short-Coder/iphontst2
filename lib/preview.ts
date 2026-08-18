import type { ProjectFile } from "@/types/project";
import { findFileByPath } from "@/lib/file-system";

function extractAttr(tag: string, attr: string): string | null {
  const match = tag.match(new RegExp(`${attr}\\s*=\\s*["']([^"']+)["']`, "i"));
  return match ? match[1] : null;
}

/**
 * 仮想ファイルシステム上のプロジェクトから、プレビュー用のHTML文書を組み立てる。
 *
 * ルート直下の index.html を起点とし、
 * - <link href="*.css"> は該当ファイルの内容を <style> として埋め込み
 * - <script src="*.js"></script> は該当ファイルの内容を <script> として埋め込む
 *
 * ブラウザ上の仮想FSなので実際のリクエストは発生せず、srcDoc用に完結したHTMLを返す。
 */
export function buildPreviewDocument(files: ProjectFile[]): string {
  const indexFile = findFileByPath(files, "index.html");

  if (!indexFile || indexFile.content === undefined) {
    return `<!DOCTYPE html>
<html lang="ja">
<head><meta charset="UTF-8"></head>
<body style="display:flex;align-items:center;justify-content:center;height:100vh;margin:0;font-family:sans-serif;color:#888;background:#fafafa;">
  index.html が見つかりません
</body>
</html>`;
  }

  let html = indexFile.content;

  // <link ... href="xxx.css" ...> -> <style>...</style>
  html = html.replace(/<link\b[^>]*>/gi, (tag) => {
    const href = extractAttr(tag, "href");

    if (!href || !href.toLowerCase().endsWith(".css")) {
      return tag;
    }

    const cssFile = findFileByPath(files, href);

    if (!cssFile || cssFile.content === undefined) {
      return tag;
    }

    return `<style>\n${cssFile.content}\n</style>`;
  });

  // <script ... src="xxx.js" ...></script> -> <script>...</script>
  html = html.replace(
    /<script\b([^>]*)\bsrc=["']([^"']+\.js)["']([^>]*)>\s*<\/script>/gi,
    (tag, _before, src) => {
      const jsFile = findFileByPath(files, src);

      if (!jsFile || jsFile.content === undefined) {
        return tag;
      }

      return `<script>\n${jsFile.content}\n</script>`;
    }
  );

  return html;
}
