const CLIENT_ID = "1586026381165334602";
// View channels, send messages, embed links, attach files, read message history.
const PERMISSIONS = "117760";
export const SITE = "https://pwave.aki.sh";
export const INVITE = `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&scope=bot+applications.commands&permissions=${PERMISSIONS}`;
export const REPO = "https://github.com/AxAce67/pwave";
export const STATUS = "https://status.aki.sh/pwave";

export type Lang = "ja" | "en";

const link = (href: string, label: string) => `<a href="${href}">${label}</a>`;

export interface Content {
  title: string;
  description: string;
  h1: string;
  lead: string;
  add: string;
  source: string;
  nav: { alerts: string; speed: string; settings: string; start: string; faq: string };
  demo: { label: string; note: string; stages: string[]; app: string; edited: string; wave: string };
  alerts: { title: string; lead: string; from: string; kinds: [image: string, name: string, text: string, source: string][] };
  speed: { title: string; lead: string; marks: [seconds: string, label: string][]; unit: string; note: string; sourcesTitle: string; sources: [string, string][] };
  settings: { title: string; lead: string; alt: string; points: [string, string][] };
  start: { title: string; steps: [string, string][]; commandsTitle: string; commands: [string, string][] };
  faq: { title: string; items: [string, string][] };
  caution: { title: string; text: string };
  missing: { title: string; lead: string };
  status: {
    title: string;
    lead: string;
    loading: string;
    script: string;
    parts: [tag: string, name: string, text: string][];
    labels: Record<string, string>;
    from: string;
    today: string;
    outside: string;
  };
  footer: { about: string; page: string; bot: string; rules: string; status: string; report: string; sources: string; wave: string; terms: string; privacy: string; other: string; home: string; top: string };
}

