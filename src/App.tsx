import { useEffect, useRef, useState } from 'react';
import Peer from 'peerjs';

function App() {
  const [peerId, setPeerId] = useState<string>('');
  const [remoteId, setRemoteId] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const peerInstance = useRef<Peer | null>(null);

  useEffect(() => {
    const peer = new Peer();

    peer.on('open', (id) => {
      setPeerId(id);
    });

    // スマホなどから映像を受信したときの処理
    peer.on('call', (call) => {
      call.answer(); // 受信側はカメラなしで応答
      call.on('stream', (remoteStream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = remoteStream;
          videoRef.current.play().catch(console.error);
        }
      });
    });

    peerInstance.current = peer;
    return () => peer.destroy();
  }, []);

  // スマホ側から自分のカメラ映像をPCに送信する処理
  const startCameraAndCall = async () => {
    if (!remoteId) return alert('接続先のIDを入力してください');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // 背面カメラを優先
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      peerInstance.current?.call(remoteId, stream);
    } catch (err) {
      console.error('カメラ取得エラー:', err);
      alert('カメラの起動に失敗しました。権限を確認してください。');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">スマホ映像モニター</h1>

      <div className="mb-4 space-y-2">
        <p className="text-sm">自分のID: <span className="font-mono font-bold">{peerId || '取得中...'}</span></p>
        <div className="flex gap-2">
          <input
            type="text"
            value={remoteId}
            onChange={(e) => setRemoteId(e.target.value)}
            placeholder="PC側のIDを入力"
            className="border p-2 rounded"
          />
          <button
            onClick={startCameraAndCall}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            映像を送信（スマホ）
          </button>
        </div>
      </div>

      {/* 映像表示エリア（mutedとplaysInlineが必須） */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="w-full max-w-2xl bg-black rounded"
      />
    </div>
  );
}

export default App;