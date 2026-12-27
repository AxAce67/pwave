const CLIENT_ID = "1586026381165334602";
// View channels, send messages, embed links, attach files, read message history.
const PERMISSIONS = "117760";
export const SITE = "https://pwave.aki.sh";
export const INVITE = `https://discord.com/oauth2/authorize?client_id=${CLIENT_ID}&scope=bot+applications.commands&permissions=${PERMISSIONS}`;
export const REPO = "https://github.com/AxAce67/pwave";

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
  footer: { sources: string; wave: string; terms: string; privacy: string; other: string; home: string };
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
    footer: { sources: "情報源", wave: "波形", terms: "利用規約", privacy: "プライバシーポリシー", other: "English", home: "トップ" }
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
    footer: { sources: "Data", wave: "Waveform", terms: "Terms", privacy: "Privacy", other: "日本語", home: "Home" }
  }
};

export interface Document {
  title: string;
  updated: string;
  intro: string;
  sections: [string, string[]][];
}

const issues = `${REPO}/issues`;

export const documents: Record<"terms" | "privacy", Record<Lang, Document>> = {
  terms: {
    ja: {
      title: "利用規約",
      updated: "2026年12月27日",
      intro: "Discord bot「PWave」とこのサイトを使うときの決まりです。bot をサーバーに追加するか、コマンドを使った時点で、この規約に同意したものとします。運営者は Aki（個人）です。",
      sections: [
        ["PWave について", ["PWave は、気象庁などの情報をもとに、日本の地震と津波を Discord で知らせる無料の bot です。気象庁、Discord、情報の提供元が運営や公認をしているものではありません。"]],
        ["防災上の注意", ["情報は、遅れたり、間違ったり、届かなかったりすることがあります。PWave だけに頼らず、避難などの判断には気象庁や自治体の情報を使ってください。", "人の命や設備の安全に関わる仕組みの一部として、PWave を使わないでください。"]],
        ["してはいけないこと", ["bot やサーバーに過度な負荷をかけること、脆弱性を悪用すること。", "PWave の通知を加工して、偽の災害情報を広めること。", "法律や Discord の利用規約に反する使い方をすること。"]],
        ["停止と変更", ["保守や障害、情報の提供元の都合などで、予告なく止まったり、機能が変わったり、終了したりすることがあります。規約に反する使い方をしたサーバーでは、利用を止めることがあります。", "この規約を変えたときは、このページに載せ、上の日付を更新します。"]],
        ["責任の範囲", ["PWave は現状のまま提供し、正確さ、速さ、途切れないことを保証しません。PWave を使ったこと、または使えなかったことによる損害について、運営者は責任を負いません。ただし、運営者に故意や重い過失がある場合など、法律で責任を免れない場合は除きます。"]],
        ["法律と連絡先", ["この規約には日本の法律を適用します。", `質問や不具合の連絡は ${link(issues, "GitHub の Issues")} へお願いします。Issues は誰でも読めるので、個人情報は書かないでください。`]]
      ]
    },
    en: {
      title: "Terms of Service",
      updated: "27 December 2026",
      intro: "These terms cover the Discord bot PWave and this website. By adding the bot to a server or using its commands, you agree to them. PWave is run by Aki, an individual. If the two versions differ, the Japanese one applies.",
      sections: [
        ["About PWave", ["PWave is a free bot that posts earthquakes and tsunamis in Japan to Discord, based on data from the Japan Meteorological Agency (JMA) and others. It is not run or endorsed by JMA, Discord or its data providers."]],
        ["Safety", ["Information may be late, wrong or missing. Do not rely on PWave alone. Use JMA and your local authorities when deciding whether to evacuate.", "Do not use PWave as part of a system that protects lives or equipment."]],
        ["What you may not do", ["Put excessive load on the bot or its servers, or exploit vulnerabilities.", "Alter PWave alerts to spread false disaster information.", "Use PWave in a way that breaks the law or Discord's terms."]],
        ["Interruptions and changes", ["PWave may stop, change or end without notice, for example because of maintenance, faults or changes at a data provider. Servers that break these terms may lose access.", "Changes to these terms are posted here, with a new date above."]],
        ["Liability", ["PWave is provided as is, with no guarantee of accuracy, speed or availability. The operator is not liable for damage caused by using PWave or being unable to use it, except where the law does not allow this to be excluded, such as intent or gross negligence."]],
        ["Law and contact", ["These terms are governed by the laws of Japan.", `For questions and bug reports, use ${link(issues, "GitHub Issues")}. Issues are public, so please leave out personal information.`]]
      ]
    }
  },
  privacy: {
    ja: {
      title: "プライバシーポリシー",
      updated: "2026年12月27日",
      intro: "PWave が何を保存し、何に使い、いつ消すかをまとめました。運営者は Aki（個人）です。",
      sections: [
        ["保存するもの", ["サーバーの ID、通知先のチャンネルの ID、メンションするロールの ID", "通知する震度、地域、言語などの設定と、通知を送れなくなった日時", "更新するために必要な、PWave が投稿したメッセージの ID"]],
        ["保存しないもの", ["サーバーの会話の内容、メンバーの一覧。PWave はこれらを受け取りません。", "コマンドを使った人の情報。Discord からユーザー ID、名前、権限などが届きますが、返事をするためだけに使い、データベースには残しません。"]],
        ["使い道", ["通知を送り、更新するためだけに使います。通知を送れなくなったときは、サーバーの所有者に DM で知らせます。広告や分析には使いません。売ることも、第三者に渡すこともありません。地震情報の提供元に、サーバーの情報を送ることもありません。"]],
        ["消す時期", ["投稿したメッセージの ID は、地震や津波の情報の更新が終わってから約7日で消します。", "bot をサーバーから外すと、そのサーバーの設定とメッセージの ID を消します。", "障害に備えたデータベースの控えには7日間、サーバー全体の控えには最長で約13か月残ることがあります。控えは復旧のためだけに使います。", "通知の失敗などを調べるための記録に、サーバーとチャンネルの ID が残ることがあります。古いものから自動で消えます。"]],
        ["このサイト", ["Cookie やアクセス解析は使っていません。配信には Cloudflare を使っていて、IP アドレスなどの通信の情報が、配信と安全のために処理されます。"]],
        ["削除の依頼と連絡先", [`データを消すには、bot をサーバーから外してください。質問は ${link(issues, "GitHub の Issues")} へお願いします。Issues は誰でも読めるので、個人情報は書かないでください。`, "内容を変えたときは、このページに載せ、上の日付を更新します。"]]
      ]
    },
    en: {
      title: "Privacy Policy",
      updated: "27 December 2026",
      intro: "What PWave stores, what it is used for and when it is deleted. PWave is run by Aki, an individual. If the two versions differ, the Japanese one applies.",
      sections: [
        ["What is stored", ["The IDs of your server, the channel for alerts and the role to mention", "Settings such as intensity, regions and language, and the time when alerts could no longer be delivered", "The IDs of messages PWave has posted, which it needs to update them"]],
        ["What is not stored", ["Messages and member lists. PWave does not receive them.", "Who used a command. Discord sends the user's ID, name and permissions, which are used only to respond and are not kept in the database."]],
        ["How it is used", ["Only to send and update alerts. If alerts can't be delivered, PWave sends the server owner a DM. Data is not used for advertising or analytics, sold, or given to third parties. Nothing about your server is sent to the earthquake data providers."]],
        ["When it is deleted", ["Message IDs are deleted about 7 days after the last update to an earthquake or tsunami.", "When you remove the bot, the settings and message IDs for that server are deleted.", "Copies can remain in database backups for 7 days and in full server backups for up to about 13 months. Backups are used only for recovery.", "Logs used to look into delivery failures can contain server and channel IDs. Old entries are removed automatically."]],
        ["This website", ["This site uses no cookies or analytics. It is delivered through Cloudflare, which processes connection data such as IP addresses for delivery and security."]],
        ["Deletion and contact", [`To delete your data, remove the bot from your server. For questions, use ${link(issues, "GitHub Issues")}. Issues are public, so please leave out personal information.`, "Changes are posted here, with a new date above."]]
      ]
    }
  }
};