export const content: Record<Lang, Content> = {
  ja: {
    title: "PWave｜日本の地震と津波を知らせる Discord bot",
    description: "日本の地震と津波を、地図付きで知らせる無料の Discord bot。1つの地震は1通のメッセージにまとめ、続報が届くたびに更新します。",
    h1: "地震の続報を、<br>1通のメッセージで。",
    lead: "PWave は、日本の地震と津波を地図付きで知らせる Discord bot です。速報から各地の震度まで、続報が届くたびに同じメッセージを更新します。",
    add: "Discord に追加",
    source: "ソースコード",
    nav: { alerts: "届く情報", speed: "速さと情報源", settings: "設定", start: "はじめ方", faq: "よくある質問" },
    demo: {
      label: "続報でメッセージが変わる様子",
      note: "2026年12月18日の北海道東方沖の地震（M7.2）の発表を、PWave に通して再現した表示です。",
      stages: ["緊急地震速報", "震度速報", "震源", "各地の震度"],
      app: "アプリ",
      edited: "（編集済）",
      wave: "波形は、北海道えりも町の地震計の記録です。揺れが届いた時刻は、場所によって違います。"
    },
    alerts: {
      title: "届く情報",
      lead: "どの情報にも、場所がひと目で分かる地図が付きます。下は、過去に実際に届いた情報から作った例です。",
      from: "情報源",
      kinds: [
        ["forecast", "緊急地震速報", "気象庁が警報や予報を出したときに届きます。警報には、強い揺れが予想される地域と、身を守る行動を載せます。", "気象庁（Wolfx、P2P地震情報 経由）"],
        ["stage4", "地震情報", "気象庁が震度や震源を発表したときに届きます。最大震度、規模、深さ、津波の有無が分かります。", "気象庁（P2P地震情報 経由と、直接の確認）"],
        ["tsunami", "津波", "大津波警報、津波警報、津波注意報が出たときに届きます。解除されるまで更新します。", "気象庁（P2P地震情報 経由と、直接の確認）"],
        ["shaking", "揺れの検知", "「揺れた」という報告が集まったときに届きます。未確認の情報なので、誤検知もあります。", "P2P地震情報の利用者"],
        ["overseas", "海外の地震", "気象庁が海外の大きな地震や噴火を発表したときに届きます。", "気象庁（P2P地震情報 経由と、直接の確認）"]
      ]
    },
    speed: {
      title: "気象庁の発表から、約2秒で投稿",
      lead: "地震情報が発表されてから、Discord に投稿するまでの実測です。",
      marks: [["0", "気象庁が発表"], ["1.5", "受信"], ["1.9", "Discord に投稿"], ["2.8", "地図を追加"]],
      unit: "秒",
      note: "2026年12月27日に届いた地震情報5件の中央値です。投稿までの時間は、いちばん速いもので1.4秒、遅いもので2.6秒でした。参加サーバーの数や通信の状況によって変わります。緊急地震速報の予報は、2026年12月28日の茨城県沖の地震で、発表から2.2秒で投稿しました。まだこの1件だけなので、上の中央値には含めていません。警報と津波は、まだ記録がありません。",
      sourcesTitle: "情報源",
      sources: [
        [link("https://www.jma.go.jp/bosai/map.html#contents=earthquake_map", "気象庁"), "地震情報、津波、緊急地震速報の発表元です。PWave は気象庁のデータも1分ごとに直接確認するので、P2P地震情報が止まっても、地震情報と津波の情報は続きます。"],
        [link("https://www.p2pquake.net/", "P2P地震情報"), "気象庁の発表と、利用者から集まった揺れの報告を中継しています。常につないでおき、届いたらすぐ通知します。"],
        [link("https://wolfx.jp/", "Wolfx Project"), "気象庁の緊急地震速報を中継しています。PWave が予報を受け取るのは、ここからだけです。"]
      ]
    },
    settings: {
      title: "必要な通知だけを選べます",
      lead: "設定は Discord の中で完結します。<code>/quake settings</code> を開いて、メニューとボタンで選ぶだけです。",
      alt: "Discord に表示された PWave の設定画面。通知先、震度、地域を選ぶメニューと、種類ごとの切り替えボタンが並ぶ",
      points: [
        ["震度", "「震度3以上」のように、通知する強さを決められます。"],
        ["地域", "都道府県を選ぶと、そこに関係する情報だけが届きます。"],
        ["メンション", "決めた震度に達したときだけ、ロールに知らせます。"],
        ["言語", "日本語と英語から選べます。"]
      ]
    },
    start: {
      title: "はじめ方",
      steps: [
        ["bot を追加する", `${link(INVITE, "追加のページ")}を開いて、サーバーを選びます。`],
        ["<code>/quake setup</code>", "知らせてほしいチャンネルで実行します。これで通知が始まります。"],
        ["<code>/quake test</code>", "テスト通知を送って、届くことを確かめます。"]
      ],
      commandsTitle: "そのほかのコマンド",
      commands: [
        ["/quake settings", "震度や地域などを変える"],
        ["/quake latest", "最近の地震を地図で見る"],
        ["/quake status", "今の設定を見る"],
        ["/quake disable", "通知を止める"],
        ["/quake help", "使い方を見る"]
      ]
    },
    faq: {
      title: "よくある質問",
      items: [
        ["料金はかかりますか？", "無料です。有料の機能もありません。"],
        ["自分のサーバーで動かせますか？", `動かせます。ソースコードは MIT ライセンスで公開しています。手順は ${link(REPO + "#自分で動かす", "README")} にあります。`],
        ["揺れる前に届きますか？", "約束はできません。緊急地震速報は、震源に近い場所では揺れに間に合わないことがあります。Discord を通すぶん、遅れることもあります。スマートフォンの緊急速報は、必ずオンのままにしてください。"],
        ["どんな権限が必要ですか？", "「チャンネルを見る」「メッセージを送信」「埋め込みリンク」「ファイルを添付」「メッセージ履歴を読む」の5つです。管理者権限は使いません。サーバーの会話の内容は受け取りません。"],
        ["チャンネルが通知で埋まりませんか？", "1つの地震につき1通で、続報は同じメッセージを更新します。警報や取り消し、あとから震度4以上と分かった地震など、見逃すと困るものは、そのメッセージへの返信でも知らせます。"],
        ["通知が届かなくなったら？", "権限の変更などで送れなくなったときは、サーバーの所有者に DM で一度だけ知らせます。設定を直してから、<code>/quake test</code> で確かめてください。"]
      ]
    },
    caution: {
      title: "公式の情報も確認してください",
      text: "PWave は個人が作った非公式の bot です。情報が遅れたり、間違ったり、届かなかったりすることがあります。避難などの判断には、気象庁や自治体の情報を使ってください。"
    },
    missing: {
      title: "ページが<br>見つかりません",
      lead: "アドレスが間違っているか、ページが移動した可能性があります。"
    },
    status: {
      title: "稼働状況",
      lead: "PWave が今動いているかと、過去30日の記録です。別のサーバーから1分ごとに確認しています。",
      loading: "確認しています",
      script: "このページの表示には JavaScript が必要です。",
      parts: [
        ["pwave-bot", "bot", "Discord への接続。通知とコマンドに必要です。"],
        ["pwave-quake", "地震と津波の情報", "P2P地震情報からの受信。止まっても、気象庁から直接受け取ります。ただし、数分遅れることがあります。"],
        ["pwave-eew", "緊急地震速報の予報", "Wolfx からの受信。止まっても、警報は P2P地震情報から届きます。"],
        ["pwave-site", "サイト", "pwave.aki.sh"]
      ],
      labels: {
        up: "正常", maintenance: "メンテナンス中", degraded: "不安定", down: "停止", unknown: "不明", none: "記録なし",
        allup: "すべて正常に動いています", allmaintenance: "メンテナンス中です", alldegraded: "一部が不安定です", alldown: "一部が止まっています", allunknown: "一部の状態が分かりません",
        failed: "記録を読み込めませんでした", uptime: "稼働率", checked: "% 時点"
      },
      from: "30日前",
      today: "今日",
      outside: `このサイトが開けないときは、別のサーバーにある ${link(STATUS, "status.aki.sh")} で確認できます。`
    },
    footer: {
      about: "日本の地震と津波を知らせる Discord bot。個人が作った、非公式の bot です。",
      page: "このサイト", bot: "PWave", rules: "法的情報", status: "稼働状況", report: "お問い合わせ・不具合の報告",
      sources: "情報源", wave: "波形", terms: "利用規約", privacy: "プライバシーポリシー", other: "English", home: "トップページ", top: "ページの先頭に戻る"
    }
  },
  en: {
    title: "PWave – Earthquake and tsunami alerts for Discord",
    description: "A free Discord bot that posts earthquakes and tsunamis in Japan with maps. Each quake gets one message, updated as new reports arrive.",
    h1: "One message per quake, updated as reports arrive.",
    lead: "PWave is a Discord bot for earthquakes and tsunamis in Japan. It posts a map with the first alert, then edits the same message until the full report is in.",
    add: "Add to Discord",
    source: "Source code",
    nav: { alerts: "Alerts", speed: "Speed and sources", settings: "Settings", start: "Get started", faq: "FAQ" },
    demo: {
      label: "How the message changes as reports arrive",
      note: "Reports for the M7.2 earthquake off eastern Hokkaido on 18 December 2026, replayed through PWave.",
      stages: ["Early warning", "First intensities", "Origin", "Full report"],
      app: "APP",
      edited: "(edited)",
      wave: "The trace was recorded by a seismometer in Erimo, Hokkaido. Shaking reached each place at a different time."
    },
    alerts: {
      title: "What you receive",
      lead: "Every alert comes with a map that shows where it is. These examples are made from real past reports.",
      from: "Source",
      kinds: [
        ["forecast", "Early warnings", "Sent when the Japan Meteorological Agency (JMA) issues a warning or forecast. Warnings list the areas where strong shaking is expected and what to do.", "JMA, via Wolfx and P2PQuake"],
        ["stage4", "Earthquake reports", "Sent when JMA announces intensities or the origin. Includes maximum intensity, magnitude, depth and tsunami risk.", "JMA, via P2PQuake and checked directly"],
        ["tsunami", "Tsunami", "Sent when a major warning, warning or advisory is issued. Updated until it is lifted.", "JMA, via P2PQuake and checked directly"],
        ["shaking", "Shaking", "Sent when many people report that they felt something. Unconfirmed, so false alarms happen.", "P2PQuake users"],
        ["overseas", "Overseas", "Sent when JMA reports a large earthquake or eruption outside Japan.", "JMA, via P2PQuake and checked directly"]
      ]
    },
    speed: {
      title: "Posted about 2 seconds after JMA",
      lead: "Measured from the moment an earthquake report is announced to the moment it is on Discord.",
      marks: [["0", "JMA announces"], ["1.5", "Received"], ["1.9", "Posted"], ["2.8", "Map added"]],
      unit: "s",
      note: "Medians for the five earthquake reports received on 27 December 2026. The fastest was posted in 1.4 seconds and the slowest in 2.6. Times vary with the number of servers and network conditions. An Early Warning forecast for the earthquake off Ibaraki on 28 December 2026 was posted 2.2 seconds after it was issued. It is the only one so far, so it is not part of the medians above. There are no measurements yet for warnings or tsunamis.",
      sourcesTitle: "Sources",
      sources: [
        [link("https://www.jma.go.jp/bosai/map.html#contents=earthquake_map", "Japan Meteorological Agency"), "Issues the earthquake reports, tsunami warnings and early warnings. PWave also checks JMA directly every minute, so earthquake reports and tsunami alerts continue if P2PQuake goes down."],
        [link("https://www.p2pquake.net/", "P2PQuake"), "Relays JMA announcements and collects reports of shaking from its users. PWave stays connected and posts as soon as something arrives."],
        [link("https://wolfx.jp/", "Wolfx Project"), "Relays JMA early warnings. It is the only source PWave has for forecasts."]
      ]
    },
    settings: {
      title: "Choose what reaches your server",
      lead: "Everything is set inside Discord. Open <code>/quake settings</code> and pick from menus and buttons.",
      alt: "The PWave settings panel in Discord, with menus for channel, intensity and region and buttons for each kind of alert",
      points: [
        ["Intensity", "Set how strong a quake must be, such as intensity 3 and above."],
        ["Region", "Pick prefectures to receive only what concerns them."],
        ["Mentions", "Ping a role only when a quake reaches the intensity you set."],
        ["Language", "Switch between English and Japanese."]
      ]
    },
    start: {
      title: "Get started",
      steps: [
        ["Add the bot", `Open the ${link(INVITE, "invite page")} and choose your server.`],
        ["<code>/quake setup</code>", "Run it in the channel that should receive alerts. Alerts are now on."],
        ["<code>/quake test</code>", "Send a test alert to check that it arrives."]
      ],
      commandsTitle: "Other commands",
      commands: [
        ["/quake settings", "Change intensity, regions and more"],
        ["/quake latest", "See recent earthquakes on a map"],
        ["/quake status", "Show the current settings"],
        ["/quake disable", "Turn alerts off"],
        ["/quake help", "Show how to use the bot"]
      ]
    },
    faq: {
      title: "FAQ",
      items: [
        ["Does it cost anything?", "No. It is free, and there are no paid features."],
        ["Can I host it myself?", `Yes. The source code is available under the MIT License, with instructions in the ${link(REPO + "/blob/main/README.en.md", "README")}.`],
        ["Will alerts arrive before the shaking?", "That can't be promised. Close to the origin, an early warning may come after the shaking starts, and going through Discord can add delay. Keep the emergency alerts on your phone turned on."],
        ["Which permissions does it need?", "Five: View Channels, Send Messages, Embed Links, Attach Files and Read Message History. It does not use Administrator, and it does not receive what people write in your server."],
        ["Will it flood my channel?", "No. Each quake gets one message, and later reports edit it. Changes you shouldn't miss, such as a warning, a cancellation, or a quake that turns out to be intensity 4 or higher, are also sent as a reply."],
        ["What if alerts stop arriving?", "If PWave can no longer post, for example after a permission change, it sends the server owner one DM. After fixing it, run <code>/quake test</code>."]
      ]
    },
    caution: {
      title: "Check official sources too",
      text: "PWave is an unofficial bot made by one person. Information may be late, wrong or missing. Rely on JMA and your local authorities when deciding whether to evacuate."
    },
    missing: {
      title: "Page not found",
      lead: "The address may be wrong, or the page may have moved."
    },
    status: {
      title: "Status",
      lead: "Whether PWave is working now, and its record for the past 30 days. It is checked every minute from a separate server.",
      loading: "Checking",
      script: "This page needs JavaScript.",
      parts: [
        ["pwave-bot", "Bot", "The connection to Discord, needed for alerts and commands."],
        ["pwave-quake", "Earthquakes and tsunamis", "Data from P2PQuake. If it stops, PWave gets the information directly from JMA, which can take a few minutes longer."],
        ["pwave-eew", "Early warning forecasts", "Data from Wolfx. If it stops, warnings still arrive through P2PQuake."],
        ["pwave-site", "Website", "pwave.aki.sh"]
      ],
      labels: {
        up: "Working", maintenance: "Maintenance", degraded: "Unstable", down: "Down", unknown: "Unknown", none: "No record",
        allup: "Everything is working", allmaintenance: "Under maintenance", alldegraded: "Some parts are unstable", alldown: "Some parts are down", allunknown: "The state of some parts is unknown",
        failed: "The records could not be loaded", uptime: "Uptime", checked: "As of %"
      },
      from: "30 days ago",
      today: "Today",
      outside: `If this website does not open, see ${link(STATUS, "status.aki.sh")}, which runs on a separate server.`
    },
    footer: {
      about: "Earthquakes and tsunamis in Japan, on Discord. An unofficial bot made by one person.",
      page: "This site", bot: "PWave", rules: "Legal", status: "Status", report: "Questions and bug reports",
      sources: "Data", wave: "Waveform", terms: "Terms of Service", privacy: "Privacy Policy", other: "日本語", home: "Home", top: "Back to top"
    }
  }
};

