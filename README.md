<img src="docs/images/banner.png" alt="PWave – Earthquake Alerts Japan。背景は地震計が記録した波形">

# PWave

日本語 | [English](README.en.md) | [紹介サイト](https://pwave.aki.sh/) | [稼働状況](https://status.aki.sh/pwave)

[![CI](https://github.com/AxAce67/pwave/actions/workflows/ci.yml/badge.svg)](https://github.com/AxAce67/pwave/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE) ![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-5FA04E?logo=nodedotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![discord.js 14](https://img.shields.io/badge/discord.js-14-5865F2?logo=discord&logoColor=white)

**揺れを、いち早く。** 日本の地震と津波を、地図付きで知らせる Discord bot です。1 つの地震につき 1 通のメッセージを送り、続報が届くたびに同じメッセージを更新します。

<img src="docs/images/message-ja.png" width="480" alt="PWave が Discord に投稿した地震情報。最大震度、震源、規模、深さと、揺れた地域の地図が表示されている">

> [!WARNING]
> 非公式の bot です。情報の遅れ、誤り、欠落がありえます。身の安全に関わる判断には、必ず気象庁などの公式情報を確認してください。

## 特徴

- **発表を待たずに知らせる：** 揺れの検知と緊急地震速報を、震度の発表より前に通知します
- **チャンネルが流れない：** 速報から詳しい震度まで、1 通のメッセージを更新します。警報、取り消し、あとから震度4以上と分かった地震は、返信でも知らせます
- **見て分かる地図：** 震度、震源、警報の地域、津波の海岸を、続報のたびに描き直します
- **津波にも対応：** 大津波警報、津波警報、津波注意報の発表から解除まで追いかけます
- **必要な分だけ：** 震度と都道府県で絞り込めます。強い地震のときだけロールをメンションすることもできます
- **止まりにくい：** P2P地震情報が切れても、気象庁のデータで地震情報と津波の情報を続け、切断中の情報は再接続時に補います。通知を送れなくなったら、サーバーの所有者に DM で一度だけ知らせます
- **日本語と英語：** 表示する言語を選べます

## 地図の例

過去の実際の発表から作った地図です。

<table>
<tr>
<td width="50%"><img src="docs/images/forecast-ja.png" alt="緊急地震速報（予報）の地図"><br><b>緊急地震速報（予報）</b><br>推定される震源</td>
<td width="50%"><img src="docs/images/warning-ja.png" alt="緊急地震速報（警報）の地図"><br><b>緊急地震速報（警報）</b><br>強い揺れなどが予想される地域</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/intensity-ja.png" alt="震度の地図"><br><b>地震情報</b><br>各地の震度と震源</td>
<td width="50%"><img src="docs/images/tsunami-ja.png" alt="津波警報の地図"><br><b>津波</b><br>警報・注意報が出ている海岸</td>
</tr>
</table>

## 通知の流れ

地震が起きると、次の順に情報が届き、同じメッセージが更新されます。地震によっては、途中の段階がないこともあります。

| 段階 | きっかけ | 表示 |
|---|---|---|
| 揺れ検知 | P2P地震情報の利用者による報告の解析結果 | 未確認。6 分以内に発表がなければ「発表なし」に変更 |
| 予報 | 緊急地震速報（予報） | 推定される震源。予想震度と規模は表示しない。10 分以内に震度の発表がなければ「発表なし」に変更 |
| 警報 | 緊急地震速報（警報） | 強い揺れなどが予想される地域。予想震度と規模は表示しない |
| 地震情報 | 気象庁の発表 | 震度、震源、規模、津波の有無 |

揺れが小さい地震は検知できないことが多く、その場合は緊急地震速報の予報か、気象庁の発表が初報になります。

## 使い方

1. [bot をサーバーに追加します](https://discord.com/oauth2/authorize?client_id=1586026381165334602&scope=bot+applications.commands&permissions=117760)。[自分で動かす](#自分で動かす)こともできます。
2. 通知したいチャンネルで `/quake setup` を実行します。
3. `/quake settings` で、通知する震度や地域を選びます。

<img src="docs/images/settings-ja.png" width="480" alt="/quake settings の設定画面。通知先、通知する震度、地域を選ぶメニューと、揺れの検知や津波を切り替えるボタンがある">

| コマンド | 内容 | 必要な権限 |
|---|---|---|
| `/quake setup` | 実行したチャンネルを通知先にする | サーバー管理 |
| `/quake settings` | 通知先、通知する震度、対象の地域、揺れ検知と津波のオン・オフ、メンション、言語を設定する | サーバー管理 |
| `/quake disable` | 通知を無効にする | サーバー管理 |
| `/quake test` | テスト通知を送る | サーバー管理 |
| `/quake status` | 現在の設定を表示する | なし |
| `/quake latest` | 最新の地震を地図付きで表示する。ほかの最近の地震も選べる | なし |
| `/quake help` | 使い方と、届く情報の種類を表示する | なし |

### 通知の条件

<details>
<summary><b>地域の絞り込み</b></summary>

`/quake settings` で都道府県を選ぶと、その地域に関係する情報だけを通知します。選ばなければ全国が対象です。

- 地震情報は、選んだ地域の震度が「通知する震度」以上のときに通知します。海外の地震は通知しません。
- 緊急地震速報、津波、揺れ検知は、対象の地域に含まれるときに通知します。
- 一度通知したメッセージは、続報で対象から外れても更新を続けます。

</details>

<details>
<summary><b>揺れ検知</b></summary>

揺れ検知は震度が分かる前に届くため、「通知する震度」の設定に関係なく通知します。不要な場合は `/quake settings` でオフにできます。

</details>

<details>
<summary><b>緊急地震速報の予報</b></summary>

警報にならない、比較的弱い地震でも発表されます。震度の発表より早く届きますが、推定のため、変わったり取り消されたりすることがあります。小さな地震では発表されないことも多く、揺れのあとに届くこともあります。

「通知する震度」が「すべての地震」で、地域を絞っていないときに通知します。`/quake settings` の「そのほかの設定」でオフにできます。

</details>

<details>
<summary><b>あとから強い地震と分かったとき</b></summary>

メッセージの更新では通知音が鳴りません。そのため、揺れ検知や予報で先に通知した地震が震度4以上と分かったときは、一度だけ返信でも知らせます。「通知する震度」を震度4より上にしている場合は、その震度に達したときに知らせます。警報やメンションですでに知らせた地震では、重ねて返信しません。

</details>

<details>
<summary><b>海外の地震</b></summary>

気象庁は、海外の大きな地震と大規模な噴火も発表します。「通知する震度」が「すべての地震」で、地域を絞っていないときに通知します。`/quake settings` の「そのほかの設定」でオフにできます。

</details>

<details>
<summary><b>メンション</b></summary>

`/quake settings` の「そのほかの設定」でロールと震度を選ぶと、その震度に達したときに一度だけメンションします。緊急地震速報（警報）は震度5弱以上として扱います。津波は、津波警報と大津波警報のときにメンションします。

ロールの設定で「このロールに対して @mention を許可する」をオンにしてください。オフの場合は、設定パネルに警告が出ます。

</details>

<details>
<summary><b>津波</b></summary>

津波の警報・注意報は、地震とは別のメッセージで通知します。発表から解除まで同じメッセージを更新し、警報への引き上げと解除は返信でも通知します。「通知する震度」の設定には影響されません。

津波の情報は P2P地震情報から受け取ります。気象庁のデータも1分ごとに直接確認するので、P2P地震情報が止まっても届きます。その場合は、通知が数分遅れることがあります。

</details>

## 自分で動かす

Node.js 24 以上と、[Discord Developer Portal](https://discord.com/developers/applications) で作成した bot が必要です。

```bash
npm install
cp .env.example .env        # DISCORD_TOKEN と DISCORD_CLIENT_ID を設定
npm run register:commands   # Slash コマンドを登録
npm run dev
```

bot をサーバーに招待するときは、スコープに `bot` と `applications.commands` を選び、「チャンネルを見る」「メッセージを送信」「埋め込みリンク」「メッセージ履歴を読む」「ファイルを添付」の権限を付けてください（「ファイルを添付」がないと、自作の地図は表示されません）。招待後、通知したいチャンネルで `/quake setup` を実行します。

### 環境変数

必須なのは `DISCORD_TOKEN` と `DISCORD_CLIENT_ID` だけです。ほかの項目と既定値は [.env.example](.env.example) にあります。

| 変数 | 内容 |
|---|---|
| `DATABASE_URL` | SQLite ファイルの保存先 |
| `LOG_LEVEL` | ログの詳しさ |
| `HEALTH_PORT` | 監視用の HTTP サーバーのポート（空なら起動しない） |
| `P2PQUAKE_LOG_INCOMING` | `true` にすると、受信した情報をすべてログに出す |
| `WOLFX_WS_URL` | 緊急地震速報の予報を受け取る接続先。空にすると予報を使わない |
| `YAHOO_IMAGE_RETRY_DELAYS_MS` | 画像の取得を試みるタイミング（地震情報の受信からの経過ミリ秒） |
| `JMA_POLL_INTERVAL_MS` | 気象庁のデータを確認する間隔（ミリ秒） |

### Docker

```bash
docker build -t pwave .
docker run --rm --env-file .env -e DATABASE_URL=/data/pwave.sqlite -e HEALTH_PORT=8080 pwave node dist/scripts/register-commands.js
docker run -d --name pwave --restart unless-stopped --env-file .env \
  -e DATABASE_URL=/data/pwave.sqlite -e HEALTH_PORT=8080 -v pwave-data:/data pwave
```

同じトークンで 2 つ同時に動かすと、通知が二重に届きます。更新するときは、古いほうを止めてから起動してください。

- `/live` はプロセスが動いていれば 200 を返します（コンテナのヘルスチェック用）。
- `/ready` は Discord と P2P地震情報の両方につながっていれば 200、どちらかが切れていれば 503 を返します（監視用）。Wolfx の状態も表示しますが、判定には含めません。

### バックアップ

データベースと同じ場所の `backups/` に、1 日 1 回控えを作り、7 日分を残します。戻すときは bot を止め、データベースの `-wal` と `-shm` のファイルを消してから、控えをデータベースのファイル名でコピーします。

## 開発

```bash
npm run lint    # 型チェック
npm test        # テスト
npm run build   # dist/ に出力
npm start       # ビルド済みの bot を起動
npm run timings # 発表から投稿までにかかった時間の集計（直近30日）
```

| ディレクトリ | 役割 |
|---|---|
| `src/sources` | P2P地震情報、Wolfx、気象庁、Yahoo からの取得 |
| `src/domain` | 地震の照合や段階の判定、津波情報の解釈 |
| `src/services` | 受信、統合、通知の処理 |
| `src/storage` | SQLite への保存 |
| `src/ui` | Discord での表示（文言は `src/ui/texts`） |
| `src/commands`, `src/interactions` | Slash コマンド |
| `site` | 紹介サイト、利用規約、プライバシーポリシー（`node site/build.ts` で `site/dist` に出力） |

## 情報の出典

- [気象庁](https://www.jma.go.jp/bosai/map.html#contents=earthquake_map)（地震情報を加工して表示）
- [P2P地震情報](https://www.p2pquake.net/)（地震情報、津波予報、緊急地震速報は、気象庁の発表に基づくもの）
- [Wolfx Project](https://wolfx.jp/)（緊急地震速報。気象庁の発表に基づくもの）
- [気象庁の多言語辞書](https://www.data.jma.go.jp/developer/multilingual.html)（英語の地名と呼びかけ文。一部を加工）
- [Yahoo!天気・災害](https://typhoon.yahoo.co.jp/weather/jp/earthquake/list/)（予備の震度分布画像）
- [気象庁 予報区等GISデータ](https://www.data.jma.go.jp/developer/gis.html)・[震度観測点一覧](https://www.data.jma.go.jp/eqev/data/intens-st/)（加工して `assets/` に収録。`scripts/build-map-assets.py` で作り直せます）
- [Natural Earth](https://www.naturalearthdata.com/)（世界地図。パブリックドメイン。`scripts/build-world-map.py` で作り直せます）
- [Noto Sans JP](https://github.com/notofonts/noto-cjk)（地図の文字と、紹介サイトの英数字。SIL Open Font License 1.1）
- [BIZ UDPゴシック](https://github.com/googlefonts/morisawa-biz-ud-gothic)（紹介サイトの日本語。SIL Open Font License 1.1。`scripts/build-site-fonts.sh` で作り直せます）
- [Global Seismograph Network（IU）](https://doi.org/10.7914/SN/IU)（バナーの波形。2026 年 12 月 18 日の北海道東方沖の地震を、長野県の松代の観測点 MAJO が記録したもの）

> [!NOTE]
> Wolfx のデータを Discord への通知と地図の表示に使う PWave の形は、個別の許諾が不要な利用に当たることを、2026 年 12 月に運営者へ確認しています。出典の表示は必要です。データを API などで再配布したり、使い方を大きく変えたりする場合は、[利用規約](https://wolfx.jp/legal/terms)を確認してください。

## ライセンス

コードは [MIT](LICENSE) です。`assets/` の地図と観測点のデータは気象庁のものを加工しており、フォントは SIL Open Font License 1.1（[Noto Sans JP](assets/fonts/OFL.txt)、[BIZ UDPゴシック](site/public/fonts/OFL.txt)）に従います。
