# miku-review-skills

**miku-review** は、成果物を前提に照らして検証し、見つかった問題に応じて設計や要求の前提も見直す Agent Skill です。記事や案内文、コード差分と関連する仕様書、テスト、プロンプト、Agent Skill などを確認し、根拠のある指摘と、利用者が判断するための材料を返します。

## 導入

[GitHub Releases](https://github.com/igapyon/miku-review-skills/releases) の配布 ZIP を展開したフォルダ、またはソースリポジトリのルートから Skill を Codex に配置します。

```sh
target="${CODEX_HOME:-$HOME/.codex}/skills/igapyon-miku-review"
mkdir -p "$target"
rsync -a skills/igapyon-miku-review/ "$target/"
```

インストールされる名前は `igapyon-miku-review` です。提供形態は **Skill-only** です。

## 使い方

> $igapyon-miku-review この差分をレビューして。失敗時に安全に処理を再開できるかを見てほしい。関連する仕様は docs/recovery.md にあります。

> $igapyon-miku-review この案内文をレビューして。初めて読む人が、自分に手続きが必要か判断できるか見てほしい。

> $igapyon-miku-review このプロンプトをレビューして。後続の処理が JSON を取り込むので、形式と必要な項目がどこで保証されるか見てほしい。

> $igapyon-miku-review この Agent Skill をレビューして。意図した依頼で起動し、必要な参照資料を使える構成か確認してほしい。

対象と、分かる範囲で確認基準や上位ゴールを伝えます。たとえば復旧処理の差分なら、実装が仕様を満たすかを確認し、復旧方式に問題があれば、同じ失敗場面に対する代替案を比較します。無人復旧が必須かどうかで選択が変わる場合は、その判断が必要な理由を報告します。

- 文章の確認手順は [文章レビュー](skills/igapyon-miku-review/references/writing-review.md) にあります。
- プロンプトと実行環境の確認手順は [プロンプトレビュー](skills/igapyon-miku-review/references/prompt-review.md) にあります。
- Skill の構成を確認する手順は [Agent Skill レビュー](skills/igapyon-miku-review/references/agent-skill-review.md) にあります。
- レビューの入口は [SKILL.md](skills/igapyon-miku-review/SKILL.md) です。
- 理論と利用例は [設計と要求の見直し](skills/igapyon-miku-review/references/review-decisions.md) にあります。

## リポジトリ運用

Skill の正本は `skills/igapyon-miku-review/` に置きます。照合資料や下書きには `workplace/` を使い、`.gitkeep` だけを Git で管理します。ローカルの `.codex/skills/`、`.vscode/mcp.json`、`.DS_Store` も Git 管理から外します。

## 版数と配布

[`package.json`](package.json) の `version` を版数の正本にします。版数は SemVer の `MAJOR.MINOR.PATCH`、対応するタグは `v<version>` です。

ソースをチェックアウトした環境で、Node.js 22 以降と `zip`・`unzip` を使って次のコマンドを実行します。

```sh
npm run build:bundle:zip
```

`bundle/igapyon-miku-review-skills-<version>.zip` が生成されます。公開された GitHub Release に対しては、Actions が対象タグのソースを取得し、タグと版数を照合して ZIP を生成・検査し、Release に添付します。既存の Release に添付を再試行する場合は、Actions の **Build and upload miku-review Skill ZIP** で Release のタグを指定します。

共通の開発規約は [miku-soft 開発資料](docs/miku-soft-reference.md)、初稿からの残作業は [TODO](TODO.md) を参照してください。ライセンスは [Apache License 2.0](LICENSE) です。