/** A paragraph, a list, or a table whose first row is the header. */
export type Block = string | string[] | { table: string[][] };

export interface Document {
  title: string;
  updated: string;
  intro: string;
  contents: string;
  sections: [title: string, blocks: Block[]][];
}

const issues = `${REPO}/issues`;
const history = `${REPO}/commits/main/site/content.ts`;

export const documents: Record<"terms" | "privacy", Record<Lang, Document>> = {
  terms: {
    ja: {
      title: "利用規約",
      updated: "最終更新 2026年12月27日",
      intro: "Discord bot「PWave」と、このサイト（pwave.aki.sh）の利用条件です。PWave は個人が運営する非公式の bot で、情報の遅れ、誤り、不達が起こることがあります。避難などの判断には、気象庁や自治体の情報を使ってください。",
      contents: "目次",
      sections: [
        ["適用範囲と同意", [
          "この規約は、Aki（個人。以下「運営者」）が運営する PWave と、このサイトに適用します。PWave をサーバーに追加するか、コマンドを使った時点で、この規約に同意したものとします。同意できない場合は、利用しないでください。",
          "PWave を利用できるのは、Discord の利用規約が定める年齢に達している方です。未成年の方は、保護者の同意を得たうえで利用してください。",
          "公開しているソースコードを使って第三者が運営する bot には、この規約を適用しません。"
        ]],
        ["サービスの内容", [
          "PWave は、気象庁などの情報をもとに、日本の地震や津波などを Discord で知らせる bot です。料金はかかりません。",
          "気象庁、Discord、情報の提供元が運営しているものではなく、公認も受けていません。"
        ]],
        ["防災上の注意事項", [
          [
            "PWave だけに頼らないでください。避難などの判断には、気象庁や自治体の情報、テレビ、ラジオなどを使ってください。",
            "スマートフォンの緊急速報は、オンのままにしてください。PWave はその代わりにはなりません。",
            "緊急地震速報は、強い揺れに間に合わないことがあります。予想が外れることや、あとから取り消されることもあります。",
            "「揺れの検知」は、利用者の報告から推定した未確認の情報です。誤検知があります。",
            "通知が来ないことは、安全だという意味ではありません。",
            "機械の自動停止や館内放送など、人の命や設備の安全に関わる仕組みに、PWave を組み込まないでください。"
          ]
        ]],
        ["サーバー管理者の責任", [
          "PWave を追加した方は、次の点を確認してください。",
          [
            "通知先のチャンネルに、必要な権限があること。<code>/quake test</code> で、実際に届くかを確認できます。",
            "通知する震度、地域、メンションの設定が、サーバーに合っていること。",
            "サーバーのメンバーにも、上の「防災上の注意事項」を伝えること。"
          ]
        ]],
        ["禁止事項", [
          [
            "PWave の通知や画像を加工して、偽の災害情報を作ったり、広めたりすること。",
            "気象庁や公的機関の公式の発表であると誤解させる方法で利用すること。",
            "PWave の名前やアイコンを使って、PWave や運営者になりすますこと。",
            "コマンドを大量に送るなど、PWave やサーバーに過度な負荷をかけること。",
            "脆弱性を悪用したり、許可なくサーバーに侵入しようとしたりすること。",
            "法律、公序良俗、Discord の利用規約やコミュニティガイドラインに反すること。"
          ],
          "これらに該当する利用を確認したときは、予告なく、そのサーバーや利用者による PWave の利用を停止することがあります。"
        ]],
        ["権利の帰属と情報の利用", [
          "地震や津波の情報の権利は、気象庁などの提供元にあります。PWave は、気象庁の情報を加工して、文章や地図を作っています。",
          "通知や画像を共有するときは、内容を変えず、いつの情報か分かるようにしてください。元の情報を再配布したり、ほかのサービスに使ったりするときは、各提供元の利用条件に従ってください。",
          `PWave のソースコードは、${link(REPO + "/blob/main/LICENSE", "MIT ライセンス")}で公開しています。コードの利用には、そのライセンスを適用します。`
        ]],
        ["サービスの停止・変更・終了", [
          "次の場合、予告なく PWave の全部または一部を停止、変更することがあります。",
          [
            "保守を行うとき、または機器の故障や通信の障害が起きたとき。",
            "Discord や情報の提供元が停止したとき、または仕様や利用条件を変更したとき。",
            "そのほか、提供を続けることが難しくなったとき。"
          ],
          "PWave の提供を終了するときは、できるだけ事前に、このサイトでお知らせします。"
        ]],
        ["保証と責任の範囲", [
          "PWave は、現状のまま提供します。情報の正確性、速報性、継続性、特定の目的への適合性は保証しません。",
          "PWave を使ったこと、または使えなかったことで損害が出た場合、運営者に責任がないときは、賠償をしません。運営者の軽い過失によるときは、賠償の範囲を、その過失から通常生じる直接の損害に限ります。運営者の故意や重い過失によるときは、この制限を適用しません。",
          "利用者同士、または利用者と第三者との間で生じた紛争は、当事者間で解決してください。"
        ]],
        ["個人情報の取り扱い", [
          `個人情報の取り扱いは、${link("/privacy/", "プライバシーポリシー")}に定めます。`
        ]],
        ["規約の変更", [
          `サービスの内容や法律が変わったときなどに、この規約を変更することがあります。変更したときは、このページに掲載し、上の日付を更新します。利用者に大きく影響する変更は、適用を始める日と内容を、事前にこのサイトでお知らせします。過去の版は ${link(history, "GitHub の履歴")}で見られます。`
        ]],
        ["準拠法とお問い合わせ", [
          "この規約には、日本の法律を適用します。日本語版と英語版の内容が違うときは、日本語版を優先します。",
          `お問い合わせや不具合の報告は、${link(issues, "GitHub の Issues")} へお願いします。Issues は誰でも読めるので、個人情報は書かないでください。`
        ]]
      ]
    },
    en: {
      title: "Terms of Service",
      updated: "Last updated 27 December 2026",
      intro: "The terms for using the Discord bot PWave and this website (pwave.aki.sh). PWave is an unofficial bot run by an individual, and its information may be late, wrong or missing. When deciding whether to evacuate, use JMA and your local authorities.",
      contents: "Contents",
      sections: [
        ["Scope and acceptance", [
          "These terms apply to the PWave bot run by Aki, an individual (“the operator”), and to this website. By adding PWave to a server or using its commands, you agree to them. If you do not agree, please do not use PWave.",
          "You must be old enough to use Discord under its terms. If you are a minor, get your parent's or guardian's consent first.",
          "Bots that other people run from the published source code are not covered by these terms."
        ]],
        ["The service", [
          "PWave posts earthquakes, tsunamis and related information in Japan to Discord, based on data from the Japan Meteorological Agency (JMA) and others. It is free of charge.",
          "It is not run or endorsed by JMA, Discord or its data providers."
        ]],
        ["Safety notice", [
          [
            "Do not rely on PWave alone. Use JMA, your local authorities, television and radio when deciding whether to evacuate.",
            "Keep the emergency alerts on your phone turned on. PWave does not replace them.",
            "Early warnings may come after strong shaking has started. They can be wrong, and they can be cancelled.",
            "“Shaking” alerts are unconfirmed estimates based on user reports. False alarms happen.",
            "Not receiving an alert does not mean that you are safe.",
            "Do not build PWave into systems that protect lives or equipment, such as automatic shutdowns or public address systems."
          ]
        ]],
        ["Server administrators", [
          "If you add PWave to a server, please check the following.",
          [
            "PWave has the permissions it needs in the alert channel. Run <code>/quake test</code> to see whether alerts arrive.",
            "The intensity, region and mention settings suit your server.",
            "Your members know about the safety notes above."
          ]
        ]],
        ["Prohibited uses", [
          [
            "Alter PWave alerts or images to create or spread false disaster information.",
            "Use PWave in a way that makes people believe it is an official announcement from JMA or another public body.",
            "Use the PWave name or icon to impersonate PWave or the operator.",
            "Put excessive load on PWave or its servers, for example by sending large numbers of commands.",
            "Exploit vulnerabilities or try to access the servers without permission.",
            "Break the law, public order, or Discord's Terms of Service or Community Guidelines."
          ],
          "Servers or users that do any of this may lose access to PWave without notice."
        ]],
        ["Rights and use of data", [
          "Rights to earthquake and tsunami data belong to JMA and the other providers. PWave processes JMA data to make its text and maps.",
          "When you share an alert or image, do not change its content, and make clear when it was issued. To redistribute the underlying data or use it in another service, follow each provider's terms.",
          `The PWave source code is published under the ${link(REPO + "/blob/main/LICENSE", "MIT License")}, which applies to any use of the code.`
        ]],
        ["Interruptions, changes and closure", [
          "All or part of PWave may stop or change without notice in cases such as these.",
          [
            "Maintenance, equipment failure or network trouble.",
            "Discord or a data provider goes down, or changes its technology or terms.",
            "It becomes difficult to continue for another reason."
          ],
          "If PWave is going to close, this website will say so as early as possible."
        ]],
        ["Warranty and liability", [
          "PWave is provided as is. There is no guarantee of accuracy, speed, uninterrupted operation or fitness for a particular purpose.",
          "If you suffer damage from using PWave, or from being unable to use it, the operator does not pay compensation where the operator is not at fault. Where the damage is caused by the operator's slight negligence, compensation is limited to direct damage that would ordinarily result from it. This limit does not apply to intent or gross negligence on the operator's part.",
          "Disputes between users, or between users and other people, are to be settled between those involved."
        ]],
        ["Personal information", [
          `The ${link("/en/privacy/", "Privacy Policy")} explains how information is handled.`
        ]],
        ["Changes to these terms", [
          `These terms may change, for example when the service or the law changes. Changes are posted on this page with a new date above. Changes that affect users significantly are announced on this website beforehand, with the date they take effect. Earlier versions are in the ${link(history, "GitHub history")}.`
        ]],
        ["Governing law and contact", [
          "These terms are governed by the laws of Japan. If the Japanese and English versions differ, the Japanese one applies.",
          `For questions and bug reports, use ${link(issues, "GitHub Issues")}. Issues are public, so please leave out personal information.`
        ]]
      ]
    }
  },
  privacy: {
    ja: {
      title: "プライバシーポリシー",
      updated: "最終更新 2026年12月27日",
      intro: "PWave とこのサイト（pwave.aki.sh）での、情報の取り扱いを説明します。サーバーの会話は取得しません。保存するのは通知に必要な ID と設定だけで、広告や分析には使わず、販売もしません。",
      contents: "目次",
      sections: [
        ["運営者と適用範囲", [
          "PWave とこのサイト（pwave.aki.sh）は、Aki（個人。以下「運営者」）が運営しています。このポリシーは、運営者が提供する PWave と、このサイトに適用します。公開しているソースコードを使って第三者が運営する bot には適用しません。"
        ]],
        ["取得する情報と保存期間", [
          { table: [
            ["情報", "利用目的", "保存期間"],
            ["サーバーの ID、通知先チャンネルの ID、メンションするロールの ID", "指定された場所への通知", "bot を外すまで"],
            ["通知する震度、地域、種類、言語などの設定と、変更した日時", "設定に応じた通知", "bot を外すまで"],
            ["通知を送れなくなった日時", "同じお知らせの繰り返しの防止", "送れるようになるか、bot を外すまで"],
            ["PWave が投稿したメッセージの ID と、その更新の状態", "続報によるメッセージの更新", "地震や津波の情報の更新が終わってから約7日"],
            ["通知の失敗やエラーの記録（サーバーとチャンネルの ID を含むことがあります）", "不具合の原因の調査", "一定の容量を超えると、古いものから自動で削除"],
            ["コマンドを使った方のユーザー ID、名前、権限、言語", "権限の確認と応答", "データベースに保存しない"],
            ["サーバーの名前と所有者", "通知を送れないときの、所有者への DM での連絡", "データベースに保存しない"]
          ] },
          "所有者に DM を送れないときは、Discord で設定された「システムメッセージのチャンネル」に、同じ内容を投稿します。"
        ]],
        ["取得しない情報", [
          [
            "サーバーに書かれたメッセージの内容",
            "メンバーの一覧",
            "メールアドレス、電話番号、住所、位置情報、支払いの情報"
          ]
        ]],
        ["利用目的の制限", [
          "取得した情報は、上の表の目的にだけ利用します。広告、利用者の行動の分析、AI の学習には利用せず、販売もしません。"
        ]],
        ["外部サービスの利用", [
          "PWave とこのサイトは、次のサービスを利用しています。いずれも米国の企業で、情報が日本国外で取り扱われることがあります。",
          { table: [
            ["サービス", "利用目的", "提供される情報"],
            [link("https://discord.com/privacy", "Discord"), "通知の投稿、コマンド", "PWave が投稿する内容、設定の画面で選んだ内容"],
            [link("https://www.cloudflare.com/privacypolicy/", "Cloudflare"), "このサイトの配信と保護", "サイトを閲覧した方の IP アドレス、ブラウザの種類など"],
            [link("https://policies.google.com/privacy", "Google ドライブ"), "サーバー全体のバックアップの保管", "暗号化したバックアップ（Google は内容を読めません）"]
          ] },
          "気象庁、P2P地震情報、Wolfx などの情報の提供元に、サーバーや利用者の情報を送ることはありません。",
          "このほか、法令にもとづく場合を除き、本人の同意なく第三者に情報を提供することはありません。"
        ]],
        ["保管と安全管理", [
          [
            "データは、日本国内のサーバーに保管しています。サーバーは運営者だけが管理しています。",
            "Discord などとの通信は暗号化しています。",
            "サーバー全体のバックアップは、暗号化したうえで、運営者の機器と Google ドライブに保管しています。",
            "情報の漏えいなどが起きたときは、法令に沿って対応し、このサイトでお知らせします。"
          ]
        ]],
        ["データの削除", [
          "bot をサーバーから外すと、そのサーバーの設定とメッセージの ID をデータベースから削除します。<code>/quake disable</code> は通知を止めるだけで、設定は残ります。",
          "障害に備えたバックアップには、削除後も一定の期間データが残ります。データベースのバックアップは7日間、サーバー全体のバックアップは最長で約13か月です。バックアップは復旧のためだけに利用します。",
          "Discord に投稿したメッセージは、bot を外しても Discord に残ります。必要に応じて、Discord で削除してください。"
        ]],
        ["開示・訂正・削除の請求", [
          "現在の設定は <code>/quake status</code> で確認でき、<code>/quake settings</code> で変更できます。",
          "ご自身の情報の開示、訂正、利用の停止、削除を希望するときは、下のお問い合わせ先までご連絡ください。ご本人またはサーバーの管理者であることを確認したうえで、法令に沿って対応します。"
        ]],
        ["ウェブサイトの利用", [
          "Cookie、アクセス解析、広告、他社の埋め込みは利用していません。PWave のサーバーは、このサイトへのアクセスを記録していません。配信に使っている Cloudflare は、安全な配信のために IP アドレスなどを処理します。"
        ]],
        ["対象年齢", [
          "PWave は、Discord の利用規約が定める年齢に達していない方を対象としていません。"
        ]],
        ["このポリシーの変更", [
          `変更したときは、このページに掲載し、上の日付を更新します。取得する情報や利用目的が大きく変わるときは、適用を始める日と内容を、事前にこのサイトでお知らせします。過去の版は ${link(history, "GitHub の履歴")}で見られます。`
        ]],
        ["お問い合わせ", [
          `${link(issues, "GitHub の Issues")} へお願いします。Issues は誰でも読めるので、個人情報は書かないでください。公開したくない内容のときは、「非公開で連絡したい」とだけ書いてください。別の連絡方法をご案内します。`
        ]]
      ]
    },
    en: {
      title: "Privacy Policy",
      updated: "Last updated 27 December 2026",
      intro: "How PWave and this website (pwave.aki.sh) handle information. PWave does not receive the conversations in your server. It stores only the IDs and settings that alerts need, and nothing is sold or used for advertising or analytics.",
      contents: "Contents",
      sections: [
        ["Operator and scope", [
          "PWave and this website (pwave.aki.sh) are run by Aki, an individual. This policy applies to the PWave bot run by the operator and to this website. It does not apply to bots that other people run from the published source code. If the Japanese and English versions differ, the Japanese one applies."
        ]],
        ["Information collected and retention", [
          { table: [
            ["Information", "Purpose", "Kept"],
            ["The IDs of your server, the alert channel and the role to mention", "Sending alerts to the right place", "Until you remove the bot"],
            ["Settings such as intensity, regions, kinds of alert and language, and when they were changed", "Following your settings", "Until you remove the bot"],
            ["The time when alerts could no longer be delivered", "Avoiding repeated notices", "Until alerts work again or you remove the bot"],
            ["The IDs of messages PWave has posted, and how far they have been updated", "Editing the same message as reports arrive", "About 7 days after the last update to an earthquake or tsunami"],
            ["Records of failures and errors, which can include server and channel IDs", "Finding the cause of problems", "The oldest are removed automatically when a size limit is reached"],
            ["The ID, name, permissions and language of a person who uses a command", "Checking permissions and replying", "Not kept in the database"],
            ["The server's name and owner", "Telling the owner by DM when alerts can't be delivered", "Not kept in the database"]
          ] },
          "If the owner can't receive a DM, the same notice is posted in the channel set in Discord for system messages."
        ]],
        ["Information not collected", [
          [
            "The content of messages in your server",
            "Member lists",
            "Email addresses, phone numbers, addresses, locations or payment details"
          ]
        ]],
        ["Limits on use", [
          "Information is used only for the purposes in the table above. It is not used for advertising, for analysing what people do, or for training AI. It is not sold."
        ]],
        ["External services", [
          "PWave and this website use the services below. All of them are US companies, so information may be handled outside Japan.",
          { table: [
            ["Service", "Purpose", "What it receives"],
            [link("https://discord.com/privacy", "Discord"), "Posting alerts, commands", "What PWave posts and what you choose in the settings"],
            [link("https://www.cloudflare.com/privacypolicy/", "Cloudflare"), "Delivering and protecting this website", "Visitors' IP addresses, browser types and similar data"],
            [link("https://policies.google.com/privacy", "Google Drive"), "Storing full server backups", "Encrypted backups, which Google can't read"]
          ] },
          "Nothing about servers or users is sent to JMA, P2PQuake, Wolfx or other data providers.",
          "Information is not otherwise given to third parties without the person's consent, except where the law requires or permits it."
        ]],
        ["Storage and security", [
          [
            "Data is stored on a server in Japan, managed only by the operator.",
            "Connections to Discord and other services are encrypted.",
            "Full server backups are encrypted before they are stored on the operator's own equipment and Google Drive.",
            "If information is leaked or a similar problem occurs, the operator will follow the law and say so on this website."
          ]
        ]],
        ["Deleting your data", [
          "When you remove the bot from your server, the settings and message IDs for that server are deleted from the database. <code>/quake disable</code> only stops alerts and keeps the settings.",
          "Copies remain for a while in backups kept for recovery: 7 days in database backups and up to about 13 months in full server backups. They are used only for recovery.",
          "Messages already posted stay on Discord after you remove the bot. Delete them in Discord if you need to."
        ]],
        ["Access, correction and deletion requests", [
          "You can see the current settings with <code>/quake status</code> and change them with <code>/quake settings</code>.",
          "To ask for access to your information, or for it to be corrected, no longer used or deleted, use the contact below. After checking that you are the person concerned or manage the server, the operator will respond in line with the law."
        ]],
        ["This website", [
          "This site uses no cookies, analytics, advertising or embedded content from other companies. PWave's server does not log visits to it. Cloudflare, which delivers the site, processes IP addresses and similar data to do so safely."
        ]],
        ["Minimum age", [
          "PWave is not intended for anyone below the minimum age in Discord's terms."
        ]],
        ["Changes to this policy", [
          `Changes are posted on this page with a new date above. If the information collected or its use changes significantly, this website will say so beforehand, with the date it takes effect. Earlier versions are in the ${link(history, "GitHub history")}.`
        ]],
        ["Contact", [
          `Use ${link(issues, "GitHub Issues")}. Issues are public, so please leave out personal information. If you don't want others to see the details, just write that you would like to talk privately, and you will be told another way to get in touch.`
        ]]
      ]
    }
  }
};
