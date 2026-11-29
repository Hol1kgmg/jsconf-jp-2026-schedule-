# Tech Event Schedule Manager

Your schedule, across every tech event.

複数の技術イベント・カンファレンスのスケジュールをまとめて表示・管理できる、Vanilla JavaScript 製の軽量なスケジュールマネージャーです。

Vanilla JavaScript で動作する、複数イベント対応のスケジュールビューアです。ビルドツールやフレームワークは不要で、GitHub Pages などの静的ホスティングで動作します。

## ローカルでの確認

ES Modules と JSON を読み込むため、ファイルを直接開くのではなくローカル HTTP サーバーを使ってください。

```bash
python3 -m http.server 8000
```

ブラウザで http://localhost:8000 を開きます。

## イベントの追加

1. `data/schedules/` にイベントの JSON ファイルを追加します。
2. `events.json` の `events` 配列にイベント情報を追加します。
3. `events/<イベントID>/index.html` にイベント個別ページを追加します（既存の `events/jsconf-jp-2026/index.html` をテンプレートとしてコピーし、相対パスを維持してください）。

トップページは `events.json` からイベントカードを自動生成します。各カードは `events/<イベントID>/` へ移動し、個別ページはURLのイベントIDに対応するスケジュールを表示します。

`events.json` の例：

```json
{
  "events": [
    {
      "id": "example-conf-2027",
      "name": "Example Conference 2027",
      "subtitle": "Track A・B｜日本語版",
      "schedule": "./data/schedules/example-conf-2027.json",
      "officialScheduleUrl": "https://example.com/schedule",
      "officialScheduleLabel": "公式スケジュール"
    }
  ]
}
```

スケジュール JSON の形式：

```json
{
  "id": "example-conf-2027",
  "name": "Example Conference 2027",
  "date": "2027-01-01",
  "tracks": ["Track A", "Track B"],
  "slots": [
    {
      "time": "10:00–10:30",
      "events": [
        ["セッション", "セッションタイトル", "登壇者", "Japanese"],
        null
      ]
    },
    {
      "time": "10:30–11:00",
      "shared": "休憩"
    }
  ]
}
```

- `tracks` の配列がトラック数と表示名を決めます。トラック数はイベントごとに変更できます。
- `slots` は時間帯ごとの配列です。
- `events` は `tracks` と同じ順序でセッションを並べます。空きトラックは `null` にします。
- 全トラック共通の予定（休憩・開場など）は `shared` を使います。
- `events.json` に登録したイベントだけがセレクターに表示されます。

## URL共有

イベントIDは `event`、選択したセッションは `s` クエリパラメーターに保存されます。イベントを切り替えると前のイベントの選択状態は引き継がれません。
