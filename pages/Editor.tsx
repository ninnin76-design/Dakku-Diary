
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Sticker, DiaryEntry, CanvasItemType } from '../types';
import { STICKER_ASSETS } from '../constants';

interface EditorProps {
  onSave: (entry: DiaryEntry) => void;
}

type DragMode = 'move' | 'rotate' | 'scale-tl' | 'scale-tr' | 'scale-bl' | 'scale-br';

const Editor: React.FC<EditorProps> = ({ onSave }) => {
  const { date } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState<Sticker[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showStickerSheet, setShowStickerSheet] = useState(false);
  const [showLayerSheet, setShowLayerSheet] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // 드래그 및 변형을 위한 상태
  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<DragMode | null>(null);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [initialItemState, setInitialItemState] = useState<Sticker | null>(null);

  const selectedItem = items.find(item => item.id === selectedId);

  // 정렬된 아이템 (렌더링용)
  const sortedItems = [...items].sort((a, b) => a.zIndex - b.zIndex);

  const addItem = (type: CanvasItemType, content: string) => {
    const nextZ = items.length > 0 ? Math.max(...items.map(i => i.zIndex)) + 1 : 1;
    const newItem: Sticker = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      src: content,
      x: 50 + Math.random() * 50,
      y: 100 + Math.random() * 50,
      scale: 1,
      rotation: 0,
      zIndex: nextZ,
      width: type === 'photo' ? 240 : (type === 'text' ? undefined : 100)
    };
    setItems(prev => [...prev, newItem]);
    setSelectedId(newItem.id);
    setShowStickerSheet(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => addItem('photo', ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDuplicate = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!selectedItem) return;
    const nextZ = Math.max(...items.map(i => i.zIndex)) + 1;
    const newItem = {
      ...selectedItem,
      id: Math.random().toString(36).substr(2, 9),
      x: selectedItem.x + 20,
      y: selectedItem.y + 20,
      zIndex: nextZ
    };
    setItems(prev => [...prev, newItem]);
    setSelectedId(newItem.id);
  };

  const handleDelete = (e?: React.MouseEvent, id?: string) => {
    e?.stopPropagation();
    const targetId = id || selectedId;
    if (!targetId) return;
    setItems(prev => prev.filter(item => item.id !== targetId));
    if (targetId === selectedId) setSelectedId(null);
  };

  const moveLayer = (e: React.MouseEvent, id: string | null, direction: 'front' | 'back') => {
    e.stopPropagation();
    if (!id) return;
    setItems(prev => {
      let newItems = [...prev];
      const idx = newItems.findIndex(i => i.id === id);
      if (idx === -1) return prev;

      const otherZs = newItems.filter(i => i.id !== id).map(i => i.zIndex);
      
      if (direction === 'front') {
        newItems[idx].zIndex = otherZs.length > 0 ? Math.max(...otherZs) + 1 : 1;
      } else {
        newItems[idx].zIndex = otherZs.length > 0 ? Math.min(...otherZs) - 1 : 0;
      }

      // z-index 정규화: 0보다 작아지지 않게 보정 (사라짐 방지)
      const minZ = Math.min(...newItems.map(i => i.zIndex));
      if (minZ < 0) {
        const shift = Math.abs(minZ);
        newItems = newItems.map(item => ({ ...item, zIndex: item.zIndex + shift }));
      }
      
      return newItems;
    });
  };

  const onMouseDown = (e: React.MouseEvent | React.TouchEvent, mode: DragMode, id?: string) => {
    e.stopPropagation();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const targetId = id || selectedId;
    if (targetId) setSelectedId(targetId);
    
    const item = items.find(i => i.id === targetId);
    if (item) {
      setIsDragging(true);
      setDragMode(mode);
      setStartPos({ x: clientX, y: clientY });
      setInitialItemState({ ...item });
    }
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging || !selectedId || !initialItemState || !dragMode) return;
      
      const clientX = 'touches' in e ? (e as TouchEvent).touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;
      
      const dx = clientX - startPos.x;
      const dy = clientY - startPos.y;

      setItems(prev => prev.map(item => {
        if (item.id !== selectedId) return item;

        if (dragMode === 'move') {
          return { ...item, x: initialItemState.x + dx, y: initialItemState.y + dy };
        } else if (dragMode === 'rotate') {
          return { ...item, rotation: initialItemState.rotation + dx * 0.8 };
        } else if (dragMode.startsWith('scale')) {
          let factor = (dragMode === 'scale-tr' || dragMode === 'scale-br') ? dx : -dx;
          const sensitivity = item.type === 'photo' ? 0.003 : 0.005;
          const newScale = Math.max(0.1, initialItemState.scale + factor * sensitivity);
          return { ...item, scale: newScale };
        }
        return item;
      }));
    };

    const handleUp = () => {
      setIsDragging(false);
      setDragMode(null);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
      window.addEventListener('touchmove', handleMove);
      window.addEventListener('touchend', handleUp);
    }
    
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [isDragging, dragMode, selectedId, initialItemState, startPos]);

  const handleSave = () => {
    onSave({
      id: Math.random().toString(36).substr(2, 9),
      date: date || '',
      title: '나의 다꾸 일기',
      content: '',
      stickers: items
    });
    navigate('/gallery');
  };

  const formattedDate = date ? `${date.split('-')[1]}월 ${date.split('-')[2]}일, ${new Date(date).toLocaleDateString('ko-KR', {weekday: 'long'})}` : '';

  return (
    <div className="flex-1 flex flex-col bg-[#FDFBF7] h-screen overflow-hidden font-cute">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 z-[100]">
        <button onClick={() => navigate(-1)} className="p-2 active:scale-90 transition-transform">
          <span className="material-symbols-outlined text-2xl text-gray-800">chevron_left</span>
        </button>
        <h2 className="text-xl font-bold text-gray-800">{formattedDate}</h2>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowLayerSheet(true)}
            className={`p-2 rounded-full transition-colors ${showLayerSheet ? 'bg-primary/10 text-primary' : 'text-gray-600'}`}
          >
            <span className="material-symbols-outlined">layers</span>
          </button>
          <button 
            onClick={handleSave} 
            className="bg-primary-light text-primary-dark font-bold px-5 py-1.5 rounded-full shadow-sm hover:brightness-95 active:scale-95 transition-all"
          >
            완료
          </button>
        </div>
      </header>

      {/* Canvas Area */}
      <main 
        ref={canvasRef}
        className="flex-1 relative bg-grid-paper overflow-hidden touch-none"
        onClick={() => setSelectedId(null)}
      >
        {sortedItems.map((item) => (
          <div 
            key={item.id}
            onMouseDown={(e) => onMouseDown(e, 'move', item.id)}
            onTouchStart={(e) => onMouseDown(e, 'move', item.id)}
            onClick={(e) => e.stopPropagation()}
            className={`absolute select-none group`}
            style={{ 
              left: item.x, 
              top: item.y, 
              transform: `rotate(${item.rotation}deg) scale(${item.scale})`,
              zIndex: selectedId === item.id ? 2000 : item.zIndex, // 선택 시 항상 최상단에 보이게 처리
              transformOrigin: 'center center'
            }}
          >
            {selectedId === item.id && (
              <>
                {/* Dashed Border Line */}
                <div className="absolute -inset-2 border-2 border-primary rounded-lg pointer-events-none border-dashed opacity-60" />
                
                {/* Rotate Handle */}
                <div 
                  className="absolute -top-16 left-1/2 -translate-x-1/2 size-12 bg-white border-2 border-primary rounded-full flex items-center justify-center cursor-alias shadow-xl z-[60] active:scale-125 transition-transform"
                  onMouseDown={(e) => onMouseDown(e, 'rotate')}
                  onTouchStart={(e) => onMouseDown(e, 'rotate')}
                >
                  <span className="material-symbols-outlined text-primary text-xl">refresh</span>
                  <div className="absolute top-11 left-1/2 -translate-x-1/2 w-0.5 h-5 bg-primary/40" />
                </div>

                {/* Corner Scaling Handles (Matching the provided UI image - Pink Circles) */}
                <div 
                  className="absolute -top-6 -left-6 size-10 bg-white border-[3px] border-primary rounded-full cursor-nwse-resize shadow-lg flex items-center justify-center z-[60]" 
                  onMouseDown={(e) => onMouseDown(e, 'scale-tl')} 
                  onTouchStart={(e) => onMouseDown(e, 'scale-tl')}
                >
                  <div className="size-4 bg-primary/40 rounded-full" />
                </div>
                
                <div 
                  className="absolute -top-6 -right-6 size-10 bg-white border-[3px] border-primary rounded-full cursor-nesw-resize shadow-lg flex items-center justify-center z-[60]" 
                  onMouseDown={(e) => onMouseDown(e, 'scale-tr')} 
                  onTouchStart={(e) => onMouseDown(e, 'scale-tr')}
                >
                  <div className="size-4 bg-primary/40 rounded-full" />
                </div>

                <div 
                  className="absolute -bottom-6 -left-6 size-10 bg-white border-[3px] border-primary rounded-full cursor-nesw-resize shadow-lg flex items-center justify-center z-[60]" 
                  onMouseDown={(e) => onMouseDown(e, 'scale-bl')} 
                  onTouchStart={(e) => onMouseDown(e, 'scale-bl')}
                >
                  <div className="size-4 bg-primary/40 rounded-full" />
                </div>

                <div 
                  className="absolute -bottom-6 -right-6 size-10 bg-white border-[3px] border-primary rounded-full cursor-nwse-resize shadow-lg flex items-center justify-center z-[60]" 
                  onMouseDown={(e) => onMouseDown(e, 'scale-br')} 
                  onTouchStart={(e) => onMouseDown(e, 'scale-br')}
                >
                  <div className="size-4 bg-primary/40 rounded-full" />
                </div>
              </>
            )}
            {item.type === 'photo' || item.type === 'sticker' ? (
              <img src={item.src} className={`pointer-events-none drop-shadow-md ${item.type === 'photo' ? 'bg-white p-2 shadow-xl border border-gray-100 rounded-sm' : ''}`} style={{ width: item.width }} alt="canvas item" />
            ) : (
              <div className="px-4 py-2 font-hand text-4xl text-text-main whitespace-nowrap drop-shadow-sm pointer-events-none w-max">{item.src}</div>
            )}
          </div>
        ))}

        {selectedId && !isDragging && (
          <div className="absolute bottom-32 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md rounded-[32px] shadow-2xl border border-gray-100 flex items-center p-2 z-[3000] animate-in fade-in slide-in-from-bottom-2 duration-200">
            <button onClick={(e) => moveLayer(e, selectedId, 'front')} className="flex flex-col items-center px-4 py-2 hover:bg-primary/5 rounded-2xl transition-colors">
              <span className="material-symbols-outlined text-gray-700 text-2xl">vertical_align_top</span>
              <span className="text-[10px] font-bold text-gray-500 mt-1">앞으로</span>
            </button>
            <div className="w-px h-10 bg-gray-100 mx-2" />
            <button onClick={(e) => moveLayer(e, selectedId, 'back')} className="flex flex-col items-center px-4 py-2 hover:bg-primary/5 rounded-2xl transition-colors">
              <span className="material-symbols-outlined text-gray-700 text-2xl">vertical_align_bottom</span>
              <span className="text-[10px] font-bold text-gray-500 mt-1">뒤로</span>
            </button>
            <div className="w-px h-10 bg-gray-100 mx-2" />
            <button onClick={handleDuplicate} className="flex flex-col items-center px-4 py-2 hover:bg-primary/5 rounded-2xl transition-colors">
              <span className="material-symbols-outlined text-gray-700 text-2xl">content_copy</span>
              <span className="text-[10px] font-bold text-gray-500 mt-1">복제</span>
            </button>
            <div className="w-px h-10 bg-gray-100 mx-2" />
            <button onClick={(e) => handleDelete(e)} className="flex flex-col items-center px-4 py-2 hover:bg-red-50 rounded-2xl transition-colors text-red-500">
              <span className="material-symbols-outlined text-2xl filled">delete</span>
              <span className="text-[10px] font-bold mt-1">삭제</span>
            </button>
          </div>
        )}
      </main>

      {/* Bottom Menu Bar */}
      <div className="bg-white/80 backdrop-blur-xl border-t border-gray-50 p-4 pb-8 z-50">
        <div className="max-w-xs mx-auto bg-white rounded-full shadow-xl border border-gray-100 h-16 flex items-center justify-around px-4">
          <button onClick={() => setShowStickerSheet(true)} className="flex flex-col items-center gap-0.5"><div className="size-10 rounded-full bg-accent/20 flex items-center justify-center text-accent-dark"><span className="material-symbols-outlined filled">sentiment_satisfied</span></div><span className="text-[9px] font-bold text-gray-400">스티커</span></button>
          <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-0.5"><div className="size-10 rounded-full bg-secondary/20 flex items-center justify-center text-secondary"><span className="material-symbols-outlined filled">image</span></div><span className="text-[9px] font-bold text-gray-400">사진</span><input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handlePhotoUpload} /></button>
          <button onClick={() => { const t = prompt('무슨 말을 적을까요?'); if (t) addItem('text', t); }} className="relative -top-2 scale-110"><div className="size-14 rounded-full bg-primary shadow-lg flex items-center justify-center text-white border-4 border-white"><span className="material-symbols-outlined filled text-2xl">edit</span></div><span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-primary-dark whitespace-nowrap">텍스트</span></button>
          <button className="flex flex-col items-center gap-0.5"><div className="size-10 rounded-full bg-mint/20 flex items-center justify-center text-[#4A6D3A]"><span className="material-symbols-outlined filled">brush</span></div><span className="text-[9px] font-bold text-gray-400">브러쉬</span></button>
          <button className="flex flex-col items-center gap-0.5"><div className="size-10 rounded-full bg-lavender/20 flex items-center justify-center text-lavender"><span className="material-symbols-outlined filled">ink_eraser</span></div><span className="text-[9px] font-bold text-gray-400">지우개</span></button>
        </div>
      </div>

      {showLayerSheet && (
        <div className="fixed inset-0 z-[210] flex items-end justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="absolute inset-0" onClick={() => setShowLayerSheet(false)} />
          <div className="relative w-full max-w-md bg-white rounded-t-[40px] p-6 pb-12 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
            <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-6" />
            <div className="flex items-center justify-between mb-6 px-2">
              <h3 className="text-xl font-bold text-gray-800">레이어 관리 ({items.length})</h3>
              <button onClick={() => setShowLayerSheet(false)} className="text-primary font-bold">닫기</button>
            </div>
            <div className="space-y-3 max-h-[50vh] overflow-y-auto no-scrollbar px-2 pb-4">
              {[...items].sort((a, b) => b.zIndex - a.zIndex).map((item) => (
                <div key={item.id} className={`flex items-center gap-4 p-3 rounded-2xl border ${selectedId === item.id ? 'bg-primary/5 border-primary shadow-sm' : 'bg-gray-50 border-transparent'}`} onClick={() => { setSelectedId(item.id); setShowLayerSheet(false); }}>
                  <div className="size-12 rounded-xl bg-white border border-gray-100 flex items-center justify-center">{item.type === 'text' ? <span className="text-xl font-hand">T</span> : <img src={item.src} className="size-10 object-contain" alt="layer preview" />}</div>
                  <div className="flex-1 overflow-hidden"><p className="text-sm font-bold truncate text-gray-700">{item.type === 'text' ? item.src : (item.type === 'photo' ? '사진' : '스티커')}</p><p className="text-[10px] text-gray-400">Layer {item.zIndex}</p></div>
                  <div className="flex items-center gap-1">
                    <button onClick={(e) => moveLayer(e, item.id, 'front')} className="p-2 bg-white rounded-lg text-gray-400 hover:text-primary"><span className="material-symbols-outlined text-lg">arrow_upward</span></button>
                    <button onClick={(e) => moveLayer(e, item.id, 'back')} className="p-2 bg-white rounded-lg text-gray-400 hover:text-primary"><span className="material-symbols-outlined text-lg">arrow_downward</span></button>
                    <button onClick={(e) => handleDelete(e, item.id)} className="p-2 bg-white rounded-lg text-red-400"><span className="material-symbols-outlined text-lg">delete</span></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showStickerSheet && (
        <div className="fixed inset-0 z-[210] flex items-end justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="absolute inset-0" onClick={() => setShowStickerSheet(false)} />
          <div className="relative w-full max-w-md bg-white rounded-t-[40px] p-6 pb-12 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
            <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-6" />
            <h3 className="text-xl font-bold text-gray-800 mb-6 px-2">나의 스티커 북 📔</h3>
            <div className="grid grid-cols-4 gap-4 max-h-[40vh] overflow-y-auto no-scrollbar px-2 pb-4">
              {STICKER_ASSETS.map((asset, i) => (
                <button key={i} onClick={() => addItem('sticker', asset)} className="aspect-square p-3 bg-gray-50 rounded-[24px] hover:bg-primary/5 active:scale-90 transition-all flex items-center justify-center group"><img src={asset} className="w-full h-full object-contain drop-shadow-sm group-hover:scale-110 transition-transform" alt="sticker" /></button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Editor;
