(() => {
  "use strict";

  const CONFIG = {
    cookieName: "lm_migration_cache_v2",
    cacheStorageKey: "lm_migration_cache_store_v1",
    powerInputStorageKey: "lm_search_power_input_v1",
    cookieMaxAgeSec: 60 * 60 * 24 * 7,
    cacheValidMs: 24 * 60 * 60 * 1000,
    maxSnapshotSpanMs: 5 * 60 * 1000,
    maxFetchPowers: 120,
    maxChartPowers: 500,
    themeStorageKey: "lm_theme_v1",
    languageStorageKey: "lm_language_v1",
    savedKingdomListsStorageKey: "lm_saved_kingdom_lists_v1",
    kingdomHistoryStorageKey: "lm_kingdom_input_history_v1",
    defaultPageSize: 50,
    pageSizeOptions: [30, 50, 100],
    themes: [
      {
        id: "ocean",
        label: "Ocean",
        description: "青系で明るく、コントラスト高め",
        $primary: "hsl(214, 69%, 47%)",
      },
      {
        id: "ivory",
        label: "Ivory",
        description: "暖色系で柔らかく、黒がきつくない",
        $primary: "hsl(30, 59%, 45%)",
      },
      {
        id: "forest",
        label: "Forest",
        description: "緑系で落ち着きつつ視認性重視",
        $primary: "hsl(151, 49%, 36%)",
      },
      {
        id: "graphite",
        label: "Graphite",
        description: "寒色グレー基調で引き締まった見た目",
        $primary: "hsl(211, 28%, 43%)",
      },
      {
        id: "sunset",
        label: "Sunset",
        description: "夕焼けの赤橙で華やか、温度感がある",
        $primary: "hsl(14, 76%, 52%)",
      },
      {
        id: "lavender",
        label: "Lavender",
        description: "淡い紫を軸にした柔らかいコントラスト",
        $primary: "hsl(266, 48%, 54%)",
      },
      {
        id: "lagoon",
        label: "Lagoon",
        description: "青緑系で爽やか、少しトロピカル",
        $primary: "hsl(186, 67%, 40%)",
      },
      {
        id: "rosewood",
        label: "Rosewood",
        description: "深い赤紫で落ち着いた高級感",
        $primary: "hsl(338, 47%, 40%)",
      },
    ],
    statusLabelMap: {
      1: "閑散",
      2: "正常",
      3: "混雑",
      4: "過密",
    },
    unknownStatusLabel: "不明",
    listSortLocale: "ja",
    api: {
      url: "/api/migration",
      method: "POST",
      defaults: {
        num: 90,
        status: 0,
        order: 1,
      },
    },
    ocr: {
      languages: "jpn+eng",
      maxFileSizeBytes: 10 * 1024 * 1024,
      candidateMin: 1000,
      candidateMax: 99999,
    },
    imageExport: {
      captureScale: 2,
      tableSingleWidth: 1180,
      tableSplitWidth: 1420,
      rankChartsWidth: 1440,
      rankChartsPerZipImage: 5,
      heatmapMaxImageHeight: 5000,
    },
  };

  const TRANSLATIONS = {
    ja: {
      title: "移民巻物枚数チェック",
      headerTitle: "Lordsmobile 移民ツール",
      viewNavigation: "画面切り替え",
      kingdomInfoView: "王国情報",
      rankDistributionView: "ランキング分布図",
      headerInfoButtonAria: "ツール説明",
      versionTitle: "バージョン情報",
      versionCurrent: "使用中 {version}",
      versionChecking: "確認中…",
      versionNew: "新版 {version} のお知らせ",
      versionCurrentLatest: "最新版です。",
      versionError: "更新を確認できませんでした。",
      versionHistory: "更新履歴",
      versionCheck: "再確認",
      headerInfoText: "パワー別に移民先の王国と必要な巻物の枚数を確認できます。",
      languageLabel: "Language",
      languageSelectAria: "言語選択",
      languageOptionJa: "日本語",
      languageOptionEn: "English",
      themeLabel: "Theme",
      themeSelectAria: "テーマ選択",
      sideMenu: "フィルタメニュー",
      search: "テキストフィルタ",
      searchPlaceholder: "王国番号・状態・ランクで絞り込み",
      statusFilter: "王国状態",
      statusFilterAria: "王国状態フィルタ",
      statusFilterHelp: "複数選択可。未選択で全件表示。",
      statusFilterPlaceholder: "王国状態を選択",
      scrollRange: "必要巻物の範囲",
      minPlaceholder: "最小",
      maxPlaceholder: "最大",
      pageSize: "表示件数",
      pageSizeAria: "表示件数",
      kingdomFilterLabel: "王国番号（範囲 or リスト）",
      kingdomFilterPlaceholder: "例: 1200-1250 または 1201 1203 1207（カンマ/空白/タブ区切り）",
      saveCurrentFilters: "現在の条件を保存",
      saveNamePlaceholder: "保存名 例: 候補A",
      saveFilter: "条件を保存",
      savedListUse: "保存済みリストを使う",
      kingdomHistorySummary: "最近の王国リスト",
      kingdomHistoryClear: "履歴を消去",
      kingdomHistoryEmpty: "履歴はまだありません。",
      savedListAria: "保存済み王国番号リスト",
      savedListPlaceholder: "保存済みリストを選択",
      load: "読み込む",
      delete: "削除",
      ocrFromImage: "画像から読み込む",
      ocrNoteHtml:
        '参考：<a href="https://github.com/ogwata/ndlocr-lite-web-ai" target="_blank" rel="noopener noreferrer">ogwata/ndlocr-lite-web-ai</a>',
      ocrExample: "画像例",
      ocrExampleAlt: "王国番号OCR用の参考画像",
      ocrModel: "OCRモデル",
      ocrDownload: "OCRをダウンロード",
      ocrImage: "OCR画像",
      ocrRun: "OCR実行",
      ocrRunButton: "画像をOCR",
      ocrApply: "王国番号反映",
      ocrApplyButton: "フィルタへ反映",
      ocrInitStatus: "「OCRをダウンロード」を押してください。",
      ocrDetectedSummaryFallback: "抽出王国番号: -",
      ocrResultText: "OCR結果テキスト",
      ocrTextPlaceholder: "OCR結果がここに表示されます。",
      resetFilters: "条件をリセット",
      power: "検索パワー",
      powerAria: "検索パワー",
      powerPlaceholder: "例: 3.5B または 3500M",
      powerCandidate: "候補から選択",
      powerCandidateAria: "検索パワー候補",
      powerCandidatePlaceholder: "候補から選択",
      fetch: "取得",
      fetchButton: "取得する",
      refetch: "更新",
      refetchButton: "再取得",
      resultMetaHeading: "取得件数 / 表示状況",
      prevPage: "前へ",
      nextPage: "次へ",
      exportTableImage: "表を画像出力",
      exportTableImageAria: "現在表示している表を画像として保存",
      rankChartButton: "グラフに表示",
      rankChartTitle: "ランキング分布図",
      rankChartPageNote: "キャッシュ済みデータから100M刻みの分布を表示します。",
      rankChartCloseAria: "閉じる",
      rankChartCachedPowers: "再取得するキャッシュをチェック",
      rankChartGraphPowerListLabel: "グラフのパワーを個別選択",
      cachedPowerSelectionCount: "{count}件選択",
      cachedPowerSelectAll: "すべてチェック",
      cachedPowerSelectSearch: "検索パワーをチェック",
      cachedPowerClear: "チェックを外す",
      cachedPowerRefreshOne: "{power} のキャッシュを再取得",
      cachedPowerNoSearchMatch: "検索パワーに一致するキャッシュがありません。",
      rankChartCacheOptions: "データ・表示設定",
      settingsBlocks: "ブロック",
      settingsData: "データ取得",
      settingsAppearance: "表示",
      kingdomBlockHeading: "王国ブロック",
      kingdomBlockSourceLabel: "表示するデータ",
      kingdomBlockSaveSummary: "表示中のブロックを保存",
      kingdomBlockSave: "保存",
      kingdomBlockSaveHelp: "ブラウザ内に保存します。",
      kingdomBlockName: "ブロック名",
      kingdomBlockNamePlaceholder: "ブロック名（任意）",
      kingdomBlockDelete: "削除",
      kingdomBlockReturn: "現在へ戻る",
      kingdomBlockReadOnly: "取得・更新には「現在へ戻る」を選択してください。",
      kingdomBlockMeta: "{count}王国 · {powers}パワー · 保存 {date}",
      kingdomBlockSource: "過去：{name} · {date}",
      kingdomBlockLoading: "ブロックを読み込み中…",
      kingdomBlockLive: "現在のキャッシュ",
      kingdomBlockStorageError: "ブロックの保存・読み込みに失敗しました。ブラウザの空き容量と保存設定を確認してください。",
      kingdomBlockNeedData: "先にデータを取得してください。",
      kingdomBlockDefaultName: "王国ブロック",
      kingdomBlockSaved: "「{name}」を保存しました。",
      kingdomBlockQuota: "容量不足です。不要なブロックを削除してください。",
      kingdomBlockMissing: "保存したブロックが見つかりません。",
      kingdomBlockDeleted: "ブロックを削除しました。",
      rankChartRefreshSelectedCache: "チェックしたキャッシュを再取得",
      rankChartPowerRange: "パワー範囲",
      rankChartPowerMin: "最小パワー",
      rankChartPowerMax: "最大パワー",
      rankChartPowerLower: "下限",
      rankChartPowerUpper: "上限",
      rankChartPowerMinPrevious: "下限を1つ前のキャッシュ済み閾値へ",
      rankChartPowerMinNext: "下限を1つ次のキャッシュ済み閾値へ",
      rankChartPowerMaxPrevious: "上限を1つ前のキャッシュ済み閾値へ",
      rankChartPowerMaxNext: "上限を1つ次のキャッシュ済み閾値へ",
      closeDataSettings: "設定を閉じる",
      rankChartPowerRangePlaceholder: "例: 1.0-2.0B または 1000M 1100M",
      rankChartKingdom: "王国番号（複数可）",
      rankChartKingdomPlaceholder: "例: 1234 1235 1236",
      rankChartRender: "グラフを作成",
      rankChartTypeButtonLine: "折れ線グラフに切替",
      rankChartTypeButtonBar: "棒グラフに切替",
      rankChartTabs: "グラフの種類",
      kingdomDataEmpty: "王国番号を入力し、設定からデータを取得してください。",
      kingdomDataReady: "王国番号で絞り込めます。",
      openDataSettings: "データ取得の設定",
      retryKingdomData: "再試行",
      rankChartEmptyPrompt: "王国番号を入力してEnterで追加。",
      rankChartHiddenPrompt: "番号を押すと王国を再表示できます。",
      rankChartDataPrompt: "設定で2つ以上のパワーを取得してください。",
      rankChartNameBar: "棒グラフ",
      rankChartNameLine: "折れ線グラフ",
      rankChartNameHeatmapH: "王国別ヒートマップ",
      rankChartNameHeatmapV: "パワー帯別ヒートマップ",
      rankChartAvailabilityLegend: "斜線：算出不可 ／ ≥：下限 ／ 0：0人",
      rankChartSortShortKingdomAsc: "王国番号 ↑",
      rankChartSortShortKingdomDesc: "王国番号 ↓",
      rankChartSortShortTotalDesc: "合計人数 ↓",
      rankChartSortShortTotalAsc: "合計人数 ↑",
      rankChartSortShortAverageDesc: "平均パワー ↓",
      rankChartSortShortAverageAsc: "平均パワー ↑",
      rankChartTabBar: "棒",
      rankChartTabLine: "折れ線",
      rankChartTabHeatmapH: "王国別",
      rankChartTabHeatmapV: "パワー帯別",
      rankChartHeatmapH: "横ヒートマップ：王国ごとの分布と合計人数",
      rankChartHeatmapV: "縦ヒートマップ：パワー帯ごとの王国比較",
      rankChartHeatmapTotal: "範囲内合計",
      rankChartHeatmapSummary: "人数 / 平均パワー",
      rankChartHeatmapZero: "0人",
      rankChartHeatmapMinimum: "≥：下限",
      rankChartHeatmapUnavailable: "算出不可",
      rankChartHeatmapNote: "≥ は下限、* は算出できない区間を含む下限です。両端の順位から合計を求めます。両端ともランク外なら算出できません。",
      rankChartPartial: "* 算出不可区間あり",
      rankChartEstimate: "推定平均",
      rankChartCoverage: "平均対象 {players}人 · 確定 {exact}/{bands}区間",
      rankChartCoverageKey: "合計欄の2行目　平均対象人数 · 確定区間数 / 全区間数",
      rankChartMeanPlayers: "平均対象人数",
      rankChartConfirmedBands: "確定区間（全{bands}）",
      rankChartIssues: "注意点",
      rankChartIssueInverted: "順位逆転",
      rankChartIssueMixed: "取得時刻の差",
      rankChartIssueExpired: "期限切れ",
      rankChartIssueMissing: "データ不足",
      rankChartHeatmapDescription: "{from} – {to} / {count}王国 / 100M刻み",
      rankChartSort: "並び順",
      rankChartSortKingdomAsc: "王国番号：小さい順",
      rankChartSortKingdomDesc: "王国番号：大きい順",
      rankChartSortTotalDesc: "範囲内合計：多い順",
      rankChartSortTotalAsc: "範囲内合計：少ない順",
      rankChartSortAverageDesc: "平均パワー：高い順",
      rankChartSortAverageAsc: "平均パワー：低い順",
      rankChartAverage: "平均パワー（確定区間の推計）",
      rankChartAverageUnavailable: "平均算出不可",
      rankChartAverageNote: "確定区間の中央値を人数で重み付けした推計値です。",
      rankChartCountAtLeast: "≥{count}人",
      rankChartExportImage: "グラフ画像を保存",
      rankChartBack: "フィルタ画面へ戻る",
      scrollTop: "先頭へ戻る",
      rankChartNoCachedPowers: "設定からデータを取得してください。",
      rankChartInvalidSelection: "パワーを2点以上選ぶか、範囲を入力してください。",
      rankChartInvalidKingdom: "王国番号を1件以上入力してください。",
      rankChartLibraryMissing: "Chart.js の読み込みに失敗しました。ネットワーク接続を確認して再読み込みしてください。",
      rankChartExportLibraryMissing: "html2canvas または JSZip の読み込みに失敗しました。ネットワーク接続を確認して再読み込みしてください。",
      rankChartNoData: "この条件で表示できるデータがありません。",
      rankChartRendered: "{kingdom} のランキング分布を表示しました。",
      rankChartToggleKingdom: "K{kingdom} の表示を切り替え",
      rankChartAllOn: "一括オン",
      rankChartAllOff: "一括オフ",
      rankChartAllOnAria: "すべての王国を表示",
      rankChartAllOffAria: "すべての王国を非表示",
      rankChartRemoveKingdom: "K{kingdom} をリストから削除",
      rankChartKingdomAddPlaceholder: "例：123（Enterで追加）",
      rankChartExportNoCharts: "画像に保存するグラフがありません。",
      rankChartExportPreparing: "グラフ画像を準備しています...",
      rankChartExportDone: "グラフ画像を保存しました。",
      rankChartExportLinksReady: "分割したPNGを選んで保存してください。",
      rankChartExportDownloads: "分割したPNG",
      rankChartExportDownloadPart: "PNG {part} を保存",
      rankChartExportFailed: "グラフ画像の保存に失敗しました: {message}",
      rankChartRefreshSelectRequired: "再取得するキャッシュを1件以上チェックしてください。",
      rankChartRefreshLoading: "選択したキャッシュ済みリストを再取得しています... ({index}/{count})",
      rankChartRefreshDone: "{count}件を再取得しました。",
      rankChartRefreshFailed: "キャッシュ済みリストの再取得に失敗しました: {message}",
      rankChartDatasetLabel: "人数",
      rankChartXAxis: "パワー帯",
      rankChartYAxis: "人数",
      emptyState: "条件に一致する王国はありません。",
      sortKingdom: "王国番号",
      sortScroll: "必要巻物",
      sortStatus: "王国状態",
      sortRank: "ランク",
      rankTooltipTriggerAria: "ランク0の説明を表示",
      rankTooltip: "0はランク外です",
      perPage: "{size}件ずつ",
      liveStorageUnavailable: "保存した取得データを開けませんでした。ブラウザの保存設定を確認し、再読み込みしてください。",
      cacheUnused: "キャッシュ未使用",
      runtimeNotice: "{browser} で <strong>file://</strong> を使用中です。データ取得にはサーバーを起動し、<strong>http://127.0.0.1:6080</strong> を開いてください。",
      unknownStatus: "不明",
      unknownError: "不明なエラー",
      unknownDate: "不明",
      browserGeneric: "このブラウザ",
      ocrAlreadyReady: "OCRの準備ができました。",
      ocrPreparing: "OCRを準備中です。初回は少し時間がかかります。",
      ocrReady: "OCRの準備ができました。",
      ocrTargetImages: "OCR対象画像: {count}枚選択中",
      ocrNeedImage: "画像を選択してください。",
      ocrFileTooLarge: "10MB以下の画像を選択してください：{name}",
      ocrRunningCount: "OCRを実行しています... ({count}枚)",
      ocrRunningProgress: "OCRを実行しています... ({index}/{total}: {name})",
      ocrDetectedSummary: "抽出王国番号: {candidates}",
      ocrDetectedNone: "抽出王国番号: 見つかりませんでした",
      ocrDetectedDescription: "{count}枚から抽出した候補には自動補正が入る場合があります。反映前に番号を確認してください。",
      ocrDetectedDescriptionNone: "4〜5桁の王国番号が写った画像を選んでください。",
      ocrDone: "画像{count}枚の読み取りが完了しました。",
      ocrNoCandidates: "反映できる王国番号候補がありません。",
      ocrApplied: "王国番号を反映しました。",
      saveNameRequired: "保存名を入力してください。",
      saveValueRequired: "保存する王国番号リストが空です。",
      savedListSaved: "「{name}」を保存しました。",
      savedListLoadSelect: "読み込む保存済みリストを選択してください。",
      savedListNotFound: "選択した保存済みリストが見つかりません。",
      savedListLoaded: "「{name}」を読み込みました。",
      savedListDeleteSelect: "削除する保存済みリストを選択してください。",
      savedListDeleted: "「{name}」を削除しました。",
      ocrPreparingProgress: "OCRモデル準備中: {status}{percent}",
      ocrProcessingProgress: "OCR実行中: {prefix}{status}{percent}",
      apiLoading: "APIからデータ取得中です...",
      cancelFetch: "中断",
      resumeFetch: "再開（{done}/{count}件取得済み）",
      fetchCancelled: "中断しました。取得済みのデータはこのタブで再開できます。",
      fetchInvalidResponse: "APIから有効な王国一覧を取得できませんでした。",
      fetchInvalidKingdom: "王国データに重複または不正な値があります。",
      fetchKingdomDrop: "前回または他のパワーと比べて王国が20%以上欠けています。時間をおいて再取得してください。",
      fetchSaveFailed: "保存できませんでした。ブラウザの空き容量を確認して再開してください。",
      fetchExpired: "取得に5分以上かかりました。範囲を狭めて再取得してください。",
      fetchRetrying: "{power} の通信を再試行します（{attempt}/2）。",
      fetchLimit: "パワーは1回に{limit}件まで、正の整数Mまたは小数第1位までのBで指定してください。",
      batchFetchLoading: "{from} から {to} まで {count}件を取得中です...",
      batchFetchProgress: "取得中: {power} ({index}/{count})",
      batchFetchDone: "{from}〜{to}の{count}件を取得しました。",
      fetchedLatest: "最新データを取得しました。",
      cacheFromApi: "API取得：{date}",
      noPowerCache: "このパワーは未取得です。",
      invalidPowerInput:
        "検索パワーは {xxx.x}B または {xxxx}M 形式で入力してください（例: 3.5B）。",
      noDisplayData: "表示可能なデータがありません。",
      sortAriaLabel: "{label}を並び替え",
      resultSummary: "取得: {fetched}件 / 絞り込み: {filtered}件 / 表示: {from}-{to}件",
      fileOpenFetchError:
        "{browser} で file:// から開いています。http://127.0.0.1:6080 から開き直してください。",
      fetchFailed: "取得失敗: {message}",
      fileOpenOcrError:
        "{browser} で file:// から開いているため OCR ダウンロードに失敗した可能性があります。http://127.0.0.1:6080 から開き直してください。",
      ocrFailed: "OCR失敗: {message}",
      exportImageNoRows: "出力できる表示データがありません。",
      exportImagePreparing: "表の画像を生成しています...",
      exportImageDone: "表の画像を保存しました。",
      exportImageLibraryMissing:
        "画像出力ライブラリの読み込みに失敗しました。ネットワーク接続を確認して再読み込みしてください。",
      exportImageFailed: "画像出力に失敗: {message}",
      cacheUsed: "キャッシュ（{date}取得）",
      statusLabels: {
        1: "閑散",
        2: "正常",
        3: "混雑",
        4: "過密",
      },
      ocrProgressDefaultDownload: "downloading",
      ocrProgressDefaultProcessing: "processing",
    },
    en: {
      title: "Migration Scroll Checker",
      headerTitle: "Lordsmobile Migration Tool",
      viewNavigation: "Switch view",
      kingdomInfoView: "Kingdom info",
      rankDistributionView: "Rank distribution",
      headerInfoButtonAria: "Tool description",
      versionTitle: "Version info",
      versionCurrent: "Installed {version}",
      versionChecking: "Checking…",
      versionNew: "New version {version}",
      versionCurrentLatest: "Up to date",
      versionError: "Update check failed.",
      versionHistory: "Release history",
      versionCheck: "Check again",
      headerInfoText: "Find migration destinations by power and check the required scrolls.",
      languageLabel: "Language",
      languageSelectAria: "Language selector",
      languageOptionJa: "Japanese",
      languageOptionEn: "English",
      themeLabel: "Theme",
      themeSelectAria: "Theme selector",
      sideMenu: "Filter Menu",
      search: "Text Filter",
      searchPlaceholder: "Filter by kingdom, status, or rank",
      statusFilter: "Kingdom Status",
      statusFilterAria: "Kingdom status filter",
      statusFilterHelp: "Select multiple statuses or leave blank to show all.",
      statusFilterPlaceholder: "Select kingdom status",
      scrollRange: "Scroll Range",
      minPlaceholder: "Min",
      maxPlaceholder: "Max",
      pageSize: "Rows",
      pageSizeAria: "Rows per page",
      kingdomFilterLabel: "Kingdom IDs (Range or List)",
      kingdomFilterPlaceholder: "Example: 1200-1250 or 1201 1203 1207 (comma/space/tab separated)",
      saveCurrentFilters: "Save Current Filter",
      saveNamePlaceholder: "Name e.g. Candidate A",
      saveFilter: "Save Filter",
      savedListUse: "Use Saved List",
      kingdomHistorySummary: "Recent kingdom lists",
      kingdomHistoryClear: "Clear history",
      kingdomHistoryEmpty: "No history yet.",
      savedListAria: "Saved kingdom list",
      savedListPlaceholder: "Select a saved list",
      load: "Load",
      delete: "Delete",
      ocrFromImage: "Load from Image",
      ocrNoteHtml:
        'OCR inspired by <a href="https://github.com/ogwata/ndlocr-lite-web-ai" target="_blank" rel="noopener noreferrer">ogwata/ndlocr-lite-web-ai</a>.',
      ocrExample: "Example Image",
      ocrExampleAlt: "Reference image for kingdom OCR",
      ocrModel: "OCR Model",
      ocrDownload: "Download OCR",
      ocrImage: "OCR Images",
      ocrRun: "Run OCR",
      ocrRunButton: "Run OCR on Images",
      ocrApply: "Apply IDs",
      ocrApplyButton: "Apply to Filter",
      ocrInitStatus: "Select “Download OCR” first.",
      ocrDetectedSummaryFallback: "Detected Kingdom IDs: -",
      ocrResultText: "OCR Result Text",
      ocrTextPlaceholder: "OCR result text appears here.",
      resetFilters: "Reset Filters",
      power: "Search Power",
      powerAria: "Search power",
      powerPlaceholder: "Example: 3.5B or 3500M",
      powerCandidate: "Select from candidates",
      powerCandidateAria: "Required power candidates",
      powerCandidatePlaceholder: "Select from candidates",
      fetch: "Fetch",
      fetchButton: "Fetch Data",
      refetch: "Refresh",
      refetchButton: "Refetch",
      resultMetaHeading: "Fetched / Filtered / Display",
      prevPage: "Prev",
      nextPage: "Next",
      exportTableImage: "Export Table Image",
      exportTableImageAria: "Save the currently displayed table as an image",
      rankChartButton: "Show Chart",
      rankChartTitle: "Rank Distribution",
      rankChartPageNote: "Show 100M-step distributions from cached data.",
      rankChartCloseAria: "Close",
      rankChartCachedPowers: "Check caches to refresh",
      rankChartGraphPowerListLabel: "Select individual chart powers",
      cachedPowerSelectionCount: "{count} selected",
      cachedPowerSelectAll: "Check all",
      cachedPowerSelectSearch: "Check search power",
      cachedPowerClear: "Clear checks",
      cachedPowerRefreshOne: "Refresh the {power} cache",
      cachedPowerNoSearchMatch: "No cache matches the search power.",
      rankChartCacheOptions: "Data and display settings",
      settingsBlocks: "Blocks",
      settingsData: "Fetch data",
      settingsAppearance: "Display",
      kingdomBlockHeading: "Kingdom blocks",
      kingdomBlockSourceLabel: "Data source",
      kingdomBlockSaveSummary: "Save current block",
      kingdomBlockSave: "Save",
      kingdomBlockSaveHelp: "Saved in this browser.",
      kingdomBlockName: "Block name",
      kingdomBlockNamePlaceholder: "Optional block name",
      kingdomBlockDelete: "Delete",
      kingdomBlockReturn: "Live cache",
      kingdomBlockReadOnly: "Select “Live cache” to fetch or refresh data.",
      kingdomBlockMeta: "{count} kingdoms · {powers} powers · Saved {date}",
      kingdomBlockSource: "Historical kingdom block: {name} · Saved {date}",
      kingdomBlockLoading: "Loading block…",
      kingdomBlockLive: "Live cache",
      kingdomBlockStorageError: "Could not save or load the block. Check browser storage space and permissions.",
      kingdomBlockNeedData: "Fetch data before saving.",
      kingdomBlockDefaultName: "Kingdom block",
      kingdomBlockSaved: "Saved “{name}”.",
      kingdomBlockQuota: "Storage is full. Delete an unused block.",
      kingdomBlockMissing: "Saved block not found.",
      kingdomBlockDeleted: "Block deleted.",
      rankChartRefreshSelectedCache: "Refresh checked caches",
      rankChartPowerRange: "Power Range",
      rankChartPowerMin: "Minimum power",
      rankChartPowerMax: "Maximum power",
      rankChartPowerLower: "Min",
      rankChartPowerUpper: "Max",
      rankChartPowerMinPrevious: "Move the lower bound to the previous cached threshold",
      rankChartPowerMinNext: "Move the lower bound to the next cached threshold",
      rankChartPowerMaxPrevious: "Move the upper bound to the previous cached threshold",
      rankChartPowerMaxNext: "Move the upper bound to the next cached threshold",
      closeDataSettings: "Close settings",
      rankChartPowerRangePlaceholder: "Example: 1.0-2.0B or 1000M 1100M",
      rankChartKingdom: "Kingdom IDs (multiple allowed)",
      rankChartKingdomPlaceholder: "Example: 1234 1235 1236",
      rankChartRender: "Create Chart",
      rankChartTypeButtonLine: "Switch to Line Chart",
      rankChartTypeButtonBar: "Switch to Bar Chart",
      rankChartTabs: "Chart type",
      kingdomDataEmpty: "Enter kingdom IDs and fetch data in settings.",
      kingdomDataReady: "Filter by kingdom ID.",
      openDataSettings: "Data settings",
      retryKingdomData: "Retry",
      rankChartEmptyPrompt: "Type a kingdom ID and press Enter.",
      rankChartHiddenPrompt: "Select a kingdom number to show it again.",
      rankChartDataPrompt: "Fetch at least two power levels in settings.",
      rankChartNameBar: "Bar chart",
      rankChartNameLine: "Line chart",
      rankChartNameHeatmapH: "Heatmap by kingdom",
      rankChartNameHeatmapV: "Heatmap by power band",
      rankChartAvailabilityLegend: "Hatching: unavailable / ≥: lower bound / 0: no players",
      rankChartSortShortKingdomAsc: "Kingdom ↑",
      rankChartSortShortKingdomDesc: "Kingdom ↓",
      rankChartSortShortTotalDesc: "Players ↓",
      rankChartSortShortTotalAsc: "Players ↑",
      rankChartSortShortAverageDesc: "Avg power ↓",
      rankChartSortShortAverageAsc: "Avg power ↑",
      rankChartTabBar: "Bar",
      rankChartTabLine: "Line",
      rankChartTabHeatmapH: "Kingdoms",
      rankChartTabHeatmapV: "Power bands",
      rankChartHeatmapH: "Horizontal heatmap: kingdom distributions and totals",
      rankChartHeatmapV: "Vertical heatmap: kingdoms by power band",
      rankChartHeatmapTotal: "Range total",
      rankChartHeatmapSummary: "Players / average power",
      rankChartHeatmapZero: "0 players",
      rankChartHeatmapMinimum: "≥: lower bound",
      rankChartHeatmapUnavailable: "Unavailable",
      rankChartHeatmapNote: "≥ marks a lower bound. * marks a lower bound with unavailable bands. Endpoint ranks can give a total unless both are out of rank.",
      rankChartPartial: "* Unavailable bands",
      rankChartEstimate: "Est. average",
      rankChartCoverage: "Players in average {players} · {exact}/{bands} bands confirmed",
      rankChartCoverageKey: "Second line of totals    Players in average · confirmed bands / all bands",
      rankChartMeanPlayers: "Players in average",
      rankChartConfirmedBands: "Confirmed (of {bands})",
      rankChartIssues: "Data issues",
      rankChartIssueInverted: "Rank reversal",
      rankChartIssueMixed: "Time gap",
      rankChartIssueExpired: "Expired",
      rankChartIssueMissing: "Missing data",
      rankChartHeatmapDescription: "{from} – {to} / {count} kingdoms / 100M bands",
      rankChartSort: "Sort by",
      rankChartSortKingdomAsc: "Kingdom ID: ascending",
      rankChartSortKingdomDesc: "Kingdom ID: descending",
      rankChartSortTotalDesc: "Range total: most first",
      rankChartSortTotalAsc: "Range total: fewest first",
      rankChartSortAverageDesc: "Average power: highest first",
      rankChartSortAverageAsc: "Average power: lowest first",
      rankChartAverage: "Average power (confirmed-band estimate)",
      rankChartAverageUnavailable: "Average unavailable",
      rankChartAverageNote: "Band midpoints weighted by player count, confirmed bands only.",
      rankChartCountAtLeast: "≥{count} players",
      rankChartExportImage: "Save Chart Images",
      rankChartBack: "Back to Filters",
      scrollTop: "Back to Top",
      rankChartNoCachedPowers: "Fetch data in settings.",
      rankChartInvalidSelection: "Select at least two powers or enter a range.",
      rankChartInvalidKingdom: "Enter at least one kingdom ID.",
      rankChartLibraryMissing: "Chart.js failed to load. Check your network connection and reload.",
      rankChartExportLibraryMissing: "html2canvas or JSZip failed to load. Check your network connection and reload.",
      rankChartNoData: "No chart data matches this selection.",
      rankChartRendered: "Displayed rank distribution for {kingdom}.",
      rankChartToggleKingdom: "Toggle visibility for K{kingdom}",
      rankChartAllOn: "All on",
      rankChartAllOff: "All off",
      rankChartAllOnAria: "Show all kingdoms",
      rankChartAllOffAria: "Hide all kingdoms",
      rankChartRemoveKingdom: "Remove K{kingdom} from the list",
      rankChartKingdomAddPlaceholder: "e.g. 123 (Enter to add)",
      rankChartExportNoCharts: "There are no charts to save as an image.",
      rankChartExportPreparing: "Preparing chart image...",
      rankChartExportDone: "Saved the chart image(s).",
      rankChartExportLinksReady: "Choose each split PNG to save it.",
      rankChartExportDownloads: "Split PNG files",
      rankChartExportDownloadPart: "Save PNG {part}",
      rankChartExportFailed: "Failed to save chart image: {message}",
      rankChartRefreshSelectRequired: "Check at least one cache to refresh.",
      rankChartRefreshLoading: "Refreshing selected cached lists... ({index}/{count})",
      rankChartRefreshDone: "Refreshed {count} entries.",
      rankChartRefreshFailed: "Failed to refresh cached lists: {message}",
      rankChartDatasetLabel: "Players",
      rankChartXAxis: "Power band",
      rankChartYAxis: "Players",
      emptyState: "No kingdoms match the current filters.",
      sortKingdom: "Kingdom ID",
      sortScroll: "Required Scrolls",
      sortStatus: "Status",
      sortRank: "Rank",
      rankTooltipTriggerAria: "Show rank 0 description",
      rankTooltip: "0 means out of rank",
      perPage: "{size} / page",
      liveStorageUnavailable: "Could not open the saved data. Check browser storage settings and reload.",
      cacheUnused: "Cache not used",
      runtimeNotice: "Using <strong>file://</strong> in {browser}. To fetch data, start the server and open <strong>http://127.0.0.1:6080</strong>.",
      unknownStatus: "Unknown",
      unknownError: "Unknown error",
      unknownDate: "Unknown",
      browserGeneric: "this browser",
      ocrAlreadyReady: "OCR is ready.",
      ocrPreparing: "Preparing OCR. The first run may take a while.",
      ocrReady: "OCR is ready.",
      ocrTargetImages: "OCR target images: {count} selected",
      ocrNeedImage: "Select an image.",
      ocrFileTooLarge: "Choose an image up to 10 MB: {name}",
      ocrRunningCount: "Running OCR... ({count} images)",
      ocrRunningProgress: "Running OCR... ({index}/{total}: {name})",
      ocrDetectedSummary: "Detected Kingdom IDs: {candidates}",
      ocrDetectedNone: "Detected Kingdom IDs: none",
      ocrDetectedDescription: "Check the IDs from {count} images before applying. OCR may adjust digits.",
      ocrDetectedDescriptionNone: "Choose an image showing a 4–5 digit kingdom ID.",
      ocrDone: "OCR complete ({count} images).",
      ocrNoCandidates: "No kingdom candidates are available to apply.",
      ocrApplied: "Kingdom IDs applied.",
      saveNameRequired: "Enter a name to save.",
      saveValueRequired: "The kingdom list to save is empty.",
      savedListSaved: "Saved “{name}”.",
      savedListLoadSelect: "Select a saved list to load.",
      savedListNotFound: "The selected saved list was not found.",
      savedListLoaded: "Loaded “{name}”.",
      savedListDeleteSelect: "Select a saved list to delete.",
      savedListDeleted: "Deleted “{name}”.",
      ocrPreparingProgress: "Preparing OCR model: {status}{percent}",
      ocrProcessingProgress: "OCR in progress: {prefix}{status}{percent}",
      apiLoading: "Fetching data from API...",
      cancelFetch: "Cancel",
      resumeFetch: "Resume ({done}/{count} fetched)",
      fetchCancelled: "Cancelled. You can resume in this tab.",
      fetchInvalidResponse: "The API did not return a valid kingdom list.",
      fetchInvalidKingdom: "A kingdom row was invalid or duplicated.",
      fetchKingdomDrop: "At least 20% of kingdoms are missing compared with the previous result or another power. Try again later.",
      fetchSaveFailed: "Could not save the results. Check available browser storage and resume.",
      fetchExpired: "Fetching took over five minutes. Try a smaller range.",
      fetchRetrying: "Retrying {power} ({attempt}/2).",
      fetchLimit: "Enter up to {limit} powers as positive whole M values or B values with one decimal place.",
      batchFetchLoading: "Fetching {count} entries from {from} to {to}...",
      batchFetchProgress: "Fetching: {power} ({index}/{count})",
      batchFetchDone: "Cached {count} entries from {from} to {to}.",
      fetchedLatest: "Fetched latest data.",
      cacheFromApi: "API · {date}",
      noPowerCache: "No data for this power yet.",
      invalidPowerInput: "Enter search power as {xxx.x}B or {xxxx}M (example: 3.5B).",
      noDisplayData: "No displayable data is available.",
      sortAriaLabel: "Sort by {label}",
      resultSummary: "Fetched: {fetched} / Filtered: {filtered} / Display: {from}-{to}",
      fileOpenFetchError:
        "Opened with file:// in {browser}. Reopen from http://127.0.0.1:6080.",
      fetchFailed: "Fetch failed: {message}",
      fileOpenOcrError:
        "Because this page is opened via file:// in {browser}, OCR download may fail. Reopen from http://127.0.0.1:6080.",
      ocrFailed: "OCR failed: {message}",
      exportImageNoRows: "There is no visible table data to export.",
      exportImagePreparing: "Preparing table image...",
      exportImageDone: "Saved the table image.",
      exportImageLibraryMissing:
        "Image export library failed to load. Check your network and reload this page.",
      exportImageFailed: "Image export failed: {message}",
      cacheUsed: "Cached · {date}",
      statusLabels: {
        1: "Quiet",
        2: "Normal",
        3: "Busy",
        4: "Crowded",
      },
      ocrProgressDefaultDownload: "downloading",
      ocrProgressDefaultProcessing: "processing",
    },
  };

  const LOCALE_FILES = [
    { code: "en", file: "en.json", label: "English" },
    { code: "ja", file: "ja.json", label: "日本語" },
    { code: "ko", file: "ko.json", label: "한국어" },
    { code: "zh-CN", file: "zh-CN.json", label: "简体中文" },
    { code: "zh-TW", file: "zh-TW.json", label: "繁體中文" },
    { code: "fr", file: "fr.json", label: "Français" },
    { code: "de", file: "de.json", label: "Deutsch" },
    { code: "es", file: "es.json", label: "Español" },
    { code: "it", file: "it.json", label: "Italiano" },
    { code: "pt", file: "pt.json", label: "Português" },
    { code: "ru", file: "ru.json", label: "Русский" },
    { code: "ar", file: "ar.json", label: "العربية" },
    { code: "tr", file: "tr.json", label: "Türkçe" },
    { code: "th", file: "th.json", label: "ไทย" },
    { code: "vi", file: "vi.json", label: "Tiếng Việt" },
    { code: "id", file: "id.json", label: "Bahasa Indonesia" },
    { code: "ms", file: "ms.json", label: "Bahasa Melayu" },
    { code: "pl", file: "pl.json", label: "Polski" },
    { code: "uk", file: "uk.json", label: "Українська" },
  ];

  class I18nManager {
    constructor(config, dom) {
      this.config = config;
      this.dom = dom;
      this.lang = "ja";
      this.onChange = null;
      this.translations = { ...TRANSLATIONS };
      this.supportedLanguages = LOCALE_FILES.map((item) => item.code);
      this.localeMeta = new Map(LOCALE_FILES.map((item) => [item.code, item]));
      this.loadedLanguages = new Set(["ja", "en"]);
      this.loadingPromises = new Map();
    }

    init(onChange) {
      this.onChange = typeof onChange === "function" ? onChange : null;
      this.initLanguageOptions();
      const initial = this.readLanguage();
      this.setLanguage(initial);
      this.dom.languageSelect.addEventListener("change", () => this.setLanguage(this.dom.languageSelect.value));
    }

    initLanguageOptions() {
      this.dom.languageSelect.innerHTML = "";
      for (const item of LOCALE_FILES) {
        const option = document.createElement("option");
        option.value = item.code;
        option.textContent = this.languageLabel(item.code);
        this.dom.languageSelect.appendChild(option);
      }
    }

    readLanguage() {
      const saved = this.normalizeLanguageCode(window.localStorage.getItem(this.config.languageStorageKey));
      if (saved) return saved;
      const browserLang = String(navigator.language || "").toLowerCase();
      if (browserLang.startsWith("ja")) return "ja";
      if (browserLang.startsWith("zh")) return "zh-CN";
      return "en";
    }

    setLanguage(lang) {
      this.lang = this.normalizeLanguageCode(lang) || "en";
      this.applyLanguageToDocument();
      this.dom.languageSelect.value = this.lang;
      window.localStorage.setItem(this.config.languageStorageKey, this.lang);
      this.initLanguageOptions();
      this.dom.languageSelect.value = this.lang;
      if (this.onChange) this.onChange(this.lang);
      if (this.loadedLanguages.has(this.lang)) return;
      this.ensureLanguageLoaded(this.lang).then((loaded) => {
        if (!loaded || this.lang !== loaded) return;
        this.applyLanguageToDocument();
        this.initLanguageOptions();
        this.dom.languageSelect.value = this.lang;
        if (this.onChange) this.onChange(this.lang);
      });
    }

    currentLanguage() {
      return this.lang;
    }

    statusLabelMap() {
      return this.dictionary().statusLabels || TRANSLATIONS.en.statusLabels;
    }

    t(key, vars = {}, langOverride = null) {
      const lang = langOverride || this.lang;
      const dict = this.dictionary(lang);
      const fallback = this.dictionary("en");
      const template = key in dict ? dict[key] : fallback[key];
      if (typeof template !== "string") return "";
      return this.format(template, vars);
    }

    applyStaticTexts() {
      document.title = this.t("title");
      this.setText(".header-left .title", "headerTitle");
      this.setAttr("#headerInfoButton", "aria-label", "headerInfoButtonAria");
      this.setHtml("#headerHelpPanel", "headerInfoText");
      this.setText("#languageLabel", "languageLabel");
      this.setAttr("#languageSelect", "aria-label", "languageSelectAria");
      this.setText("#themeLabel", "themeLabel");
      this.setAttr("#themeSelect", "aria-label", "themeSelectAria");
      this.setText(".side-drawer-toggle", "sideMenu");
      this.setText("label[for='searchInput']", "search");
      this.setAttr("#searchInput", "placeholder", "searchPlaceholder");
      this.setText("label[for='statusFilter']", "statusFilter");
      this.setAttr("#statusFilter", "aria-label", "statusFilterAria");
      this.setText(".status-filter-select + .help", "statusFilterHelp");
      this.setText(".field > .label:not([for])", "scrollRange");
      this.setAttr("#scrollMinInput", "placeholder", "minPlaceholder");
      this.setAttr("#scrollMaxInput", "placeholder", "maxPlaceholder");
      this.setText("label[for='pageSizeSelect']", "pageSize");
      this.setAttr("#pageSizeSelect", "aria-label", "pageSizeAria");
      this.setText("label[for='kingdomRangeListInput']", "kingdomFilterLabel");
      this.setAttr("#kingdomRangeListInput", "placeholder", "kingdomFilterPlaceholder");
      this.setText(".saved-kingdom-block .saved-kingdom-title", "saveCurrentFilters");
      this.setAttr("#kingdomListNameInput", "placeholder", "saveNamePlaceholder");
      this.setText("#saveKingdomListButton", "saveFilter");
      this.setText(".saved-kingdom-block.mt-3 .saved-kingdom-title", "savedListUse");
      this.setText("#kingdomHistorySummaryText", "kingdomHistorySummary");
      this.setText("#rankKingdomHistorySummaryText", "kingdomHistorySummary");
      this.setText("#clearKingdomHistoryButton", "kingdomHistoryClear");
      this.setAttr("#savedKingdomListSelect", "aria-label", "savedListAria");
      this.setText("#loadKingdomListButton", "load");
      this.setText("#deleteKingdomListButton", "delete");
      this.setText(".ocr-details-title", "ocrFromImage");
      this.setHtml(".ocr-panel-note", "ocrNoteHtml");
      this.setText(".ocr-example-trigger", "ocrExample");
      this.setAttr(".ocr-example-image", "alt", "ocrExampleAlt");
      this.setText("label[for='ocrPrepareButton']", "ocrModel");
      this.setText("#ocrPrepareButton", "ocrDownload");
      this.setText("label[for='ocrImageInput']", "ocrImage");
      this.setText("label[for='ocrRunButton']", "ocrRun");
      this.setText("#ocrRunButton", "ocrRunButton");
      this.setText("label[for='ocrApplyButton']", "ocrApply");
      this.setText("#ocrApplyButton", "ocrApplyButton");
      this.setText("#ocrStatus .message-body", "ocrInitStatus");
      this.setText("#ocrDetectedSummary", "ocrDetectedSummaryFallback");
      this.setText("label[for='ocrTextOutput']", "ocrResultText");
      this.setAttr("#ocrTextOutput", "placeholder", "ocrTextPlaceholder");
      this.setText("#resetFiltersButton", "resetFilters");
      this.setText("label[for='powerSelect']", "power");
      this.setAttr("#powerSelect", "aria-label", "powerAria");
      this.setAttr("#powerSelect", "placeholder", "powerPlaceholder");
      this.setText("label[for='powerCandidateSelect']", "powerCandidate");
      this.setAttr("#powerCandidateSelect", "aria-label", "powerCandidateAria");
      this.setText("label[for='fetchButton']", "fetch");
      this.setText("#fetchButton", "fetchButton");
      this.setText("label[for='refetchButton']", "refetch");
      this.setText("#refetchButton", "refetchButton");
      this.setText("#cancelFetchButton", "cancelFetch");
      this.setText("#resultMetaHeading", "resultMetaHeading");
      this.setText("#prevPageButton", "prevPage");
      this.setText("#nextPageButton", "nextPage");
      this.setText("#exportTableImageButton", "exportTableImage");
      this.setAttr("#exportTableImageButton", "aria-label", "exportTableImageAria");
      this.setText("#openRankChartButton", "rankChartButton");
      this.setAttr("#scrollTopButton", "aria-label", "scrollTop");
      this.setAttr("#scrollTopButton", "title", "scrollTop");
      this.setText("#rankChartCachedPowersLabel", "rankChartCachedPowers");
      this.setText("#rankChartGraphPowerListLabel", "rankChartGraphPowerListLabel");
      this.setText("#selectAllCachedPowersButton", "cachedPowerSelectAll");
      this.setText("#selectSearchPowersButton", "cachedPowerSelectSearch");
      this.setText("#clearCachedPowersButton", "cachedPowerClear");
      this.setAttr("#rankChartCacheOptionsSummary", "aria-label", "rankChartCacheOptions");
      this.setAttr("#rankChartCacheOptionsSummary", "title", "rankChartCacheOptions");
      this.setText("#dataSettingsTitle", "rankChartCacheOptions");
      this.setText("#openDataSettingsButton", "openDataSettings");
      this.setText("#retryKingdomDataButton", "retryKingdomData");
      this.setAttr("#closeDataSettingsButton", "aria-label", "closeDataSettings");
      this.setAttr("#appViewSwitch", "aria-label", "viewNavigation");
      this.setText("#showKingdomInfoButton", "kingdomInfoView");
      this.setText("#showRankDistributionButton", "rankDistributionView");
      this.setText("#refreshRankChartCacheButton", "rankChartRefreshSelectedCache");
      this.setText("#rankChartPowerRangeLabel", "rankChartPowerRange");
      this.setAttr("#rankChartPowerMin", "aria-label", "rankChartPowerMin");
      this.setAttr("#rankChartPowerMax", "aria-label", "rankChartPowerMax");
      this.setAttr("#rankChartPowerMinValue", "aria-label", "rankChartPowerMin");
      this.setAttr("#rankChartPowerMaxValue", "aria-label", "rankChartPowerMax");
      this.setText("#rankChartPowerLowerLabel", "rankChartPowerLower");
      this.setText("#rankChartPowerUpperLabel", "rankChartPowerUpper");
      for (const [id, key] of [
        ["#rankChartPowerMinPreviousButton", "rankChartPowerMinPrevious"],
        ["#rankChartPowerMinNextButton", "rankChartPowerMinNext"],
        ["#rankChartPowerMaxPreviousButton", "rankChartPowerMaxPrevious"],
        ["#rankChartPowerMaxNextButton", "rankChartPowerMaxNext"],
      ]) {
        this.setAttr(id, "aria-label", key);
        this.setAttr(id, "title", key);
      }
      this.setText("#rankChartKingdomLabel", "rankChartKingdom");
      this.setText("#rankChartAllOnButton", "rankChartAllOn");
      this.setText("#rankChartAllOffButton", "rankChartAllOff");
      this.setAttr("#rankChartAllOnButton", "aria-label", "rankChartAllOnAria");
      this.setAttr("#rankChartAllOffButton", "aria-label", "rankChartAllOffAria");
      this.setAttr("#rankChartKingdomEntryInput", "placeholder", "rankChartKingdomAddPlaceholder");
      this.setText("#emptyState .message-body", "emptyState");
      this.setText("#sortKingdomLabel", "sortKingdom");
      this.setText("#sortScrollLabel", "sortScroll");
      this.setText("#sortStatusLabel", "sortStatus");
      this.setText("#sortRankLabel", "sortRank");
      this.setAttr(".header-tooltip-trigger", "aria-label", "rankTooltipTriggerAria");
      this.setText("#rankZeroTooltip", "rankTooltip");
    }

    formatDateTime(isoLike) {
      const date = new Date(isoLike);
      if (Number.isNaN(date.getTime())) return this.t("unknownDate");
      const locale = this.lang === "en" ? "en-US" : this.lang;
      return date.toLocaleString(locale, {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    }

    dictionary(lang = this.lang) {
      return this.translations[lang] || this.translations.en || TRANSLATIONS.en;
    }

    languageLabel(code) {
      const meta = this.localeMeta.get(code);
      if (!meta) return code;
      return meta.label || code;
    }

    normalizeLanguageCode(value) {
      const raw = String(value || "").trim();
      if (!raw) return "";
      const lower = raw.toLowerCase();
      for (const code of this.supportedLanguages) {
        if (code.toLowerCase() === lower) return code;
      }
      if (lower.startsWith("zh-hant")) return "zh-TW";
      if (lower.startsWith("zh")) return "zh-CN";
      const short = lower.split("-")[0];
      for (const code of this.supportedLanguages) {
        if (code.toLowerCase() === short) return code;
      }
      return "";
    }

    applyLanguageToDocument() {
      this.dom.themeRoot.lang = this.lang;
      this.dom.themeRoot.dir = this.lang === "ar" ? "rtl" : "ltr";
    }

    async ensureLanguageLoaded(lang) {
      const normalized = this.normalizeLanguageCode(lang);
      if (!normalized) return "";
      if (this.loadedLanguages.has(normalized)) return normalized;
      if (this.loadingPromises.has(normalized)) return this.loadingPromises.get(normalized);

      const promise = this.loadLanguageFile(normalized)
        .catch((error) => {
          console.warn(`failed to load locale file for ${normalized}`, error);
          return normalized;
        })
        .finally(() => {
          this.loadingPromises.delete(normalized);
        });
      this.loadingPromises.set(normalized, promise);
      return promise;
    }

    async loadLanguageFile(lang) {
      const meta = this.localeMeta.get(lang);
      if (!meta) return lang;
      const response = await window.fetch(`./locales/${meta.file}`, { cache: "no-cache" });
      if (!response.ok) throw new Error(`locale fetch failed (${response.status})`);
      const payload = await response.json();

      const base = this.dictionary("en");
      const external =
        payload && payload.translations && typeof payload.translations === "object"
          ? payload.translations
          : {};
      this.translations[lang] = this.mergeDictionary(base, external);
      this.loadedLanguages.add(lang);
      return lang;
    }

    mergeDictionary(base, override) {
      const merged = { ...base, ...override };
      const baseStatus = base && typeof base.statusLabels === "object" ? base.statusLabels : {};
      const overrideStatus =
        override && typeof override.statusLabels === "object" ? override.statusLabels : {};
      merged.statusLabels = { ...baseStatus, ...overrideStatus };
      return merged;
    }

    format(template, vars) {
      return String(template).replace(/\{(\w+)\}/g, (_, key) =>
        Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : `{${key}}`
      );
    }

    setText(selector, key) {
      const element = document.querySelector(selector);
      if (!element) return;
      element.textContent = this.t(key);
    }

    setHtml(selector, key) {
      const element = document.querySelector(selector);
      if (!element) return;
      element.innerHTML = this.t(key);
    }

    setAttr(selector, attr, key) {
      const element = document.querySelector(selector);
      if (!element) return;
      element.setAttribute(attr, this.t(key));
    }
  }

  class DomRefs {
    constructor() {
      this.themeRoot = document.documentElement;
      this.mainSearchPage = document.getElementById("mainSearchPage");
      this.searchContent = document.getElementById("searchContent");
      this.rankChartPage = document.getElementById("rankChartPage");
      this.languageSelect = document.getElementById("languageSelect");
      this.themeSelect = document.getElementById("themeSelect");
      this.powerSelect = document.getElementById("powerSelect");
      this.powerCandidateSelect = document.getElementById("powerCandidateSelect");
      this.fetchButton = document.getElementById("fetchButton");
      this.refetchButton = document.getElementById("refetchButton");
      this.cancelFetchButton = document.getElementById("cancelFetchButton");
      this.resumeFetchButton = document.getElementById("resumeFetchButton");
      this.status = document.getElementById("status");
      this.statusBody = this.status.querySelector(".message-body");
      this.runtimeNotice = document.getElementById("runtimeNotice");
      this.runtimeNoticeBody = this.runtimeNotice.querySelector(".message-body");
      this.ocrPrepareButton = document.getElementById("ocrPrepareButton");
      this.ocrDetails = document.getElementById("ocrDetails");
      this.ocrImageInput = document.getElementById("ocrImageInput");
      this.ocrRunButton = document.getElementById("ocrRunButton");
      this.ocrApplyButton = document.getElementById("ocrApplyButton");
      this.ocrStatus = document.getElementById("ocrStatus");
      this.ocrStatusBody = this.ocrStatus.querySelector(".message-body");
      this.ocrResultPanel = document.getElementById("ocrResultPanel");
      this.ocrDetectedSummary = document.getElementById("ocrDetectedSummary");
      this.ocrDetectedList = document.getElementById("ocrDetectedList");
      this.ocrTextOutput = document.getElementById("ocrTextOutput");
      this.filterPanel = document.getElementById("filterPanel");
      this.searchInput = document.getElementById("searchInput");
      this.statusFilter = document.getElementById("statusFilter");
      this.pageSizeSelect = document.getElementById("pageSizeSelect");
      this.resetFiltersButton = document.getElementById("resetFiltersButton");
      this.kingdomRangeListInput = document.getElementById("kingdomRangeListInput");
      this.kingdomHistory = document.getElementById("kingdomHistory");
      this.kingdomHistoryList = document.getElementById("kingdomHistoryList");
      this.rankKingdomHistory = document.getElementById("rankKingdomHistory");
      this.rankKingdomHistoryList = document.getElementById("rankKingdomHistoryList");
      this.clearKingdomHistoryButton = document.getElementById("clearKingdomHistoryButton");
      this.kingdomListNameInput = document.getElementById("kingdomListNameInput");
      this.savedKingdomListSelect = document.getElementById("savedKingdomListSelect");
      this.saveKingdomListButton = document.getElementById("saveKingdomListButton");
      this.loadKingdomListButton = document.getElementById("loadKingdomListButton");
      this.deleteKingdomListButton = document.getElementById("deleteKingdomListButton");
      this.scrollMinInput = document.getElementById("scrollMinInput");
      this.scrollMaxInput = document.getElementById("scrollMaxInput");
      this.resultMeta = document.getElementById("resultMeta");
      this.filteredCount = document.getElementById("filteredCount");
      this.prevPageButton = document.getElementById("prevPageButton");
      this.nextPageButton = document.getElementById("nextPageButton");
      this.exportTableImageButton = document.getElementById("exportTableImageButton");
      this.openRankChartButton = document.getElementById("openRankChartButton");
      this.rankChartPowerList = document.getElementById("rankChartPowerList");
      this.cachedPowerRefreshList = document.getElementById("cachedPowerRefreshList");
      this.cachedPowerSelectionCount = document.getElementById("cachedPowerSelectionCount");
      this.cachedPowerRefreshStatus = document.getElementById("cachedPowerRefreshStatus");
      this.selectAllCachedPowersButton = document.getElementById("selectAllCachedPowersButton");
      this.selectSearchPowersButton = document.getElementById("selectSearchPowersButton");
      this.clearCachedPowersButton = document.getElementById("clearCachedPowersButton");
      this.refreshRankChartCacheButton = document.getElementById("refreshRankChartCacheButton");
      this.rankChartPowerRangeInput = document.getElementById("rankChartPowerRangeInput");
      this.rankChartPowerMin = document.getElementById("rankChartPowerMin");
      this.rankChartPowerMax = document.getElementById("rankChartPowerMax");
      this.rankChartPowerSlider = document.getElementById("rankChartPowerSlider");
      this.rankChartPowerMinValue = document.getElementById("rankChartPowerMinValue");
      this.rankChartPowerMaxValue = document.getElementById("rankChartPowerMaxValue");
      this.rankChartPowerStepButtons = [...document.querySelectorAll(".rank-chart-power-step")];
      this.rankChartPowerRangeFill = document.getElementById("rankChartPowerRangeFill");
      this.rankChartPowerTicks = document.getElementById("rankChartPowerTicks");
      this.rankChartCacheOptions = document.getElementById("rankChartCacheOptions");
      this.rankChartCacheOptionsSummary = document.getElementById("rankChartCacheOptionsSummary");
      this.rankChartKingdomInput = document.getElementById("rankChartKingdomInput");
      this.rankChartKingdomEntryInput = document.getElementById("rankChartKingdomEntryInput");
      this.rankChartKingdomField = document.getElementById("rankChartKingdomField");
      this.rankChartTabs = document.getElementById("rankChartTabs");
      this.rankChartTabButtons = [...this.rankChartTabs.querySelectorAll('[role="tab"]')];
      this.rankChartSortControl = document.getElementById("rankChartSortControl");
      this.rankChartSortSelect = document.getElementById("rankChartSortSelect");
      this.rankChartSortLabel = document.getElementById("rankChartSortLabel");
      this.exportRankChartsImageButton = document.getElementById("exportRankChartsImageButton");
      this.rankChartStatus = document.getElementById("rankChartStatus");
      this.rankChartStatusMessage = document.getElementById("rankChartStatusMessage");
      this.rankChartDownloads = document.getElementById("rankChartDownloads");
      this.rankChartDownloadLinks = document.getElementById("rankChartDownloadLinks");
      this.rankChartKingdomToggles = document.getElementById("rankChartKingdomToggles");
      this.rankChartAllOnButton = document.getElementById("rankChartAllOnButton");
      this.rankChartAllOffButton = document.getElementById("rankChartAllOffButton");
      this.rankChartCanvasList = document.getElementById("rankChartCanvasList");
      this.appViewSwitch = document.getElementById("appViewSwitch");
      this.showKingdomInfoButton = document.getElementById("showKingdomInfoButton");
      this.showRankDistributionButton = document.getElementById("showRankDistributionButton");
      this.scrollTopButton = document.getElementById("scrollTopButton");
      this.pageIndicator = document.getElementById("pageIndicator");
      this.emptyState = document.getElementById("emptyState");
      this.kingdomResultsCard = document.getElementById("kingdomResultsCard");
      this.kingdomDataState = document.getElementById("kingdomDataState");
      this.kingdomDataMessage = document.getElementById("kingdomDataMessage");
      this.openDataSettingsButton = document.getElementById("openDataSettingsButton");
      this.retryKingdomDataButton = document.getElementById("retryKingdomDataButton");
      this.headerPreferences = document.getElementById("headerPreferences");
      this.headerPreferencesSlot = document.getElementById("headerPreferencesSlot");
      this.settingsPreferences = document.getElementById("settingsPreferences");
      this.kingdomBlockHeading = document.getElementById("kingdomBlockHeading");
      this.kingdomBlockSourceLabel = document.getElementById("kingdomBlockSourceLabel");
      this.saveKingdomBlockSummary = document.getElementById("saveKingdomBlockSummary");
      this.saveKingdomBlockButton = document.getElementById("saveKingdomBlockButton");
      this.kingdomBlockSaveHelp = document.getElementById("kingdomBlockSaveHelp");
      this.deleteKingdomBlockButton = document.getElementById("deleteKingdomBlockButton");
      this.returnLiveCacheButton = document.getElementById("returnLiveCacheButton");
      this.kingdomBlockReadOnly = document.getElementById("kingdomBlockReadOnly");
      this.kingdomBlockName = document.getElementById("kingdomBlockName");
      this.kingdomBlockSelect = document.getElementById("kingdomBlockSelect");
      this.kingdomBlockMeta = document.getElementById("kingdomBlockMeta");
      this.kingdomBlockSource = document.getElementById("kingdomBlockSource");
      this.kingdomBlockSourceText = document.getElementById("kingdomBlockSourceText");
      this.kingdomBlockStatus = document.getElementById("kingdomBlockStatus");
      this.settingsTabButtons = [...document.querySelectorAll("[data-settings-panel]")];
      this.sharedFetchControls = document.querySelector(".shared-fetch-controls");
      this.headerHelpPanel = document.getElementById("headerHelpPanel");
      this.headerInfoButton = document.getElementById("headerInfoButton");
      this.closeDataSettingsButton = document.getElementById("closeDataSettingsButton");
      this.rankChartEmptyState = document.getElementById("rankChartEmptyState");
      this.rankChartActiveName = document.getElementById("rankChartActiveName");
      this.resultTable = document.getElementById("resultTable");
      this.resultBody = document.getElementById("resultBody");
      this.cacheInfo = document.getElementById("cacheInfo");
      this.sortButtons = [...document.querySelectorAll(".sort-button[data-sort-key]")];
    }
  }

  class ThemeManager {
    constructor(config, dom) {
      this.config = config;
      this.dom = dom;
    }

    init() {
      this.initThemeOptions();
      const initialTheme = this.readTheme();
      this.applyTheme(initialTheme);
      this.dom.themeSelect.addEventListener("change", () => {
        this.applyTheme(this.dom.themeSelect.value);
      });
    }

    readTheme() {
      const saved = window.localStorage.getItem(this.config.themeStorageKey);
      return this.isValidTheme(saved) ? saved : this.config.themes[0].id;
    }

    applyTheme(themeId) {
      const theme = this.getTheme(themeId);
      this.dom.themeRoot.dataset.theme = theme.id;
      this.applyPrimaryPalette(theme.$primary);
      this.applyThemeSelectPalette(theme.$primary);
      this.applyKingdomTagContrast();
      this.dom.themeSelect.value = theme.id;
      window.localStorage.setItem(this.config.themeStorageKey, theme.id);
    }

    applyKingdomTagContrast() {
      const styles = window.getComputedStyle(this.dom.themeRoot);
      const ctx = document.createElement("canvas").getContext("2d");
      for (const [property, background] of [
        ["--kingdom-tag-on-text", "--bulma-primary-soft"],
        ["--kingdom-tag-off-text", "--surface-2"],
      ]) {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = styles.getPropertyValue(background).trim() || "#ffffff";
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b, alpha] = ctx.getImageData(0, 0, 1, 1).data;
        const linear = [r, g, b].map((value) => {
          const channel = (value * alpha / 255 + 255 - alpha) / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
        const blackContrast = (luminance + 0.05) / 0.05;
        const whiteContrast = 1.05 / (luminance + 0.05);
        this.dom.themeRoot.style.setProperty(property, blackContrast >= whiteContrast ? "#000000" : "#ffffff");
      }
    }

    isValidTheme(themeId) {
      return this.config.themes.some((theme) => theme.id === themeId);
    }

    getTheme(themeId) {
      return this.config.themes.find((item) => item.id === themeId) || this.config.themes[0];
    }

    initThemeOptions() {
      this.dom.themeSelect.innerHTML = "";
      const fragment = document.createDocumentFragment();
      for (const theme of this.config.themes) {
        const option = document.createElement("option");
        option.value = theme.id;
        option.textContent = theme.label;
        fragment.appendChild(option);
      }
      this.dom.themeSelect.appendChild(fragment);
    }

    applyPrimaryPalette(primaryHsl) {
      const parsed = this.parseHsl(primaryHsl) || this.parseHsl(this.config.themes[0].$primary);
      if (!parsed) return;

      const { h, s, l } = parsed;
      const rgb = this.hslToRgb(h, s, l);
      this.dom.themeRoot.style.setProperty("--bulma-primary-h", `${h}deg`);
      this.dom.themeRoot.style.setProperty("--bulma-primary-s", `${s}%`);
      this.dom.themeRoot.style.setProperty("--bulma-primary-l", `${l}%`);
      this.dom.themeRoot.style.setProperty("--bulma-link-h", `${h}deg`);
      this.dom.themeRoot.style.setProperty("--bulma-link-s", `${s}%`);
      this.dom.themeRoot.style.setProperty("--bulma-link-l", `${l}%`);
      this.dom.themeRoot.style.setProperty("--bulma-primary-rgb", rgb.join(", "));
      this.setPaletteLightnessScale("--bulma-primary", l);
      this.setPaletteLightnessScale("--bulma-link", l);
    }

    applyThemeSelectPalette(primaryHsl) {
      const parsed = this.parseHsl(primaryHsl) || this.parseHsl(this.config.themes[0].$primary);
      if (!parsed) return;

      const accentLightness = this.clamp(parsed.l - 10, 24, 44);
      const softLightness = this.clamp(parsed.l + 34, 84, 96);
      const borderLightness = this.clamp(parsed.l + 12, 52, 74);
      const accent = `hsl(${parsed.h}deg ${parsed.s}% ${accentLightness}%)`;
      const soft = `hsl(${parsed.h}deg ${Math.max(parsed.s - 10, 18)}% ${softLightness}%)`;
      const border = `hsl(${parsed.h}deg ${Math.max(parsed.s - 4, 20)}% ${borderLightness}%)`;

      this.dom.themeRoot.style.setProperty("--theme-select-accent", accent);
      this.dom.themeRoot.style.setProperty("--theme-select-soft", soft);
      this.dom.themeRoot.style.setProperty("--theme-select-border", border);
    }

    parseHsl(value) {
      if (typeof value !== "string") return null;
      const match = value.match(
        /^hsl\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)%\s*,\s*(-?\d+(?:\.\d+)?)%\s*\)$/i
      );
      if (!match) return null;

      const hue = Number(match[1]);
      const saturation = Number(match[2]);
      const lightness = Number(match[3]);
      if (!Number.isFinite(hue) || !Number.isFinite(saturation) || !Number.isFinite(lightness)) return null;

      return {
        h: ((hue % 360) + 360) % 360,
        s: this.clamp(saturation, 0, 100),
        l: this.clamp(lightness, 0, 100),
      };
    }

    hslToRgb(h, s, l) {
      const sat = s / 100;
      const lig = l / 100;
      const c = (1 - Math.abs(2 * lig - 1)) * sat;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = lig - c / 2;

      let r1 = 0;
      let g1 = 0;
      let b1 = 0;
      if (h < 60) {
        r1 = c;
        g1 = x;
      } else if (h < 120) {
        r1 = x;
        g1 = c;
      } else if (h < 180) {
        g1 = c;
        b1 = x;
      } else if (h < 240) {
        g1 = x;
        b1 = c;
      } else if (h < 300) {
        r1 = x;
        b1 = c;
      } else {
        r1 = c;
        b1 = x;
      }

      return [
        Math.round((r1 + m) * 255),
        Math.round((g1 + m) * 255),
        Math.round((b1 + m) * 255),
      ];
    }

    setPaletteLightnessScale(prefix, baseLightness) {
      const offset = this.normalizeLightnessOffset(baseLightness);
      for (let step = 0; step <= 100; step += 5) {
        const key = String(step).padStart(2, "0");
        const level = this.clamp(offset + step, 0, 100);
        this.dom.themeRoot.style.setProperty(`${prefix}-${key}-l`, `${level}%`);
      }
    }

    normalizeLightnessOffset(lightness) {
      const normalized = ((lightness % 5) + 5) % 5;
      return Math.round(normalized * 100) / 100;
    }

    clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    }
  }

  class CacheStore {
    constructor(config) {
      this.config = config;
      // v2 did not check acquisition times or whole-range rank inversions.
      this.maxSpanMs = config.maxSnapshotSpanMs ?? 5 * 60 * 1000;
      this.averageVersion = 3;
      this.averageMethod = "band-midpoint-weighted-coherent-v3";
    }

    readLegacyCookie() {
      const cookies = document.cookie ? document.cookie.split(";") : [];
      for (const entry of cookies) {
        const [rawKey, ...rest] = entry.trim().split("=");
        if (rawKey !== this.config.cookieName) continue;
        try {
          return JSON.parse(decodeURIComponent(rest.join("=")));
        } catch (error) {
          console.warn("cache parse error", error);
          return null;
        }
      }
      return null;
    }

    readRawStore() {
      const raw = window.localStorage.getItem(this.config.cacheStorageKey);
      if (!raw?.startsWith('{"liveSnapshot":')) return raw;
      return this.livePointer === raw ? this.liveRaw : null;
    }

    async restoreLiveSnapshot() {
      const pointer = window.localStorage.getItem(this.config.cacheStorageKey);
      if (!pointer?.startsWith('{"liveSnapshot":')) return;
      const raw = await window.LiveSnapshotStore.read(JSON.parse(pointer).liveSnapshot);
      if (!raw || pointer !== window.localStorage.getItem(this.config.cacheStorageKey)) {
        throw new Error("Live snapshot unavailable");
      }
      this.livePointer = pointer;
      this.liveRaw = raw;
    }

    readStore() {
      const raw = this.readRawStore();
      if (!raw) return { items: {} };
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || !parsed.items || typeof parsed.items !== "object") {
          return { items: {} };
        }
        for (const cache of Object.values(parsed.items)) {
          if (cache && cache.kingdomRowFormat === "tuple-v1" && Array.isArray(cache.kingdomList)) {
            cache.kingdomList = cache.kingdomList.map(([kingdomId, rank, num, status]) =>
              ({ kingdomId, rank, num, status }));
            delete cache.kingdomRowFormat;
          }
        }
        return parsed;
      } catch (error) {
        console.warn("localStorage cache parse error", error);
        return { items: {} };
      }
    }

    writeStore(store, protectedKey = "") {
      try {
        window.localStorage.setItem(this.config.cacheStorageKey, this.serializeStore(store));
        return true;
      } catch (error) {
        if (!this.isQuotaExceededError(error)) throw error;
      }

      const items = store && store.items && typeof store.items === "object" ? store.items : {};
      const keyToKeep = String(protectedKey || "");
      const removableKeys = Object.keys(items)
        .filter((key) => key !== keyToKeep)
        .sort((a, b) => this.cacheTimestamp(items[a]) - this.cacheTimestamp(items[b]));

      for (const key of removableKeys) {
        delete items[key];
        try {
          window.localStorage.setItem(this.config.cacheStorageKey, this.serializeStore({ ...store, items }));
          console.warn("localStorage cache pruned because quota was exceeded");
          return true;
        } catch (error) {
          if (!this.isQuotaExceededError(error)) throw error;
        }
      }

      console.warn("localStorage cache write skipped because quota was exceeded");
      return false;
    }

    serializeStore(store) {
      const items = Object.fromEntries(Object.entries(store.items || {}).map(([key, cache]) => {
        const rows = cache && cache.kingdomList;
        if (!Array.isArray(rows) || !rows.every((row) =>
          row && [row.kingdomId, row.rank, row.num, row.status].every(Number.isFinite))) {
          return [key, cache];
        }
        return [key, {
          ...cache,
          kingdomRowFormat: "tuple-v1",
          kingdomList: rows.map(({ kingdomId, rank, num, status }) => [kingdomId, rank, num, status]),
        }];
      }));
      return JSON.stringify({ ...store, items });
    }

    sanitizeCache(cache) {
      if (!cache || typeof cache !== "object" || !Array.isArray(cache.kingdomList)) return cache;
      return {
        ...cache,
        kingdomList: cache.kingdomList.filter((row) => this.isValidCachedRow(row)),
      };
    }

    isValidCachedRow(row) {
      if (Array.isArray(row)) {
        return Number.isFinite(Number(row[0])) && this.isValidRank(row[1]);
      }
      if (!row || typeof row !== "object") return false;
      return Number.isFinite(Number(row.kingdomId ?? row.kingdom_id ?? row.id)) && this.isValidRank(row.rank);
    }

    isValidRank(value) {
      if ((typeof value !== "number" && typeof value !== "string") ||
        (typeof value === "string" && value.trim() === "")) return false;
      const rank = Number(value);
      return Number.isInteger(rank) && rank >= 0 && rank <= 50;
    }

    cacheTimestamp(value) {
      const timestamp = Date.parse(value && value.requestedAt ? value.requestedAt : "");
      return Number.isFinite(timestamp) ? timestamp : 0;
    }

    isQuotaExceededError(error) {
      return Boolean(
        error &&
          (error.name === "QuotaExceededError" ||
            error.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
            error.code === 22 ||
            error.code === 1014)
      );
    }

    readByPower(power, store = this.readStore()) {
      const fromStore = store.items[String(power)];
      if (fromStore) return fromStore;

      const legacy = this.readLegacyCookie();
      if (legacy && legacy.requestPlan && Number(legacy.requestPlan.power) === Number(power)) {
        return legacy;
      }
      return null;
    }

    async writeBatch(snapshots) {
      if (!this.isCoherentBatch(snapshots) || snapshots.some((row) => row.batchId !== snapshots[0].batchId)) return false;
      const key = this.config.cacheStorageKey;
      const before = window.localStorage.getItem(key);
      if (before?.startsWith('{"liveSnapshot":') && this.livePointer !== before) return false;
      const store = this.readStore();
      for (const cache of snapshots) {
        const safe = this.sanitizeCache(cache);
        if (!safe.kingdomList?.length || safe.kingdomList.length !== cache.kingdomList.length) return false;
        store.items[safe.requestPlan.power] = safe;
      }
      // A single storage mutation publishes all requested thresholds together.
      // Discard rebuildable metadata before considering any source eviction.
      delete store.average;
      const serialized = this.serializeStore(store);
      let saved = false;
      try {
        window.localStorage.setItem(key, serialized);
        saved = true;
      } catch (error) {
        if (!this.isQuotaExceededError(error)) throw error;
        if (snapshots.length === 1 && !this.livePointer) {
          const power = String(snapshots[0].requestPlan.power);
          const expired = Object.keys(store.items).filter((k) => k !== power &&
            Date.now() - this.cacheTimestamp(store.items[k]) >= this.config.cacheValidMs);
          if (expired.length) {
            const items = { ...store.items };
            for (const key of expired) delete items[key];
            try {
              window.localStorage.setItem(key, this.serializeStore({ ...store, items }));
              store.items = items;
              saved = true;
            } catch (retryError) {
              if (!this.isQuotaExceededError(retryError)) throw retryError;
            }
          }
        }
      }
      const oldPointer = this.livePointer;
      if (saved) {
        this.livePointer = this.liveRaw = null;
      } else {
        if (!window.LiveSnapshotStore) return false;
        const id = Array.from(window.crypto.getRandomValues(new Uint32Array(4))).join("-");
        const pointer = JSON.stringify({ liveSnapshot: id });
        try {
          await window.LiveSnapshotStore.save(id, serialized);
          if (window.localStorage.getItem(key) !== before) throw new Error("Concurrent cache update");
          window.localStorage.setItem(key, pointer);
        } catch (error) {
          window.LiveSnapshotStore.remove(id).catch(() => {});
          console.warn("Snapshot commit failed", error);
          return false;
        }
        this.livePointer = pointer;
        this.liveRaw = serialized;
      }
      if (oldPointer) window.LiveSnapshotStore.remove(JSON.parse(oldPointer).liveSnapshot).catch(() => {});
      this.writeLegacyCookie(snapshots.at(-1));
      this.updateAverage(store);
      return true;
    }

    write(value, { deferAverage = false } = {}) {
      const safeValue = this.sanitizeCache(value);
      const key = String(safeValue && safeValue.requestPlan ? safeValue.requestPlan.power : "");
      if (key) {
        const store = this.readStore();
        store.items[key] = safeValue;
        this.writeStore(store, key);
      }

      this.writeLegacyCookie(safeValue);
      if (!deferAverage) this.updateAverage();
    }

    writeLegacyCookie(safeValue) {
      try {
        const serialized = encodeURIComponent(JSON.stringify(safeValue));
        if (serialized.length > 3900) {
          document.cookie = `${this.config.cookieName}=; max-age=0; path=/; SameSite=Lax`;
          return;
        }
        document.cookie =
          `${this.config.cookieName}=${serialized}; max-age=${this.config.cookieMaxAgeSec}; path=/; SameSite=Lax`;
      } catch (error) {
        console.warn("legacy cookie cache write skipped", error);
      }
    }

    isCoherentBatch(snapshots) {
      if (!snapshots.length) return false;
      const times = snapshots.map((row) => this.cacheTimestamp(row));
      return times.every((time) => time > 0) &&
        Math.max(...times) - Math.min(...times) <= this.maxSpanMs;
    }

    updateAverage(store = this.readStore()) {
      return this.getAverage(Object.keys(store.items || {}).map(Number), store);
    }

    getAverage(powers, store = this.readStore()) {
      return this.analyzeRange(powers, [], store).average;
    }

    // The same rank model drives chart cells, summary totals and average backfill.
    bandCount(low, high) {
      if (low == null || !high || (low > 0 && low < high)) return { count: 0, status: "unavailable" };
      if (low === 0) return { count: 51 - high, status: "minimum" };
      return { count: low - high, status: "exact" };
    }

    summarizeKingdom(kingdomId, thresholds) {
      const ranks = thresholds.map((entry) => entry.ranks.get(kingdomId));
      const counts = [], countStatus = [];
      let previous = null, inverted = false, weighted = 0, averageCount = 0, exactBands = 0;
      let earliest = Infinity, latest = -Infinity;
      for (let i = 0; i < ranks.length; i++) {
        const rank = ranks[i];
        if (rank != null) {
          if (previous > 0 && (rank === 0 || rank > previous)) inverted = true;
          previous = rank;
          earliest = Math.min(earliest, thresholds[i].time);
          latest = Math.max(latest, thresholds[i].time);
        }
        if (!i) continue;
        const a = thresholds[i - 1], b = thresholds[i];
        const band = Math.abs(b.time - a.time) > this.maxSpanMs
          ? { count: 0, status: "unavailable" } : this.bandCount(ranks[i - 1], rank);
        counts.push(band.count);
        countStatus.push(band.status);
        if (band.status === "exact") {
          exactBands++;
          averageCount += band.count;
          weighted += (a.power + b.power) / 2 * band.count;
        }
      }
      const mixed = latest - earliest > this.maxSpanMs;
      const quality = mixed ? "mixed" : inverted ? "inverted" :
        thresholds.some((entry) => entry.expired) ? "expired" :
        thresholds.some((entry) => entry.outsideBatch) ? "mixed" :
        ranks.some((rank) => rank == null) ? "missing" : "ok";
      const invalid = mixed || inverted;
      // A missing interior threshold does not invalidate an observed endpoint difference.
      // Missing endpoints allow only a lower bound from the widest observed subrange.
      const observed = ranks.filter((rank) => rank != null);
      const endpoints = this.bandCount(observed[0], observed.at(-1));
      const complete = ranks[0] != null && ranks.at(-1) != null && ranks.length > 1;
      const total = invalid ? 0 : endpoints.count;
      const totalStatus = invalid ? "inconsistent" : complete ? endpoints.status :
        total > 0 ? "minimum" : "unavailable";
      const incomplete = !complete || (totalStatus === "minimum" && countStatus.includes("unavailable"));
      return {
        kingdomId, counts, countStatus, available: countStatus.map((s) => s !== "unavailable"),
        total, totalStatus, incomplete, quality, exactBands,
        averageCount: invalid ? 0 : averageCount,
        average: !invalid && averageCount > 0 ? weighted / averageCount : null,
      };
    }

    analyzeRange(powers, kingdomIds, store = this.readStore()) {
      const selected = powers.filter((value) => Number.isSafeInteger(value) && value > 0);
      const empty = { average: { values: {} }, charts: [], steps: [], hasAnyCache: false };
      if (!selected.length) return empty;
      const from = Math.min(...selected), to = Math.max(...selected);
      const first = Math.ceil(from / 100) * 100;
      const length = Math.floor((to - first) / 100) + 1;
      if (length < 1 || length > (this.config.maxChartPowers || 500)) return empty;
      const steps = Array.from({ length }, (_, i) => first + 100 * i);
      const ids = new Set();
      let hasAnyCache = false;
      const now = Date.now();
      const legacy = this.readLegacyCookie();
      // Two explicitly fetched endpoints take precedence over older interior
      // records from unrelated requests. Never bridge those records for bands.
      const lower = store.items[steps[0]], upper = store.items[steps.at(-1)];
      const anchor = lower?.batchId && lower.batchId === upper?.batchId &&
        this.isCoherentBatch([lower, upper]) ? lower.batchId : null;
      const thresholds = steps.map((power) => {
        const cache = store.items[power] || (Number(legacy?.requestPlan?.power) === power ? legacy : null);
        const ranks = new Map();
        const time = this.cacheTimestamp(cache);
        const expired = Boolean(cache && !this.historical && this.config.cacheValidMs &&
          (!time || time > now || now - time >= this.config.cacheValidMs));
        const api = this.config.api;
        const outsideBatch = Boolean(cache && anchor && cache.batchId !== anchor &&
          !this.isCoherentBatch([lower, cache, upper]));
        const compatible = !outsideBatch && (!api || this.matchesPlan(cache, {
          power, ...api.defaults, url: api.url, method: api.method,
        }));
        let hash = 2166136261;
        if (Array.isArray(cache?.kingdomList)) {
          hasAnyCache = true;
          for (const row of cache.kingdomList) {
            const id = Number(Array.isArray(row) ? row[0] : row?.kingdomId ?? row?.kingdom_id ?? row?.id);
            const rank = Array.isArray(row) ? row[1] : row?.rank;
            if (!Number.isSafeInteger(id) || id <= 0 || !this.isValidRank(rank)) continue;
            ids.add(id);
            if (expired || !compatible) continue;
            ranks.set(id, Number(rank));
            hash = Math.imul(hash ^ id, 16777619);
            hash = Math.imul(hash ^ Number(rank), 16777619);
          }
        }
        return { power, time, expired, outsideBatch, ranks,
          signature: `${power}:${time}:${expired}:${compatible}:${ranks.size}:${hash >>> 0}` };
      });
      const signature = [this.maxSpanMs, ...thresholds.map((entry) => entry.signature)].join("|");
      const key = `${from}-${to}`;
      const cached = store.average?.version === this.averageVersion && store.average.method === this.averageMethod
        ? store.average.ranges?.[key] : null;
      const reusable = cached?.signature === signature && cached.values && typeof cached.values === "object";
      const average = reusable ? cached : {
        version: this.averageVersion, method: this.averageMethod, signature, from, to, values: {},
      };
      const requested = new Set(kingdomIds);
      const byKingdom = new Map();
      if (!reusable) {
        for (const id of ids) {
          const chart = this.summarizeKingdom(id, thresholds);
          average.values[id] = chart.average;
          if (requested.has(id)) byKingdom.set(id, chart);
        }
        if (hasAnyCache) this.persistAverage(key, average);
      }
      const charts = kingdomIds.map((id) => byKingdom.get(id) || this.summarizeKingdom(id, thresholds));
      return { average, charts, steps, hasAnyCache };
    }

    persistAverage(key, result) {
      try {
        // Add derived metadata to the original JSON without rewriting rows, formats, or dates.
        const raw = this.readRawStore();
        if (!raw) return;
        const stored = JSON.parse(raw);
        if (!stored || !stored.items || typeof stored.items !== "object") return;
        const ranges = stored.average?.version === this.averageVersion && stored.average?.method === this.averageMethod
          ? { ...stored.average.ranges }
          : {};
        delete ranges[key];
        ranges[key] = result;
        const keys = Object.keys(ranges);
        while (keys.length > 8) delete ranges[keys.shift()];
        stored.average = { version: this.averageVersion, unit: "M", method: this.averageMethod, ranges };
        if (this.livePointer && window.localStorage.getItem(this.config.cacheStorageKey) === this.livePointer) this.liveRaw = JSON.stringify(stored);
        else window.localStorage.setItem(this.config.cacheStorageKey, JSON.stringify(stored));
      } catch (error) {
        // Average persistence must never evict source caches, even when storage is full.
        console.warn("average cache persistence skipped", error);
      }
    }

    isAvailable(cache, requestPlan) {
      const time = this.cacheTimestamp(cache);
      const age = Date.now() - time;
      return time > 0 && age >= 0 && age < this.config.cacheValidMs &&
        Array.isArray(cache.kingdomList) && cache.kingdomList.length > 0 && this.matchesPlan(cache, requestPlan);
    }

    matchesPlan(cache, requestPlan) {
      if (!cache?.requestPlan) return false;
      return (
        Number(cache.requestPlan.power) === Number(requestPlan.power) &&
        Number(cache.requestPlan.num) === Number(requestPlan.num) &&
        Number(cache.requestPlan.status) === Number(requestPlan.status) &&
        Number(cache.requestPlan.order) === Number(requestPlan.order) &&
        String(cache.requestPlan.url) === String(requestPlan.url) &&
        String(cache.requestPlan.method) === String(requestPlan.method)
      );
    }
  }

  class KingdomBlockCache extends CacheStore {
    constructor(config, snapshot) {
      super(config);
      this.historical = true;
      this.memory = JSON.parse(JSON.stringify(snapshot));
      for (const cache of Object.values(this.memory.items || {})) {
        if (cache.kingdomRowFormat === "tuple-v1") {
          cache.kingdomList = cache.kingdomList.map(([kingdomId, rank, num, status]) => ({ kingdomId, rank, num, status }));
          delete cache.kingdomRowFormat;
        }
      }
    }
    readStore() { return JSON.parse(JSON.stringify(this.memory)); }
    readLegacyCookie() { return null; }
    persistAverage(key, result) {
      const ranges = this.memory.average?.version === this.averageVersion && this.memory.average?.method === this.averageMethod
        ? { ...this.memory.average.ranges, [key]: result }
        : { [key]: result };
      while (Object.keys(ranges).length > 8) delete ranges[Object.keys(ranges)[0]];
      this.memory.average = { version: this.averageVersion, unit: "M", method: this.averageMethod, ranges };
    }
    isAvailable(cache, plan) { return this.matchesPlan(cache, plan); }
    writeBatch() { throw new Error("Historical blocks are read-only"); }
    write() { throw new Error("Historical blocks are read-only"); }
    writeStore() { throw new Error("Historical blocks are read-only"); }
  }

  class SavedKingdomListStore {
    constructor(config) {
      this.config = config;
    }

    readAll() {
      const raw = window.localStorage.getItem(this.config.savedKingdomListsStorageKey);
      if (!raw) return [];
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed
          .filter((item) => item && typeof item === "object")
          .map((item) => ({
            name: String(item.name || "").trim(),
            value: String(item.value || "").trim(),
            updatedAt: String(item.updatedAt || ""),
          }))
          .filter((item) => item.name && item.value)
          .sort((a, b) => a.name.localeCompare(b.name, this.config.listSortLocale));
      } catch (error) {
        console.warn("saved kingdom list parse error", error);
        return [];
      }
    }

    writeAll(items) {
      window.localStorage.setItem(this.config.savedKingdomListsStorageKey, JSON.stringify(items));
    }

    save(name, value) {
      const items = this.readAll().filter((item) => item.name !== name);
      items.push({
        name,
        value,
        updatedAt: new Date().toISOString(),
      });
      this.writeAll(items);
    }

    remove(name) {
      const items = this.readAll().filter((item) => item.name !== name);
      this.writeAll(items);
    }
  }

  class MigrationApi {
    constructor(config, t) {
      this.config = config;
      this.t = t;
      this.nextRequestAt = 0;
    }

    buildRequestPlan(power) {
      const { defaults, url, method } = this.config.api;
      return { power, ...defaults, url, method };
    }

    // Reject the whole result, including partial malformed lists. Otherwise a
    // discarded row looks like a genuine gap to every subsequent comparison.
    validateResponse(response) {
      if (!response || typeof response !== "object" || ![0, "0"].includes(response.code)) {
        throw new Error(response?.msg || this.t("fetchInvalidResponse"));
      }
      if (!Array.isArray(response.data) || !response.data.length) throw new Error(this.t("fetchInvalidResponse"));
      const integer = (value, min, max) => {
        if (typeof value === "string" && /^\d+$/.test(value)) value = Number(value);
        if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error(this.t("fetchInvalidKingdom"));
        return value;
      };
      const seen = new Set();
      return response.data.map((row) => {
        const kingdomId = integer(row?.kingdom_id ?? row?.kingdomId ?? row?.id, 1, Number.MAX_SAFE_INTEGER);
        if (seen.has(kingdomId)) throw new Error(this.t("fetchInvalidKingdom"));
        seen.add(kingdomId);
        return {
          kingdomId,
          rank: integer(row.rank, 0, 50),
          num: integer(row.num ?? row.scroll ?? row.scrolls, 1, 90),
          status: integer(row.status, 0, 4),
        };
      });
    }

    async wait(ms, signal) {
      signal.throwIfAborted();
      if (ms <= 0) return;
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          signal.removeEventListener("abort", abort);
          resolve();
        }, ms);
        const abort = () => {
          clearTimeout(timer);
          reject(signal.reason);
        };
        signal.addEventListener("abort", abort, { once: true });
      });
    }

    async fetchKingdomList(power, signal, onRetry) {
      if (!window.axios) throw new Error("Axios failed to load. Please check your network connection.");
      const { url, method, ...data } = this.buildRequestPlan(power);
      for (let attempt = 0; ; attempt += 1) {
        await this.wait(this.nextRequestAt - Date.now(), signal);
        signal.throwIfAborted();
        this.nextRequestAt = Date.now() + 250;
        try {
          const response = await window.axios({
            url, method, headers: { "Content-Type": "application/json" },
            data, timeout: 20000, signal,
          });
          return this.validateResponse(response.data);
        } catch (error) {
          const status = error.response?.status;
          const transient = [408, 429].includes(status) || status >= 500 ||
            ["ERR_NETWORK", "ECONNABORTED", "ETIMEDOUT"].includes(error.code);
          if (signal.aborted || !transient || window.location.protocol === "file:") throw error;
          const retryAfter = error.response?.headers?.["retry-after"];
          const requestedDelay = /^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - Date.now();
          const delay = Math.max(1000 * (2 ** attempt), requestedDelay || 0);
          this.nextRequestAt = Date.now() + delay;
          if (attempt >= 2 || delay > 30000) throw error;
          onRetry(attempt + 1);
        }
      }
    }

    async collect(batch, previous, signal, onProgress) {
      const { batchId, powers, snapshots } = batch;
      for (let i = snapshots.length; i < powers.length; i += 1) {
        const power = powers[i];
        onProgress(power, i);
        const kingdomList = await this.fetchKingdomList(power, signal, (attempt) => onProgress(power, i, attempt));
        signal.throwIfAborted();
        const now = Date.now();
        const reference = snapshots[0]?.kingdomList;
        const oldSize = previous[i]?.kingdomList?.length || 0;
        if (kingdomList.length <= 0.8 * oldSize) throw new Error(this.t("fetchKingdomDrop"));
        if (reference) {
          const ids = new Set(kingdomList.map((row) => row.kingdomId));
          const common = reference.reduce((sum, row) => sum + Number(ids.has(row.kingdomId)), 0);
          if (common <= 0.8 * Math.max(reference.length, ids.size)) throw new Error(this.t("fetchKingdomDrop"));
          if (now - Date.parse(snapshots[0].requestedAt) >= this.config.maxSnapshotSpanMs) {
            snapshots.length = 0;
            throw new Error(this.t("fetchExpired"));
          }
        }
        snapshots.push({
          batchId, requestedAt: new Date(now).toISOString(), requestPlan: this.buildRequestPlan(power),
          requestPayload: { power, ...this.config.api.defaults }, kingdomList,
        });
      }
    }
  }

  class OcrManager {
    constructor(config) {
      this.config = config;
      this.worker = null;
      this.preparePromise = null;
      this.progressHandler = null;
    }

    async prepare(onProgress) {
      if (this.worker) {
        if (typeof onProgress === "function") {
          onProgress({
            status: "ready",
            progress: 1,
          });
        }
        return this.worker;
      }

      if (this.preparePromise) {
        this.progressHandler = onProgress;
        return this.preparePromise;
      }

      if (!window.Tesseract || typeof window.Tesseract.createWorker !== "function") {
        throw new Error("Tesseract.js failed to load.");
      }

      this.progressHandler = onProgress;
      this.preparePromise = (async () => {
        const worker = await window.Tesseract.createWorker(this.config.ocr.languages, 1, {
          logger: (message) => {
            if (typeof this.progressHandler === "function") {
              this.progressHandler(message);
            }
          },
        });

        if (window.Tesseract.PSM) {
          await worker.setParameters({
            tessedit_pageseg_mode: window.Tesseract.PSM.AUTO,
            preserve_interword_spaces: "1",
          });
        }

        this.worker = worker;
        return worker;
      })();

      try {
        return await this.preparePromise;
      } finally {
        this.preparePromise = null;
      }
    }

    async recognize(file, onProgress) {
      const worker = await this.prepare(onProgress);
      this.progressHandler = onProgress;
      const result = await worker.recognize(file);
      return result && result.data ? result.data : { text: "" };
    }
  }

  class KingdomFilter {
    constructor(config) {
      this.config = config;
    }

    createDefaultFilters() {
      return {
        query: "",
        statuses: [],
        kingdomRangeList: "",
        scrollMin: "",
        scrollMax: "",
        pageSize: this.defaultPageSize(),
      };
    }

    defaultPageSize() {
      if (this.config.pageSizeOptions.includes(this.config.defaultPageSize)) {
        return this.config.defaultPageSize;
      }
      return this.config.pageSizeOptions[0];
    }

    normalizeRow(row) {
      const source = Array.isArray(row)
        ? { kingdomId: row[0], rank: row[1], num: row[2], status: row[3] }
        : row;
      const rankValue = source && typeof source === "object" && Object.prototype.hasOwnProperty.call(source, "rank")
        ? source.rank
        : undefined;
      const rank = this.readBoundedInteger(rankValue, 0, 50);
      if (rank === null) return null;
      const normalized = {
        kingdomId: this.readNumber(source, ["kingdom_id", "kingdomId", "id"], NaN),
        rank,
        num: this.readNumber(source, ["num", "scroll", "scrolls"], 0),
        status: this.readNumber(source, ["status"], 0),
      };
      normalized.searchText = this.buildSearchText(normalized);
      return normalized;
    }

    normalizeList(list) {
      const map = new Map();
      if (!Array.isArray(list)) return [];

      for (const row of list) {
        const normalized = this.normalizeRow(row);
        if (!normalized || !Number.isFinite(normalized.kingdomId)) continue;
        map.set(normalized.kingdomId, normalized);
      }

      return [...map.values()].sort((a, b) => a.kingdomId - b.kingdomId);
    }

    apply(list, filters) {
      const kingdomMatcher = this.createKingdomMatcher(filters.kingdomRangeList);
      let rows = list.filter((row) => this.matchesNumericFilters(row, filters, kingdomMatcher));

      const selectedStatuses = this.normalizeStatusValues(filters.statuses);
      if (selectedStatuses.length > 0) {
        const selectedSet = new Set(selectedStatuses);
        rows = rows.filter((row) => selectedSet.has(row.status));
      }

      if (!filters.query) return rows;

      if (!window.fuzzysort) {
        const lowered = filters.query.toLowerCase();
        return rows.filter((row) => row.searchText.toLowerCase().includes(lowered));
      }

      return window.fuzzysort
        .go(filters.query, rows, {
          key: "searchText",
          threshold: -5000,
          all: true,
        })
        .map((result) => result.obj);
    }

    paginate(rows, page, pageSize) {
      const start = (page - 1) * pageSize;
      return rows.slice(start, start + pageSize);
    }

    statusLabel(value) {
      return this.config.statusLabelMap[value] || this.config.unknownStatusLabel;
    }

    normalizePageSize(value) {
      const size = Number(value);
      return this.config.pageSizeOptions.includes(size) ? size : this.defaultPageSize();
    }

    normalizeStatusValues(values) {
      if (!Array.isArray(values)) return [];
      return [...new Set(values.map((value) => Number(value)).filter((value) => Number.isFinite(value)))].sort(
        (a, b) => a - b
      );
    }

    buildSearchText(row) {
      return [
        row.kingdomId,
        this.statusLabel(row.status),
        row.status,
        row.rank,
        row.num,
        `k${row.kingdomId}`,
      ].join(" ");
    }

    matchesNumericFilters(row, filters, kingdomMatcher) {
      const scrollMin = this.readOptionalNumber(filters.scrollMin);
      const scrollMax = this.readOptionalNumber(filters.scrollMax);

      if (!kingdomMatcher(row.kingdomId)) return false;
      if (scrollMin !== null && row.num < scrollMin) return false;
      if (scrollMax !== null && row.num > scrollMax) return false;
      return true;
    }

    createKingdomMatcher(rawValue) {
      const text = String(rawValue || "").trim();
      if (!text) return () => true;

      const tokens = text.split(/[,\s]+/).map((token) => token.trim()).filter(Boolean);
      if (tokens.length === 0) return () => true;

      const ranges = [];
      const singles = new Set();
      for (const token of tokens) {
        const normalized = token.replace(/[～〜~]/g, "-");
        const rangeMatch = normalized.match(/^(\d+)-(\d+)$/);
        if (rangeMatch) {
          const start = Number(rangeMatch[1]);
          const end = Number(rangeMatch[2]);
          if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
          ranges.push({
            min: Math.min(start, end),
            max: Math.max(start, end),
          });
          continue;
        }

        const single = Number(normalized);
        if (Number.isFinite(single)) {
          singles.add(single);
        }
      }

      if (ranges.length === 0 && singles.size === 0) return () => false;
      return (kingdomId) => {
        if (singles.has(kingdomId)) return true;
        for (const range of ranges) {
          if (kingdomId >= range.min && kingdomId <= range.max) return true;
        }
        return false;
      };
    }

    readNumber(obj, keys, fallback) {
      for (const key of keys) {
        if (!obj || !(key in obj)) continue;
        const value = Number(obj[key]);
        if (Number.isFinite(value)) return value;
      }
      return fallback;
    }

    readBoundedInteger(value, min, max) {
      if ((typeof value !== "number" && typeof value !== "string") ||
        (typeof value === "string" && value.trim() === "")) return null;
      const number = Number(value);
      if (!Number.isInteger(number) || number < min || number > max) return null;
      return number;
    }

    readOptionalNumber(value) {
      if (value === "") return null;
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    }
  }

  const APP_VERSION = "v1.0.0";
  const GITHUB_REPO = "yaztak1227/getting_migration_tool";
  const STABLE_VERSION = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

  function newerVersion(tag, base) {
    if (typeof tag !== "string" || !STABLE_VERSION.test(tag)) return false;
    const parts = tag.slice(1).split(".").map(Number);
    if (!parts.every(Number.isSafeInteger)) return false;
    const current = base.slice(1).split(".").map(Number);
    return parts[0] > current[0] || (parts[0] === current[0] &&
      (parts[1] > current[1] || (parts[1] === current[1] && parts[2] > current[2])));
  }

  class VersionInfo {
    constructor(i18n) {
      this.i18n = i18n;
      this.button = document.getElementById("versionButton");
      this.panel = document.getElementById("versionPanel");
      this.checkButton = document.getElementById("versionCheck");
      this.history = document.getElementById("versionHistory");
      this.notes = document.getElementById("versionNotes");
      this.cacheKey = "lm_github_release_v1";
      this.seenKey = "lm_release_seen_v1";
      this.latest = APP_VERSION;
      this.status = "versionChecking";
      this.checkedAt = 0;
      this.seen = "";
    }

    start() {
      this.panel.addEventListener("toggle", () => {
        if (this.panel.matches(":popover-open")) this.markSeen();
        this.render();
      });
      this.checkButton.addEventListener("click", () => this.check(true));
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) this.check();
      });
      window.addEventListener("storage", (event) => {
        if (event.key === this.seenKey) {
          this.seen = event.newValue;
          this.render();
        }
      });
      try {
        this.seen = localStorage.getItem(this.seenKey);
        const cached = JSON.parse(localStorage.getItem(this.cacheKey));
        if (cached && STABLE_VERSION.test(cached.tag) && Number.isFinite(cached.time)) {
          this.checkedAt = cached.time;
          this.apply(cached.tag, cached.notes);
        }
      } catch { /* Direct file access can restrict storage. */ }
      this.check();
      window.setInterval(() => {
        if (!document.hidden) this.check();
      }, 3600000);
    }

    markSeen() {
      if (!newerVersion(this.latest, APP_VERSION)) return;
      this.seen = this.latest;
      try { localStorage.setItem(this.seenKey, this.seen); } catch { /* Use tab state. */ }
    }

    render() {
      const t = (key) => this.i18n.t(key, { version: this.latest });
      const update = newerVersion(this.latest, APP_VERSION);
      const title = t("versionTitle");
      this.button.classList.toggle("has-update", update && this.latest !== this.seen);
      this.button.title = update ? t("versionNew") : title;
      this.button.setAttribute("aria-label", this.button.title);
      this.button.setAttribute("aria-expanded", String(this.panel.matches(":popover-open")));
      document.getElementById("versionTitle").textContent = title;
      document.getElementById("versionCurrent").textContent = this.i18n.t("versionCurrent", { version: APP_VERSION });
      document.getElementById("versionStatus").textContent = t(this.status);
      this.checkButton.textContent = t("versionCheck");
      this.checkButton.disabled = Boolean(this.busy);
      this.history.textContent = t("versionHistory");
    }

    apply(tag, notes) {
      this.latest = newerVersion(tag, APP_VERSION) ? tag : APP_VERSION;
      const update = this.latest !== APP_VERSION;
      this.status = update ? "versionNew" : "versionCurrentLatest";
      this.notes.textContent = update && typeof notes === "string" ? notes.slice(0, 1200).trim() : "";
      this.notes.hidden = !this.notes.textContent;
      this.history.href = "https://github.com/" + GITHUB_REPO + "/releases" + (update ? "/tag/" + this.latest : "");
      if (this.panel.matches(":popover-open")) this.markSeen();
      this.render();
    }

    async request(path) {
      const result = await fetch("https://api.github.com/repos/" + GITHUB_REPO + path, {
        signal: AbortSignal.timeout(8000), credentials: "omit", referrerPolicy: "no-referrer", cache: "no-cache",
      });
      if (!result.ok) throw new Error("GitHub HTTP " + result.status);
      return result.json();
    }

    async readHistory() {
      let tags;
      try {
        tags = await this.request("/tags?per_page=100");
      } catch (error) {
        if (!["http:", "https:"].includes(location.protocol)) throw error;
        const result = await fetch("/api/versions", { signal: AbortSignal.timeout(8000), credentials: "omit" });
        if (!result.ok) throw error;
        const feed = new DOMParser().parseFromString(await result.text(), "application/xml");
        const entries = [...feed.querySelectorAll("entry")];
        tags = entries.map(entry => ({
          name: entry.querySelector("id")?.textContent.split("/").at(-1),
          body: entry.querySelector("content")?.textContent || "",
        }));
        const tag = this.highestTag(tags);
        const body = tags.find(entry => entry.name === tag).body;
        return { tag, notes: body.replace(/<[^>]*>/g, "").trim() };
      }
      const tag = this.highestTag(tags);
      let notes = "";
      if (newerVersion(tag, APP_VERSION)) {
        try {
          const release = await this.request("/releases/tags/" + tag);
          if (release.tag_name === tag && !release.draft && !release.prerelease && typeof release.body === "string") {
            notes = release.body;
          }
        } catch { /* A tag can be published before its release notes. */ }
      }
      return { tag, notes };
    }

    highestTag(tags) {
      if (!Array.isArray(tags)) throw new Error("Invalid GitHub tag list");
      let tag = "v0.0.0";
      for (const entry of tags) {
        if (newerVersion(entry?.name, tag)) tag = entry.name;
      }
      if (tag === "v0.0.0") throw new Error("No stable GitHub tags");
      return tag;
    }

    async check(force = false) {
      const age = Date.now() - this.checkedAt;
      if (this.busy || (!force && age >= 0 && age < 3600000)) return;
      this.busy = true;
      this.status = "versionChecking";
      this.render();
      try {
        const { tag, notes } = await this.readHistory();
        this.apply(tag, notes);
        this.checkedAt = Date.now();
        try {
          localStorage.setItem(this.cacheKey, JSON.stringify({ tag, notes: this.notes.textContent, time: this.checkedAt }));
        } catch { /* Cache is optional. */ }
      } catch {
        this.status = "versionError";
        this.checkedAt = Date.now();
      } finally {
        this.busy = false;
        this.render();
      }
    }
  }

  class MigrationApp {
    constructor(config) {
      this.config = config;
      this.dom = new DomRefs();
      this.i18n = new I18nManager(config, this.dom);
      this.versionInfo = new VersionInfo(this.i18n);
      this.themeManager = new ThemeManager(config, this.dom);
      this.cacheStore = new CacheStore(config);
      this.liveCacheStore = this.cacheStore;
      this.blockStore = typeof window.KingdomBlockStore === "function" ? new window.KingdomBlockStore() : null;
      this.savedKingdomLists = new SavedKingdomListStore(config);
      this.api = new MigrationApi(config, (key, vars) => this.t(key, vars));
      this.pendingFetch = null;
      this.fetchController = null;
      this.ocr = new OcrManager(config);
      this.filter = new KingdomFilter(config);
      this.state = {
        kingdomList: [],
        filteredList: [],
        currentPage: 1,
        filters: this.filter.createDefaultFilters(),
        sort: {
          key: null,
          direction: "asc",
        },
        ocrReady: false,
        ocrPreparing: false,
        ocrRunning: false,
        currentDataPower: null,
        ocrCandidateKingdoms: [],
        exportingImage: false,
        exportingRankChartsImage: false,
        statusFilterUiReady: false,
        syncingStatusFilterUi: false,
        rankCharts: [],
        rankChartType: "bar",
        rankChartSort: "kingdom-asc",
        rankChartLastResult: null,
        rankChartSourceResult: null,
        rankChartInputTimer: null,
        rankChartPowerDomain: null,
        rankChartPowerSelection: null,
        settingsPanel: "blocks", blockRecords: [], activeBlock: null,
        blockBusy: false, blockLoading: false, blockNotice: "", blockLoadToken: 0,
      };
      this.rankChartDownloadUrls = [];
    }

    async boot() {
      let unavailable = false;
      try {
        await this.liveCacheStore.restoreLiveSnapshot();
      } catch (error) {
        console.warn("Could not restore the live snapshot", error);
        unavailable = true;
      }
      this.i18n.init(() => this.handleLanguageChange());
      this.versionInfo.start();
      this.themeManager.init();
      if (!new URLSearchParams(location.search).has("block")) this.cacheStore.updateAverage();
      this.initPowerOptions();
      this.initFilterOptions();
      this.initStatusFilterUi();
      this.renderSavedKingdomLists();
      this.renderKingdomHistory();
      this.bindEvents();
      this.preferencesQuery = window.matchMedia("(max-width: 1023px)");
      const placePreferences = () => {
        (this.preferencesQuery.matches ? this.dom.settingsPreferences : this.dom.headerPreferencesSlot).appendChild(this.dom.headerPreferences);
        this.renderRankChartPowerTicks();
        this.showSettingsPanel(this.state.settingsPanel);
      };
      this.preferencesQuery.addEventListener("change", placePreferences);
      placePreferences();
      this.setCacheInfo(this.t("cacheUnused"));
      this.renderRuntimeNotice();
      this.updateRankChartActionButtonLabels();
      this.updateOcrControls();
      this.updateScrollTopButtonVisibility();
      if (!new URLSearchParams(location.search).has("block")) this.restoreFromCacheOnLoad();
      this.syncPageFromUrl();
      this.refreshKingdomBlockList();
      if (unavailable) this.setStatus(this.t("liveStorageUnavailable"), true);
      this.dom.rankChartCacheOptions.open = false;
      this.updateKingdomDataState();
      this.updateRankChartActionButtonsDisabledState();
    }

    t(key, vars = {}) {
      return this.i18n.t(key, vars);
    }

    handleLanguageChange() {
      this.versionInfo.render();
      this.config.statusLabelMap = this.i18n.statusLabelMap();
      this.config.unknownStatusLabel = this.t("unknownStatus");
      this.config.listSortLocale = this.i18n.currentLanguage();
      this.i18n.applyStaticTexts();
      if (this.dom.rankChartDownloadLinks) this.dom.rankChartDownloadLinks.setAttribute("aria-label", this.t("rankChartExportDownloads"));
      this.updateRankChartActionButtonLabels();
      this.updateKingdomBlockUI();
      this.refreshKingdomBlockList();
      this.initPowerOptions();
      this.initFilterOptions();
      this.initStatusFilterUi();
      this.renderSavedKingdomLists(this.dom.savedKingdomListSelect.value);
      this.renderKingdomHistory();
      if (this.state.kingdomList.length > 0) {
        this.rerender();
      } else {
        this.setCacheInfo(this.t("cacheUnused"));
        this.dom.filteredCount.textContent = this.t("resultSummary", {
          fetched: "0",
          filtered: "0",
          from: "0",
          to: "0",
        });
      }
      this.renderRuntimeNotice();
      this.updateKingdomDataState();
      this.renderRankChartPowerOptions([...this.dom.rankChartPowerList.selectedOptions].map((option) => Number(option.value)));
      if (!this.dom.rankChartPage.hidden && this.state.rankChartSourceResult) {
        this.handleRenderRankChart();
      }
    }

    initPowerOptions() {
      this.refreshPowerOptions();
      const savedPower = this.readSavedPowerInput();
      if (savedPower !== null) {
        this.dom.powerSelect.value = savedPower;
      } else if (!this.dom.powerSelect.value.trim()) {
        this.dom.powerSelect.value = formatPowerInputValue(100);
      }
    }

    readSavedPowerInput() {
      try {
        return window.localStorage.getItem(this.config.powerInputStorageKey);
      } catch (error) {
        return null;
      }
    }

    savePowerInput() {
      if (this.state.activeBlock) return;
      try {
        window.localStorage.setItem(this.config.powerInputStorageKey, this.dom.powerSelect.value);
      } catch (error) {
        // Browser storage can be disabled or full; the input remains usable for this session.
      }
    }

    refreshPowerOptions() {
      if (!this.dom.powerCandidateSelect) return;
      this.dom.powerCandidateSelect.innerHTML = "";
      const fragment = document.createDocumentFragment();
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = this.t("powerCandidatePlaceholder");
      fragment.appendChild(placeholder);

      const values = new Set();
      for (let value = 100; value <= 3000; value += 100) values.add(value);
      for (const value of this.readCachedPowerValues()) values.add(value);
      const sortedValues = [...values].sort((a, b) => a - b);

      for (const value of sortedValues) {
        const option = document.createElement("option");
        option.value = formatPowerInputValue(value);
        option.textContent = formatPowerLabel(value);
        fragment.appendChild(option);
      }
      this.dom.powerCandidateSelect.appendChild(fragment);
      this.dom.powerCandidateSelect.value = "";
    }

    readCachedPowerValues(store = this.cacheStore.readStore()) {
      const values = [];
      for (const key of Object.keys(store.items || {})) {
        const value = Number(key);
        if (!Number.isFinite(value) || value <= 0) continue;
        values.push(value);
      }

      const legacy = this.cacheStore.readLegacyCookie();
      const legacyPower = Number(legacy && legacy.requestPlan ? legacy.requestPlan.power : "");
      if (Number.isFinite(legacyPower) && legacyPower > 0) values.push(legacyPower);

      return [...new Set(values)];
    }

    initFilterOptions() {
      this.dom.statusFilter.innerHTML = "";
      this.dom.pageSizeSelect.innerHTML = "";

      const statusFragment = document.createDocumentFragment();
      for (const [value, label] of Object.entries(this.config.statusLabelMap)) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        statusFragment.appendChild(option);
      }

      const pageSizeFragment = document.createDocumentFragment();
      for (const size of this.config.pageSizeOptions) {
        const option = document.createElement("option");
        option.value = String(size);
        option.textContent = this.t("perPage", { size });
        pageSizeFragment.appendChild(option);
      }

      this.dom.statusFilter.appendChild(statusFragment);
      this.dom.pageSizeSelect.appendChild(pageSizeFragment);
      this.applyFiltersToUI();
    }

    initStatusFilterUi() {
      if (!window.jQuery || typeof window.jQuery.fn.multipleSelect !== "function") {
        this.state.statusFilterUiReady = false;
        return;
      }

      if (this.state.statusFilterUiReady) {
        window.jQuery(this.dom.statusFilter).multipleSelect("destroy");
        this.state.statusFilterUiReady = false;
      }

      window.jQuery(this.dom.statusFilter).multipleSelect({
        selectAll: false,
        filter: true,
        width: "100%",
        placeholder: this.t("statusFilterPlaceholder"),
        minimumCountSelected: 4,
        displayDelimiter: " / ",
        ellipsis: true,
        onClick: () => this.handleStatusFilterPluginChange(),
        onCheckAll: () => this.handleStatusFilterPluginChange(),
        onUncheckAll: () => this.handleStatusFilterPluginChange(),
        onClear: () => this.handleStatusFilterPluginChange(),
      });
      this.state.statusFilterUiReady = true;
      this.syncStatusFilterUi();
    }

    bindEvents() {
      this.dom.kingdomBlockSelect.addEventListener("change", () => this.selectKingdomBlock(this.dom.kingdomBlockSelect.value));
      this.dom.kingdomBlockName.addEventListener("keydown", (event) => {
        if (event.key === "Tab" && !event.shiftKey && !this.dom.kingdomBlockName.value.trim()) {
          this.dom.kingdomBlockName.value = this.defaultKingdomBlockName();
        }
      });
      this.dom.saveKingdomBlockButton.addEventListener("click", () => this.handleSaveKingdomBlock());
      this.dom.deleteKingdomBlockButton.addEventListener("click", () => this.handleDeleteKingdomBlock());
      this.dom.returnLiveCacheButton.addEventListener("click", () => this.selectKingdomBlock(""));
      for (const button of this.dom.settingsTabButtons) {
        button.addEventListener("click", () => this.showSettingsPanel(button.dataset.settingsPanel));
        button.addEventListener("keydown", (event) => {
          const buttons = this.dom.settingsTabButtons.filter((button) => !button.hidden);
          let index = buttons.indexOf(button);
          const rtl = document.documentElement.dir === "rtl";
          if (event.key === "ArrowRight") index += rtl ? -1 : 1;
          else if (event.key === "ArrowLeft") index += rtl ? 1 : -1;
          else if (event.key === "Home") index = 0;
          else if (event.key === "End") index = buttons.length - 1;
          else return;
          event.preventDefault();
          const next = buttons[(index + buttons.length) % buttons.length];
          this.showSettingsPanel(next.dataset.settingsPanel);
          next.focus({ preventScroll: true });
        });
      }
      this.dom.fetchButton.addEventListener("click", () => this.handleFetch(false));
      this.dom.refetchButton.addEventListener("click", () => this.handleFetch(true));
      this.dom.cancelFetchButton.addEventListener("click", () => this.fetchController?.abort());
      this.dom.resumeFetchButton.addEventListener("click", () => this.resumeFetch());
      this.dom.powerSelect.addEventListener("input", () => this.savePowerInput());
      this.dom.powerSelect.addEventListener("change", () => this.handlePowerChange());
      this.dom.powerCandidateSelect.addEventListener("change", () => this.handlePowerCandidateSelect());
      this.dom.searchInput.addEventListener("input", () => this.handleFilterInput());
      this.dom.statusFilter.addEventListener("change", () => this.handleFilterInput());
      this.dom.pageSizeSelect.addEventListener("change", () => this.handlePageSizeChange());
      this.dom.kingdomRangeListInput.addEventListener("input", () => {
        this.updateSearchSelectionUrl();
        this.handleFilterInput();
      });
      this.dom.kingdomRangeListInput.addEventListener("change", () => this.rememberKingdomHistory(this.dom.kingdomRangeListInput.value));
      this.dom.kingdomRangeListInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.isComposing) this.rememberKingdomHistory(this.dom.kingdomRangeListInput.value);
      });
      this.dom.kingdomHistoryList.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-kingdom-history-value]");
        if (!button) return;
        this.dom.kingdomRangeListInput.value = button.dataset.kingdomHistoryValue;
        this.rememberKingdomHistory(button.dataset.kingdomHistoryValue);
        this.updateSearchSelectionUrl();
        this.handleFilterInput();
        this.dom.kingdomHistory.open = false;
      });
      this.dom.clearKingdomHistoryButton.addEventListener("click", () => {
        try { window.localStorage.removeItem(this.config.kingdomHistoryStorageKey); } catch (error) { /* Storage is optional. */ }
        this.renderKingdomHistory();
      });
      this.dom.rankKingdomHistoryList.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-kingdom-history-value]");
        if (!button) return;
        const kingdomIds = parseKingdomIdsInput(button.dataset.kingdomHistoryValue);
        if (!kingdomIds.length) return;
        this.setRankChartKingdomSelection({ kingdomIds, hiddenKingdomIds: [] });
        this.handleRenderRankChart();
        this.dom.rankKingdomHistory.open = false;
      });
      const histories = [this.dom.kingdomHistory, this.dom.rankKingdomHistory];
      for (const details of histories) {
        details.addEventListener("toggle", () => {
          details.querySelector("summary").setAttribute("aria-expanded", String(details.open));
          if (details.open) {
            for (const other of histories) if (other !== details) other.open = false;
            this.positionKingdomHistory(details);
          }
        });
      }
      document.addEventListener("pointerdown", (event) => {
        for (const details of histories) if (details.open && !details.contains(event.target)) details.open = false;
      });
      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        for (const details of histories) {
          if (!details.open) continue;
          details.open = false;
          details.querySelector("summary").focus({ preventScroll: true });
          event.preventDefault();
        }
      });
      window.addEventListener("resize", () => {
        for (const details of histories) this.positionKingdomHistory(details);
      });
      this.dom.saveKingdomListButton.addEventListener("click", () => this.handleSaveKingdomList());
      this.dom.loadKingdomListButton.addEventListener("click", () => this.handleLoadKingdomList());
      this.dom.deleteKingdomListButton.addEventListener("click", () => this.handleDeleteKingdomList());
      this.dom.savedKingdomListSelect.addEventListener("change", () => this.handleSavedKingdomSelectionChange());
      this.dom.scrollMinInput.addEventListener("input", () => this.handleFilterInput());
      this.dom.scrollMaxInput.addEventListener("input", () => this.handleFilterInput());
      this.dom.ocrPrepareButton.addEventListener("click", () => this.handlePrepareOcr());
      this.dom.ocrImageInput.addEventListener("change", () => this.handleOcrFileChange());
      this.dom.ocrRunButton.addEventListener("click", () => this.handleRunOcr());
      this.dom.ocrApplyButton.addEventListener("click", () => this.applyOcrCandidatesToFilter());
      this.dom.resetFiltersButton.addEventListener("click", () => {
        this.resetFilters();
        this.updateSearchSelectionUrl();
      });
      this.dom.prevPageButton.addEventListener("click", () => this.movePage(-1));
      this.dom.nextPageButton.addEventListener("click", () => this.movePage(1));
      this.dom.exportTableImageButton.addEventListener("click", () => this.handleExportTableImage());
      this.dom.openRankChartButton.addEventListener("click", () => this.navigateToRankChartPage());
      this.dom.showKingdomInfoButton.addEventListener("click", () => {
        if (this.isRankingPath()) this.navigateToSearchPage();
      });
      this.dom.showRankDistributionButton.addEventListener("click", () => {
        if (this.isRankingPath()) return;
        this.navigateToRankChartPage();
      });
      for (const [index, slider] of [this.dom.rankChartPowerMin, this.dom.rankChartPowerMax].entries()) {
        slider.addEventListener("input", () => this.handleRankChartPowerSlider(index, Number(slider.value)));
        slider.addEventListener("change", () => this.handleRenderRankChart({ preview: true }));
        slider.addEventListener("keydown", (event) => this.handleRankChartPowerSliderKeydown(event, index));
      }
      for (const button of this.dom.rankChartPowerStepButtons) {
        button.addEventListener("click", () => this.handleRankChartPowerStep(
          button.dataset.powerBound,
          button.dataset.powerDirection === "next" ? 1 : -1,
        ));
      }
      for (const input of [this.dom.rankChartPowerMinValue, this.dom.rankChartPowerMaxValue]) {
        input.addEventListener("input", () => {
          window.clearTimeout(this.state.rankChartInputTimer);
          this.state.rankChartInputTimer = window.setTimeout(() => this.handleRankChartPowerBounds(), 250);
        });
        input.addEventListener("blur", () => this.handleRankChartPowerBounds(true));
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter" && !event.isComposing) {
            event.preventDefault();
            this.handleRankChartPowerBounds(true);
          }
        });
      }
      this.dom.rankChartPowerSlider.addEventListener("click", (event) => {
        if (event.target instanceof HTMLInputElement || !this.state.rankChartPowerDomain) return;
        const rect = this.dom.rankChartPowerSlider.getBoundingClientRect();
        const position = Math.max(0, Math.min(10000, (event.clientX - rect.left - 8) / (rect.width - 16) * 10000));
        const [min, max] = this.state.rankChartPowerSelection.map((value) => this.rankChartPowerPosition(value));
        this.handleRankChartPowerSlider(Math.abs(position - min) <= Math.abs(position - max) ? 0 : 1, position);
      });
      const outsideSettings = (target) => !this.dom.rankChartCacheOptions.contains(target) &&
        !this.dom.openDataSettingsButton.contains(target) && !this.dom.retryKingdomDataButton.contains(target);
      document.addEventListener("click", (event) => {
        if (outsideSettings(event.target)) this.dom.rankChartCacheOptions.open = false;
      });
      document.addEventListener("focusin", (event) => {
        if (outsideSettings(event.target)) this.dom.rankChartCacheOptions.open = false;
      });
      this.dom.rankChartCacheOptions.addEventListener("toggle", () => {
        const open = this.dom.rankChartCacheOptions.open;
        document.documentElement.classList.toggle("is-data-settings-open", open);
        this.dom.rankChartCacheOptionsSummary.setAttribute("aria-expanded", String(open));
        if (open) this.dom.kingdomBlockName.placeholder = this.defaultKingdomBlockName();
        if (open && this.versionInfo.panel.matches(":popover-open")) this.versionInfo.panel.hidePopover();
        if (open && this.dom.headerHelpPanel.matches(":popover-open")) this.dom.headerHelpPanel.hidePopover();
      });
      this.dom.headerHelpPanel.addEventListener("beforetoggle", (event) => {
        if (event.newState === "open") this.positionHeaderHelp();
      });
      this.dom.headerHelpPanel.addEventListener("toggle", () => {
        this.dom.headerInfoButton.setAttribute("aria-expanded", String(this.dom.headerHelpPanel.matches(":popover-open")));
      });
      window.addEventListener("resize", () => this.positionHeaderHelp());
      this.dom.rankChartCacheOptions.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          this.dom.rankChartCacheOptions.open = false;
          this.dom.rankChartCacheOptionsSummary.focus();
        }
      });
      document.getElementById("closeDataSettingsButton").addEventListener("click", () => {
        this.dom.rankChartCacheOptions.open = false;
        this.dom.rankChartCacheOptionsSummary.focus();
      });
      window.addEventListener("resize", () => this.renderRankChartPowerTicks());
      this.rankChartResizeObserver = new ResizeObserver(() => {
        if (this.dom.rankChartPage.hidden || this.state.exportingRankChartsImage || !window.MigrationHeatmap.isHeatmap(this.state.rankChartType)) return;
        const canvas = this.dom.rankChartCanvasList.querySelector("canvas");
        const width = this.heatmapDisplayWidth();
        if (canvas && Math.abs(parseFloat(canvas.style.width) - width) >= 1 && this.state.rankChartLastResult?.charts.length) {
          this.renderRankChart(this.state.rankChartLastResult);
        }
      });
      this.rankChartResizeObserver.observe(this.dom.rankChartCanvasList);
      this.rankChartPowerResizeObserver = new ResizeObserver(() => this.renderRankChartPowerTicks());
      this.rankChartPowerResizeObserver.observe(this.dom.rankChartPowerSlider);
      this.dom.rankChartPowerList.addEventListener("change", () => {
        this.dom.rankChartPowerRangeInput.value = "";
        this.handleRenderRankChart({ preview: true });
      });
      this.dom.cachedPowerRefreshList.addEventListener("change", () => this.updateCachedPowerSelectionUI());
      this.dom.cachedPowerRefreshList.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-refresh-cached-power]");
        if (button) this.refreshCachedPowers([Number(button.dataset.refreshCachedPower)]);
      });
      this.dom.selectAllCachedPowersButton.addEventListener("click", () => this.checkCachedPowers(this.readCachedPowerValues()));
      this.dom.selectSearchPowersButton.addEventListener("click", () => {
        const requested = new Set(parsePowerRangeInput(this.dom.powerSelect.value) || []);
        const matching = this.readCachedPowerValues().filter((power) => requested.has(power));
        if (!matching.length) {
          this.setCacheRefreshStatus(this.t("cachedPowerNoSearchMatch"), true);
          return;
        }
        this.checkCachedPowers(matching);
        this.setCacheRefreshStatus("");
      });
      this.dom.clearCachedPowersButton.addEventListener("click", () => this.checkCachedPowers([]));
      this.dom.refreshRankChartCacheButton.addEventListener("click", () => this.handleRefreshRankChartSelectedCache());
      this.dom.rankChartKingdomToggles.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-rank-chart-kingdom]");
        if (button) this.handleToggleRankChartKingdom(Number(button.dataset.rankChartKingdom));
        const remove = event.target.closest("button[data-remove-rank-chart-kingdom]");
        if (remove) this.handleRemoveRankChartKingdom(Number(remove.dataset.removeRankChartKingdom));
      });
      this.dom.rankChartAllOnButton.addEventListener("click", () => this.handleSetAllRankChartKingdomVisibility(true));
      this.dom.rankChartAllOffButton.addEventListener("click", () => this.handleSetAllRankChartKingdomVisibility(false));
      this.dom.rankChartKingdomField.addEventListener("click", (event) => {
        if (event.target === this.dom.rankChartKingdomField) this.dom.rankChartKingdomEntryInput.focus();
      });
      this.dom.rankChartKingdomEntryInput.addEventListener("keydown", (event) => {
        if (event.isComposing) return;
        if (["Enter", ",", " ", "/"].includes(event.key)) {
          event.preventDefault();
          this.handleRenderRankChart();
        } else if (event.key === "Backspace" && !event.target.value) {
          const { kingdomIds } = parseRankChartKingdomSelection(this.dom.rankChartKingdomInput.value);
          if (kingdomIds.length) {
            event.preventDefault();
            this.handleRemoveRankChartKingdom(kingdomIds[kingdomIds.length - 1]);
          }
        }
      });
      this.dom.rankChartKingdomEntryInput.addEventListener("input", () => this.scheduleRankChartInputRender());
      this.dom.rankChartKingdomEntryInput.addEventListener("blur", (event) => {
        if (this.dom.rankChartKingdomField.contains(event.relatedTarget)) return;
        if (event.target.value.trim()) this.handleRenderRankChart();
      });
      for (const tab of this.dom.rankChartTabButtons) {
        tab.addEventListener("click", () => this.handleSelectRankChartType(tab.dataset.chartType));
        tab.addEventListener("keydown", (event) => this.handleRankChartTabKeydown(event));
      }
      this.dom.openDataSettingsButton.addEventListener("click", () => this.openDataSettings());
      this.dom.retryKingdomDataButton.addEventListener("click", (event) => {
        event.stopPropagation();
        this.dom.rankChartCacheOptions.open = false;
        if (this.pendingFetch && !this.pendingFetch.refresh) this.resumeFetch();
        else if (parsePowerRangeInput(this.dom.powerSelect.value)) this.handleFetch(false);
        else this.openDataSettings();
      });
      this.dom.rankChartSortSelect.addEventListener("change", () => {
        if (this.state.exportingRankChartsImage || this.state.busy) return;
        this.state.rankChartSort = this.dom.rankChartSortSelect.value;
        this.updateRankChartUrl();
        if (this.state.rankChartLastResult) this.renderRankChart(this.state.rankChartLastResult);
      });
      this.dom.themeSelect.addEventListener("change", () => {
        if (!this.dom.rankChartPage.hidden && this.state.rankChartLastResult && !this.state.exportingRankChartsImage) {
          this.renderRankChart(this.state.rankChartLastResult);
        }
      });
      this.dom.exportRankChartsImageButton.addEventListener("click", () => this.handleExportRankChartsImage());
      this.dom.scrollTopButton.addEventListener("click", () => this.handleScrollTop());
      window.addEventListener("scroll", () => {
        this.updateScrollTopButtonVisibility();
        if (window.scrollY === 0) this.dom.rankChartPage.style.minHeight = "";
      }, { passive: true });
      window.addEventListener("popstate", () => this.syncPageFromUrl());
      for (const button of this.dom.sortButtons) {
        button.addEventListener("click", () => this.handleSortChange(button.dataset.sortKey || ""));
      }
    }

    renderRuntimeNotice() {
      if (window.location.protocol !== "file:") {
        this.dom.runtimeNotice.hidden = true;
        return;
      }

      const browserName = this.detectBrowserName();
      this.dom.runtimeNotice.hidden = false;
      this.dom.runtimeNoticeBody.innerHTML = this.t("runtimeNotice", {
        browser: this.escapeHtml(browserName),
      });
    }

    async handlePrepareOcr() {
      if (this.state.ocrPreparing || this.state.ocrReady) {
        if (this.state.ocrReady) {
          this.setOcrStatus(this.t("ocrAlreadyReady"));
        }
        return;
      }

      this.state.ocrPreparing = true;
      this.updateOcrControls();
      this.setOcrStatus(this.t("ocrPreparing"));

      try {
        await this.ocr.prepare((message) => this.renderOcrProgress(message, "download"));
        this.state.ocrReady = true;
        this.setOcrStatus(this.t("ocrReady"));
      } catch (error) {
        console.error(error);
        this.setOcrStatus(this.buildOcrErrorMessage(error), true);
      } finally {
        this.state.ocrPreparing = false;
        this.updateOcrControls();
      }
    }

    handleOcrFileChange() {
      const files = this.getSelectedOcrFiles();
      if (files.length > 0) {
        this.dom.ocrDetails.open = true;
        this.setOcrStatus(this.t("ocrTargetImages", { count: files.length }));
      }
      this.updateOcrControls();
    }

    async handleRunOcr() {
      const files = this.getSelectedOcrFiles();
      if (files.length === 0) {
        this.setOcrStatus(this.t("ocrNeedImage"), true);
        return;
      }

      for (const file of files) {
        if (file.size > this.config.ocr.maxFileSizeBytes) {
          this.setOcrStatus(this.t("ocrFileTooLarge", { name: file.name }), true);
          return;
        }
      }

      this.state.ocrRunning = true;
      this.updateOcrControls();
      this.setOcrStatus(this.t("ocrRunningCount", { count: files.length }));

      try {
        const allTexts = [];
        const orderedCandidates = [];
        let previousCandidate = null;

        for (let index = 0; index < files.length; index += 1) {
          const file = files[index];
          this.setOcrStatus(
            this.t("ocrRunningProgress", {
              index: index + 1,
              total: files.length,
              name: file.name,
            })
          );
          const result = await this.ocr.recognize(file, (message) =>
            this.renderOcrProgress(message, "recognize", {
              current: index + 1,
              total: files.length,
              fileName: file.name,
            })
          );
          const text = String(result.text || "").trim();
          if (text) {
            allTexts.push(`--- ${file.name} ---\n${text}`);
          } else {
            allTexts.push(`--- ${file.name} ---\n`);
          }

          const candidates = this.extractKingdomCandidates(text, previousCandidate);
          for (const candidate of candidates) {
            orderedCandidates.push(candidate);
            previousCandidate = candidate;
          }
        }

        const mergedText = allTexts.join("\n\n").trim();
        const candidates = [...new Set(orderedCandidates)].sort((a, b) => a - b);
        this.state.ocrCandidateKingdoms = candidates;
        this.dom.ocrDetails.open = true;
        this.dom.ocrResultPanel.hidden = false;
        this.dom.ocrTextOutput.value = mergedText;
        this.dom.ocrDetectedSummary.textContent =
          candidates.length > 0
            ? this.t("ocrDetectedSummary", { candidates: candidates.join(", ") })
            : this.t("ocrDetectedNone");
        this.dom.ocrDetectedList.textContent =
          candidates.length > 0
            ? this.t("ocrDetectedDescription", { count: files.length })
            : this.t("ocrDetectedDescriptionNone");
        this.setOcrStatus(this.t("ocrDone", { count: files.length }));
      } catch (error) {
        console.error(error);
        this.setOcrStatus(this.buildOcrErrorMessage(error), true);
      } finally {
        this.state.ocrRunning = false;
        this.updateOcrControls();
      }
    }

    applyOcrCandidatesToFilter() {
      if (this.state.ocrCandidateKingdoms.length === 0) {
        this.setOcrStatus(this.t("ocrNoCandidates"), true);
        return;
      }

      this.dom.kingdomRangeListInput.value = this.state.ocrCandidateKingdoms.join(" ");
      this.rememberKingdomHistory(this.dom.kingdomRangeListInput.value);
      this.updateSearchSelectionUrl();
      this.state.currentPage = 1;
      this.rerender();
      this.dom.ocrDetails.open = false;
      this.setOcrStatus(this.t("ocrApplied"));
    }

    handleSaveKingdomList() {
      const name = this.dom.kingdomListNameInput.value.trim();
      const value = this.dom.kingdomRangeListInput.value.trim();
      if (!name) {
        this.setStatus(this.t("saveNameRequired"), true);
        return;
      }
      if (!value) {
        this.setStatus(this.t("saveValueRequired"), true);
        return;
      }

      this.savedKingdomLists.save(name, value);
      this.renderSavedKingdomLists(name);
      this.dom.kingdomListNameInput.value = "";
      this.setStatus(this.t("savedListSaved", { name }));
    }

    handleLoadKingdomList() {
      const name = this.dom.savedKingdomListSelect.value;
      if (!name) {
        this.setStatus(this.t("savedListLoadSelect"), true);
        return;
      }

      const item = this.savedKingdomLists.readAll().find((entry) => entry.name === name);
      if (!item) {
        this.setStatus(this.t("savedListNotFound"), true);
        this.renderSavedKingdomLists();
        return;
      }

      this.applySavedKingdomListToInput(item);
      this.setStatus(this.t("savedListLoaded", { name: item.name }));
    }

    handleDeleteKingdomList() {
      const name = this.dom.savedKingdomListSelect.value;
      if (!name) {
        this.setStatus(this.t("savedListDeleteSelect"), true);
        return;
      }

      this.savedKingdomLists.remove(name);
      this.renderSavedKingdomLists();
      this.setStatus(this.t("savedListDeleted", { name }));
    }

    handleSavedKingdomSelectionChange() {
      const name = this.dom.savedKingdomListSelect.value;
      const item = this.savedKingdomLists.readAll().find((entry) => entry.name === name) || null;
      if (!item) return;
      this.applySavedKingdomListToInput(item);
    }

    applySavedKingdomListToInput(item) {
      if (!item) return;
      this.dom.kingdomRangeListInput.value = item.value;
      this.rememberKingdomHistory(item.value);
      this.updateSearchSelectionUrl();
      this.state.currentPage = 1;
      this.rerender();
    }

    readKingdomHistory() {
      try {
        const items = JSON.parse(window.localStorage.getItem(this.config.kingdomHistoryStorageKey) || "[]");
        return Array.isArray(items) ? items.filter((item) => typeof item?.value === "string" && item.value).slice(0, 10) : [];
      } catch (error) {
        return [];
      }
    }

    rememberKingdomHistory(raw) {
      const value = String(raw || "").trim().replace(/\s+/g, " ");
      if (value.length > 4000 || !/^\d+(?:[-~～〜]\d+)?(?:[,\s]+\d+(?:[-~～〜]\d+)?)*$/.test(value)) return;
      const items = this.readKingdomHistory().filter((item) => item.value !== value);
      items.unshift({ value, updatedAt: new Date().toISOString() });
      try {
        window.localStorage.setItem(this.config.kingdomHistoryStorageKey, JSON.stringify(items.slice(0, 10)));
      } catch (error) {
        return;
      }
      this.renderKingdomHistory();
    }

    renderKingdomHistory() {
      const items = this.readKingdomHistory();
      this.dom.kingdomHistoryList.replaceChildren();
      this.dom.rankKingdomHistoryList.replaceChildren();
      this.dom.clearKingdomHistoryButton.disabled = items.length === 0;
      let rankingItems = 0;
      items.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "kingdom-history-item";
        button.dataset.kingdomHistoryValue = item.value;
        const value = document.createElement("span");
        value.textContent = item.value;
        const date = document.createElement("small");
        date.textContent = this.formatDateTime(item.updatedAt);
        button.append(value, date);
        this.dom.kingdomHistoryList.appendChild(button);
        if (parseKingdomIdsInput(item.value).length) {
          const rankingButton = button.cloneNode(true);
          this.dom.rankKingdomHistoryList.appendChild(rankingButton);
          rankingItems += 1;
        }
      });
      if (!items.length) this.dom.kingdomHistoryList.textContent = this.t("kingdomHistoryEmpty");
      if (!rankingItems) this.dom.rankKingdomHistoryList.textContent = this.t("kingdomHistoryEmpty");
      for (const details of [this.dom.kingdomHistory, this.dom.rankKingdomHistory]) this.positionKingdomHistory(details);
    }

    positionKingdomHistory(details) {
      if (!details.open) return;
      const row = details.parentElement.getBoundingClientRect();
      const panel = details.querySelector(".kingdom-history-panel");
      const below = Math.max(0, window.innerHeight - row.bottom - 8);
      const above = Math.max(0, row.top - 8);
      const opensUp = below < Math.min(panel.scrollHeight, window.innerHeight * 0.6) && above > below;
      details.classList.toggle("opens-up", opensUp);
      panel.style.maxHeight = `${Math.max(48, Math.floor(opensUp ? above : below))}px`;
    }

    navigateToRankChartPage() {
      this.syncFiltersFromUI();
      const current = this.readRankChartUrlParams();
      const powerSpec = (parsePowerRangeInput(current.powerSpec)?.length > 1 || parsePowerRangeEndpoints(current.powerSpec)
        ? current.powerSpec : "") || this.buildRankChartPowerSpecFromSearch();
      const kingdomSpec = parseRankChartKingdomSelection(current.kingdomSpec).kingdomIds.length
        ? current.kingdomSpec : this.buildRankChartKingdomSpecFromSearch();
      const url = new URL(window.location.href);
      url.pathname = this.buildRankingPath();
      for (const key of ["powers", "kingdoms"]) url.searchParams.delete(key);
      if (powerSpec) url.searchParams.set("power", powerSpec);
      else url.searchParams.delete("power");
      if (kingdomSpec) url.searchParams.set("kingdom", kingdomSpec);
      else url.searchParams.delete("kingdom");
      if (location.protocol === "file:") url.searchParams.set("view", "ranking");
      url.searchParams.set("tab", this.state.rankChartType);
      url.searchParams.set("sort", this.state.rankChartSort);
      window.history.pushState(null, "", this.selectionUrl(url));
      this.syncPageFromUrl();
    }

    buildRankChartPowerSpecFromSearch() {
      const rawPower = this.dom.powerSelect.value.trim();
      const rangePowers = parsePowerRangeInput(rawPower);
      if ((rangePowers && rangePowers.length > 1) || parsePowerRangeEndpoints(rawPower)) return rawPower;

      const cachedPowers = this.readCachedPowerValues().sort((a, b) => a - b);
      if (cachedPowers.length > 1) {
        return `${formatPowerInputValue(cachedPowers[0])}-${formatPowerInputValue(cachedPowers[cachedPowers.length - 1])}`;
      }

      return rawPower;
    }

    buildRankChartKingdomSpecFromSearch() {
      const rawKingdoms = this.dom.kingdomRangeListInput.value.trim();
      const kingdomIds = parseKingdomIdsInput(rawKingdoms);
      if (kingdomIds.length > 0) return kingdomIds.join(",");

      if (rawKingdoms && this.state.filteredList.length > 0) {
        return this.state.filteredList.map((row) => row.kingdomId).join(",");
      }

      return "";
    }

    navigateToSearchPage() {
      const params = this.readRankChartUrlParams();
      const url = new URL(window.location.href);
      if (location.protocol === "file:") url.searchParams.set("view", "kingdom");
      else url.pathname = "/";
      for (const key of ["powers", "kingdoms"]) url.searchParams.delete(key);
      if (params.powerSpec) url.searchParams.set("power", params.powerSpec);
      else url.searchParams.delete("power");
      if (params.kingdomSpec) url.searchParams.set("kingdom", params.kingdomSpec);
      else url.searchParams.delete("kingdom");
      window.history.pushState(null, "", this.selectionUrl(url));
      this.syncPageFromUrl();
    }

    selectionUrl(url) {
      const query = url.searchParams.toString().replace(/%2C/gi, ",").replace(/%21/gi, "!");
      return `${url.pathname}${query ? `?${query}` : ""}${url.hash}`;
    }

    updateSearchSelectionUrl({ powerSpec: requestedPowerSpec } = {}) {
      if (this.isRankingPath()) return;
      const url = new URL(window.location.href);
      const current = this.readRankChartUrlParams();
      const powerSpec = requestedPowerSpec || current.powerSpec || this.dom.rankChartPowerRangeInput.value || this.buildRankChartPowerSpecFromSearch();
      const rawKingdoms = this.dom.kingdomRangeListInput.value.trim();
      const selection = parseRankChartKingdomSelection(rawKingdoms);
      const hidden = new Set(selection.hiddenKingdomIds);
      const kingdomSpec = selection.kingdomIds.length
        ? selection.kingdomIds.map((id) => `${hidden.has(id) ? "!" : ""}${id}`).join(",") : rawKingdoms;
      if (powerSpec) url.searchParams.set("power", powerSpec);
      else url.searchParams.delete("power");
      if (kingdomSpec) url.searchParams.set("kingdom", kingdomSpec);
      else url.searchParams.delete("kingdom");
      for (const key of ["powers", "kingdoms"]) url.searchParams.delete(key);
      url.searchParams.set("tab", this.state.rankChartType);
      url.searchParams.set("sort", this.state.rankChartSort);
      const next = this.selectionUrl(url);
      if (next !== `${location.pathname}${location.search}${location.hash}`) history.replaceState(null, "", next);
    }

    restoreSearchSelectionFromUrl() {
      const search = new URLSearchParams(location.search);
      if (!["power", "powers", "kingdom", "kingdoms"].some((key) => search.has(key))) return;
      const params = this.readRankChartUrlParams();
      this.state.rankChartType = params.chartType;
      this.state.rankChartSort = params.sort;
      this.dom.kingdomRangeListInput.value = params.kingdomSpec.replace(/!(?=\d)/g, "");
      this.dom.rankChartKingdomInput.value = params.kingdomSpec;
      this.dom.rankChartPowerRangeInput.value = params.powerSpec;
      this.renderRankChartKingdomToggles(parseRankChartKingdomSelection(params.kingdomSpec));
      this.renderRankChartPowerOptions(parsePowerRangeInput(params.powerSpec) || []);
      this.updateRankChartTabs();
      this.rerender();
      this.updateKingdomDataState();
    }

    showRankChartPage() {
      this.updateAppViewSwitch(true);
      this.renderRankChartPowerOptions();
      document.body.classList.add("is-ranking-view");
      this.dom.rankChartPage.style.minHeight = "";
      this.dom.mainSearchPage.hidden = false;
      this.dom.searchContent.hidden = true;
      this.dom.rankChartPage.hidden = false;
      if (this.readCachedPowerValues().length === 0) {
        this.setRankChartStatus("");
      } else if (!this.dom.rankChartStatus.textContent) {
        this.setRankChartStatus("");
      }
      this.updateScrollTopButtonVisibility();
    }

    showSearchPage() {
      this.updateAppViewSwitch(false);
      document.body.classList.remove("is-ranking-view");
      this.dom.rankChartPage.hidden = true;
      this.dom.mainSearchPage.hidden = false;
      this.dom.searchContent.hidden = false;
      this.updateKingdomDataState();
      this.updateScrollTopButtonVisibility();
    }

    updateAppViewSwitch(ranking) {
      this.dom.appViewSwitch.dataset.view = ranking ? "ranking" : "kingdom";
      for (const [button, selected] of [[this.dom.showKingdomInfoButton, !ranking], [this.dom.showRankDistributionButton, ranking]]) {
        if (selected) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
      }
    }

    handleScrollTop() {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }

    updateScrollTopButtonVisibility() {
      const shouldShow = window.scrollY > 220;
      this.dom.scrollTopButton.hidden = !shouldShow;
    }

    syncPageFromUrl() {
      if (this.state.exportingImage || this.state.exportingRankChartsImage) {
        this.state.pendingPageSync = true;
        return;
      }
      this.state.pendingPageSync = false;
      const block = new URLSearchParams(location.search).get("block") || "";
      if (block !== (this.state.activeBlock?.id || "")) {
        this.selectKingdomBlock(block, { fromUrl: true });
        return;
      }
      this.syncPageForCurrentSource();
    }

    syncPageForCurrentSource() {
      if (this.isRankingPath()) {
        this.restoreRankChartFromUrl();
        return;
      }
      this.showSearchPage();
      this.restoreSearchSelectionFromUrl();
    }

    isRankingPath() {
      if (location.protocol === "file:") return new URLSearchParams(location.search).get("view") === "ranking";
      return window.location.pathname === "/ranking" || window.location.pathname.startsWith("/ranking/");
    }

    renderRankChartPowerOptions(selectedPowers = []) {
      const selected = new Set(selectedPowers.map((value) => String(value)));
      const store = this.cacheStore.readStore();
      const values = this.readCachedPowerValues(store).sort((a, b) => a - b);
      this.dom.rankChartPowerList.replaceChildren();
      for (const value of values) {
        const option = document.createElement("option");
        option.value = String(value);
        option.textContent = this.buildCachedPowerOptionLabel(value, store);
        option.selected = selected.has(String(value));
        this.dom.rankChartPowerList.appendChild(option);
      }
      this.renderCachedPowerRefreshOptions(values, store);
      this.syncRankChartPowerSlider();
    }

    renderCachedPowerRefreshOptions(values, store) {
      const selected = new Set(this.checkedCacheRefreshPowers());
      this.dom.cachedPowerRefreshList.replaceChildren();
      for (const value of values) {
        const row = document.createElement("div");
        row.className = "cached-power-row";
        const label = document.createElement("label");
        label.className = "cached-power-check";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = String(value);
        checkbox.checked = selected.has(value);
        checkbox.disabled = Boolean(this.state.busy || this.state.blockBusy || this.state.exportingRankChartsImage);
        const name = document.createElement("span");
        name.textContent = this.buildCachedPowerOptionLabel(value, store);
        label.append(checkbox, name);
        const refresh = document.createElement("button");
        refresh.type = "button";
        refresh.className = "cached-power-refresh-one";
        refresh.dataset.refreshCachedPower = String(value);
        refresh.textContent = "↻";
        refresh.setAttribute("aria-label", this.t("cachedPowerRefreshOne", { power: formatPowerLabel(value) }));
        refresh.title = refresh.getAttribute("aria-label");
        refresh.disabled = Boolean(this.state.busy || this.state.blockBusy || this.state.activeBlock);
        row.append(label, refresh);
        this.dom.cachedPowerRefreshList.appendChild(row);
      }
      this.updateCachedPowerSelectionUI();
    }

    checkedCacheRefreshPowers() {
      return [...this.dom.cachedPowerRefreshList.querySelectorAll('input[type="checkbox"]:checked')]
        .map((input) => Number(input.value)).filter((power) => Number.isFinite(power) && power > 0);
    }

    checkCachedPowers(powers) {
      const selected = new Set(powers);
      for (const checkbox of this.dom.cachedPowerRefreshList.querySelectorAll('input[type="checkbox"]')) {
        checkbox.checked = selected.has(Number(checkbox.value));
      }
      this.updateCachedPowerSelectionUI();
    }

    updateCachedPowerSelectionUI() {
      const count = this.checkedCacheRefreshPowers().length;
      const busy = Boolean(this.state.busy || this.state.blockBusy || this.state.exportingRankChartsImage);
      const hasCaches = Boolean(this.dom.cachedPowerRefreshList.childElementCount);
      this.dom.cachedPowerSelectionCount.textContent = this.t("cachedPowerSelectionCount", { count });
      this.dom.refreshRankChartCacheButton.disabled = busy || Boolean(this.state.activeBlock) || count === 0;
      this.dom.selectAllCachedPowersButton.disabled = busy || !hasCaches;
      this.dom.selectSearchPowersButton.disabled = busy || !hasCaches;
      this.dom.clearCachedPowersButton.disabled = busy || count === 0;
      for (const checkbox of this.dom.cachedPowerRefreshList.querySelectorAll('input[type="checkbox"]')) checkbox.disabled = busy;
      for (const button of this.dom.cachedPowerRefreshList.querySelectorAll("button[data-refresh-cached-power]")) {
        button.disabled = busy || Boolean(this.state.activeBlock);
      }
    }

    setCacheRefreshStatus(message, error = false) {
      this.dom.cachedPowerRefreshStatus.hidden = !message;
      this.dom.cachedPowerRefreshStatus.textContent = message;
      this.dom.cachedPowerRefreshStatus.classList.toggle("is-error", error);
    }

    rankChartPowerPosition(power) {
      const domain = this.state.rankChartPowerDomain;
      return domain ? Math.max(0, Math.min(10000, Math.log(power / domain.min) / Math.log(domain.max / domain.min) * 10000)) : 0;
    }

    syncRankChartPowerSlider(powers) {
      const cached = this.readCachedPowerValues().sort((a, b) => a - b);
      if (cached.length < 2) {
        this.state.rankChartPowerDomain = null;
        this.state.rankChartPowerSelection = null;
        this.dom.rankChartPowerMinValue.value = "";
        this.dom.rankChartPowerMaxValue.value = "";
        this.dom.rankChartPowerTicks.replaceChildren();
        this.dom.rankChartPowerMin.disabled = true;
        this.dom.rankChartPowerMax.disabled = true;
        this.dom.rankChartPowerMinValue.disabled = true;
        this.dom.rankChartPowerMaxValue.disabled = true;
        this.updateRankChartPowerStepButtonsDisabledState(true);
        return;
      }
      const min = cached[0];
      const max = cached[cached.length - 1];
      this.state.rankChartPowerDomain = { min, max, values: cached };
      const selected = powers || parsePowerRangeEndpoints(this.dom.rankChartPowerRangeInput.value) ||
        parsePowerRangeInput(this.dom.rankChartPowerRangeInput.value);
      let low = selected?.length >= 2 ? Math.max(min, Math.min(max, selected[0])) : min;
      let high = selected?.length >= 2 ? Math.max(min, Math.min(max, selected[selected.length - 1])) : max;
      if (low >= high) { low = min; high = max; }
      this.state.rankChartPowerSelection = [low, high];
      if (!powers && (!selected || selected.length < 2 || low !== selected[0] || high !== selected[selected.length - 1])) {
        this.dom.rankChartPowerRangeInput.value = `${formatPowerInputValue(low)}-${formatPowerInputValue(high)}`;
      }
      this.updateRankChartPowerSlider();
    }

    updateRankChartPowerSlider({ forceText = false } = {}) {
      const domain = this.state.rankChartPowerDomain;
      if (!domain || !this.state.rankChartPowerSelection) return;
      const [low, high] = this.state.rankChartPowerSelection;
      [this.dom.rankChartPowerMin, this.dom.rankChartPowerMax].forEach((slider, index) => {
        const power = index ? high : low;
        slider.value = String(Math.round(this.rankChartPowerPosition(power)));
        slider.setAttribute("aria-valuemin", String(domain.min));
        slider.setAttribute("aria-valuemax", String(domain.max));
        slider.setAttribute("aria-valuenow", String(power));
        slider.setAttribute("aria-valuetext", formatPowerLabel(power));
        slider.disabled = this.state.busy || this.state.exportingRankChartsImage;
      });
      [this.dom.rankChartPowerMinValue, this.dom.rankChartPowerMaxValue].forEach((input, index) => {
        input.disabled = this.state.busy || this.state.exportingRankChartsImage;
        if (forceText || document.activeElement !== input) {
          input.value = formatPowerInputValue(index ? high : low);
          input.removeAttribute("aria-invalid");
        }
      });
      const left = this.rankChartPowerPosition(low) / 100;
      const right = this.rankChartPowerPosition(high) / 100;
      this.dom.rankChartPowerRangeFill.style.left = `${left}%`;
      this.dom.rankChartPowerRangeFill.style.width = `${right - left}%`;
      this.renderRankChartPowerTicks();
      this.updateRankChartPowerStepButtonsDisabledState(
        this.state.busy || this.state.blockBusy || this.state.exportingRankChartsImage,
      );
    }

    rankChartPowerStepTarget(bound, direction, selection = this.state.rankChartPowerSelection) {
      const domain = this.state.rankChartPowerDomain;
      if (!domain || !selection || domain.values.length < 2 || !["min", "max"].includes(bound) || ![-1, 1].includes(direction)) return null;
      const selectionIndex = bound === "max" ? 1 : 0;
      const otherIndex = selectionIndex === 0 ? 1 : 0;
      const current = Number(selection[selectionIndex]);
      const other = Number(selection[otherIndex]);
      if (!Number.isFinite(current) || !Number.isFinite(other)) return null;
      const candidates = domain.values.filter((value) => direction < 0 ? value < current : value > current)
        .filter((value) => selectionIndex === 0 ? value < other : value > other);
      if (candidates.length === 0) return null;
      return direction < 0 ? candidates[candidates.length - 1] : candidates[0];
    }

    updateRankChartPowerStepButtonsDisabledState(forceDisabled = false) {
      const disabled = Boolean(forceDisabled);
      for (const button of this.dom.rankChartPowerStepButtons) {
        const bound = button.dataset.powerBound === "max" ? "max" : "min";
        const direction = button.dataset.powerDirection === "next" ? 1 : -1;
        const blocked = disabled || this.rankChartPowerStepTarget(bound, direction) === null;
        button.disabled = blocked;
        button.setAttribute("aria-disabled", String(blocked));
      }
    }

    handleRankChartPowerStep(bound, direction) {
      const domain = this.state.rankChartPowerDomain;
      if (!domain || !this.state.rankChartPowerSelection || !["min", "max"].includes(bound) ||
        ![-1, 1].includes(direction) || this.state.busy || this.state.blockBusy || this.state.exportingRankChartsImage) return;

      const selection = [...this.state.rankChartPowerSelection];
      const selectionIndex = bound === "max" ? 1 : 0;
      const target = this.rankChartPowerStepTarget(bound, direction, selection);
      if (target === null) {
        this.updateRankChartPowerStepButtonsDisabledState();
        return;
      }

      selection[selectionIndex] = target;
      this.state.rankChartPowerSelection = selection;
      this.dom.rankChartPowerRangeInput.value = `${formatPowerInputValue(selection[0])}-${formatPowerInputValue(selection[1])}`;
      this.updateRankChartPowerSlider({ forceText: true });
      this.handleRenderRankChart({ preview: true });
    }

    handleRankChartPowerBounds(final = false) {
      window.clearTimeout(this.state.rankChartInputTimer);
      const domain = this.state.rankChartPowerDomain;
      if (!domain || this.state.busy || this.state.exportingRankChartsImage) return;
      const low = parsePowerInput(this.dom.rankChartPowerMinValue.value);
      const high = parsePowerInput(this.dom.rankChartPowerMaxValue.value);
      if (!low || !high || low < domain.min || high > domain.max || low >= high) {
        if (final) {
          this.dom.rankChartPowerMinValue.setAttribute("aria-invalid", "true");
          this.dom.rankChartPowerMaxValue.setAttribute("aria-invalid", "true");
          this.setRankChartStatus(this.t("rankChartInvalidSelection"), true);
        }
        return;
      }
      const snap = (power) => domain.values.reduce((best, value) => Math.abs(value - power) < Math.abs(best - power) ? value : best);
      const selected = [snap(low), snap(high)];
      if (selected[0] >= selected[1]) return;
      this.state.rankChartPowerSelection = selected;
      this.dom.rankChartPowerRangeInput.value = `${formatPowerInputValue(selected[0])}-${formatPowerInputValue(selected[1])}`;
      this.updateRankChartPowerSlider({ forceText: final });
      this.handleRenderRankChart({ preview: true });
    }

    renderRankChartPowerTicks() {
      const domain = this.state.rankChartPowerDomain;
      if (!domain) return;
      const ticks = [domain.min];
      const minDistance = Math.min(2500, 56 / Math.max(1, this.dom.rankChartPowerSlider.clientWidth - 16) * 10000);
      for (let unit = 10 ** Math.floor(Math.log10(domain.min)); unit <= domain.max; unit *= 10) {
        for (const multiple of [1, 2, 5]) {
          const value = unit * multiple;
          const position = this.rankChartPowerPosition(value);
          if (value > domain.min && value < domain.max && position - this.rankChartPowerPosition(ticks[ticks.length - 1]) >= minDistance && 10000 - position >= minDistance) ticks.push(value);
        }
      }
      ticks.push(domain.max);
      this.dom.rankChartPowerTicks.replaceChildren();
      for (const value of ticks) {
        const label = document.createElement("span");
        label.textContent = formatPowerInputValue(value);
        label.style.left = `${this.rankChartPowerPosition(value) / 100}%`;
        this.dom.rankChartPowerTicks.appendChild(label);
      }
    }

    handleRankChartPowerSlider(index, position) {
      const domain = this.state.rankChartPowerDomain;
      if (!domain || this.state.busy || this.state.exportingRankChartsImage) return;
      const raw = domain.min * Math.exp(Math.log(domain.max / domain.min) * position / 10000);
      const nearest = domain.values.reduce((best, value) => Math.abs(Math.log(value / raw)) < Math.abs(Math.log(best / raw)) ? value : best);
      const selected = [...this.state.rankChartPowerSelection];
      if (index === 0) selected[0] = Math.min(nearest, domain.values.filter((value) => value < selected[1]).at(-1) ?? domain.min);
      else selected[1] = Math.max(nearest, domain.values.find((value) => value > selected[0]) ?? domain.max);
      this.state.rankChartPowerSelection = selected;
      this.dom.rankChartPowerRangeInput.value = `${formatPowerInputValue(selected[0])}-${formatPowerInputValue(selected[1])}`;
      this.updateRankChartPowerSlider();
      this.scheduleRankChartInputRender(80);
    }

    handleRankChartPowerSliderKeydown(event, index) {
      const domain = this.state.rankChartPowerDomain;
      if (!domain || this.state.busy || this.state.exportingRankChartsImage) return;
      const current = domain.values.reduce((best, value, i) => Math.abs(Math.log(value / this.state.rankChartPowerSelection[index])) <
        Math.abs(Math.log(domain.values[best] / this.state.rankChartPowerSelection[index])) ? i : best, 0);
      let target;
      if (["ArrowLeft", "ArrowDown"].includes(event.key)) target = current - (event.shiftKey ? 5 : 1);
      else if (["ArrowRight", "ArrowUp"].includes(event.key)) target = current + (event.shiftKey ? 5 : 1);
      else if (event.key === "PageDown") target = current - 5;
      else if (event.key === "PageUp") target = current + 5;
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = domain.values.length - 1;
      else return;
      event.preventDefault();
      const value = domain.values[Math.max(0, Math.min(domain.values.length - 1, target))];
      this.handleRankChartPowerSlider(index, this.rankChartPowerPosition(value));
      this.handleRenderRankChart({ preview: true });
    }

    buildCachedPowerOptionLabel(power, store) {
      const cache = this.cacheStore.readByPower(power, store);
      const dateText = cache && cache.requestedAt ? this.formatDateTime(cache.requestedAt) : this.t("unknownDate");
      return `${formatPowerLabel(power)} (${dateText})`;
    }

    scheduleRankChartInputRender(delay = 250) {
      window.clearTimeout(this.state.rankChartInputTimer);
      this.state.rankChartInputTimer = window.setTimeout(() => this.handleRenderRankChart({ preview: true }), delay);
    }

    handleRenderRankChart({ preview = false, useLastValidPower = false } = {}) {
      window.clearTimeout(this.state.rankChartInputTimer);
      if (this.dom.rankChartPage.hidden || this.state.busy || this.state.blockBusy || this.state.exportingRankChartsImage) return;
      if (!preview && !this.commitRankChartKingdomEntry()) return;
      const kingdomSpec = preview
        ? `${this.dom.rankChartKingdomInput.value},${this.dom.rankChartKingdomEntryInput.value}`
        : this.dom.rankChartKingdomInput.value;
      let rangeText = this.dom.rankChartPowerRangeInput.value.trim();
      const rangePowers = rangeText ? parsePowerRangeInput(rangeText) : null;
      if (useLastValidPower && rangeText && (!rangePowers || rangePowers.length < 2) && this.state.rankChartSourceResult) {
        rangeText = this.state.rankChartSourceResult.powerSpec;
      }
      const result = this.buildRankChartDataFromInputs({ kingdomSpec, rangeText, silent: preview });
      if (!result) {
        const selection = parseRankChartKingdomSelection(kingdomSpec);
        if (!kingdomSpec.replace(/[,\s]/g, "") || selection.kingdomIds.length) {
          const hasExplicitRange = Boolean(parsePowerRangeEndpoints(rangeText));
          this.updateRankChartUrl(parsePowerRangeInput(rangeText)?.length > 1 || hasExplicitRange ? rangeText : undefined,
            selection.kingdomIds, selection.hiddenKingdomIds);
        }
        this.updateRankChartActionButtonsDisabledState();
        return;
      }

      this.applyRankChartVisibility(result, { renderTags: !preview });
    }

    applyRankChartVisibility(result, { renderTags = true } = {}) {
      this.state.rankChartSourceResult = result;
      const hidden = new Set(result.hiddenKingdomIds);
      this.renderRankChart({ ...result, charts: result.charts.filter((chart) => !hidden.has(chart.kingdomId)) });
      this.updateRankChartUrl(result.powerSpec, result.kingdomIds, result.hiddenKingdomIds);
      this.syncRankChartPowerSlider(parsePowerRangeEndpoints(result.powerSpec) || result.powers);
      if (renderTags) this.renderRankChartKingdomToggles(result);
      this.setRankChartStatus("");
      this.updateRankChartActionButtonsDisabledState();
    }

    renderRankChartKingdomToggles(result) {
      const group = this.dom.rankChartKingdomToggles;
      const hidden = new Set(result.hiddenKingdomIds);
      group.replaceChildren();
      result.kingdomIds.forEach((kingdomId) => {
        const tag = document.createElement("span");
        tag.className = `rank-chart-kingdom-tag${hidden.has(kingdomId) ? " is-off" : ""}`;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "rank-chart-kingdom-toggle";
        button.dataset.rankChartKingdom = String(kingdomId);
        button.textContent = String(kingdomId);
        button.setAttribute("aria-pressed", String(!hidden.has(kingdomId)));
        button.title = this.t("rankChartToggleKingdom", { kingdom: kingdomId });
        tag.appendChild(button);
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "rank-chart-kingdom-remove";
        remove.dataset.removeRankChartKingdom = String(kingdomId);
        remove.textContent = "×";
        remove.setAttribute("aria-label", this.t("rankChartRemoveKingdom", { kingdom: kingdomId }));
        tag.appendChild(remove);
        group.appendChild(tag);
      });
    }

    commitRankChartKingdomEntry() {
      const input = this.dom.rankChartKingdomEntryInput;
      const raw = input.value.trim();
      if (!raw) return true;
      const added = parseRankChartKingdomSelection(raw);
      if (!added.kingdomIds.length) {
        input.setAttribute("aria-invalid", "true");
        this.setRankChartStatus(this.t("rankChartInvalidKingdom"), true);
        return false;
      }
      const current = parseRankChartKingdomSelection(this.dom.rankChartKingdomInput.value);
      const kingdomIds = [...new Set([...current.kingdomIds, ...added.kingdomIds])];
      const hiddenKingdomIds = [...new Set([...current.hiddenKingdomIds, ...added.hiddenKingdomIds])];
      this.setRankChartKingdomSelection({ kingdomIds, hiddenKingdomIds });
      this.rememberKingdomHistory(kingdomIds.join(","));
      input.value = "";
      input.removeAttribute("aria-invalid");
      this.dom.rankChartKingdomField.scrollLeft = this.dom.rankChartKingdomField.scrollWidth;
      return true;
    }

    setRankChartKingdomSelection(selection) {
      const hidden = new Set(selection.hiddenKingdomIds);
      this.dom.rankChartKingdomInput.value = selection.kingdomIds.map((id) => `${hidden.has(id) ? "!" : ""}${id}`).join(",");
      this.renderRankChartKingdomToggles(selection);
    }

    handleToggleRankChartKingdom(kingdomId) {
      const result = parseRankChartKingdomSelection(this.dom.rankChartKingdomInput.value);
      if (this.state.busy || this.state.exportingRankChartsImage || !result.kingdomIds.includes(kingdomId)) return;
      const hidden = new Set(result.hiddenKingdomIds);
      if (hidden.has(kingdomId)) hidden.delete(kingdomId);
      else hidden.add(kingdomId);
      const hiddenKingdomIds = result.kingdomIds.filter((id) => hidden.has(id));
      this.setRankChartKingdomSelection({ ...result, hiddenKingdomIds });
      this.handleRenderRankChart({ useLastValidPower: true });
      this.dom.rankChartKingdomToggles.querySelector(`[data-rank-chart-kingdom="${kingdomId}"]`).focus({ preventScroll: true });
    }

    handleSetAllRankChartKingdomVisibility(visible) {
      if (this.state.busy || this.state.blockBusy || this.state.exportingRankChartsImage) return;
      if (!this.commitRankChartKingdomEntry()) return;
      const selection = parseRankChartKingdomSelection(this.dom.rankChartKingdomInput.value);
      if (!selection.kingdomIds.length) return;
      this.setRankChartKingdomSelection({
        kingdomIds: selection.kingdomIds,
        hiddenKingdomIds: visible ? [] : selection.kingdomIds,
      });
      this.handleRenderRankChart({ useLastValidPower: true });
      (visible ? this.dom.rankChartAllOnButton : this.dom.rankChartAllOffButton).focus({ preventScroll: true });
    }

    handleRemoveRankChartKingdom(kingdomId) {
      if (this.state.busy || this.state.exportingRankChartsImage) return;
      const current = parseRankChartKingdomSelection(this.dom.rankChartKingdomInput.value);
      const kingdomIds = current.kingdomIds.filter((id) => id !== kingdomId);
      this.setRankChartKingdomSelection({ kingdomIds, hiddenKingdomIds: current.hiddenKingdomIds.filter((id) => id !== kingdomId) });
      if (kingdomIds.length) this.handleRenderRankChart({ useLastValidPower: true });
      else {
        this.state.rankChartSourceResult = null;
        this.renderRankChart({ labels: [], powers: [], charts: [] });
        this.updateRankChartUrl(this.dom.rankChartPowerRangeInput.value, []);
        this.setRankChartStatus("");
        this.updateRankChartActionButtonsDisabledState();
      }
      this.dom.rankChartKingdomEntryInput.focus({ preventScroll: true });
    }

    async handleRefreshRankChartSelectedCache() {
      if (this.state.activeBlock || this.state.blockBusy) return;
      const selectedPowers = this.checkedCacheRefreshPowers().sort((a, b) => a - b);
      if (selectedPowers.length === 0) {
        this.setCacheRefreshStatus(this.t("rankChartRefreshSelectRequired"), true);
        return;
      }

      await this.refreshCachedPowers(selectedPowers);
    }

    refreshCachedPowers(powers) {
      return this.handleBatchFetch(powers, true, { refresh: true });
    }

    showSettingsPanel(panel) {
      const appearance = window.matchMedia("(max-width: 1023px)").matches;
      if (panel === "appearance" && !appearance) panel = "blocks";
      this.state.settingsPanel = panel;
      for (const button of this.dom.settingsTabButtons) {
        button.hidden = button.dataset.settingsPanel === "appearance" && !appearance;
        const selected = button.dataset.settingsPanel === panel;
        button.setAttribute("aria-selected", String(selected));
        button.tabIndex = selected ? 0 : -1;
        document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
      }
    }

    setKingdomBlockStatus(text, error = false) {
      this.dom.kingdomBlockStatus.hidden = !text;
      this.dom.kingdomBlockStatus.textContent = text;
      this.dom.kingdomBlockStatus.classList.toggle("is-error", error);
    }

    updateKingdomBlockUI() {
      const block = this.state.activeBlock;
      const busy = Boolean(this.state.busy || this.state.blockBusy || this.state.exportingImage || this.state.exportingRankChartsImage);
      const texts = { kingdomBlockHeading: "kingdomBlockHeading", kingdomBlockSourceLabel: "kingdomBlockSourceLabel",
        saveKingdomBlockSummary: "kingdomBlockSaveSummary", saveKingdomBlockButton: "kingdomBlockSave",
        kingdomBlockSaveHelp: "kingdomBlockSaveHelp", deleteKingdomBlockButton: "kingdomBlockDelete",
        returnLiveCacheButton: "kingdomBlockReturn", kingdomBlockReadOnly: "kingdomBlockReadOnly" };
      for (const [id, key] of Object.entries(texts)) this.dom[id].textContent = this.t(key);
      for (const button of this.dom.settingsTabButtons) { button.disabled = busy; button.textContent = this.t({ blocks: "settingsBlocks", data: "settingsData", appearance: "settingsAppearance" }[button.dataset.settingsPanel]); }
      this.dom.kingdomBlockName.placeholder = this.defaultKingdomBlockName();
      this.dom.kingdomBlockName.setAttribute("aria-label", this.t("kingdomBlockName"));
      this.dom.kingdomBlockSelect.value = block?.id || "";
      this.dom.kingdomBlockSelect.title = block ? `${block.name} · ${this.formatDateTime(block.createdAt)}` : this.t("kingdomBlockLive");
      this.dom.kingdomBlockSelect.disabled = busy;
      this.dom.kingdomBlockName.disabled = busy;
      this.dom.saveKingdomBlockButton.disabled = busy || !this.readCachedPowerValues().length;
      this.dom.deleteKingdomBlockButton.disabled = busy || !block;
      this.dom.returnLiveCacheButton.disabled = busy;
      this.dom.kingdomBlockMeta.hidden = !block;
      this.dom.kingdomBlockMeta.textContent = block ? this.t("kingdomBlockMeta", {
        count: block.kingdomCount, powers: block.powers.length, date: this.formatDateTime(block.createdAt),
      }) : "";
      this.dom.kingdomBlockSource.hidden = !block && !this.state.blockLoading && !this.state.blockNotice;
      this.dom.kingdomBlockSourceText.textContent = this.state.blockLoading ? this.t("kingdomBlockLoading") :
        block ? this.t("kingdomBlockSource", { name: block.name, date: this.formatDateTime(block.createdAt) }) : this.state.blockNotice || "";
      this.dom.kingdomBlockSourceText.title = this.dom.kingdomBlockSourceText.textContent;
      this.dom.returnLiveCacheButton.hidden = !block;
      this.dom.kingdomBlockReadOnly.hidden = !block;
      this.dom.sharedFetchControls.hidden = Boolean(block);
      this.dom.resumeFetchButton.hidden = Boolean(block || busy || !this.pendingFetch);
      if (!this.dom.resumeFetchButton.hidden) {
        this.dom.resumeFetchButton.textContent = this.t("resumeFetch", {
          done: this.pendingFetch.snapshots.length, count: this.pendingFetch.powers.length,
        });
      }
      this.dom.refreshRankChartCacheButton.hidden = Boolean(block);
      this.dom.fetchButton.disabled = busy || Boolean(block);
      this.dom.refetchButton.disabled = busy || Boolean(block);
      this.updateCachedPowerSelectionUI();
    }

    async refreshKingdomBlockList() {
      try {
        if (!this.blockStore) throw new Error("unavailable");
        this.state.blockRecords = await this.blockStore.list();
        this.dom.kingdomBlockSelect.replaceChildren();
        const current = document.createElement("option");
        current.value = "";
        current.textContent = this.t("kingdomBlockLive");
        this.dom.kingdomBlockSelect.appendChild(current);
        for (const block of this.state.blockRecords) {
          const option = document.createElement("option");
          option.value = block.id;
          option.textContent = `${block.name} · ${this.formatDateTime(block.createdAt)}`;
          this.dom.kingdomBlockSelect.appendChild(option);
        }
        this.updateKingdomBlockUI();
      } catch (error) {
        this.setKingdomBlockStatus(this.t("kingdomBlockStorageError"), true);
      }
    }

    defaultKingdomBlockName(items = this.cacheStore.readStore().items) {
      const legacy = this.cacheStore.readLegacyCookie();
      const caches = Object.values(items || {});
      if (legacy?.requestPlan?.power && !items?.[String(legacy.requestPlan.power)]) caches.push(legacy);
      const timestamps = caches.map((cache) => Date.parse(cache?.requestedAt || "")).filter(Number.isFinite);
      const date = new Date(timestamps.length ? Math.min(...timestamps) : Date.now());
      date.setMinutes(0, 0, 0);
      const pad = (value) => String(value).padStart(2, "0");
      const rounded = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:00`;
      return `${this.t("kingdomBlockDefaultName")} ${rounded}`;
    }

    buildKingdomBlockSnapshot() {
      const params = this.readRankChartUrlParams();
      const hidden = new Set(parseRankChartKingdomSelection(params.kingdomSpec).hiddenKingdomIds);
      const store = this.cacheStore.readStore();
      const legacy = this.cacheStore.readLegacyCookie();
      if (legacy?.requestPlan?.power && !store.items[String(legacy.requestPlan.power)]) store.items[String(legacy.requestPlan.power)] = legacy;
      const items = {};
      const ids = new Set();
      for (const [power, cache] of Object.entries(store.items)) {
        if (!Number.isFinite(Number(power)) || Number(power) <= 0 || !Array.isArray(cache.kingdomList)) continue;
        for (const row of cache.kingdomList) {
          const id = Number(row.kingdomId ?? row.kingdom_id ?? row.id);
          if (Number.isSafeInteger(id) && id > 0) ids.add(id);
        }
        items[power] = cache;
      }
      if (!ids.size) throw new Error(this.t("kingdomBlockNeedData"));
      const powers = Object.keys(items).map(Number).sort((a, b) => a - b);
      const powerSpec = `${formatPowerInputValue(powers[0])}-${formatPowerInputValue(powers[powers.length - 1])}`;
      const kingdomIds = [...ids].sort((a, b) => a - b);
      return {
        metadata: { name: this.dom.kingdomBlockName.value.trim() || this.defaultKingdomBlockName(items),
          kingdomSpec: kingdomIds.map((id) => `${hidden.has(id) ? "!" : ""}${id}`).join(","), kingdomCount: kingdomIds.length,
          powerSpec, powers, chartType: this.state.rankChartType, sort: this.state.rankChartSort },
        cache: JSON.parse(this.cacheStore.serializeStore({ items })),
      };
    }

    async handleSaveKingdomBlock() {
      if (this.state.busy || this.state.blockBusy || this.state.exportingRankChartsImage || this.state.exportingImage) return;
      try {
        const snapshot = this.buildKingdomBlockSnapshot();
        this.state.blockBusy = true;
        this.setBusy(this.state.busy);
        if (!this.blockStore) throw new Error(this.t("kingdomBlockStorageError"));
        const saved = await this.blockStore.save(snapshot.metadata, snapshot.cache);
        await this.refreshKingdomBlockList();
        this.dom.kingdomBlockName.value = "";
        this.setKingdomBlockStatus(this.t("kingdomBlockSaved", { name: saved.name }));
      } catch (error) {
        this.setKingdomBlockStatus(error.name === "QuotaExceededError" ? this.t("kingdomBlockQuota") :
          error.message === this.t("kingdomBlockNeedData") ? error.message : this.t("kingdomBlockStorageError"), true);
      } finally {
        this.state.blockBusy = false;
        this.setBusy(this.state.busy);
      }
    }

    resetKingdomBlockViews() {
      this.dom.status.hidden = true;
      this.state.kingdomList = [];
      this.state.filteredList = [];
      this.state.dataLoadError = "";
      this.state.rankChartSourceResult = null;
      this.hideResults();
      this.renderRankChart({ labels: [], powers: [], charts: [] });
      this.refreshPowerOptions();
      this.renderRankChartPowerOptions();
      this.restoreFromCacheOnLoad();
    }

    async selectKingdomBlock(id, { fromUrl = false } = {}) {
      if (!fromUrl && (this.state.busy || this.state.exportingImage || this.state.exportingRankChartsImage)) return;
      this.fetchController?.abort();
      const token = ++this.state.blockLoadToken;
      this.state.blockBusy = true;
      this.state.blockLoading = true;
      this.state.blockNotice = "";
      this.setBusy(this.state.busy);
      try {
        const block = id ? await this.blockStore.get(id) : null;
        if (token !== this.state.blockLoadToken) return;
        if (id && !block) throw new Error("missing");
        this.cacheStore = block ? new KingdomBlockCache(this.config, block.cache) : this.liveCacheStore;
        this.state.activeBlock = block;
        if (!fromUrl) {
          const url = new URL(location.href);
          if (block) {
            url.searchParams.set("block", block.id);
            url.searchParams.set("kingdom", block.kingdomSpec);
            url.searchParams.set("power", block.powerSpec);
            url.searchParams.set("tab", block.chartType);
            url.searchParams.set("sort", block.sort);
          } else url.searchParams.delete("block");
          history.pushState(null, "", this.selectionUrl(url));
        }
        this.resetKingdomBlockViews();
        this.dom.rankChartCacheOptions.open = false;
        this.setKingdomBlockStatus("");
      } catch (error) {
        if (token !== this.state.blockLoadToken) return;
        if (fromUrl) {
          const url = new URL(location.href); url.searchParams.delete("block");
          history.replaceState(null, "", this.selectionUrl(url));
          this.cacheStore = this.liveCacheStore;
          this.state.activeBlock = null;
          this.state.blockNotice = this.t(error.message === "missing" ? "kingdomBlockMissing" : "kingdomBlockStorageError");
          this.resetKingdomBlockViews();
        }
        this.setKingdomBlockStatus(this.t(error.message === "missing" ? "kingdomBlockMissing" : "kingdomBlockStorageError"), true);
      } finally {
        if (token === this.state.blockLoadToken) {
          this.state.blockBusy = false;
          this.state.blockLoading = false;
          this.setBusy(this.state.busy);
          this.syncPageForCurrentSource();
        }
      }
    }

    async handleDeleteKingdomBlock() {
      const block = this.state.activeBlock;
      if (!block || this.state.busy || this.state.blockBusy || this.state.exportingImage || this.state.exportingRankChartsImage) return;
      this.state.blockBusy = true;
      this.setBusy(this.state.busy);
      try {
        await this.blockStore.remove(block.id);
        await this.refreshKingdomBlockList();
        await this.selectKingdomBlock("");
        this.setKingdomBlockStatus(this.t("kingdomBlockDeleted"));
      } catch (error) {
        this.setKingdomBlockStatus(this.t("kingdomBlockStorageError"), true);
      } finally {
        this.state.blockBusy = false;
        this.setBusy(this.state.busy);
      }
    }

    openDataSettings() {
      this.showSettingsPanel("data");
      this.dom.rankChartCacheOptions.open = true;
      // Focus a non-editable control so opening settings does not summon a mobile keyboard.
      this.dom.closeDataSettingsButton.focus({ preventScroll: true });
    }

    positionHeaderHelp() {
      const rect = this.dom.headerInfoButton.getBoundingClientRect();
      const viewportWidth = Math.min(window.innerWidth, document.documentElement.getBoundingClientRect().width);
      const width = window.innerWidth <= 640 ? viewportWidth - 24 : Math.min(448, viewportWidth - 24);
      const left = window.innerWidth <= 640 ? 12 : Math.max(12, Math.min(rect.left, viewportWidth - width - 12));
      this.dom.headerHelpPanel.style.left = `${left}px`;
      this.dom.headerHelpPanel.style.width = `${width}px`;
      this.dom.headerHelpPanel.style.setProperty("--help-top", `${Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - 96))}px`);
    }

    handleSelectRankChartType(type) {
      if (this.state.exportingRankChartsImage || !["bar", "line", "heatmap-h", "heatmap-v"].includes(type)) return;
      const scroll = { left: window.scrollX, top: window.scrollY };
      // Retain only enough page height to keep the controls at the current viewport position.
      const pageTop = this.dom.rankChartPage.getBoundingClientRect().top + scroll.top;
      this.dom.rankChartPage.style.minHeight = scroll.top > 0 ? `${Math.ceil(window.innerHeight + scroll.top - pageTop)}px` : "";
      this.state.rankChartType = type;
      this.updateRankChartTabs();
      this.updateRankChartUrl();
      if (this.state.rankCharts.length > 0) {
        this.renderRankChart(this.state.rankChartLastResult);
      }
      window.scrollTo({ ...scroll, behavior: "instant" });
    }

    handleRankChartTabKeydown(event) {
      const tabs = this.dom.rankChartTabButtons;
      const index = tabs.indexOf(event.currentTarget);
      const rtl = document.documentElement.dir === "rtl";
      const direction = event.key === "ArrowRight" ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
      let next;
      if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else if (event.key === "ArrowRight" || event.key === "ArrowLeft") next = (index + direction + tabs.length) % tabs.length;
      else return;
      event.preventDefault();
      if (tabs[next].disabled) return;
      tabs[next].focus({ preventScroll: true });
      this.handleSelectRankChartType(tabs[next].dataset.chartType);
    }

    updateRankChartTabs() {
      if (!this.dom || !this.dom.rankChartTabButtons) return;
      this.dom.rankChartTabs.setAttribute("aria-label", this.t("rankChartTabs"));
      const keys = ["rankChartTabBar", "rankChartTabLine", "rankChartTabHeatmapH", "rankChartTabHeatmapV"];
      this.dom.rankChartTabButtons.forEach((tab, index) => {
        const selected = tab.dataset.chartType === this.state.rankChartType;
        tab.textContent = this.t(keys[index]);
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (index >= 2) tab.title = this.t(index === 2 ? "rankChartHeatmapH" : "rankChartHeatmapV");
        if (selected) this.dom.rankChartCanvasList.setAttribute("aria-labelledby", tab.id);
      });
      this.dom.rankChartSortControl.hidden = false;
      this.dom.rankChartSortSelect.disabled = this.state.busy || this.state.exportingRankChartsImage;
      this.dom.rankChartSortLabel.textContent = this.t("rankChartSort");
      const sortKeys = ["rankChartSortKingdomAsc", "rankChartSortKingdomDesc", "rankChartSortTotalDesc", "rankChartSortTotalAsc", "rankChartSortAverageDesc", "rankChartSortAverageAsc"];
      [...this.dom.rankChartSortSelect.options].forEach((option, index) => {
        option.textContent = this.t(sortKeys[index].replace("rankChartSort", "rankChartSortShort"));
        option.setAttribute("aria-label", this.t(sortKeys[index]));
        option.title = this.t(sortKeys[index]);
      });
      this.dom.rankChartSortSelect.value = this.state.rankChartSort;
      const names = { bar: "rankChartNameBar", line: "rankChartNameLine", "heatmap-h": "rankChartNameHeatmapH", "heatmap-v": "rankChartNameHeatmapV" };
      this.dom.rankChartActiveName.textContent = this.t(names[this.state.rankChartType]);
    }

    updateRankChartActionButtonLabels() {
      this.updateRankChartTabs();
      this.setIconButtonContent(this.dom.exportRankChartsImageButton, {
        icon: "image-down",
        label: this.t("rankChartExportImage"),
      });
      this.renderLucideIcons();
    }

    setIconButtonContent(button, { icon, label, iconOnly = false }) {
      if (!button) return;
      button.innerHTML = "";
      const iconSpan = document.createElement("span");
      iconSpan.className = "rank-chart-button-icon";
      iconSpan.setAttribute("data-lucide", icon);
      button.appendChild(iconSpan);

      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
      if (iconOnly) return;

      const labelSpan = document.createElement("span");
      labelSpan.className = "rank-chart-button-label";
      labelSpan.textContent = label;
      button.appendChild(labelSpan);
    }

    renderLucideIcons() {
      if (!window.lucide || typeof window.lucide.createIcons !== "function") return;
      window.lucide.createIcons({
        attrs: {
          "aria-hidden": "true",
          focusable: "false",
        },
      });
    }

    async handleExportRankChartsImage() {
      if (this.state.exportingRankChartsImage) return;
      this.clearRankChartDownloadLinks();
      if (this.state.rankCharts.length === 0 || this.dom.rankChartCanvasList.children.length === 0) {
        this.setRankChartStatus(this.t("rankChartExportNoCharts"), true);
        return;
      }
      if (typeof window.html2canvas !== "function") {
        this.setRankChartStatus(this.t("rankChartExportLibraryMissing"), true);
        return;
      }

      this.state.exportingRankChartsImage = true;
      const exportBaseName = this.buildRankChartExportBaseFileName();
      this.updateRankChartActionButtonsDisabledState();
      this.setRankChartStatus(this.t("rankChartExportPreparing"));

      const snapshot = this.state.rankChartLastResult;
      if (!snapshot || !snapshot.labels || !snapshot.charts || snapshot.charts.length === 0) {
        this.setRankChartStatus(this.t("rankChartExportNoCharts"), true);
        this.state.exportingRankChartsImage = false;
        this.updateRankChartActionButtonsDisabledState();
        return;
      }

      try {
        let manualDownloads = false;
        if (window.MigrationHeatmap.isHeatmap(this.state.rankChartType)) {
          manualDownloads = await this.exportHeatmapImages(snapshot, exportBaseName);
        } else if (snapshot.charts.length >= this.config.imageExport.rankChartsPerZipImage) {
          if (typeof window.JSZip !== "function") {
            this.setRankChartStatus(this.t("rankChartExportLibraryMissing"), true);
            return;
          }
          await this.exportRankChartsZip(snapshot, exportBaseName);
        } else {
          await this.exportRankChartsPng(snapshot, exportBaseName);
        }
        this.setRankChartStatus(this.t(manualDownloads ? "rankChartExportLinksReady" : "rankChartExportDone"));
      } catch (error) {
        console.error(error);
        const message = String(error && error.message ? error.message : this.t("unknownError"));
        this.setRankChartStatus(this.t("rankChartExportFailed", { message }), true);
      } finally {
        this.state.exportingRankChartsImage = false;
        this.updateRankChartActionButtonsDisabledState();
        if (this.state.pendingPageSync) this.syncPageFromUrl();
      }
    }

    async exportRankChartsPng(snapshot, exportBaseName = this.buildRankChartExportBaseFileName()) {
      const { container, tempCharts } = this.createVirtualRankChartExportContainer(snapshot);
      document.body.appendChild(container);
      try {
        const canvas = await this.renderElementToCanvas(container);
        const blob = await this.canvasToBlob(canvas);
        this.downloadBlob(blob, this.buildRankChartExportFileName(exportBaseName));
      } finally {
        this.destroyVirtualRankCharts(container, tempCharts);
      }
    }

    heatmapPages(snapshot, forDisplay = false) {
      return window.MigrationHeatmap.pages(snapshot, this.state.rankChartType, forDisplay ? {
        forDisplay: true,
        sort: this.state.rankChartSort,
      } : {
        maxHeight: this.config.imageExport.heatmapMaxImageHeight,
        scale: this.config.imageExport.captureScale,
        sourceHeight: this.heatmapExportSourceHeight(),
        width: this.config.imageExport.rankChartsWidth,
        sort: this.state.rankChartSort,
      });
    }

    async exportHeatmapImages(snapshot, exportBaseName = this.buildRankChartExportBaseFileName()) {
      const pages = this.heatmapPages(snapshot);
      if (pages.length === 1) {
        await this.exportRankChartsPng(snapshot, exportBaseName);
        return false;
      }
      // Render every page before exposing any links. A failed capture therefore
      // cannot leave a partially downloadable set beside the status message.
      const blobs = [];
      for (let index = 0; index < pages.length; index += 1) {
        const { container, tempCharts } = this.createVirtualRankChartExportContainer(snapshot, { heatmapPage: pages[index] });
        document.body.appendChild(container);
        try {
          const canvas = await this.renderElementToCanvas(container);
          blobs.push({
            blob: await this.canvasToBlob(canvas),
            fileName: this.buildRankChartExportPartFileName(index + 1, exportBaseName),
          });
        } finally {
          this.destroyVirtualRankCharts(container, tempCharts);
        }
      }
      this.showRankChartDownloadLinks(blobs);
      return true;
    }

    heatmapDisplayWidth() {
      const list = this.dom.rankChartCanvasList;
      const columns = this.state.rankChartType === "heatmap-v" ? this.state.rankChartLastResult?.charts.length || 0 : 0;
      return Math.max(900, (list.clientWidth || list.parentElement.clientWidth) - 2, 132 + columns * 16 + 24);
    }

    rankChartSummary(chart) {
      const issueKeys = {
        inverted: "rankChartIssueInverted",
        mixed: "rankChartIssueMixed",
        expired: "rankChartIssueExpired",
        missing: "rankChartIssueMissing",
      };
      return {
        total: window.MigrationHeatmap.totalText(chart, this.t("rankChartHeatmapUnavailable")),
        coverage: this.t("rankChartCoverage", {
          players: chart.averageCount, exact: chart.exactBands, bands: chart.counts.length,
        }),
        issue: issueKeys[chart.quality] ? this.t(issueKeys[chart.quality]) : "",
      };
    }

    createHeatmap(canvas, snapshot, page, width, interactive) {
      const theme = this.themeManager.getTheme(this.dom.themeSelect.value);
      const { h, s, l } = this.themeManager.parseHsl(theme.$primary);
      const first = snapshot.labels[0]?.split(" - ")[0] || "";
      const last = snapshot.labels[snapshot.labels.length - 1]?.split(" - ")[1] || "";
      return new window.MigrationHeatmap(canvas, page, {
        type: this.state.rankChartType,
        width,
        scale: interactive ? Math.min(window.devicePixelRatio || 1, 2) : this.config.imageExport.captureScale,
        interactive,
        primary: this.themeManager.hslToRgb(h, s, Math.min(l, 42)),
        palette: this.getExportPalette(),
        maxCount: window.MigrationHeatmap.maxCount(snapshot),
        maxTotal: Math.max(0, ...snapshot.charts.map((chart) => window.MigrationHeatmap.totalValue(chart) ?? 0)),
        title: this.t("rankChartTitle"),
        description: `${this.t("rankChartHeatmapDescription", { from: first, to: last, count: snapshot.charts.length })} / ${this.t(this.state.rankChartType === "heatmap-h" ? "rankChartTabHeatmapH" : "rankChartTabHeatmapV")}`,
        totalLabel: this.t("rankChartHeatmapTotal"),
        summaryLabel: this.t("rankChartHeatmapSummary"),
        summaries: page.charts.map((chart) => this.rankChartSummary(chart)),
        coverageKey: this.t("rankChartCoverageKey"),
        meanPlayersLabel: this.t("rankChartMeanPlayers"),
        confirmedBandsLabel: this.t("rankChartConfirmedBands", { bands: snapshot.labels.length }),
        issuesLabel: this.t("rankChartIssues"),
        averageLabel: this.t("rankChartAverage"),
        averageUnavailable: this.t("rankChartAverageUnavailable"),
        averageNote: this.t("rankChartAverageNote"),
        fromPower: snapshot.powers?.[0],
        toPower: snapshot.powers?.[snapshot.powers.length - 1],
        pagePowers: page.powers,
        cellHeight: page.cellHeight,
        countLabel: this.t("rankChartYAxis"),
        countAtLeastLabel: this.t("rankChartCountAtLeast"),
        zeroLabel: this.t("rankChartHeatmapZero"),
        minimumLabel: this.t("rankChartHeatmapMinimum"),
        unavailableLabel: this.t("rankChartHeatmapUnavailable"),
        kingdomLabel: this.t("sortKingdom"),
        footnote: this.t("rankChartHeatmapNote"),
      });
    }

    async exportRankChartsZip(snapshot, exportBaseName = this.buildRankChartExportBaseFileName()) {
      const zip = new window.JSZip();
      const chunks = this.chunkRankCharts(snapshot.charts);
      for (let index = 0; index < chunks.length; index += 1) {
        const charts = chunks[index];
        const { container, tempCharts } = this.createVirtualRankChartExportContainer(snapshot, {
          charts,
          startIndex: index * this.config.imageExport.rankChartsPerZipImage,
        });
        document.body.appendChild(container);
        try {
          const canvas = await this.renderElementToCanvas(container);
          const blob = await this.canvasToBlob(canvas);
          zip.file(this.buildRankChartExportPartFileName(index + 1, exportBaseName), blob);
        } finally {
          this.destroyVirtualRankCharts(container, tempCharts);
        }
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      this.downloadBlob(zipBlob, this.buildRankChartExportZipFileName(exportBaseName));
    }

    chunkRankCharts(charts) {
      const chunkSize = this.config.imageExport.rankChartsPerZipImage;
      const chunks = [];
      for (let index = 0; index < charts.length; index += chunkSize) {
        chunks.push(charts.slice(index, index + chunkSize));
      }
      return chunks;
    }

    destroyVirtualRankCharts(container, tempCharts) {
      for (const chart of tempCharts) {
        chart.destroy();
      }
      container.remove();
    }

    heatmapExportSourceHeight() {
      if (!this.state.activeBlock) return 0;
      const container = document.createElement("div");
      container.style.cssText = `position:fixed;left:-100000px;top:0;width:${this.config.imageExport.rankChartsWidth}px;visibility:hidden;`;
      const label = this.appendKingdomBlockExportSource(container);
      if (!label) return 0;
      document.body.appendChild(container);
      const styles = window.getComputedStyle(label);
      const marginTop = Number.parseFloat(styles.marginTop) || 0;
      const marginBottom = Number.parseFloat(styles.marginBottom) || 0;
      const height = label.getBoundingClientRect().height + marginTop + marginBottom;
      container.remove();
      return height;
    }

    clearRankChartDownloadLinks() {
      for (const url of this.rankChartDownloadUrls) window.URL.revokeObjectURL(url);
      this.rankChartDownloadUrls = [];
      if (this.dom.rankChartDownloadLinks) this.dom.rankChartDownloadLinks.replaceChildren();
      if (this.dom.rankChartDownloads) this.dom.rankChartDownloads.hidden = true;
    }

    showRankChartDownloadLinks(downloads) {
      this.clearRankChartDownloadLinks();
      if (!this.dom.rankChartDownloads || !this.dom.rankChartDownloadLinks) return;
      this.dom.rankChartDownloadLinks.setAttribute("aria-label", this.t("rankChartExportDownloads"));
      const fragment = document.createDocumentFragment();
      downloads.forEach(({ blob, fileName }, index) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        const url = window.URL.createObjectURL(blob);
        this.rankChartDownloadUrls.push(url);
        link.className = "rank-chart-download-link";
        link.href = url;
        link.download = fileName;
        link.textContent = this.t("rankChartExportDownloadPart", { part: index + 1 });
        link.setAttribute("aria-label", `${this.t("rankChartExportDownloadPart", { part: index + 1 })}: ${fileName}`);
        item.appendChild(link);
        fragment.appendChild(item);
      });
      this.dom.rankChartDownloadLinks.appendChild(fragment);
      this.dom.rankChartDownloads.hidden = downloads.length === 0;
    }

    downloadBlob(blob, fileName) {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }

    appendKingdomBlockExportSource(container) {
      const block = this.state.activeBlock;
      if (!block) return null;
      const label = document.createElement("p");
      const palette = this.getExportPalette();
      label.dataset.kingdomBlockSource = block.id;
      label.textContent = this.t("kingdomBlockSource", { name: block.name, date: this.formatDateTime(block.createdAt) });
      label.style.cssText = `margin:0 0 8px;padding:8px 16px;box-sizing:border-box;max-width:100%;font:14px/1.5 system-ui,sans-serif;overflow-wrap:anywhere;color:${palette.strong};background:${palette.background};`;
      container.appendChild(label);
      return label;
    }

    createVirtualRankChartExportContainer(snapshot, options = {}) {
      if (window.MigrationHeatmap.isHeatmap(this.state.rankChartType)) {
        const container = document.createElement("div");
        container.style.cssText = `position:fixed;left:-100000px;top:0;width:${this.config.imageExport.rankChartsWidth}px;`;
        this.appendKingdomBlockExportSource(container);
        const canvas = document.createElement("canvas");
        canvas.style.display = "block";
        container.appendChild(canvas);
        const chart = this.createHeatmap(canvas, snapshot, options.heatmapPage || this.heatmapPages(snapshot)[0],
          this.config.imageExport.rankChartsWidth, false);
        return { container, tempCharts: [chart] };
      }
      const palette = this.getExportPalette();
      const yAxisMax = this.calculateRankChartYAxisMax(snapshot.charts);
      const charts = options.charts || snapshot.charts;
      const startIndex = Number.isFinite(options.startIndex) ? options.startIndex : 0;
      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.left = "-100000px";
      container.style.top = "0";
      container.style.width = `${this.config.imageExport.rankChartsWidth}px`;
      container.style.padding = "18px";
      container.style.background = "#ffffff";
      container.style.boxSizing = "border-box";

      const list = document.createElement("div");
      list.style.display = "grid";
      list.style.gap = "16px";
      list.style.gridAutoRows = "minmax(440px, 440px)";
      container.appendChild(list);

      if (this.state.activeBlock) {
        this.appendKingdomBlockExportSource(container);
        container.insertBefore(container.lastChild, list);
      }
      const tempCharts = [];
      charts.forEach((chartResult, localIndex) => {
        const index = startIndex + localIndex;
        const wrap = document.createElement("div");
        wrap.className = "rank-chart-canvas-wrap";
        wrap.style.height = "440px";
        wrap.style.minHeight = "440px";
        const canvas = document.createElement("canvas");
        canvas.width = this.config.imageExport.rankChartsWidth - 76;
        canvas.height = 420;
        wrap.appendChild(canvas);
        list.appendChild(wrap);

        const chart = new window.Chart(
          canvas,
          this.buildRankChartConfig({
            labels: snapshot.labels,
            powers: snapshot.powers,
            chartResult,
            index,
            yAxisMax,
            palette,
            responsive: false,
            maintainAspectRatio: false,
            animation: false,
          })
        );
        tempCharts.push(chart);
      });

      return { container, tempCharts };
    }

    buildRankChartDataFromInputs({ kingdomSpec = this.dom.rankChartKingdomInput.value,
      rangeText = this.dom.rankChartPowerRangeInput.value.trim(), silent = false } = {}) {
      if (!window.Chart) {
        if (!silent) this.setRankChartStatus(this.t("rankChartLibraryMissing"), true);
        return null;
      }

      const { kingdomIds, hiddenKingdomIds } = parseRankChartKingdomSelection(kingdomSpec);
      if (kingdomIds.length === 0) {
        if (!silent) this.setRankChartStatus(this.t("rankChartInvalidKingdom"), true);
        return null;
      }

      const rangePowers = rangeText ? parsePowerRangeInput(rangeText) : null;
      if (rangeText && (!rangePowers || rangePowers.length < 2)) {
        if (!silent) this.setRankChartStatus(this.t("rankChartInvalidSelection"), true);
        return null;
      }
      const selectedPowers = [...this.dom.rankChartPowerList.selectedOptions]
        .map((option) => Number(option.value))
        .filter((value) => Number.isFinite(value));
      const powers = rangePowers && rangePowers.length > 0 ? rangePowers : selectedPowers;
      const selectedOrRangedPowers = [...new Set(powers)].sort((a, b) => a - b);
      if (selectedOrRangedPowers.length < 2) {
        if (!silent) this.setRankChartStatus(this.t("rankChartInvalidSelection"), true);
        return null;
      }
      const { steps: normalizedPowers, charts, hasAnyCache } =
        this.cacheStore.analyzeRange(selectedOrRangedPowers, kingdomIds);
      const labels = normalizedPowers.slice(0, -1).map((power, index) =>
        `${formatPowerLabel(power)} - ${formatPowerLabel(normalizedPowers[index + 1])}`
      );
      if (!hasAnyCache || labels.length === 0 || charts.length === 0) {
        if (!silent) this.setRankChartStatus(this.t("rankChartNoData"), true);
        return null;
      }

      return {
        labels,
        powers: normalizedPowers,
        charts,
        kingdomIds,
        hiddenKingdomIds,
        powerSpec: rangeText || selectedOrRangedPowers.map((value) => formatPowerInputValue(value)).join(","),
      };
    }

    renderRankChart(result) {
      this.clearRankChartDownloadLinks();
      const palette = this.getExportPalette();
      const yAxisMax = this.calculateRankChartYAxisMax(result.charts);
      this.state.rankChartLastResult = {
        labels: [...result.labels],
        powers: result.powers ? [...result.powers] : [],
        charts: window.MigrationHeatmap.orderedCharts(result.charts, this.state.rankChartSort).map((item) => ({
          ...item,
          counts: [...item.counts],
          available: item.available ? [...item.available] : undefined,
          countStatus: item.countStatus ? [...item.countStatus] : undefined,
        })),
      };
      for (const chart of this.state.rankCharts) {
        chart.destroy();
      }
      this.state.rankCharts = [];
      this.dom.rankChartCanvasList.innerHTML = "";
      const isHeatmap = window.MigrationHeatmap.isHeatmap(this.state.rankChartType);
      this.dom.rankChartCanvasList.classList.toggle("is-heatmap", isHeatmap);
      if (result.charts.length === 0) return;
      if (isHeatmap) {
        const snapshot = this.state.rankChartLastResult;
        const width = this.heatmapDisplayWidth();
        for (const page of this.heatmapPages(snapshot, true)) {
          const wrap = document.createElement("div");
          wrap.className = "rank-heatmap-wrap";
          const canvas = document.createElement("canvas");
          wrap.appendChild(canvas);
          this.dom.rankChartCanvasList.appendChild(wrap);
          this.state.rankCharts.push(this.createHeatmap(canvas, snapshot, page, width, true));
        }
        return;
      }

      this.state.rankChartLastResult.charts.forEach((chartResult, index) => {
        const wrap = document.createElement("div");
        wrap.className = "rank-chart-canvas-wrap";
        const canvas = document.createElement("canvas");
        wrap.appendChild(canvas);
        this.dom.rankChartCanvasList.appendChild(wrap);
        const chart = new window.Chart(
          canvas,
          this.buildRankChartConfig({
            labels: result.labels,
            powers: result.powers,
            chartResult,
            index,
            yAxisMax,
            palette,
            responsive: true,
            maintainAspectRatio: false,
            animation: true,
          })
        );
        this.state.rankCharts.push(chart);
      });
    }

    buildRankChartConfig({
      labels,
      powers,
      chartResult,
      index,
      yAxisMax,
      palette,
      responsive,
      maintainAspectRatio,
      animation,
    }) {
      const statusAt = (index) => chartResult.countStatus?.[index] ||
        (chartResult.available?.[index] === false ? "unavailable" : "exact");
      const countLabelAt = (index) => {
        const status = statusAt(index);
        if (status === "unavailable") return this.t("rankChartHeatmapUnavailable");
        if (status === "minimum") return this.t("rankChartCountAtLeast", { count: chartResult.counts[index] });
        return `${chartResult.counts[index]} ${this.t("rankChartDatasetLabel")}`;
      };
      const { total, issue, coverage } = this.rankChartSummary(chartResult);
      const estimate = Number.isFinite(chartResult.average)
        ? `${this.t("rankChartEstimate")} ${(chartResult.average / 1000).toFixed(2)} B` : "";
      const summary = [`${this.t("rankChartHeatmapTotal")} ${total}`, estimate || issue].filter(Boolean).join(" · ");
      const subtitle = [summary, coverage];
      const partial = chartResult.incomplete && chartResult.totalStatus === "minimum";
      const warning = [estimate && issue, partial && this.t("rankChartPartial")].filter(Boolean).join(" · ");
      if (warning) subtitle.push(warning);
      if (chartResult.counts.some((count, i) => statusAt(i) !== "exact" || count === 0)) {
        subtitle.push(this.t("rankChartAvailabilityLegend"));
      }
      return {
        type: this.state.rankChartType,
        plugins: [{
          id: "migrationAvailability",
          afterInit: (chart) => {
            chart.canvas.setAttribute("role", "img");
            chart.canvas.setAttribute("aria-label", `K${String(chartResult.kingdomId).padStart(4, "0")}. ${subtitle.join(". ")}. ` +
              labels.map((label, i) => `${label}: ${countLabelAt(i)}`).join("; "));
          },
          beforeDatasetsDraw: (chart) => {
            const { ctx, chartArea, scales } = chart;
            const width = chartArea.width / Math.max(1, labels.length - (this.state.rankChartType === "line" ? 1 : 0));
            ctx.save();
            ctx.beginPath(); ctx.rect(chartArea.left, chartArea.top, chartArea.width, chartArea.height); ctx.clip();
            chartResult.available?.forEach((available, i) => {
              if (available) return;
              const center = scales.x.getPixelForValue(i);
              const left = Math.max(chartArea.left, center - width / 2);
              const right = Math.min(chartArea.right, center + width / 2);
              ctx.save(); ctx.beginPath(); ctx.rect(left, chartArea.top, right - left, chartArea.height); ctx.clip();
              ctx.fillStyle = palette.background; ctx.fillRect(left, chartArea.top, right - left, chartArea.height);
              ctx.strokeStyle = palette.border; ctx.lineWidth = 1;
              for (let x = left - chartArea.height; x < right; x += 8) {
                ctx.beginPath(); ctx.moveTo(x, chartArea.bottom); ctx.lineTo(x + chartArea.height, chartArea.top); ctx.stroke();
              }
              ctx.restore();
            });
            ctx.restore();
          },
          afterDatasetsDraw: (chart) => {
            const { ctx, chartArea, scales } = chart;
            const width = chartArea.width / Math.max(1, labels.length);
            ctx.save(); ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = palette.strong;
            chartResult.counts.forEach((count, i) => {
              const status = statusAt(i);
              if (status === "unavailable") return;
              if (status === "minimum") {
                const y = Math.max(chartArea.top + 13, scales.y.getPixelForValue(count) - 5);
                ctx.fillText(`≥${count}`, scales.x.getPixelForValue(i), y);
              } else if (width >= 18 && count === 0) {
                ctx.fillText("0", scales.x.getPixelForValue(i), chartArea.bottom - 5);
              }
            });
            ctx.restore();
          },
        }, {
          id: "migrationAverage",
          afterDraw: (chart) => {
            if (!Number.isFinite(chartResult.average) || !powers?.length) return;
            const { ctx, chartArea, scales } = chart;
            const index = (chartResult.average - powers[0]) / 100 - 0.5;
            const x = scales.x.getPixelForValue(index);
            if (x < chartArea.left || x > chartArea.right) return;
            ctx.save();
            const markerTop = chartArea.top + 16;
            const markerHeight = Math.max(0, chartArea.bottom - markerTop);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(x - 3, markerTop, 6, markerHeight);
            ctx.fillStyle = palette.strong;
            ctx.fillRect(x - 1.5, markerTop, 3, markerHeight);
            ctx.restore();
          },
        }],
        data: {
          labels,
          datasets: [
            {
              label: this.t("rankChartDatasetLabel"),
              data: chartResult.counts,
              backgroundColor: this.rankChartColor(index, 0.72),
              borderColor: this.rankChartColor(index, 1),
              borderWidth: 1,
              fill: this.state.rankChartType === "line" ? false : undefined,
              tension: this.state.rankChartType === "line" ? 0.28 : undefined,
              pointRadius: (context) => statusAt(context.dataIndex) === "unavailable" ? 0 : 2,
              segment: { borderColor: (context) => statusAt(context.p0DataIndex) === "unavailable" ||
                statusAt(context.p1DataIndex) === "unavailable" ? "transparent" : this.rankChartColor(index, 1) },
            },
          ],
        },
        options: {
          responsive,
          maintainAspectRatio,
          animation,
          interaction: { mode: "index", intersect: false, axis: "x" },
          plugins: {
            legend: {
              display: false,
            },
            subtitle: {
              display: true,
              text: subtitle,
              color: palette.strong,
              font: { size: 11 },
              padding: { bottom: 6 },
            },
            tooltip: { callbacks: { label: (context) => countLabelAt(context.dataIndex) } },
            title: {
              display: true,
              text: `${this.t("rankChartTitle")} K${chartResult.kingdomId}`,
              color: palette.strong,
              font: {
                size: 16,
                weight: "700",
              },
            },
          },
          scales: {
            x: {
              title: {
                display: true,
                text: this.t("rankChartXAxis"),
                color: palette.strong,
              },
              ticks: {
                color: palette.strong,
              },
              grid: {
                color: palette.border,
              },
            },
            y: {
              beginAtZero: true,
              suggestedMax: yAxisMax,
              max: yAxisMax,
              ticks: {
                precision: 0,
                color: palette.text,
              },
              title: {
                display: true,
                text: this.t("rankChartYAxis"),
                color: palette.strong,
              },
              grid: {
                color: palette.border,
              },
            },
          },
        },
      };
    }

    calculateRankChartYAxisMax(charts) {
      const maxValue = Math.max(
        0,
        ...charts.flatMap((chart) => chart.counts).filter((value) => Number.isFinite(value))
      );
      if (maxValue <= 0) return undefined;
      return maxValue + 1;
    }

    rankChartColor(index, alpha) {
      const colors = [
        this.getPrimaryRgb(),
        "219, 85, 62",
        "47, 133, 90",
        "169, 104, 36",
        "110, 92, 191",
        "20, 132, 150",
        "196, 82, 128",
        "86, 102, 126",
      ];
      return `rgba(${colors[index % colors.length]}, ${alpha})`;
    }

    getPrimaryRgb() {
      const raw = window.getComputedStyle(document.documentElement).getPropertyValue("--bulma-primary-rgb").trim();
      return raw || "27, 79, 133";
    }

    setRankChartStatus(text, isError = false) {
      if (isError) this.clearRankChartDownloadLinks();
      this.dom.rankChartStatusMessage.textContent = text;
      this.dom.rankChartStatus.hidden = !text;
      this.dom.rankChartStatus.classList.toggle("has-text-danger", isError);
    }

    updateRankChartActionButtonsDisabledState(forceDisabled = false) {
      const disabled = forceDisabled || this.state.busy || this.state.blockBusy || this.state.exportingRankChartsImage;
      for (const tab of this.dom.rankChartTabButtons) tab.disabled = Boolean(disabled);
      const hasCharts = Boolean(this.state.rankChartLastResult?.charts.length);
      this.dom.exportRankChartsImageButton.disabled = Boolean(disabled || !hasCharts);
      this.dom.rankChartEmptyState.hidden = hasCharts;
      const selection = parseRankChartKingdomSelection(this.dom.rankChartKingdomInput.value);
      this.dom.rankChartEmptyState.textContent = this.t(!selection.kingdomIds.length ? "rankChartEmptyPrompt" :
        selection.kingdomIds.length === selection.hiddenKingdomIds.length ? "rankChartHiddenPrompt" : "rankChartDataPrompt");
      this.dom.rankChartAllOnButton.disabled = Boolean(disabled || !selection.kingdomIds.length || !selection.hiddenKingdomIds.length);
      this.dom.rankChartAllOffButton.disabled = Boolean(disabled || !selection.kingdomIds.length || selection.hiddenKingdomIds.length === selection.kingdomIds.length);
      for (const button of this.dom.rankChartKingdomToggles.querySelectorAll("button")) button.disabled = Boolean(disabled);
      this.dom.rankChartPowerMin.disabled = Boolean(disabled || !this.state.rankChartPowerDomain);
      this.dom.rankChartPowerMax.disabled = Boolean(disabled || !this.state.rankChartPowerDomain);
      this.dom.rankChartPowerMinValue.disabled = Boolean(disabled || !this.state.rankChartPowerDomain);
      this.dom.rankChartPowerMaxValue.disabled = Boolean(disabled || !this.state.rankChartPowerDomain);
      this.updateRankChartPowerStepButtonsDisabledState(disabled);
      for (const control of [this.dom.languageSelect, this.dom.themeSelect, this.dom.rankChartPowerList,
        this.dom.rankChartPowerRangeInput, this.dom.rankChartKingdomInput, this.dom.rankChartKingdomEntryInput,
        this.dom.rankChartSortSelect,
        this.dom.showKingdomInfoButton, this.dom.showRankDistributionButton]) {
        control.disabled = Boolean(disabled);
      }
      this.dom.rankChartCanvasList.setAttribute("aria-busy", String(Boolean(this.state.exportingRankChartsImage)));
      this.updateKingdomBlockUI();
      this.updateCachedPowerSelectionUI();
    }

    buildRankChartExportFileName(baseName = this.buildRankChartExportBaseFileName()) {
      return `${baseName}.png`;
    }

    buildRankChartExportZipFileName(baseName = this.buildRankChartExportBaseFileName()) {
      return `${baseName}.zip`;
    }

    buildRankChartExportPartFileName(partNumber, baseName = this.buildRankChartExportBaseFileName()) {
      return `${baseName}-part-${String(partNumber).padStart(2, "0")}.png`;
    }

    buildRankChartExportBaseFileName() {
      const now = new Date();
      const yyyy = String(now.getFullYear()).padStart(4, "0");
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const dd = String(now.getDate()).padStart(2, "0");
      const hh = String(now.getHours()).padStart(2, "0");
      const mi = String(now.getMinutes()).padStart(2, "0");
      return `ranking-charts-${this.state.rankChartType}-${yyyy}${mm}${dd}-${hh}${mi}`;
    }

    updateRankChartUrl(powerSpec, kingdomIds, hiddenKingdomIds = []) {
      if (!this.isRankingPath()) return;
      const url = new URL(window.location.href);
      const currentSelection = this.readRankChartUrlParams();
      const power = powerSpec === undefined ? currentSelection.powerSpec : powerSpec;
      const hidden = new Set(hiddenKingdomIds);
      const kingdoms = kingdomIds ? kingdomIds.map((id) => `${hidden.has(id) ? "!" : ""}${id}`).join(",") : currentSelection.kingdomSpec;
      url.pathname = this.buildRankingPath();
      if (power && power !== "select") url.searchParams.set("power", power);
      else url.searchParams.delete("power");
      if (kingdoms) url.searchParams.set("kingdom", kingdoms);
      else url.searchParams.delete("kingdom");
      for (const key of ["powers", "kingdoms"]) url.searchParams.delete(key);
      if (location.protocol === "file:") url.searchParams.set("view", "ranking");
      url.searchParams.set("tab", this.state.rankChartType);
      url.searchParams.set("sort", this.state.rankChartSort);
      const next = this.selectionUrl(url);
      const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (next !== current) window.history.replaceState(null, "", next);
    }

    buildRankingPath() {
      return location.protocol === "file:" ? location.pathname : "/ranking";
    }

    restoreRankChartFromUrl() {
      window.clearTimeout(this.state.rankChartInputTimer);
      this.showRankChartPage();
      const params = this.readRankChartUrlParams();
      this.state.rankChartType = params.chartType;
      this.state.rankChartSort = params.sort;
      this.updateRankChartTabs();
      this.updateRankChartUrl();
      const powerSpec = params.powerSpec;
      const kingdomSpec = params.kingdomSpec;
      if (!powerSpec || !kingdomSpec) {
        this.state.rankChartSourceResult = null;
        this.dom.rankChartKingdomToggles.replaceChildren();
      }
      this.dom.rankChartPowerRangeInput.value = powerSpec === "select" ? "" : powerSpec;
      this.dom.rankChartKingdomInput.value = kingdomSpec;
      this.dom.rankChartKingdomEntryInput.value = "";
      this.dom.rankChartKingdomEntryInput.removeAttribute("aria-invalid");
      this.renderRankChartKingdomToggles(parseRankChartKingdomSelection(kingdomSpec));
      const powers = parsePowerRangeInput(powerSpec) || [];
      this.renderRankChartPowerOptions(powers);
      if (powerSpec && kingdomSpec) this.handleRenderRankChart();
      else this.updateRankChartActionButtonsDisabledState();
    }

    readRankChartUrlParams() {
      const search = new URLSearchParams(window.location.search || "");
      const chartType = search.get("tab");
      const sort = search.get("sort");
      const view = {
        chartType: ["bar", "line", "heatmap-h", "heatmap-v"].includes(chartType) ? chartType : "bar",
        sort: ["kingdom-asc", "kingdom-desc", "total-desc", "total-asc", "average-desc", "average-asc"].includes(sort) ? sort : "kingdom-asc",
      };
      const queryPower = search.get("power") || search.get("powers") || "";
      const queryKingdom = search.get("kingdom") || search.get("kingdoms") || "";
      if (queryPower || queryKingdom) {
        return {
          ...view,
          powerSpec: queryPower.trim(),
          kingdomSpec: queryKingdom.trim(),
        };
      }

      const path = String(window.location.pathname || "");
      const match = path.match(/^\/ranking(?:\/([^/]+)(?:\/([^/]+))?)?\/?$/);
      if (!match) return { ...view, powerSpec: "", kingdomSpec: "" };
      return {
        ...view,
        powerSpec: match[1] ? decodeURIComponent(match[1]).trim() : "",
        kingdomSpec: match[2] ? decodeURIComponent(match[2]).trim() : "",
      };
    }

    getSelectedOcrFiles() {
      return this.dom.ocrImageInput.files ? [...this.dom.ocrImageInput.files] : [];
    }

    renderOcrProgress(message, mode, context = {}) {
      if (!message || typeof message !== "object") return;

      const status = String(message.status || "");
      const progress = Number(message.progress);
      const percent = Number.isFinite(progress) ? ` ${Math.round(progress * 100)}%` : "";

      if (mode === "download") {
        this.setOcrStatus(
          this.t("ocrPreparingProgress", {
            status: status || this.t("ocrProgressDefaultDownload"),
            percent,
          })
        );
        return;
      }

      if (mode === "recognize") {
        const prefix =
          Number.isFinite(context.current) && Number.isFinite(context.total)
            ? `(${context.current}/${context.total}${context.fileName ? `: ${context.fileName}` : ""}) `
            : "";
        this.setOcrStatus(
          this.t("ocrProcessingProgress", {
            prefix,
            status: status || this.t("ocrProgressDefaultProcessing"),
            percent,
          })
        );
      }
    }

    extractKingdomCandidates(text, previousCandidate = null) {
      const matches = this.extractKingdomCandidateTokens(text);
      const values = [];
      let priorValue = Number.isFinite(previousCandidate) ? previousCandidate : null;
      for (let index = 0; index < matches.length; index += 1) {
        const token = matches[index];
        const nextHint = this.findNextKingdomCandidateHint(matches, index + 1);
        const value = this.normalizeKingdomCandidate(token, priorValue, nextHint);
        if (!Number.isFinite(value)) continue;
        values.push(value);
        priorValue = value;
      }

      return [...new Set(values)];
    }

    extractKingdomCandidateTokens(text) {
      const digitRuns = String(text || "").match(/\d{4,}/g) || [];
      const tokens = [];

      for (const run of digitRuns) {
        if (run.length === 4 || run.length === 5) {
          tokens.push(run);
          continue;
        }

        if (run.length % 4 === 0) {
          for (let offset = 0; offset < run.length; offset += 4) {
            tokens.push(run.slice(offset, offset + 4));
          }
        }
      }

      return tokens;
    }

    normalizeKingdomCandidate(token, previousCandidate = null, nextCandidateHint = null) {
      const text = String(token || "");
      if (!/^\d{4,5}$/.test(text)) return null;

      if (text.length === 4) {
        const value = Number(text);
        return this.isValidKingdomCandidate(value) ? value : null;
      }

      const frontValue = Number(text.slice(0, 4));
      const backValue = Number(text.slice(-4));
      const validFront = this.isValidKingdomCandidate(frontValue);
      const validBack = this.isValidKingdomCandidate(backValue);

      if (!validFront && !validBack) return null;
      if (!validFront) return backValue;
      if (!validBack) return frontValue;
      if (Number.isFinite(previousCandidate) && Number.isFinite(nextCandidateHint)) {
        const frontScore =
          Math.abs(frontValue - previousCandidate) + Math.abs(frontValue - nextCandidateHint);
        const backScore =
          Math.abs(backValue - previousCandidate) + Math.abs(backValue - nextCandidateHint);
        return frontScore <= backScore ? frontValue : backValue;
      }
      if (Number.isFinite(previousCandidate)) {
        const frontDistance = Math.abs(frontValue - previousCandidate);
        const backDistance = Math.abs(backValue - previousCandidate);
        return frontDistance <= backDistance ? frontValue : backValue;
      }
      if (Number.isFinite(nextCandidateHint)) {
        const frontDistance = Math.abs(frontValue - nextCandidateHint);
        const backDistance = Math.abs(backValue - nextCandidateHint);
        return frontDistance <= backDistance ? frontValue : backValue;
      }

      return backValue;
    }

    findNextKingdomCandidateHint(tokens, startIndex) {
      for (let index = startIndex; index < tokens.length; index += 1) {
        const hint = this.normalizeKingdomCandidate(tokens[index], null, null);
        if (Number.isFinite(hint)) return hint;
      }

      return null;
    }

    isValidKingdomCandidate(value) {
      return (
        Number.isFinite(value) &&
        value >= this.config.ocr.candidateMin &&
        value <= 9999
      );
    }

    setOcrStatus(text, isError = false) {
      this.dom.ocrStatusBody.textContent = text;
      this.dom.ocrStatus.className = isError
        ? "message is-danger is-light status-box mt-4"
        : "message is-light status-box mt-4";
    }

    updateOcrControls() {
      const hasFile = this.getSelectedOcrFiles().length > 0;
      this.dom.ocrPrepareButton.disabled = this.state.ocrPreparing || this.state.ocrRunning || this.state.ocrReady;
      this.dom.ocrImageInput.disabled = this.state.ocrPreparing || this.state.ocrRunning;
      this.dom.ocrRunButton.disabled =
        this.state.ocrPreparing || this.state.ocrRunning || !this.state.ocrReady || !hasFile;
      this.dom.ocrApplyButton.disabled = this.state.ocrRunning || this.state.ocrCandidateKingdoms.length === 0;
    }

    renderSavedKingdomLists(selectedName = "") {
      const items = this.savedKingdomLists.readAll();
      this.dom.savedKingdomListSelect.innerHTML = "";

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = this.t("savedListPlaceholder");
      this.dom.savedKingdomListSelect.appendChild(placeholder);

      for (const item of items) {
        const option = document.createElement("option");
        option.value = item.name;
        option.textContent = item.name;
        this.dom.savedKingdomListSelect.appendChild(option);
      }

      this.dom.savedKingdomListSelect.value = selectedName && items.some((item) => item.name === selectedName)
        ? selectedName
        : "";
    }

    handleFetch(forceRefresh) {
      return this.handleBatchFetch(parsePowerRangeInput(this.dom.powerSelect.value) || [], forceRefresh);
    }

    resumeFetch() {
      const batch = this.pendingFetch;
      if (!batch) return;
      if (!batch.refresh) {
        this.dom.powerSelect.value = batch.input;
        this.savePowerInput();
      }
      return this.handleBatchFetch(batch.powers, true, { refresh: batch.refresh, resume: batch });
    }

    async handleBatchFetch(requested, forceRefresh, { refresh = false, resume = null } = {}) {
      if (this.state.activeBlock || this.state.blockBusy || this.state.busy ||
          this.state.exportingImage || this.state.exportingRankChartsImage) return;
      const powers = [...new Set(requested)].sort((a, b) => a - b);
      const count = powers.length;
      const report = (text, error = false) => refresh
        ? this.setCacheRefreshStatus(text, error)
        : this.setStatus(text, error);
      if (!count || count > this.config.maxFetchPowers || powers.some((p) => !Number.isSafeInteger(p) || p < 1)) {
        report(this.t("fetchLimit", { limit: this.config.maxFetchPowers }), true);
        return;
      }

      const controller = new AbortController();
      const { signal } = controller;
      const cache = this.cacheStore;
      const token = this.state.blockLoadToken;
      const started = Date.parse(resume?.snapshots[0]?.requestedAt);
      const batch = Number.isFinite(started) && Date.now() - started < this.config.maxSnapshotSpanMs
        ? resume
        : { powers, refresh, snapshots: [], input: this.dom.powerSelect.value,
            batchId: Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-") };
      this.pendingFetch = null;
      this.fetchController = controller;
      this.state.dataLoadError = "";
      this.setBusy(true);
      let snapshots;
      let reuse = false;
      try {
        const store = cache.readStore();
        const previous = powers.map((power) => cache.readByPower(power, store));
        reuse = !forceRefresh && previous.every((item, i) => item?.kingdomList?.length &&
          cache.isAvailable(item, this.api.buildRequestPlan(powers[i]))) && cache.isCoherentBatch(previous);
        if (reuse) {
          snapshots = previous;
        } else {
          this.dom.cancelFetchButton.hidden = false;
          await this.api.collect(batch, previous, signal, (power, index, attempt) => {
            const key = attempt ? "fetchRetrying" : refresh ? "rankChartRefreshLoading" : "batchFetchProgress";
            report(this.t(key, { power: formatPowerLabel(power), index: index + 1, count, attempt }));
          });
          signal.throwIfAborted();
          // Only the completed batch is visible to charts, table and block saves.
          this.dom.cancelFetchButton.hidden = true;
          if (!await cache.writeBatch(batch.snapshots)) throw new Error(this.t("fetchSaveFailed"));
          snapshots = batch.snapshots;
        }
      } catch (error) {
        if (token !== this.state.blockLoadToken) return;
        this.pendingFetch = batch;
        const message = signal.aborted ? this.t("fetchCancelled") : this.buildFetchErrorMessage(error);
        if (!refresh) this.state.dataLoadError = message;
        report(message, true);
        return;
      } finally {
        this.dom.cancelFetchButton.hidden = true;
        this.fetchController = null;
        this.setBusy(false);
      }
      if (token !== this.state.blockLoadToken) return;

      this.refreshPowerOptions();
      if (refresh) {
        const current = snapshots.find((snapshot) => snapshot.requestPlan.power === this.state.currentDataPower);
        if (current) {
          this.state.kingdomList = this.filter.normalizeList(current.kingdomList);
          this.render(current.requestPlan.power, current.requestPlan);
          this.setCacheInfo(this.t("cacheFromApi", { date: this.formatDateTime(current.requestedAt) }));
        }
        this.setCacheRefreshStatus(this.t("rankChartRefreshDone", { count }));
      } else {
        const latest = snapshots.reduce((a, b) => cache.cacheTimestamp(a) > cache.cacheTimestamp(b) ? a : b);
        this.applyCacheResult(latest, latest.requestPlan.power, latest.requestPlan, { preservePowerInput: count > 1 });
        const date = this.formatDateTime(latest.requestedAt);
        if (!reuse) this.setCacheInfo(this.t("cacheFromApi", { date }));
        this.setStatus(this.t(reuse ? "cacheUsed" : count > 1 ? "batchFetchDone" : "fetchedLatest", {
          date, count, from: formatPowerLabel(powers[0]), to: formatPowerLabel(powers[count - 1]),
        }));
        if (count > 1) this.dom.rankChartPowerRangeInput.value =
          `${formatPowerInputValue(powers[0])}-${formatPowerInputValue(powers[count - 1])}`;
        this.dom.rankChartCacheOptions.open = false;
      }
      const selected = [...this.dom.rankChartPowerList.selectedOptions].map((option) => Number(option.value));
      this.renderRankChartPowerOptions(selected);
      if (!this.dom.rankChartPage.hidden) this.handleRenderRankChart({ preview: true });
      else if (!refresh) this.updateSearchSelectionUrl({ powerSpec: this.dom.rankChartPowerRangeInput.value });
    }

    handleFilterInput() {
      this.state.currentPage = 1;
      this.rerender();
    }

    handlePageSizeChange() {
      this.syncFiltersFromUI();
      this.state.currentPage = 1;
      this.rerender();
    }

    handleStatusFilterPluginChange() {
      if (this.state.syncingStatusFilterUi) return;
      this.state.currentPage = 1;
      this.rerender();
    }

    handleSortChange(key) {
      if (!key) return;

      if (this.state.sort.key !== key) {
        this.state.sort = { key, direction: "asc" };
      } else if (this.state.sort.direction === "asc") {
        this.state.sort = { key, direction: "desc" };
      } else {
        this.state.sort = { key: null, direction: "asc" };
      }

      this.state.currentPage = 1;
      this.rerender();
    }

    movePage(direction) {
      this.state.currentPage += direction;
      this.rerender();
    }

    async handleExportTableImage() {
      if (this.state.exportingImage) return;
      if (this.dom.resultTable.hidden || this.dom.resultBody.children.length === 0) {
        this.setStatus(this.t("exportImageNoRows"), true);
        return;
      }
      if (typeof window.html2canvas !== "function") {
        this.setStatus(this.t("exportImageLibraryMissing"), true);
        return;
      }

      this.state.exportingImage = true;
      this.updateExportButtonDisabledState();
      this.setStatus(this.t("exportImagePreparing"));

      const container = this.createExportContainer();
      document.body.appendChild(container);

      try {
        const canvas = await this.renderElementToCanvas(container);
        const blob = await this.canvasToBlob(canvas);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = this.buildExportFileName();
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        this.setStatus(this.t("exportImageDone"));
      } catch (error) {
        console.error(error);
        const message = String(error && error.message ? error.message : this.t("unknownError"));
        this.setStatus(this.t("exportImageFailed", { message }), true);
      } finally {
        container.remove();
        this.state.exportingImage = false;
        this.updateExportButtonDisabledState();
        if (this.state.pendingPageSync) this.syncPageFromUrl();
      }
    }

    createExportContainer() {
      const rows = this.getExportRows();
      const useSplitLayout = rows.length >= 20;
      const palette = this.getExportPalette();
      const wrapper = document.createElement("div");
      wrapper.style.position = "fixed";
      wrapper.style.left = "-100000px";
      wrapper.style.top = "0";
      wrapper.style.width = `${useSplitLayout
        ? this.config.imageExport.tableSplitWidth
        : this.config.imageExport.tableSingleWidth}px`;
      wrapper.style.padding = "32px";
      wrapper.style.background = `linear-gradient(135deg, ${palette.background} 0%, ${palette.backgroundAccent} 100%)`;
      wrapper.style.border = `1px solid ${palette.border}`;
      wrapper.style.borderRadius = "28px";
      wrapper.style.boxSizing = "border-box";
      wrapper.style.fontFamily = window.getComputedStyle(document.body).fontFamily;
      wrapper.style.color = palette.text;
      wrapper.style.boxShadow = "0 28px 60px rgba(15, 23, 42, 0.18)";
      wrapper.style.overflow = "hidden";

      const hero = document.createElement("div");
      hero.style.display = "flex";
      hero.style.alignItems = "flex-start";
      hero.style.justifyContent = "space-between";
      hero.style.gap = "18px";
      hero.style.marginBottom = "24px";
      hero.style.padding = "24px 26px";
      hero.style.border = `1px solid ${palette.border}`;
      hero.style.borderRadius = "24px";
      hero.style.background = `linear-gradient(135deg, ${palette.hero} 0%, ${palette.heroAccent} 100%)`;
      hero.style.color = palette.heroText;
      hero.style.boxShadow = "0 18px 34px rgba(15, 23, 42, 0.18)";

      const heroText = document.createElement("div");

      const eyebrow = document.createElement("div");
      eyebrow.textContent = "Migration Snapshot";
      eyebrow.style.fontSize = "11px";
      eyebrow.style.fontWeight = "700";
      eyebrow.style.letterSpacing = "0.16em";
      eyebrow.style.textTransform = "uppercase";
      eyebrow.style.opacity = "0.76";

      const heading = document.createElement("h2");
      heading.textContent = this.t("headerTitle");
      heading.style.margin = "8px 0 10px";
      heading.style.fontSize = "28px";
      heading.style.fontWeight = "800";
      heading.style.lineHeight = "1.2";

      const subHeading = document.createElement("p");
      subHeading.textContent = `${this.dom.filteredCount.textContent} | ${this.dom.pageIndicator.textContent}`;
      subHeading.style.margin = "0";
      subHeading.style.fontSize = "14px";
      subHeading.style.lineHeight = "1.65";
      subHeading.style.opacity = "0.9";

      heroText.appendChild(eyebrow);
      heroText.appendChild(heading);
      heroText.appendChild(subHeading);

      const chips = this.buildExportSummaryChips(rows, palette);

      hero.appendChild(heroText);
      hero.appendChild(chips);

      const tableLayout = this.buildExportTableLayout(rows, palette, useSplitLayout);

      this.appendKingdomBlockExportSource(wrapper);
      wrapper.appendChild(hero);
      wrapper.appendChild(tableLayout);
      return wrapper;
    }

    renderElementToCanvas(element) {
      return window.html2canvas(element, {
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false,
        scale: this.config.imageExport.captureScale,
      });
    }

    getExportRows() {
      return [...this.dom.resultBody.querySelectorAll("tr")].map((row) =>
        [...row.querySelectorAll("td, th")].map((cell) => String(cell.textContent || "").replace(/\s+/g, " ").trim())
      );
    }

    getExportPalette() {
      const styles = window.getComputedStyle(document.documentElement);
      return {
        background: styles.getPropertyValue("--surface-2").trim() || "#f6f9fc",
        backgroundAccent: styles.getPropertyValue("--page-bg").trim() || "#eef4fb",
        border: styles.getPropertyValue("--border").trim() || "#d8dee8",
        text: styles.getPropertyValue("--text").trim() || "#1f2937",
        muted: styles.getPropertyValue("--muted").trim() || "#4b5563",
        strong: styles.getPropertyValue("--strong").trim() || "#163b67",
        tableHead: styles.getPropertyValue("--table-head").trim() || "#eef5fc",
        tableRow: styles.getPropertyValue("--table-row").trim() || "#ffffff",
        tableStripe: styles.getPropertyValue("--table-stripe").trim() || "#f4f8fd",
        indicatorBg: styles.getPropertyValue("--indicator-bg").trim() || "#edf5ff",
        indicatorText: styles.getPropertyValue("--indicator-text").trim() || "#1b4f85",
        hero: styles.getPropertyValue("--hero-base").trim() || "#183153",
        heroAccent: styles.getPropertyValue("--hero-accent").trim() || "#2f6ea5",
        heroText: styles.getPropertyValue("--hero-text").trim() || "#f7fbff",
      };
    }

    buildExportSummaryChips(rows, palette) {
      const wrap = document.createElement("div");
      wrap.style.display = "grid";
      wrap.style.gridTemplateColumns = "repeat(2, minmax(140px, 1fr))";
      wrap.style.gap = "10px";
      wrap.style.minWidth = "320px";

      const chips = [
        { label: "Rows", value: String(rows.length) },
        { label: "Layout", value: rows.length >= 20 ? "Split View" : "Single View" },
        { label: "Power", value: this.getExportPowerLabel() },
        { label: "Page", value: this.dom.pageIndicator.textContent || "-" },
        { label: "Exported", value: this.formatExportTimestamp() },
      ];

      for (const chip of chips) {
        const item = document.createElement("div");
        item.style.padding = "12px 14px";
        item.style.borderRadius = "18px";
        item.style.background = "rgba(255, 255, 255, 0.14)";
        item.style.border = "1px solid rgba(255, 255, 255, 0.18)";
        item.style.backdropFilter = "blur(10px)";

        const label = document.createElement("div");
        label.textContent = chip.label;
        label.style.fontSize = "10px";
        label.style.fontWeight = "700";
        label.style.letterSpacing = "0.12em";
        label.style.textTransform = "uppercase";
        label.style.opacity = "0.72";

        const value = document.createElement("div");
        value.textContent = chip.value;
        value.style.marginTop = "6px";
        value.style.fontSize = "15px";
        value.style.fontWeight = "700";

        item.appendChild(label);
        item.appendChild(value);
        wrap.appendChild(item);
      }

      return wrap;
    }

    buildExportTableLayout(rows, palette, useSplitLayout) {
      if (!useSplitLayout) {
        const single = document.createElement("div");
        single.appendChild(this.buildExportTableCard(rows, 1, palette, false));
        return single;
      }

      const grid = document.createElement("div");
      grid.style.display = "grid";
      grid.style.gridTemplateColumns = "repeat(2, minmax(0, 1fr))";
      grid.style.gap = "22px";
      grid.style.alignItems = "start";

      const splitIndex = Math.ceil(rows.length / 2);
      const leftRows = rows.slice(0, splitIndex);
      const rightRows = rows.slice(splitIndex);

      grid.appendChild(this.buildExportTableCard(leftRows, 1, palette, true));
      grid.appendChild(this.buildExportTableCard(rightRows, splitIndex + 1, palette, true));
      return grid;
    }

    buildExportTableCard(rows, startNumber, palette, isSplitLayout) {
      const card = document.createElement("section");
      card.style.padding = "18px";
      card.style.borderRadius = "24px";
      card.style.border = `1px solid ${palette.border}`;
      card.style.background = "rgba(255, 255, 255, 0.86)";
      card.style.boxShadow = "0 18px 38px rgba(15, 23, 42, 0.08)";

      const badge = document.createElement("div");
      badge.textContent = isSplitLayout
        ? `${startNumber}-${startNumber + rows.length - 1} items`
        : `${rows.length} items`;
      badge.style.display = "inline-flex";
      badge.style.alignItems = "center";
      badge.style.padding = "7px 12px";
      badge.style.borderRadius = "999px";
      badge.style.background = palette.indicatorBg;
      badge.style.color = palette.indicatorText;
      badge.style.fontSize = "12px";
      badge.style.fontWeight = "700";
      badge.style.marginBottom = "14px";

      card.appendChild(badge);
      card.appendChild(this.buildExportTable(rows, palette, startNumber));
      return card;
    }

    buildExportTable(rows, palette, startNumber = 1) {
      const sourceTable = this.dom.resultTable.querySelector("table");
      const table = document.createElement("table");
      table.style.width = "100%";
      table.style.borderCollapse = "collapse";
      table.style.tableLayout = "fixed";
      table.style.fontSize = "14px";
      table.style.border = `1px solid ${palette.border}`;
      table.style.background = palette.tableRow;
      table.style.borderRadius = "18px";
      table.style.overflow = "hidden";

      const thead = document.createElement("thead");
      const headerRow = document.createElement("tr");
      const headerCells = sourceTable ? [...sourceTable.querySelectorAll("thead th")] : [];

      const indexHeadCell = document.createElement("th");
      indexHeadCell.textContent = "#";
      indexHeadCell.style.padding = "11px 10px";
      indexHeadCell.style.border = `1px solid ${palette.border}`;
      indexHeadCell.style.background = palette.tableHead;
      indexHeadCell.style.color = palette.strong;
      indexHeadCell.style.textAlign = "center";
      indexHeadCell.style.fontWeight = "800";
      indexHeadCell.style.width = "56px";
      headerRow.appendChild(indexHeadCell);

      for (const th of headerCells) {
        const headCell = document.createElement("th");
        headCell.textContent = String(th.textContent || "").replace(/\s+/g, " ").trim();
        headCell.style.padding = "11px 12px";
        headCell.style.border = `1px solid ${palette.border}`;
        headCell.style.background = palette.tableHead;
        headCell.style.color = palette.strong;
        headCell.style.textAlign = "left";
        headCell.style.fontWeight = "800";
        headerRow.appendChild(headCell);
      }
      thead.appendChild(headerRow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
        const tr = document.createElement("tr");
        const numberCell = document.createElement("td");
        numberCell.textContent = String(startNumber + rowIndex);
        numberCell.style.padding = "10px";
        numberCell.style.border = `1px solid ${palette.border}`;
        numberCell.style.background = rowIndex % 2 === 1 ? palette.tableStripe : palette.tableRow;
        numberCell.style.color = palette.indicatorText;
        numberCell.style.textAlign = "center";
        numberCell.style.fontWeight = "700";
        tr.appendChild(numberCell);

        for (const value of rows[rowIndex]) {
          const cell = document.createElement("td");
          cell.textContent = value;
          cell.style.padding = "10px 12px";
          cell.style.border = `1px solid ${palette.border}`;
          cell.style.color = palette.text;
          cell.style.background = rowIndex % 2 === 1 ? palette.tableStripe : palette.tableRow;
          cell.style.textAlign = "left";
          cell.style.fontWeight = "500";
          tr.appendChild(cell);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      return table;
    }

    getExportPowerLabel() {
      const fromState = Number(this.state.currentDataPower);
      if (Number.isFinite(fromState) && fromState > 0) {
        return formatPowerLabel(fromState);
      }

      const fromInput = parsePowerInput(this.dom.powerSelect.value);
      if (Number.isFinite(fromInput) && fromInput > 0) {
        return formatPowerLabel(fromInput);
      }

      return "-";
    }

    formatExportTimestamp() {
      const currentLanguage = this.i18n.currentLanguage();
      const locale = currentLanguage === "en" ? "en-US" : currentLanguage;
      return new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
    }

    canvasToBlob(canvas) {
      return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
            return;
          }
          reject(new Error("Canvas toBlob failed"));
        }, "image/png");
      });
    }

    buildExportFileName() {
      const now = new Date();
      const yyyy = String(now.getFullYear()).padStart(4, "0");
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      const dd = String(now.getDate()).padStart(2, "0");
      const hh = String(now.getHours()).padStart(2, "0");
      const mi = String(now.getMinutes()).padStart(2, "0");
      const ss = String(now.getSeconds()).padStart(2, "0");
      return `migration-table-${yyyy}${mm}${dd}-${hh}${mi}${ss}.png`;
    }

    resetFilters(options = {}) {
      const kingdomSelection = options.preserveKingdomSelection ? this.dom.kingdomRangeListInput.value : "";
      const preservePageSize = options.preservePageSize === true;
      const shouldRerender = options.shouldRerender !== false;
      const currentPageSize = this.filter.normalizePageSize(
        this.dom.pageSizeSelect.value || this.state.filters.pageSize || this.filter.defaultPageSize()
      );

      this.state.filters = this.filter.createDefaultFilters();
      this.state.filters.pageSize = preservePageSize ? currentPageSize : this.filter.defaultPageSize();
      this.state.filters.kingdomRangeList = kingdomSelection;
      this.state.currentPage = 1;
      this.applyFiltersToUI();

      if (shouldRerender) this.rerender();
    }

    handlePowerChange() {
      this.savePowerInput();
      const range = parsePowerRangeInput(this.dom.powerSelect.value);
      if (range?.length > 1) {
        this.updateSearchSelectionUrl({ powerSpec: this.dom.powerSelect.value.trim() });
        return;
      }
      const power = this.readPowerFromInput();
      if (!Number.isFinite(power)) return;
      const requestPlan = this.api.buildRequestPlan(power);
      const cache = this.cacheStore.readByPower(power);
      if (this.cacheStore.isAvailable(cache, requestPlan)) {
        this.applyCacheResult(cache, power, requestPlan);
        return;
      }

      this.state.kingdomList = [];
      this.state.filteredList = [];
      this.state.currentPage = 1;
      this.resetFilters({ preservePageSize: true, shouldRerender: false });
      this.hideResults();
      this.setStatus(this.t("noPowerCache"));
      this.setCacheInfo(this.t("cacheUnused"));
    }

    handlePowerCandidateSelect() {
      const value = String(this.dom.powerCandidateSelect.value || "").trim();
      if (!value) return;
      this.dom.powerSelect.value = value;
      this.savePowerInput();
      this.dom.powerCandidateSelect.value = "";
      this.handlePowerChange();
    }

    restoreFromCacheOnLoad() {
      const store = this.cacheStore.readStore();
      let entries = Object.values(store.items || {}).filter((entry) => entry && entry.requestedAt);
      const legacy = this.cacheStore.readLegacyCookie();
      if (entries.length === 0 && legacy && legacy.requestedAt) entries.push(legacy);
      const savedPower = this.state.activeBlock ? null : this.readSavedPowerInput();
      if (savedPower !== null) {
        const selectedPowers = new Set(parsePowerRangeInput(savedPower) || []);
        entries = entries.filter((entry) => selectedPowers.has(Number(entry.requestPlan?.power)));
      }
      if (entries.length === 0) return;

      entries.sort((a, b) => this.cacheStore.cacheTimestamp(b) - this.cacheStore.cacheTimestamp(a));
      const latest = entries.find((entry) => {
        const power = Number(entry.requestPlan?.power);
        return Number.isSafeInteger(power) && power > 0 && this.cacheStore.isAvailable(entry, this.api.buildRequestPlan(power));
      });
      if (!latest) return;
      const power = Number(latest.requestPlan.power);

      if (savedPower === null && !this.state.activeBlock) {
        this.dom.powerSelect.value = formatPowerInputValue(power);
        this.savePowerInput();
      }
      const requestPlan = this.api.buildRequestPlan(power);
      this.applyCacheResult(latest, power, requestPlan, { preservePowerInput: savedPower !== null || Boolean(this.state.activeBlock) });
    }

    rerender() {
      if (this.state.kingdomList.length === 0) return;
      // The displayed snapshot survives edits and failed refreshes. A comma
      // in a power list must not be interpreted as a thousands separator.
      const power = this.state.currentDataPower;
      if (!Number.isFinite(power)) return;
      this.render(power, this.api.buildRequestPlan(power));
    }

    render(power, requestPlan) {
      if (this.state.kingdomList.length === 0) {
        this.hideResults();
        this.setStatus(this.t("noDisplayData"), true);
        return;
      }

      this.state.currentDataPower = power;
      this.syncFiltersFromUI();
      const filteredRows = this.filter.apply(this.state.kingdomList, this.state.filters);
      this.state.filteredList = this.sortRows(filteredRows);

      const pageSize = this.state.filters.pageSize;
      const totalPages = Math.max(1, Math.ceil(this.state.filteredList.length / pageSize));
      this.state.currentPage = this.clamp(this.state.currentPage, 1, totalPages);
      const pageRows = this.filter.paginate(this.state.filteredList, this.state.currentPage, pageSize);

      this.state.dataLoadError = "";
      this.dom.kingdomResultsCard.hidden = false;
      this.dom.filterPanel.hidden = false;
      this.updateKingdomDataState();
      this.dom.resultMeta.hidden = false;
      this.dom.cacheInfo.hidden = false;

      this.renderSortState();
      this.renderTable(pageRows);
      this.renderPager(totalPages, pageSize);

      const hasRows = pageRows.length > 0;
      this.dom.emptyState.hidden = hasRows;
      this.dom.resultTable.hidden = !hasRows;
      this.updateExportButtonDisabledState();
    }

    renderTable(rows) {
      this.dom.resultBody.innerHTML = "";
      for (const row of rows) {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${row.kingdomId.toLocaleString()}</td>
          <td>${row.num.toLocaleString()}</td>
          <td>${this.escapeHtml(this.filter.statusLabel(row.status))}</td>
          <td>${row.rank.toLocaleString()}</td>
        `;
        this.dom.resultBody.appendChild(tr);
      }
    }

    renderSortState() {
      for (const button of this.dom.sortButtons) {
        const key = button.dataset.sortKey || "";
        const th = button.closest("th");
        const indicator = button.querySelector(".sort-indicator");
        const labelNode = button.querySelector("span:not(.sort-indicator)");
        const isActive = this.state.sort.key === key;
        const isDesc = isActive && this.state.sort.direction === "desc";

        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-label", this.t("sortAriaLabel", {
          label: (labelNode ? labelNode.textContent : button.textContent).replace(/\s+/g, " ").trim(),
        }));

        if (indicator) {
          indicator.textContent = isActive ? (isDesc ? "▼" : "▲") : "-";
        }

        if (th) {
          th.setAttribute("aria-sort", isActive ? (isDesc ? "descending" : "ascending") : "none");
        }
      }
    }

    sortRows(rows) {
      const { key, direction } = this.state.sort;
      if (!key) return rows;

      const multiplier = direction === "desc" ? -1 : 1;
      return [...rows].sort((a, b) => {
        const left = this.readSortValue(a, key);
        const right = this.readSortValue(b, key);
        if (left < right) return -1 * multiplier;
        if (left > right) return 1 * multiplier;
        return a.kingdomId - b.kingdomId;
      });
    }

    readSortValue(row, key) {
      switch (key) {
        case "kingdomId":
          return row.kingdomId;
        case "num":
          return row.num;
        case "status":
          return row.status;
        case "rank":
          return row.rank;
        default:
          return row.kingdomId;
      }
    }

    renderPager(totalPages, pageSize) {
      const fetchedCount = this.state.kingdomList.length;
      const totalCount = this.state.filteredList.length;
      const from = totalCount === 0 ? 0 : (this.state.currentPage - 1) * pageSize + 1;
      const to = totalCount === 0 ? 0 : Math.min(this.state.currentPage * pageSize, totalCount);

      this.dom.filteredCount.textContent = this.t("resultSummary", {
        fetched: fetchedCount.toLocaleString(),
        filtered: totalCount.toLocaleString(),
        from: from.toLocaleString(),
        to: to.toLocaleString(),
      });
      this.dom.pageIndicator.textContent = `${this.state.currentPage} / ${totalPages}`;
      this.dom.prevPageButton.disabled = this.state.currentPage <= 1 || totalCount === 0;
      this.dom.nextPageButton.disabled = this.state.currentPage >= totalPages || totalCount === 0;
    }

    hideResults() {
      this.dom.kingdomResultsCard.hidden = true;
      this.dom.filterPanel.hidden = true;
      this.dom.resultMeta.hidden = true;
      this.dom.cacheInfo.hidden = true;
      this.dom.emptyState.hidden = true;
      this.dom.resultTable.hidden = true;
      this.state.currentDataPower = null;
      this.updateExportButtonDisabledState();
    }

    syncFiltersFromUI() {
      this.state.filters = {
        query: this.dom.searchInput.value.trim(),
        statuses: this.getSelectedStatusesFromUI(),
        kingdomRangeList: this.dom.kingdomRangeListInput.value.trim(),
        scrollMin: this.dom.scrollMinInput.value.trim(),
        scrollMax: this.dom.scrollMaxInput.value.trim(),
        pageSize: this.filter.normalizePageSize(this.dom.pageSizeSelect.value),
      };
    }

    applyFiltersToUI() {
      this.dom.searchInput.value = this.state.filters.query;
      const selectedStatuses = new Set(this.filter.normalizeStatusValues(this.state.filters.statuses));
      for (const option of this.getStatusFilterOptions()) {
        option.selected = selectedStatuses.has(Number(option.value));
      }
      this.syncStatusFilterUi();
      this.dom.pageSizeSelect.value = String(this.state.filters.pageSize);
      this.dom.kingdomRangeListInput.value = this.state.filters.kingdomRangeList;
      this.dom.scrollMinInput.value = this.state.filters.scrollMin;
      this.dom.scrollMaxInput.value = this.state.filters.scrollMax;
    }

    getStatusFilterOptions() {
      return [...this.dom.statusFilter.options];
    }

    getSelectedStatusesFromUI() {
      if (this.state.statusFilterUiReady && window.jQuery) {
        return window.jQuery(this.dom.statusFilter)
          .multipleSelect("getSelects")
          .map((value) => Number(value))
          .filter((value) => Number.isFinite(value))
          .sort((a, b) => a - b);
      }

      return this.getStatusFilterOptions()
        .filter((option) => option.selected)
        .map((option) => Number(option.value))
        .filter((value) => Number.isFinite(value))
        .sort((a, b) => a - b);
    }

    syncStatusFilterUi() {
      if (!this.state.statusFilterUiReady || !window.jQuery) return;
      this.state.syncingStatusFilterUi = true;
      try {
        const selectedValues = this.filter.normalizeStatusValues(this.state.filters.statuses).map(String);
        window.jQuery(this.dom.statusFilter).multipleSelect("setSelects", selectedValues);
        window.jQuery(this.dom.statusFilter).multipleSelect("refresh");
      } finally {
        this.state.syncingStatusFilterUi = false;
      }
    }

    updateKingdomDataState() {
      const failed = Boolean(this.state.dataLoadError);
      this.dom.kingdomDataMessage.textContent = this.state.busy ? this.t("apiLoading") :
        this.state.dataLoadError || this.t(this.state.kingdomList.length ? "kingdomDataReady" : "kingdomDataEmpty");
      this.dom.kingdomDataState.classList.toggle("is-error", failed);
      this.dom.retryKingdomDataButton.hidden = !failed;
      this.dom.retryKingdomDataButton.disabled = Boolean(this.state.busy || this.state.blockBusy);
      this.dom.openDataSettingsButton.hidden = !failed && this.state.kingdomList.length > 0;
      this.dom.openDataSettingsButton.disabled = Boolean(this.state.busy || this.state.blockBusy);
    }

    setStatus(text, isError = false) {
      this.dom.status.hidden = false;
      this.dom.statusBody.textContent = text;
      this.dom.status.className = isError
        ? "message is-danger is-light status-box"
        : "message is-light status-box";
    }

    setCacheInfo(text) {
      this.dom.cacheInfo.textContent = text;
    }

    setBusy(isBusy) {
      this.state.busy = isBusy;
      const disabled = Boolean(isBusy || this.state.blockBusy);
      this.updateKingdomDataState();
      this.dom.languageSelect.disabled = disabled;
      this.dom.themeSelect.disabled = disabled;
      this.dom.fetchButton.disabled = disabled;
      this.dom.refetchButton.disabled = disabled;
      this.dom.powerSelect.disabled = disabled;
      this.dom.powerCandidateSelect.disabled = disabled;
      this.dom.pageSizeSelect.disabled = disabled;
      this.dom.statusFilter.disabled = disabled;
      if (this.state.statusFilterUiReady && window.jQuery) {
        window.jQuery(this.dom.statusFilter).multipleSelect(disabled ? "disable" : "enable");
      }
      this.dom.searchInput.disabled = disabled;
      this.dom.kingdomRangeListInput.disabled = disabled;
      this.dom.scrollMinInput.disabled = disabled;
      this.dom.scrollMaxInput.disabled = disabled;
      this.dom.resetFiltersButton.disabled = disabled;
      this.dom.openRankChartButton.disabled = disabled;
      this.dom.rankChartPowerList.disabled = disabled;
      this.updateCachedPowerSelectionUI();
      this.dom.rankChartPowerRangeInput.disabled = disabled;
      this.dom.rankChartKingdomInput.disabled = disabled;
      this.updateRankChartActionButtonsDisabledState(disabled);
      this.updateExportButtonDisabledState(disabled);

      if (disabled) {
        this.dom.prevPageButton.disabled = true;
        this.dom.nextPageButton.disabled = true;
        return;
      }

      const pageSize = this.state.filters.pageSize || this.filter.defaultPageSize();
      const totalPages = Math.max(1, Math.ceil((this.state.filteredList.length || 0) / pageSize));
      this.dom.prevPageButton.disabled = this.state.currentPage <= 1 || this.state.filteredList.length === 0;
      this.dom.nextPageButton.disabled =
        this.state.currentPage >= totalPages || this.state.filteredList.length === 0;
    }

    updateExportButtonDisabledState(forceDisabled = false) {
      const hasRows = !this.dom.resultTable.hidden && this.dom.resultBody.children.length > 0;
      this.dom.exportTableImageButton.disabled = forceDisabled || this.state.exportingImage || !hasRows;
      this.updateKingdomBlockUI();
    }

    formatDateTime(isoLike) {
      return this.i18n.formatDateTime(isoLike);
    }

    escapeHtml(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    buildFetchErrorMessage(error) {
      const message = String(error && error.message ? error.message : this.t("unknownError"));

      if (window.location.protocol === "file:") {
        return this.t("fileOpenFetchError", { browser: this.detectBrowserName() });
      }

      return this.t("fetchFailed", { message });
    }

    buildOcrErrorMessage(error) {
      const message = String(error && error.message ? error.message : this.t("unknownError"));
      if (window.location.protocol === "file:") {
        return this.t("fileOpenOcrError", { browser: this.detectBrowserName() });
      }
      return this.t("ocrFailed", { message });
    }

    applyCacheResult(cache, power, requestPlan, { preservePowerInput = false } = {}) {
      this.state.kingdomList = this.filter.normalizeList(cache.kingdomList);
      if (!preservePowerInput) {
        this.dom.powerSelect.value = formatPowerInputValue(power);
        this.savePowerInput();
      }
      this.resetFilters({ preservePageSize: true, preserveKingdomSelection: true, shouldRerender: false });
      this.render(power, requestPlan);
      const requestedAtText = this.formatDateTime(cache.requestedAt);
      this.setCacheInfo(this.t("cacheUsed", { date: requestedAtText }));
    }

    readPowerFromInput() {
      const parsed = parsePowerInput(this.dom.powerSelect.value);
      if (!Number.isFinite(parsed)) {
        this.setStatus(this.t("invalidPowerInput"), true);
        return null;
      }
      this.dom.powerSelect.value = formatPowerInputValue(parsed);
      this.savePowerInput();
      return parsed;
    }

    detectBrowserName() {
      const ua = navigator.userAgent;
      if (ua.includes("Firefox/")) return "Firefox";
      if (ua.includes("Edg/")) return "Edge";
      if (ua.includes("OPR/")) return "Opera";
      if (ua.includes("Chrome/")) return "Chrome";
      if (ua.includes("Safari/")) return "Safari";
      return this.t("browserGeneric");
    }
  }

  const app = new MigrationApp(CONFIG);
  app.boot();

  function formatPowerLabel(valueInMillions) {
    if (valueInMillions <= 900) {
      return `${valueInMillions.toLocaleString()} M`;
    }

    if (valueInMillions % 100 !== 0) {
      return `${valueInMillions.toLocaleString()} M`;
    }

    return `${(valueInMillions / 1000).toFixed(1)} B`;
  }

  function formatPowerInputValue(valueInMillions) {
    const normalized = Number(valueInMillions);
    if (!Number.isFinite(normalized) || normalized <= 0) return "";
    if (normalized <= 900) return `${Math.round(normalized)}M`;
    if (normalized % 100 !== 0) return `${Math.round(normalized)}M`;
    return `${(normalized / 1000).toFixed(1)}B`;
  }

  function parsePowerInput(rawValue) {
    const raw = String(rawValue || "")
      .trim()
      .replaceAll(",", "")
      .replace(/\s+/g, "")
      .toUpperCase();
    if (!raw) return null;

    const match = raw.match(/^(\d+(?:\.\d+)?)([BM])?$/);
    if (!match) return null;

    const numberPart = Number(match[1]);
    const suffix = match[2] || "M";
    if (!Number.isFinite(numberPart) || numberPart <= 0) return null;

    if (suffix === "B") {
      if (match[1].includes(".") && match[1].split(".")[1].length > 1) return null;
      const power = Math.round(numberPart * 1000);
      return Number.isSafeInteger(power) ? power : null;
    }

    if (match[1].includes(".")) return null;
    return Number.isSafeInteger(numberPart) ? numberPart : null;
  }

  function parsePowerRangeInput(rawValue) {
    const text = String(rawValue || "")
      .trim()
      .replace(/[〜～–—]/g, "-");
    if (!text) return null;

    const rangeEndpoints = parsePowerRangeEndpoints(text);
    if (rangeEndpoints) {
      const [min, max] = rangeEndpoints;
      const powers = [];
      const first = Math.ceil(min / 100) * 100;
      if (!Number.isSafeInteger(first) || !Number.isSafeInteger(max) || max - first >= CONFIG.maxChartPowers * 100) return null;
      for (let value = first; value <= max; value += 100) {
        powers.push(value);
      }
      return powers;
    }

    const tokens = text.toUpperCase().split(/[,\s/]+/).filter(Boolean);
    if (!tokens.length || tokens.length > CONFIG.maxChartPowers) return null;
    const powers = [];
    for (const token of tokens) {
      const parsed = parsePowerInput(token);
      if (!Number.isFinite(parsed)) return null;
      powers.push(parsed);
    }
    return powers;
  }

  function parsePowerRangeEndpoints(rawValue) {
    const text = String(rawValue || "")
      .trim()
      .replace(/[〜～–—]/g, "-");
    const compact = text.replace(/\s+/g, "").toUpperCase();
    const rangeMatch = compact.match(/^(\d+(?:\.\d+)?)([BM]?)-(\d+(?:\.\d+)?)([BM]?)$/);
    if (!rangeMatch) return null;
    const suffix = rangeMatch[2] || rangeMatch[4] || "M";
    const start = parsePowerNumberWithSuffix(rangeMatch[1], rangeMatch[2] || suffix);
    const end = parsePowerNumberWithSuffix(rangeMatch[3], rangeMatch[4] || suffix);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) return null;
    return start < end ? [start, end] : [end, start];
  }

  function parseRankChartKingdomSelection(rawValue) {
    const tokens = String(rawValue || "").trim().split(/[,\s/]+/).filter(Boolean);
    const kingdomIds = [];
    const hidden = new Set();
    for (const token of tokens) {
      if (!/^!?\d+$/.test(token)) return { kingdomIds: [], hiddenKingdomIds: [] };
      const id = Number(token.replace(/^!/, ""));
      if (!Number.isFinite(id) || id <= 0) return { kingdomIds: [], hiddenKingdomIds: [] };
      if (!kingdomIds.includes(id)) kingdomIds.push(id);
      if (token.startsWith("!")) hidden.add(id);
    }
    return { kingdomIds, hiddenKingdomIds: kingdomIds.filter((id) => hidden.has(id)) };
  }

  function parseKingdomIdsInput(rawValue) {
    const tokens = String(rawValue || "")
      .trim()
      .split(/[,\s/]+/)
      .map((token) => token.trim())
      .filter(Boolean);
    const values = [];
    for (const token of tokens) {
      if (!/^\d+$/.test(token)) return [];
      const value = Number(token);
      if (!Number.isFinite(value) || value <= 0) return [];
      values.push(value);
    }
    return [...new Set(values)];
  }

  function parsePowerNumberWithSuffix(numberText, suffix) {
    const raw = String(numberText || "");
    const numberPart = Number(raw);
    const normalizedSuffix = String(suffix || "M").toUpperCase();
    if (!Number.isFinite(numberPart) || numberPart <= 0) return null;
    if (normalizedSuffix === "B") {
      if (raw.includes(".") && raw.split(".")[1].length > 1) return null;
      const power = Math.round(numberPart * 1000);
      return Number.isSafeInteger(power) ? power : null;
    }
    if (raw.includes(".")) return null;
    if (normalizedSuffix !== "M") return null;
    return Number.isSafeInteger(numberPart) ? numberPart : null;
  }
})();
