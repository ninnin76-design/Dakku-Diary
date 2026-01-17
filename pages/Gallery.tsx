
import React from 'react';
import { DiaryEntry } from '../types';
import { useNavigate } from 'react-router-dom';

interface GalleryProps {
  entries: DiaryEntry[];
}

const Gallery: React.FC<GalleryProps> = ({ entries }) => {
  const navigate = useNavigate();

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-32 gradient-bg">
      <header className="p-6 pb-2">
        <h2 className="text-3xl font-hand font-bold text-text-main">나의 보관함</h2>
      </header>

      <div className="px-6 grid grid-cols-2 gap-4 mt-4">
        {entries.length === 0 ? (
          <div className="col-span-2 text-center py-20 text-gray-400 font-hand text-2xl">
            아직 기록된 일기가 없어요.<br/>첫 일기를 써보세요! ✨
          </div>
        ) : (
          entries.map((entry) => (
            <div 
              key={entry.id}
              className="bg-white p-2 pb-4 shadow-sm rounded-sm transform hover:-translate-y-1 transition-all duration-300 relative group cursor-pointer"
              onClick={() => navigate(`/editor/${entry.date}`)}
            >
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-12 h-3 bg-pink-100/50 z-[20]" />
              <div className="aspect-[3/4] bg-stone-100 overflow-hidden relative">
                {entry.stickers.some(s => s.type === 'photo') ? (
                  <img src={entry.stickers.find(s => s.type === 'photo')?.src} className="w-full h-full object-cover" alt="Diary photo" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center opacity-20 grayscale">
                    <span className="material-symbols-outlined text-4xl">image</span>
                  </div>
                )}
                {entry.stickers.length > 0 && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden scale-50 origin-top-left">
                    {[...entry.stickers].sort((a,b) => a.zIndex - b.zIndex).map(s => (
                      s.type === 'text' ? (
                        <div 
                          key={s.id} 
                          className="absolute font-hand text-2xl whitespace-nowrap w-max opacity-80" 
                          style={{ left: s.x, top: s.y, transform: `rotate(${s.rotation}deg) scale(${s.scale})`, zIndex: s.zIndex }}
                        >
                          {s.src}
                        </div>
                      ) : (
                        <img 
                          key={s.id} 
                          src={s.src} 
                          className="absolute opacity-80" 
                          style={{ left: s.x, top: s.y, width: (s.width || 80), transform: `rotate(${s.rotation}deg) scale(${s.scale})`, zIndex: s.zIndex }}
                        />
                      )
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-3 px-1">
                <p className="font-hand text-lg font-bold truncate leading-none">{entry.title}</p>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">{entry.date}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Gallery;
