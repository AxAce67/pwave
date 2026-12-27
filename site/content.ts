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
        ["tsunami", "津波", "大津波警報、津波警報、津波注意報が出たときに届きます。解除されるまで更新します。", "気象庁（P2P地震情報 経由）"],
        ["shaking", "揺れの検知", "「揺れた」という報告が集まったときに届きます。未確認の情報なので、誤検知もあります。", "P2P地震情報の利用者"],
        ["overseas", "海外の地震", "気象庁が海外の大きな地震や噴火を発表したときに届きます。", "気象庁（P2P地震情報 経由と、直接の確認）"]
      ]
    },
    speed: {
      title: "気象庁の発表から、約2秒で投稿",
      lead: "地震情報が発表されてから、Discord に投稿するまでの実測です。",
      marks: [["0", "気象庁が発表"], ["1.5", "受信"], ["1.9", "Discord に投稿"], ["2.8", "地図を追加"]],
      unit: "秒",
      note: "2026年12月27日に届いた地震情報5件の中央値です。投稿までの時間は、いちばん速いもので1.4秒、遅いもので2.6秒でした。参加サーバーの数や通信の状況によって変わります。緊急地震速報と津波は、まだ記録がないので含めていません。",
      sourcesTitle: "情報源",
      sources: [
        [link("https://www.jma.go.jp/bosai/map.html#contents=earthquake_map", "気象庁"), "地震情報、津波、緊急地震速報の発表元です。PWave は気象庁のデータも1分ごとに直接確認するので、P2P地震情報が止まっても地震情報は続きます。"],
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
        ["言語", "日本語と英語を切り替えられます。"]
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
        ["チャンネルが通知で埋まりませんか？", "1つの地震につき1通で、続報は同じメッセージを更新します。見逃すと困る警報や取り消しなどは、そのメッセージへの返信でも知らせます。"],
        ["通知が届かなくなったら？", "権限の変更などで送れなくなったときは、サーバーの所有者に DM で一度だけ知らせます。直したあと、<code>/quake test</code> で確かめてください。"]
      ]
    },
    caution: {
      title: "公式の情報も確認してください",
      text: "PWave は個人が作った非公式の bot です。情報が遅れたり、間違ったり、届かなかったりすることがあります。避難などの判断には、気象庁や自治体の情報を使ってください。"
    },
    footer: {
      about: "日本の地震と津波を知らせる Discord bot。個人が作った、非公式の bot です。",
      page: "このサイト", bot: "PWave", rules: "決まり", status: "稼働状況", report: "質問・不具合の連絡",
      sources: "情報源", wave: "波形", terms: "利用規約", privacy: "プライバシーポリシー", other: "English", home: "トップページ", top: "ページの先頭に戻る"
    }
  },
  en: {
    title: "PWave – Earthquake and tsunami alerts for Discord",
    description: "A free Discord bot that posts earthquakes and tsunamis in Japan with maps. Each quake gets one message, updated as new reports arrive.",
    h1: "One message per quake, updated as reports arrive.",
    lead: "PWave is a Discord bot for earthquakes and tsunamis in Japan. It posts a map with the first alert, then edits the same message until the full intensity report is in.",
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
        ["tsunami", "Tsunami", "Sent when a major warning, warning or advisory is issued. Updated until it is lifted.", "JMA, via P2PQuake"],
        ["shaking", "Shaking", "Sent when many people report that they felt something. Unconfirmed, so false alarms happen.", "P2PQuake users"],
        ["overseas", "Overseas", "Sent when JMA reports a large earthquake or eruption outside Japan.", "JMA, via P2PQuake and checked directly"]
      ]
    },
    speed: {
      title: "Posted about 2 seconds after JMA",
      lead: "Measured from the moment an earthquake report is announced to the moment it is on Discord.",
      marks: [["0", "JMA announces"], ["1.5", "Received"], ["1.9", "Posted"], ["2.8", "Map added"]],
      unit: "s",
      note: "Medians for the five earthquake reports received on 27 December 2026. The fastest was posted in 1.4 seconds and the slowest in 2.6. Times vary with the number of servers and network conditions. Early warnings and tsunamis are not included, because there are no measurements yet.",
      sourcesTitle: "Sources",
      sources: [
        [link("https://www.jma.go.jp/bosai/map.html#contents=earthquake_map", "Japan Meteorological Agency"), "Issues the earthquake reports, tsunami warnings and early warnings. PWave also checks JMA directly every minute, so earthquake reports continue if P2PQuake goes down."],
        [link("https://www.p2pquake.net/", "P2PQuake"), "Relays JMA announcements and collects reports of shaking from its users. PWave stays connected and posts as soon as something arrives."],
        [link("https://wolfx.jp/", "Wolfx Project"), "Relays JMA early warnings. It is the only source PWave has for forecasts."]
      ]
    },
    settings: {
      title: "Choose what reaches your server",
      lead: "Everything is set inside Discord. Open <code>/quake settings</code> and pick from menus and buttons.",
      alt: "The PWave settings panel in Discord, shown in Japanese, with menus for channel, intensity and region and buttons for each kind of alert",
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
        ["Will it flood my channel?", "No. Each quake gets one message, and later reports edit it. Changes you shouldn't miss, such as a warning or a cancellation, are also sent as a reply."],
        ["What if alerts stop arriving?", "If PWave can no longer post, for example after a permission change, it sends the server owner one DM. After fixing it, run <code>/quake test</code>."]
      ]
    },
    caution: {
      title: "Check official sources too",
      text: "PWave is an unofficial bot made by one person. Information may be late, wrong or missing. Rely on JMA and your local authorities when deciding whether to evacuate."
    },
    footer: {
      about: "Earthquakes and tsunamis in Japan, on Discord. An unofficial bot made by one person.",
      page: "This site", bot: "PWave", rules: "Policies", status: "Status", report: "Questions and bug reports",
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
  summaryTitle: string;
  summary: string[];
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
      intro: "Discord bot「PWave」と、このサイト（pwave.aki.sh）を使うときの決まりです。",
      summaryTitle: "とくに大事なこと",
      summary: [
        "PWave は個人が作った、無料で非公式の bot です。",
        "情報は、遅れたり、間違ったり、届かなかったりすることがあります。命を守る判断には、気象庁や自治体の情報を使ってください。",
        "通知を加工して、偽の災害情報を広めないでください。"
      ],
      contents: "目次",
      sections: [
        ["この規約について", [
          "この規約は、Aki（個人。以下「運営者」）が動かしている PWave と、このサイトに適用します。PWave をサーバーに追加するか、コマンドを使った時点で、この規約に同意したものとします。同意できない場合は、使わないでください。",
          "PWave を使えるのは、Discord の利用規約で決められた年齢に達している人です。未成年の人は、保護者の同意を得てから使ってください。",
          "公開しているソースコードを使って、ほかの人が動かしている bot は、この規約の対象ではありません。"
        ]],
        ["PWave の内容", [
          "PWave は、気象庁などの情報をもとに、日本の地震や津波などを Discord で知らせる bot です。料金はかかりません。",
          "気象庁、Discord、情報の提供元が運営しているものではなく、公認も受けていません。"
        ]],
        ["防災上の注意", [
          [
            "PWave だけに頼らないでください。避難などの判断には、気象庁や自治体の情報、テレビ、ラジオなどを使ってください。",
            "スマートフォンの緊急速報は、オンのままにしてください。PWave はその代わりにはなりません。",
            "緊急地震速報は、強い揺れに間に合わないことがあります。予想が外れることや、あとから取り消されることもあります。",
            "「揺れの検知」は、利用者の報告から推定した未確認の情報です。誤検知があります。",
            "通知が来ないことは、安全だという意味ではありません。",
            "機械の自動停止や館内放送など、人の命や設備の安全に関わる仕組みに、PWave を組み込まないでください。"
          ]
        ]],
        ["サーバーを管理する人へ", [
          "PWave を追加した人は、次のことを確かめてください。",
          [
            "通知先のチャンネルに、必要な権限があること。<code>/quake test</code> で、実際に届くか確かめられます。",
            "通知する震度、地域、メンションの設定が、サーバーに合っていること。",
            "サーバーのメンバーにも、上の「防災上の注意」を伝えること。"
          ]
        ]],
        ["してはいけないこと", [
          [
            "PWave の通知や画像を加工して、偽の災害情報を作ったり、広めたりすること。",
            "気象庁や公的機関の公式の発表だと、人に誤解させる使い方をすること。",
            "PWave の名前やアイコンを使って、PWave や運営者になりすますこと。",
            "コマンドを大量に送るなど、PWave やサーバーに過度な負荷をかけること。",
            "脆弱性を悪用したり、許可なくサーバーに侵入しようとしたりすること。",
            "法律、公序良俗、Discord の利用規約やコミュニティガイドラインに反すること。"
          ],
          "これらに当たる使い方を見つけたときは、予告なく、そのサーバーや利用者が PWave を使えないようにすることがあります。"
        ]],
        ["情報と権利", [
          "地震や津波の情報の権利は、気象庁などの提供元にあります。PWave は、気象庁の情報を加工して、文章や地図を作っています。",
          "通知や画像を共有するときは、内容を変えず、いつの情報か分かるようにしてください。元の情報を再配布したり、ほかのサービスに使ったりするときは、各提供元の利用条件に従ってください。",
          `PWave のソースコードは、${link(REPO + "/blob/main/LICENSE", "MIT ライセンス")}で公開しています。コードの利用には、そのライセンスを適用します。`
        ]],
        ["停止、変更、終了", [
          "次のようなときは、予告なく PWave の全部か一部を止めたり、変えたりすることがあります。",
          [
            "保守や、機械の故障、通信の障害があるとき。",
            "Discord や情報の提供元が、止まったり、仕様や利用条件を変えたりしたとき。",
            "そのほか、続けることが難しくなったとき。"
          ],
          "PWave を終わらせるときは、できるだけ前もって、このサイトで知らせます。"
        ]],
        ["保証と責任", [
          "PWave は、今ある状態のままで提供します。情報の正確さ、速さ、途切れずに動くことや、特定の目的に合うことは保証しません。",
          "PWave を使ったこと、または使えなかったことで損害が出た場合、運営者に責任がないときは、賠償をしません。運営者の軽い過失によるときは、賠償の範囲を、その過失から通常生じる直接の損害に限ります。運営者の故意や重い過失によるときは、この制限を適用しません。",
          "利用者どうし、または利用者とほかの人との間で起きた争いは、当事者の間で解決してください。"
        ]],
        ["個人情報", [
          `情報の扱い方は、${link("/privacy/", "プライバシーポリシー")}にまとめています。`
        ]],
        ["規約の変更", [
          `サービスの内容や法律が変わったときなどに、この規約を変えることがあります。変えたときは、このページに載せて、上の日付を更新します。利用者に大きく関わる変更は、始まる日と内容を、前もってこのサイトで知らせます。過去の版は ${link(history, "GitHub の履歴")}で見られます。`
        ]],
        ["法律と連絡先", [
          "この規約には、日本の法律を適用します。日本語版と英語版の内容が違うときは、日本語版を優先します。",
          `質問や不具合の連絡は、${link(issues, "GitHub の Issues")} へお願いします。Issues は誰でも読めるので、個人情報は書かないでください。`
        ]]
      ]
    },
    en: {
      title: "Terms of Service",
      updated: "Last updated 27 December 2026",
      intro: "These terms cover the Discord bot PWave and this website (pwave.aki.sh).",
      summaryTitle: "The most important points",
      summary: [
        "PWave is a free, unofficial bot made by one person.",
        "Information may be late, wrong or missing. For decisions that protect lives, use JMA and your local authorities.",
        "Do not alter alerts to spread false disaster information."
      ],
      contents: "Contents",
      sections: [
        ["About these terms", [
          "These terms apply to the PWave bot run by Aki, an individual (\"the operator\"), and to this website. By adding PWave to a server or using its commands, you agree to them. If you do not agree, please do not use PWave.",
          "You must be old enough to use Discord under its terms. If you are a minor, get your parent's or guardian's consent first.",
          "Bots that other people run from the published source code are not covered by these terms."
        ]],
        ["What PWave does", [
          "PWave posts earthquakes, tsunamis and related information in Japan to Discord, based on data from the Japan Meteorological Agency (JMA) and others. It is free of charge.",
          "It is not run or endorsed by JMA, Discord or its data providers."
        ]],
        ["Safety", [
          [
            "Do not rely on PWave alone. Use JMA, your local authorities, television and radio when deciding whether to evacuate.",
            "Keep the emergency alerts on your phone turned on. PWave does not replace them.",
            "Early warnings may come after strong shaking has started. They can be wrong, and they can be cancelled.",
            "\"Shaking\" alerts are unconfirmed estimates based on user reports. False alarms happen.",
            "Not receiving an alert does not mean that you are safe.",
            "Do not build PWave into systems that protect lives or equipment, such as automatic shutdowns or public address systems."
          ]
        ]],
        ["If you manage a server", [
          "If you add PWave to a server, please check the following.",
          [
            "PWave has the permissions it needs in the alert channel. Run <code>/quake test</code> to see whether alerts arrive.",
            "The intensity, region and mention settings suit your server.",
            "Your members know about the safety notes above."
          ]
        ]],
        ["What you may not do", [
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
        ["Data and rights", [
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
        ["Law and contact", [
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
      intro: "PWave とこのサイトが、どんな情報を受け取り、何に使い、いつ消すかをまとめました。",
      summaryTitle: "とくに大事なこと",
      summary: [
        "サーバーの会話は受け取りません。",
        "保存するのは、通知に必要なサーバー、チャンネル、ロール、メッセージの ID と設定だけです。",
        "広告や分析には使わず、売ることもありません。",
        "bot をサーバーから外すと、そのサーバーのデータを消します。"
      ],
      contents: "目次",
      sections: [
        ["運営者と対象", [
          "PWave とこのサイト（pwave.aki.sh）は、Aki（個人）が運営しています。このポリシーは、運営者が動かしている PWave と、このサイトに適用します。公開しているソースコードを使って、ほかの人が動かしている bot には適用しません。"
        ]],
        ["受け取る情報と、残す期間", [
          { table: [
            ["情報", "使い道", "残す期間"],
            ["サーバーの ID、通知先チャンネルの ID、メンションするロールの ID", "決めた場所に通知を送る", "bot を外すまで"],
            ["通知する震度、地域、種類、言語などの設定と、変えた日時", "設定どおりに通知する", "bot を外すまで"],
            ["通知を送れなくなった日時", "同じお知らせを何度も送らない", "送れるようになるか、bot を外すまで"],
            ["PWave が投稿したメッセージの ID と、その更新の状態", "続報で同じメッセージを更新する", "地震や津波の情報の更新が終わってから約7日"],
            ["通知の失敗やエラーの記録（サーバーとチャンネルの ID を含むことがあります）", "不具合の原因を調べる", "決まった容量を超えた古いものから自動で消去"],
            ["コマンドを使った人のユーザー ID、名前、権限、言語", "権限を確かめて返事をする", "データベースに残さない"],
            ["サーバーの名前と所有者", "通知を送れなくなったことを所有者に DM で知らせる", "データベースに残さない"]
          ] },
          "所有者に DM を送れないときは、Discord で設定された「システムメッセージのチャンネル」に、同じ内容を投稿します。"
        ]],
        ["受け取らない情報", [
          [
            "サーバーに書かれたメッセージの内容",
            "メンバーの一覧",
            "メールアドレス、電話番号、住所、位置情報、支払いの情報"
          ]
        ]],
        ["使わない目的", [
          "受け取った情報は、上の表の使い道だけに使います。広告、利用者の行動の分析、AI の学習には使いません。売ることもありません。"
        ]],
        ["外部のサービス", [
          "PWave とこのサイトは、次のサービスを使っています。どれも米国の会社で、情報が日本の外で扱われることがあります。",
          { table: [
            ["サービス", "使い道", "渡る情報"],
            [link("https://discord.com/privacy", "Discord"), "通知の投稿、コマンド", "PWave が投稿する内容、設定の画面で選んだ内容"],
            [link("https://www.cloudflare.com/privacypolicy/", "Cloudflare"), "このサイトの配信と保護", "サイトを見た人の IP アドレス、ブラウザの種類など"],
            [link("https://policies.google.com/privacy", "Google ドライブ"), "サーバー全体の控えの保管", "暗号化した控え（Google は中身を読めません）"]
          ] },
          "気象庁、P2P地震情報、Wolfx などの情報の提供元に、サーバーや利用者の情報を送ることはありません。",
          "このほかに、本人の同意なく第三者に情報を渡すことはありません。ただし、法律にもとづく場合を除きます。"
        ]],
        ["保管と安全", [
          [
            "データは、日本国内のサーバーに保管しています。サーバーは運営者だけが管理しています。",
            "Discord などとの通信は暗号化しています。",
            "サーバー全体の控えは、暗号化してから、運営者の機器と Google ドライブに保管しています。",
            "情報が漏れるなどの問題が起きたときは、法律に沿って対応し、このサイトで知らせます。"
          ]
        ]],
        ["データの消し方", [
          "bot をサーバーから外すと、そのサーバーの設定とメッセージの ID をデータベースから消します。<code>/quake disable</code> は通知を止めるだけで、設定は残ります。",
          "障害に備えた控えには、消したあともしばらくデータが残ります。データベースの控えは7日間、サーバー全体の控えは最長で約13か月です。控えは復旧のためだけに使います。",
          "Discord に投稿したメッセージは、bot を外しても Discord に残ります。必要なら、Discord で消してください。"
        ]],
        ["確認、訂正、削除の依頼", [
          "今の設定は <code>/quake status</code> で確認でき、<code>/quake settings</code> で変えられます。",
          "自分の情報について、開示、訂正、利用の停止、削除を求めたいときは、下の連絡先に知らせてください。本人か、サーバーの管理者であることを確かめたうえで、法律に沿って対応します。"
        ]],
        ["このサイト", [
          "Cookie、アクセス解析、広告、ほかの会社の埋め込みは使っていません。PWave のサーバーは、このサイトを見た人のアクセスを記録していません。配信に使っている Cloudflare は、安全な配信のために IP アドレスなどを処理します。"
        ]],
        ["子どもの利用", [
          "PWave は、Discord の利用規約で決められた年齢に達していない人に向けたものではありません。"
        ]],
        ["このポリシーの変更", [
          `変えたときは、このページに載せて、上の日付を更新します。集める情報や使い道が大きく変わるときは、始まる日と内容を、前もってこのサイトで知らせます。過去の版は ${link(history, "GitHub の履歴")}で見られます。`
        ]],
        ["連絡先", [
          `${link(issues, "GitHub の Issues")} へお願いします。Issues は誰でも読めるので、個人情報は書かないでください。人に見られたくない内容のときは、「非公開で連絡したい」とだけ書いてください。別の連絡方法を案内します。`
        ]]
      ]
    },
    en: {
      title: "Privacy Policy",
      updated: "Last updated 27 December 2026",
      intro: "What information PWave and this website receive, what it is used for and when it is deleted.",
      summaryTitle: "The most important points",
      summary: [
        "PWave does not receive the conversations in your server.",
        "It stores only what alerts need: the IDs of servers, channels, roles and messages, and your settings.",
        "Nothing is used for advertising or analytics, and nothing is sold.",
        "When you remove the bot, the data for that server is deleted."
      ],
      contents: "Contents",
      sections: [
        ["Who runs PWave", [
          "PWave and this website (pwave.aki.sh) are run by Aki, an individual. This policy applies to the PWave bot run by the operator and to this website. It does not apply to bots that other people run from the published source code. If the Japanese and English versions differ, the Japanese one applies."
        ]],
        ["What is received and how long it is kept", [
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
        ["What is not received", [
          [
            "The content of messages in your server",
            "Member lists",
            "Email addresses, phone numbers, addresses, locations or payment details"
          ]
        ]],
        ["What it is never used for", [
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
        ["How to delete your data", [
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
        ["Children", [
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
