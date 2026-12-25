# getting_migration_tool

- [日本語 README](./README.ja.md)
- [English README](./README.en.md)

Lords Mobile の移民対象王国を検索・絞り込みするための、セットアップ最小構成のツールです。  
This is a minimal-setup tool for searching and filtering Lords Mobile migration target kingdoms.

このリポジトリは、ダウンロード後に `index.html` を直接開いて使い始められる構成を優先しています。  
The repository is designed so you can start by opening `index.html` directly after downloading it.

API プロキシを含むコンテナ運用には `docker compose up --build -d` を利用できます。Compose はアプリケーションのソースを read-only bind mount するため、フロントエンド変更はブラウザ再読み込みだけで反映されます。
For containerized API proxy use, run `docker compose up --build -d`. Compose uses read-only application source bind mounts, so frontend edits appear after a browser reload.

OCR 補助の設計では [ogwata/ndlocr-lite-web-ai](https://github.com/ogwata/ndlocr-lite-web-ai) を参考にしています。  
The OCR helper design in this repository was developed with reference to [ogwata/ndlocr-lite-web-ai](https://github.com/ogwata/ndlocr-lite-web-ai).

ライセンスは [MIT License](./LICENSE) です。外部 OCR 関連ライブラリを含む依存物には、それぞれ個別のライセンスが適用されます。  
This repository is licensed under the [MIT License](./LICENSE). Third-party dependencies, including OCR-related libraries, remain under their own licenses.

主要な外部依存の個別ライセンス一覧は [日本語 README](./README.ja.md) と [English README](./README.en.md) に記載しています。  
Detailed third-party license notes are listed in the [Japanese README](./README.ja.md) and the [English README](./README.en.md).
