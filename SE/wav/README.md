# 効果音（さしかえ用 wav）

ここの wav は、いま仮で鳴らしている合成音を書き出したものです。**同じ名前の wav に置きかえるだけ**で、ゲームの音が変わります（コードの変更は不要）。

- 形式: wav（16bit・モノラル・22050Hz で作ってありますが、ステレオ・44100Hz でも鳴ります）。
- 大きさ: ゲームは wav を音量 0.2 で鳴らします。置きかえた音が大きすぎる・小さすぎるときは、`js/sound.js` の `SFX_LOUD` に `{ tap: 1.5 }` のように1行足します。
- ファイルを消すと、元の合成音に戻ります。
- 仮の wav を作り直す: `node docs/render_sfx.js`（ある wav は上書きしない）、全部は `--force`、1つだけは `node docs/render_sfx.js tap`。
- 新しい音を足す: `js/sound.js` の `SFX`（`/*SFX-BEGIN*/`〜）に1行足し、ゲーム側で `sfx('なまえ')` を呼び、`node docs/render_sfx.js` で wav を作る。

| なまえ | 鳴るところ |
|---|---|
| tap | ふつうのボタン・えらぶ |
| pick | 道具や部品を えらぶ・もつ |
| ok | きまった・おいた（小さい） |
| back | やめる・とじる・もどす |
| ng | できない・たりない |
| on / off | まち・ガイド・おりかえし の ON/OFF |
| up / down | かおスタンプを 大きく／小さく |
| zoom_in / zoom_out | ＋／− ズーム |
| speed0 / speed1 / speed2 | はやさ（ゆっくり／ふつう／はやい） |
| cars | でんしゃの りょうすう を かえた |
| sure | 「ほんとに？」（けす の 1回目） |
| place | 線路・建物を おいた |
| rotate | まわす |
| erase | けす |
| toggle | わかれみち・えらびの きりかえ |
| coin | お金が入った |
| buy | かった・つくった |
| chug1 / chug2 | 走るときの コトコト（こうごに） |
| build_enter | つくるモードに はいった |
| undo / redo | もどす／やりなおす |
| trace_choice | なぞった線が ぐちゃぐちゃ（えらんでね） |
| route_done | 🔀ぶんき の みちが きまった |
| station_chime | 駅に とまって お金（チャイム） |
| station_near | 駅が ちかいよ |
| evict_move | 自動の家が ひっこした |
| road_link | 施設から 道路を つないだ |
| train_store | 電車を しまった |
| hint_ok | ヒントの 「たまった！」 |
| tut_ok | れんしゅうの 手順が できた |
| stamp | スタンプを もらった |
| grow_start / grow_done | まちの 工事が はじまった／できた |
| shutter | しゃしんの シャッター |
| siren_hospital / siren_police / siren_fire | きゅうきゅうしゃ／パトカー／しょうぼうしゃ の 出動 |

BGM・走行音・警笛・踏切・発車ベル・雨は、すでに mp3/ogg（`BGM/`・`SE/`）で、この一覧には入っていません。
