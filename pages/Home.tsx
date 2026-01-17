
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Schedule, DiaryEntry } from '../types';
import { useNavigate } from 'react-router-dom';
import { COLORS } from '../constants';

interface HomeProps {
  schedules: Schedule[];
  entries: DiaryEntry[];
  selectedDate: string;
  onDateSelect: (date: string) => void;
  mascotImage: string;
  onMascotChange: (src: string) => void;
}

const Home: React.FC<HomeProps> = ({ schedules, entries, selectedDate, onDateSelect, mascotImage, onMascotChange }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'schedule' | 'diary'>('diary');
  const [isMascotPopupOpen, setIsMascotPopupOpen] = useState(false);
  const [tempMascot, setTempMascot] = useState(mascotImage);
  const mascotInputRef = useRef<HTMLInputElement>(null);
  
  const [userProfile, setUserProfile] = useState({
    nickname: '다꾸러님',
    points: 2500,
    moods: {} as Record<string, string>
  });

  // 팝업이 열릴 때마다 현재 마스코트 이미지를 임시 상태로 복사 (미리보기용)
  useEffect(() => {
    if (isMascotPopupOpen) {
      setTempMascot(mascotImage);
    }
  }, [isMascotPopupOpen, mascotImage]);

  const initialDate = new Date(selectedDate + 'T00:00:00');
  const [viewDate, setViewDate] = useState(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const today = new Date();

  const { calendarDays } = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= lastDate; i++) days.push(i);
    return { calendarDays: days };
  }, [year, month]);

  const weekDays = ['일', '월', '화', '수', '목', '금', '토'];

  const getDateStr = (day: number) => {
    return `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  };

  const getSchedulesForDay = (day: number) => {
    return schedules.filter(s => s.date === getDateStr(day));
  };

  const getEntryForDay = (day: number) => {
    return entries.find(e => e.date === getDateStr(day));
  };

  const getMoodIcon = (mood?: string) => {
    const defaultBear = 'https://cdn-icons-png.flaticon.com/512/3069/3069172.png';
    switch(mood) {
      case 'happy': return defaultBear;
      case 'sad': return 'https://cdn-icons-png.flaticon.com/512/4359/4359922.png';
      case 'angry': return 'https://cdn-icons-png.flaticon.com/512/3069/3069232.png';
      case 'sleepy': return 'https://cdn-icons-png.flaticon.com/512/2107/2107845.png';
      default: return defaultBear;
    }
  };

  const handleDateClick = (day: number) => {
    const dateStr = getDateStr(day);
    onDateSelect(dateStr);
    const entry = getEntryForDay(day);
    if (entry) {
      setActiveTab('diary');
    }
  };

  const handleMascotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setTempMascot(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyMascot = () => {
    onMascotChange(tempMascot);
    setIsMascotPopupOpen(false);
  };

  const selectedDateSchedules = schedules.filter(s => s.date === selectedDate);
  const selectedDateEntry = entries.find(e => e.date === selectedDate);

  const formattedSelectedDate = useMemo(() => {
    const d = new Date(selectedDate + 'T00:00:00');
    return `${d.getMonth() + 1}월 ${d.getDate()}일 ${d.toLocaleDateString('ko-KR', { weekday: 'long' })}`;
  }, [selectedDate]);

  const formatTime = (time: string) => {
    if (!time) return '';
    const [h, m] = time.split(':');
    let hours = parseInt(h);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${m} ${ampm}`;
  };

  const moods = [
    { id: 'happy', label: '행복해', emoji: '😊' },
    { id: 'sad', label: '슬퍼요', emoji: '😢' },
    { id: 'angry', label: '화나요', emoji: '😡' },
    { id: 'sleepy', label: '졸려요', emoji: '😴' }
  ];

  const handleMoodSelect = (moodId: string) => {
    setUserProfile(prev => ({
      ...prev,
      moods: { ...prev.moods, [selectedDate]: moodId }
    }));
  };

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-32 gradient-bg font-cute relative">
      <header className="flex items-center justify-between px-6 pt-12 pb-4">
        <div className="flex items-center gap-1 group cursor-pointer">
          <h1 className="text-4xl font-hand font-bold text-text-main">{year}년 {month + 1}월</h1>
          <span className="material-symbols-outlined text-text-muted text-2xl pt-1">expand_more</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setViewDate(new Date(today.getFullYear(), today.getMonth(), 1))}
            className="size-11 flex items-center justify-center rounded-full bg-white/80 shadow-sm border border-white transition-active active:scale-90"
          >
            <span className="material-symbols-outlined text-gray-500 text-2xl">calendar_today</span>
          </button>
          <button className="size-11 flex items-center justify-center rounded-full bg-white/80 shadow-sm border border-white transition-active active:scale-90">
            <span className="material-symbols-outlined text-gray-500 text-2xl">search</span>
          </button>
        </div>
      </header>

      <div className="px-5">
        <div className="bg-white/90 backdrop-blur-md rounded-[48px] shadow-xl shadow-primary/5 p-7 mb-8 border border-white/80 relative">
          <button 
            onClick={() => setIsMascotPopupOpen(true)}
            className="absolute -top-8 -right-1 transform rotate-12 z-20 transition-transform active:scale-90 hover:scale-110"
          >
            <div className="bg-accent/40 rounded-full p-2 blur-md absolute inset-0"></div>
            <img 
              src={mascotImage} 
              alt="mascot" 
              className="size-16 relative drop-shadow-md animate-bounce-gentle object-contain"
            />
          </button>
          
          <div className="grid grid-cols-7 mb-6 border-b border-dashed border-primary/10 pb-3">
            {weekDays.map((d, i) => (
              <div key={d} className={`text-sm font-bold text-center ${
                i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-300'
              }`}>
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-5">
            {calendarDays.map((d, idx) => {
              if (d === null) return <div key={`empty-${idx}`} className="h-14" />;
              
              const dayDateStr = getDateStr(d);
              const isToday = today.getFullYear() === year && today.getMonth() === month && d === today.getDate();
              const isSelected = dayDateStr === selectedDate;
              const daySchedules = getSchedulesForDay(d);
              const diaryEntry = getEntryForDay(d);
              const dayMood = userProfile.moods[dayDateStr];
              const weekdayIndex = idx % 7;
              const secondaryNum = `8.${16 + d > 30 ? (16 + d) - 30 : 16 + d}`;

              return (
                <button 
                  key={d}
                  onClick={() => handleDateClick(d)}
                  className="relative h-14 flex flex-col items-center justify-start group"
                >
                  {isSelected && (
                    <div className="absolute top-0 size-11 rounded-full flex items-center justify-center z-0 bg-primary scale-110 transition-all duration-300 shadow-lg shadow-primary/30" />
                  )}
                  {isToday && !isSelected && (
                    <div className="absolute top-0 size-11 rounded-full flex items-center justify-center z-0 bg-primary/10 transition-all duration-300" />
                  )}
                  {(diaryEntry || dayMood) && (
                    <div className="absolute top-[-4px] right-[-4px] z-30 pointer-events-none transform rotate-12">
                       <img 
                         src={dayMood ? getMoodIcon(dayMood) : (diaryEntry?.stickers?.find(s => s.type !== 'text')?.src || mascotImage)} 
                         className="size-7 object-contain drop-shadow-sm transition-transform group-hover:scale-125"
                         alt="mini sticker" 
                       />
                    </div>
                  )}
                  <span className={`relative text-xl font-hand z-20 ${
                    isSelected ? 'text-white font-bold' : 
                    (weekdayIndex === 0 ? 'text-red-400' : weekdayIndex === 6 ? 'text-blue-400' : 'text-text-main')
                  }`}>
                    {d}
                  </span>
                  <span className={`text-[8px] font-sans z-20 mt-[-2px] leading-none ${
                    d === 3 || d === 9 ? 'text-red-400' : 'text-gray-300'
                  }`}>
                    {d === 3 ? '개천절' : d === 9 ? '한글날' : secondaryNum}
                  </span>
                  <div className="flex gap-0.5 mt-1 h-1.5 justify-center z-20">
                    {daySchedules.length > 0 && daySchedules.slice(0, 3).map((s, i) => (
                      <div key={i} className="size-1.5 rounded-full border-[0.5px] border-white shadow-sm" style={{ backgroundColor: s.color }} />
                    ))}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <section className="mt-8 px-1 space-y-6">
          <div className="flex items-center justify-between gap-2 flex-nowrap px-2">
            <h3 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 tracking-tight text-text-main whitespace-nowrap">
              {activeTab === 'diary' ? (
                <>
                  <span className="material-symbols-outlined filled text-primary-dark text-3xl">menu_book</span>
                  오늘의 기록
                </>
              ) : (
                <>
                  <span className="text-accent-dark text-3xl">✨</span>
                  오늘의 계획
                </>
              )}
            </h3>
            
            <div className="bg-white/60 p-1.5 rounded-full flex border border-white/80 shrink-0">
              <button 
                onClick={() => setActiveTab('diary')}
                className={`px-5 py-1.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === 'diary' ? 'bg-primary text-white shadow-md' : 'text-[#D9C9CC]'
                }`}
              >
                일기
              </button>
              <button 
                onClick={() => setActiveTab('schedule')}
                className={`px-5 py-1.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                  activeTab === 'schedule' ? 'bg-primary text-white shadow-md' : 'text-[#D9C9CC]'
                }`}
              >
                일정
              </button>
            </div>
          </div>
          
          <div className="mt-2">
            {activeTab === 'diary' ? (
              <div className="bg-white rounded-[40px] p-6 shadow-xl shadow-primary/5 border border-white relative overflow-visible mx-2">
                <div className="absolute -top-6 -right-2 z-20 drop-shadow-lg animate-pulse">
                   <div className="bg-white rounded-full p-2 shadow-sm border border-gray-50">
                     <span className="material-symbols-outlined filled text-[#FFA44A] text-4xl">sunny</span>
                   </div>
                </div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-2xl font-hand font-bold text-text-main">{formattedSelectedDate}</span>
                  <div className="bg-primary/10 px-3 py-1 rounded-full">
                    <span className="text-[10px] text-primary-dark font-bold uppercase tracking-wider">Today's Mood</span>
                  </div>
                  <div className="ml-auto w-1 h-1 bg-gray-300 rounded-full" />
                </div>
                <div 
                  className="w-full aspect-[4/3] rounded-[32px] bg-[#FDFBF7] bg-grid-paper relative overflow-hidden shadow-inner border-[6px] border-white cursor-pointer group"
                  onClick={() => navigate(`/editor/${selectedDate}`)}
                >
                   {selectedDateEntry ? (
                     <div className="w-full h-full scale-50 origin-top-left">
                       {[...selectedDateEntry.stickers].sort((a,b) => a.zIndex - b.zIndex).map(s => (
                         s.type === 'text' ? (
                            <div key={s.id} className="absolute font-hand text-5xl whitespace-nowrap w-max" style={{ left: s.x, top: s.y, transform: `rotate(${s.rotation}deg) scale(${s.scale})`, zIndex: (s.zIndex + 10) }}>{s.src}</div>
                         ) : (
                          <img 
                            key={s.id} 
                            src={s.src} 
                            className="absolute" 
                            style={{ left: s.x, top: s.y, width: s.width, transform: `rotate(${s.rotation}deg) scale(${s.scale})`, zIndex: (s.zIndex + 10) }} 
                          />
                         )
                       ))}
                     </div>
                   ) : (
                     <div className="w-full h-full flex flex-col items-center justify-center">
                        <img src={mascotImage} className="absolute top-6 left-6 size-12 drop-shadow-sm opacity-90 rotate-[-15deg]" alt="bear deco" />
                        <img src="https://cdn-icons-png.flaticon.com/512/2107/2107845.png" className="absolute bottom-6 right-6 size-10 drop-shadow-sm opacity-90 rotate-[10deg]" alt="heart deco" />
                        <div className="size-20 bg-white rounded-full shadow-lg flex items-center justify-center border-4 border-[#FFB5C2] group-hover:scale-110 transition-transform">
                          <span className="material-symbols-outlined text-[#FFB5C2] text-5xl font-bold">add</span>
                        </div>
                     </div>
                   )}
                </div>
              </div>
            ) : (
              <div className="relative pl-10 pr-4">
                <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-primary/20 rounded-full" />
                <div className="space-y-8 pb-10">
                  {selectedDateSchedules.length > 0 ? (
                    selectedDateSchedules.map((s) => (
                      <div key={s.id} className="relative">
                        <div 
                          className="absolute -left-6 top-10 size-6 rounded-full border-4 border-white shadow-md z-10"
                          style={{ backgroundColor: s.color }}
                        />
                        <div 
                          className="bg-white/95 rounded-[40px] p-6 shadow-xl shadow-black/[0.03] border border-white flex items-center justify-between group cursor-pointer transition-all hover:translate-x-1"
                          onClick={() => navigate(`/add-schedule`)}
                        >
                          <div className="space-y-1.5">
                            <p className="text-xs font-bold text-soda uppercase tracking-widest opacity-80">
                              {formatTime(s.startTime)} - {formatTime(s.endTime || '')}
                            </p>
                            <h4 className="text-2xl font-hand font-bold text-text-main group-hover:text-primary transition-colors">
                              {s.title}
                            </h4>
                            <p className="text-sm text-text-muted font-cute">
                              {s.memo || s.location || '할 일 기록하기'}
                            </p>
                          </div>
                          <div 
                            className="size-12 rounded-2xl flex items-center justify-center"
                            style={{ backgroundColor: `${s.color}15`, color: s.color }}
                          >
                            <span className="material-symbols-outlined text-3xl">
                              {s.title.includes('카페') ? 'book' : s.title.includes('쇼핑') ? 'shopping_bag' : 'event_note'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-20 relative">
                      <div className="absolute -left-6 top-1/2 -translate-y-1/2 size-6 rounded-full border-4 border-white bg-gray-100 shadow-sm z-10" />
                      <p className="font-hand text-3xl text-text-muted opacity-40">아직 등록된 일정이 없어요 🌿</p>
                    </div>
                  )}
                  <div className="relative pt-4 pl-2">
                    <button 
                      onClick={() => navigate('/add-schedule')}
                      className="flex items-center gap-3 text-primary font-bold group"
                    >
                      <div className="size-10 bg-white rounded-full shadow-md flex items-center justify-center group-active:scale-90 transition-transform">
                        <span className="material-symbols-outlined font-bold">add</span>
                      </div>
                      <span className="font-hand text-2xl">새 일정 추가하기</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {isMascotPopupOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-white/20 backdrop-blur-sm" 
            onClick={() => setIsMascotPopupOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-white/40 backdrop-blur-2xl rounded-[60px] p-8 shadow-2xl border border-white/50 overflow-hidden flex flex-col items-center">
            {/* Clickable Image Area for Upload */}
            <div 
              onClick={() => mascotInputRef.current?.click()}
              className="relative w-full aspect-square rounded-[48px] overflow-hidden bg-white/50 shadow-inner mb-6 flex items-center justify-center cursor-pointer group active:scale-[0.98] transition-all"
            >
               <img 
                src={tempMascot} 
                className="w-full h-full object-contain p-4 scale-110 group-hover:scale-[1.15] transition-transform duration-300" 
                alt="Mascot Preview" 
               />
               <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
               <button 
                className="absolute bottom-4 right-4 size-10 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white active:scale-90 transition-transform shadow-lg"
               >
                 <span className="material-symbols-outlined text-xl">photo_camera</span>
               </button>
            </div>
            
            <div className="flex w-full gap-3 mb-8">
              {/* 이미지 변경 버튼: 클릭 시 임시 마스코트를 실제 마스코트로 저장 */}
              <button 
                onClick={handleApplyMascot}
                className="flex-1 bg-[#FFB5C2] text-white py-4 rounded-[28px] font-bold text-lg shadow-lg shadow-pink-200/50 flex items-center justify-center gap-2 active:scale-95 transition-all relative overflow-hidden"
              >
                <span className="material-symbols-outlined text-2xl">image</span> 이미지 변경
              </button>
              {/* 실제 파일 입력 필드 */}
              <input 
                type="file" 
                ref={mascotInputRef} 
                hidden 
                accept="image/*" 
                onChange={handleMascotUpload} 
              />
            </div>
            
            <div className="w-full mb-8">
              <p className="text-center text-[10px] font-black text-text-muted tracking-[0.2em] mb-4 uppercase">Mood of the Day</p>
              <div className="flex justify-between items-center px-2">
                {moods.map((mood) => (
                  <button 
                    key={mood.id}
                    onClick={() => handleMoodSelect(mood.id)}
                    className="flex flex-col items-center gap-2 group"
                  >
                    <div className={`size-16 rounded-full flex items-center justify-center text-3xl shadow-lg transition-all duration-300 transform group-active:scale-90 ${
                      userProfile.moods[selectedDate] === mood.id 
                      ? 'bg-accent scale-110 ring-4 ring-primary/20' 
                      : 'bg-white/60 hover:bg-white'
                    }`}>
                      {mood.emoji}
                    </div>
                    <span className={`text-xs font-bold ${
                      userProfile.moods[selectedDate] === mood.id ? 'text-primary' : 'text-text-muted'
                    }`}>
                      {mood.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="w-full bg-white/80 rounded-[40px] p-5 shadow-sm mb-6 flex items-center gap-4">
              <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                <img src={mascotImage} className="w-full h-full object-contain" alt="mini mascot" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg text-text-main">{userProfile.nickname}</h4>
                <p className="text-[10px] text-text-muted">오늘도 다꾸 하셨나요?</p>
              </div>
              <div className="bg-white px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm border border-gray-100">
                <span className="text-lg">🍒</span>
                <span className="font-bold text-sm text-[#FF4D4D]">{userProfile.points.toLocaleString()}P</span>
              </div>
            </div>
            
            <div className="flex w-full gap-3">
               <button className="flex-1 bg-[#D0F0C0] text-[#4A6D3A] py-5 rounded-[32px] font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all">
                 <span className="material-symbols-outlined filled">layers</span> 내 스티커
               </button>
               <button className="flex-1 bg-[#FFB5C2] text-white py-5 rounded-[32px] font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all">
                 <span className="material-symbols-outlined filled">shopping_bag</span> 상점 가기
               </button>
            </div>
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-white/50 rounded-full" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
