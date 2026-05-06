// ==============================================================================
// English Quest - 音読チャレンジ Google Apps Script (GAS) バックエンド
// ==============================================================================
// 【初期設定手順】
// 1. Google Driveの適当な場所に「新しいフォルダ」を作成（例：EnglishQuest_Audio）
// 2. 作成したフォルダのURLからIDをコピーし、下の FOLDER_ID に貼り付け
// 3. 同じフォルダ内に「Google スプレッドシート」を新規作成
// 4. スプレッドシートのURLからIDをコピーし、下の SHEET_ID に貼り付け
// 5. 1行目にヘッダーを記入（例: A1:タイムスタンプ, B1:名前, C1:レッスン, D1:パート, E1:AIスコア, F1:音声リンク）
// 6. 「デプロイ」>「新しいデプロイ」>「ウェブアプリ」として公開
// 7. アクセスできるユーザーを「全員」にしてデプロイし、URLをコピー
// 8. js/components/data.js の SHEET_API_URL にコピーしたURLを貼り付け
// ==============================================================================

const FOLDER_ID = 'ここにフォルダのIDを貼り付けてください'; // 例: 1A2b3C4d5E...
const SHEET_ID = 'ここにスプレッドシートのIDを貼り付けてください'; // 例: 1xYz...

function doPost(e) {
  try {
    // 送信されたJSONデータをパース
    const data = JSON.parse(e.postData.contents);
    const audioBase64 = data.audioData;
    const filename = data.filename || 'audio.webm';
    const mimeType = data.mimeType || 'audio/webm';
    
    // 生徒の情報
    const nickname = data.nickname || '名無し';
    const lessonId = data.lessonId || 'Unknown Lesson';
    const partId = data.partId || 'Unknown Part';
    const aiScore = data.score !== undefined ? data.score : '-';
    
    // 1. Google Driveに音声ファイルを保存
    // "data:audio/webm;base64,XXXXX..." のカンマ以降を抽出
    const base64Data = audioBase64.split(',')[1] || audioBase64; 
    const decodedAudio = Utilities.base64Decode(base64Data);
    const blob = Utilities.newBlob(decodedAudio, mimeType, filename);
    
    const folder = DriveApp.getFolderById(FOLDER_ID);
    const file = folder.createFile(blob);
    
    // 先生がクリックしてすぐ聞けるように閲覧権限を付与（リンクを知っている全員）
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const fileUrl = file.getUrl();
    
    // 2. スプレッドシートに記録
    const sheet = SpreadsheetApp.openById(SHEET_ID).getActiveSheet();
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm:ss");
    
    // [タイムスタンプ, 名前, レッスン, パート, AIスコア, 音声リンク] の順で行を追加
    sheet.appendRow([
      timestamp,
      nickname,
      lessonId,
      partId,
      aiScore,
      fileUrl
    ]);
    
    // 成功レスポンスを返す
    return ContentService.createTextOutput(JSON.stringify({ 
      success: true, 
      fileUrl: fileUrl 
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // エラーハンドリング
    return ContentService.createTextOutput(JSON.stringify({ 
      success: false, 
      error: error.toString() 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  // GETアクセス時の動作確認用
  return ContentService.createTextOutput("English Quest Audio Backend is running!");
}
