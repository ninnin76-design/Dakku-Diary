
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Schedule, Priority } from '../types';
import { COLORS } from '../constants';

interface AddScheduleProps {
  onAdd: (s: Schedule) => void;
  defaultDate: string;
}

const AddSchedule: React.FC<AddScheduleProps> = ({ onAdd, defaultDate }) => {
  const navigate = useNavigate();
  
  // 날짜 문자열 포맷 헬퍼 (YYYY-MM-DD)
  const toDateString = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  // 시간 포맷 헬퍼 (24h -> 오전/오후 12h)
  const formatTimeDisplay = (timeStr: string) => {
    if (!timeStr) return '';
    const [hoursStr, minutes] = timeStr.split(':');
    let hours = parseInt(hoursStr);
    const period = hours >= 12 ? '오후' : '오전';
    if (hours > 12) hours -= 12;
    if (hours === 0) hours = 12;
    return `${period} ${hours}:${minutes}`;
  };

  // Main Form State
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [color, setColor] = useState(COLORS.strawberry);
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:30');
  const [isDDay, setIsDDay] = useState(false);
  const [reminder, setReminder] = useState('10'); // minutes
  const [location, setLocation] = useState('');
  const [memo, setMemo] = useState('');

  // Modals State
  const [showCalendar, setShowCalendar] = useState(false);
  const [showReminderPicker, setShowReminderPicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timePickerTarget, setTimePickerTarget] = useState<'start' | 'end'>('start');
  
  const [viewDate, setViewDate] = useState(new Date(date + 'T00:00:00'));
  const [tempDate, setTempDate] = useState(date);

  // Time Picker Temp State
  const [tempTime, setTempTime] = useState({ hour: 10, minute: 0, period: 'AM' });

  const openTimePicker = (target: 'start' | 'end') => {
    setTimePickerTarget(target);
    const currentStr = target === 'start' ? startTime : endTime;
    const [h, m] = currentStr.split(':').map(Number);
    setTempTime({
      hour: h > 12 ? h - 12 : (h === 0 ? 12 : h),
      minute: Math.floor(m / 5) * 5,
      period: h >= 12 ? 'PM' : 'AM'
    });
    setShowTimePicker(true);
  };

  const handleTimeConfirm = () => {
    let finalHour = tempTime.hour;
    if (tempTime.period === 'PM' && finalHour < 12) finalHour += 12;
    if (tempTime.period === 'AM' && finalHour === 12) finalHour = 0;
    
    const timeStr = `${finalHour.toString().padStart(2, '0')}:${tempTime.minute.toString().padStart(2, '0')}`;
    if (timePickerTarget === 'start') {
      setStartTime(timeStr);
    } else {
      setEndTime(timeStr);
    }
    setShowTimePicker(false);
  };

  const handleSave = () => {
    if (!title.trim()) {
      alert('일정 제목을 입력해주세요! ✨');
      return;
    }
    
    onAdd({
      id: Math.random().toString(36).substr(2, 9),
      title,
      date,
      startTime,
      endTime,
      location,
      priority,
      reminder: reminder === 'none' ? '없음' : (parseInt(reminder) >= 60 ? (parseInt(reminder) >= 1440 ? '1일 전' : '1시간 전') : `${reminder}분 전`),
      memo,
      color
    });
    navigate(-1);
  };

  const formatDateDisplay = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    const options: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric' };
    return d.toLocaleDateString('ko-KR', options);
  };

  const getWeekday = (dateStr: string) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('ko-KR', { weekday: 'short' });
  };

  const getReminderLabel = (val: string) => {
    if (val === '5') return '5분 전';
    if (val === '10') return '10분 전';
    if (val === '30') return '30분 전';
    if (val === '60') return '1시간 전';
    if (val === '1440') return '1일 전';
    return '없음';
  };

  const reminderOptions = [
    { value: '5', label: '5분 전' },
    { value: '10', label: '10분 전' },
    { value: '30', label: '30분 전' },
    { value: '60', label: '1시간 전' },
    { value: '1440', label: '1일 전' }
  ];

  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  }, [viewDate]);

  const changeMonth = (offset: number) => {
    const next = new Date(viewDate);
    next.setMonth(next.getMonth() + offset);
    setViewDate(next);
  };

  const priorityInfo = [
    { value: 'low' as Priority, icon: 'favorite', label: '낮음' },
    { value: 'medium' as Priority, icon: 'grade', label: '보통' },
    { value: 'high' as Priority, icon: 'workspace_premium', label: '매우 중요' }
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#FFFCFC] font-sans select-none overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-white sticky top-0 z-30">
        <button onClick={() => navigate(-1)} className="p-2 transition-active active:scale-90">
          <span className="material-symbols-outlined text-2xl text-gray-800">close</span>
        </button>
        <h2 className="text-lg font-bold text-gray-800">새 일정 등록</h2>
        <button 
          onClick={handleSave}
          className="bg-primary text-white px-6 py-2 rounded-full font-bold shadow-md active:scale-95 transition-all"
        >
          저장
        </button>
      </header>

      <main className="flex-1 px-5 space-y-6 pt-4 overflow-y-auto no-scrollbar pb-10">
        {/* Title Input Area */}
        <div className="flex items-start justify-between">
          <textarea 
            placeholder="어떤 일정인가요?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 text-3xl font-bold border-none p-0 focus:ring-0 placeholder:text-[#E9D9D9] bg-transparent resize-none h-20 leading-tight"
          />
          <button className="size-11 rounded-full border border-dashed border-primary flex items-center justify-center text-primary bg-primary/5">
             <span className="material-symbols-outlined filled text-xl">sticky_note_2</span>
          </button>
        </div>

        {/* Date / Time Card */}
        <div className="bg-[#FFF4F6] rounded-[32px] p-5 space-y-5 border border-[#FFE8ED]">
          {/* Date Row */}
          <button 
            onClick={() => {
              setTempDate(date);
              setViewDate(new Date(date + 'T00:00:00'));
              setShowCalendar(true);
            }}
            className="w-full flex items-center gap-4 text-left group"
          >
            <div className="size-10 bg-white rounded-2xl flex items-center justify-center shadow-sm text-primary">
              <span className="material-symbols-outlined filled text-xl">calendar_today</span>
            </div>
            <div className="flex-1">
              <p className="text-[10px] text-[#AFA1A4] font-bold uppercase tracking-wide">날짜</p>
              <p className="text-[15px] font-bold text-[#594A4E]">{formatDateDisplay(date)} ({getWeekday(date)})</p>
            </div>
            <span className="material-symbols-outlined text-[#D9C9CC] text-xl">chevron_right</span>
          </button>

          <div className="h-px bg-[#FFE8ED]" />

          {/* Time Row */}
          <div className="w-full flex items-center gap-4">
            <div className="size-10 bg-[#E0F4F4] rounded-2xl flex items-center justify-center shadow-sm text-[#4DB6B6]">
              <span className="material-symbols-outlined filled text-xl">schedule</span>
            </div>
            <div className="flex-1 flex items-center">
              <button 
                onClick={() => openTimePicker('start')}
                className="flex-1 text-left relative group"
              >
                <p className="text-[10px] text-[#AFA1A4] font-bold uppercase tracking-wide">시작</p>
                <p className="text-[15px] font-bold text-[#594A4E] transition-colors group-hover:text-primary">
                  {formatTimeDisplay(startTime)}
                </p>
              </button>
              <div className="px-3 text-[#D9C9CC] font-bold text-lg select-none">~</div>
              <button 
                onClick={() => openTimePicker('end')}
                className="flex-1 relative group text-right pr-2"
              >
                <p className="text-[10px] text-[#AFA1A4] font-bold uppercase tracking-wide">종료</p>
                <p className="text-[15px] font-bold text-[#594A4E] transition-colors group-hover:text-primary">
                  {formatTimeDisplay(endTime)}
                </p>
              </button>
            </div>
            <span className="material-symbols-outlined text-[#D9C9CC] text-xl">chevron_right</span>
          </div>

          <div className="h-px bg-[#FFE8ED]" />

          {/* D-Day Row */}
          <div className="flex items-center gap-4">
            <div className="size-10 bg-[#FFF2E0] rounded-2xl flex items-center justify-center shadow-sm text-[#FFA44A]">
              <span className="material-symbols-outlined filled text-xl">calendar_add_on</span>
            </div>
            <div className="flex-1">
              <p className="text-[10px] text-[#AFA1A4] font-bold uppercase tracking-wide">디데이 설정</p>
              <p className="text-[15px] font-bold text-primary font-hand text-xl">D-Day</p>
            </div>
            <div 
              onClick={() => setIsDDay(!isDDay)}
              className={`w-11 h-6 rounded-full transition-all relative cursor-pointer ${isDDay ? 'bg-primary' : 'bg-[#E9D9D9]'}`}
            >
              <div className={`absolute top-1 size-4 bg-white rounded-full shadow-sm transition-all ${isDDay ? 'left-6' : 'left-1'}`} />
            </div>
          </div>
        </div>

        {/* Color Palette */}
        <div className="space-y-4">
          <p className="text-sm font-bold text-[#9E8F92] ml-1">색상</p>
          <div className="flex justify-between items-start px-1 h-16">
            {Object.entries(COLORS).map(([name, c]) => (
              <div key={name} className="flex flex-col items-center gap-1.5 w-12">
                <button 
                  onClick={() => setColor(c)}
                  className={`relative size-10 rounded-full transition-all transform active:scale-90 flex items-center justify-center ${
                    color === c ? 'ring-2 ring-primary ring-offset-4 scale-110 shadow-sm' : ''
                  }`}
                  style={{ backgroundColor: c }}
                >
                  {color === c && (
                    <span className="material-symbols-outlined text-white text-lg font-bold">check</span>
                  )}
                </button>
                {color === c && (
                  <span className="text-[10px] text-primary font-bold animate-in fade-in slide-in-from-top-1">
                    {name === 'strawberry' ? '딸기' : name === 'soda' ? '소다' : name === 'grape' ? '포도' : name === 'lemon' ? '레몬' : '멜론'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Location Input */}
        <div className="bg-[#FFF8F9] rounded-3xl p-4 flex items-center gap-3 border border-[#FFE8ED]">
          <span className="material-symbols-outlined filled text-primary/60 text-xl">location_on</span>
          <input 
            type="text" 
            placeholder="장소 입력"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="flex-1 bg-transparent border-none p-0 focus:ring-0 placeholder:text-[#D9C9CC] text-[15px]"
          />
        </div>

        {/* Priority & Reminder */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#FFF8F9] rounded-[32px] p-4 flex flex-col items-center gap-2 border border-[#FFE8ED]">
            <p className="text-[10px] text-[#AFA1A4] font-bold uppercase tracking-wide">중요도</p>
            <div className="flex gap-4">
              {priorityInfo.map((p) => {
                const isActive = priority === p.value;
                return (
                  <button 
                    key={p.value} 
                    type="button"
                    onClick={() => setPriority(p.value)}
                    className={`material-symbols-outlined text-2xl transition-all duration-200 active:scale-125 hover:scale-110 ${
                      isActive ? 'text-primary filled' : 'text-[#E9D9D9]'
                    }`}
                  >
                    {p.icon}
                  </button>
                );
              })}
            </div>
          </div>

          <button 
            onClick={() => setShowReminderPicker(true)}
            className="bg-[#FFF8F9] rounded-[32px] p-4 flex flex-col items-center gap-2 border border-[#FFE8ED] relative active:scale-95 transition-transform"
          >
            <p className="text-[10px] text-[#AFA1A4] font-bold uppercase tracking-wide">알림</p>
            <div className="bg-white rounded-full px-4 py-1.5 flex items-center gap-1.5 border border-[#FFE8ED] shadow-sm">
              <span className="material-symbols-outlined text-primary text-sm filled">notifications</span>
              <span className="text-xs text-primary font-bold">{getReminderLabel(reminder)}</span>
            </div>
          </button>
        </div>

        {/* Memo Input */}
        <div className="bg-[#FFF8F9] rounded-[32px] p-6 border border-[#FFE8ED] space-y-3 min-h-[160px]">
          <div className="flex items-center gap-2 text-[#AFA1A4]">
            <span className="material-symbols-outlined text-lg">notes</span>
            <span className="text-[10px] font-bold uppercase">메모</span>
          </div>
          <textarea 
            placeholder="준비물이나 기억할 내용을 적어주세요..." 
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="w-full bg-transparent border-none p-0 focus:ring-0 font-cute text-lg resize-none placeholder:text-[#D9C9CC]"
          ></textarea>
        </div>
      </main>

      {/* Calendar Modal */}
      {showCalendar && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[40px] overflow-hidden shadow-2xl flex flex-col p-6">
            <div className="flex flex-col items-center mb-6">
              <span className="text-sm text-primary/70 font-bold font-sans">{viewDate.getFullYear()}년</span>
              <div className="flex items-center gap-10 mt-1">
                <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-50 rounded-full">
                  <span className="material-symbols-outlined text-primary">chevron_left</span>
                </button>
                <h3 className="text-4xl font-hand font-bold text-[#594A4E]">{(viewDate.getMonth() + 1)}월</h3>
                <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-50 rounded-full">
                  <span className="material-symbols-outlined text-primary">chevron_right</span>
                </button>
              </div>
            </div>
            <div className="bg-primary/10 rounded-full py-3 px-6 flex items-center justify-center gap-2 mb-6 mx-auto">
               <span className="material-symbols-outlined filled text-primary text-lg">calendar_today</span>
               <span className="text-[15px] font-bold text-primary">
                 {tempDate.split('-')[1]}월 {tempDate.split('-')[2]}일 ({getWeekday(tempDate)})
               </span>
            </div>
            <div className="grid grid-cols-7 mb-4">
              {['일', '월', '화', '수', '목', '금', '토'].map((d, i) => (
                <div key={d} className={`text-xs font-bold text-center ${i === 0 ? 'text-red-300' : i === 6 ? 'text-blue-300' : 'text-gray-300'}`}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-y-2 mb-8">
              {calendarDays.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} />;
                const d = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
                const dayDate = toDateString(d);
                const isSelected = dayDate === tempDate;
                const weekday = idx % 7;
                return (
                  <button key={day} onClick={() => setTempDate(dayDate)} className="relative h-10 flex items-center justify-center">
                    {isSelected && <div className="absolute inset-0 mx-auto size-9 bg-primary/40 rounded-full scale-110 shadow-sm" />}
                    <span className={`relative text-lg font-hand z-10 ${isSelected ? 'text-white font-bold' : (weekday === 0 ? 'text-red-400' : weekday === 6 ? 'text-blue-400' : 'text-gray-400')}`}>{day}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-3 mt-auto">
              <button onClick={() => setShowCalendar(false)} className="py-4 rounded-[28px] bg-gray-100 text-[#AFA1A4] font-bold">취소</button>
              <button onClick={() => { setDate(tempDate); setShowCalendar(false); }} className="py-4 rounded-[28px] bg-primary text-white font-bold shadow-lg shadow-primary/20">확인</button>
            </div>
          </div>
        </div>
      )}

      {/* Time Picker Modal */}
      {showTimePicker && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="absolute inset-0 z-0" onClick={() => setShowTimePicker(false)} />
          <div className="relative w-full max-w-sm bg-white rounded-[40px] shadow-2xl p-6 pb-10 flex flex-col items-center animate-in slide-in-from-bottom-10 duration-300">
            <div className="w-12 h-1.5 bg-gray-100 rounded-full mb-6" />
            <div className="flex gap-4 mb-8">
              <button 
                onClick={() => setTimePickerTarget('start')}
                className={`px-6 py-2 rounded-full font-bold transition-all ${timePickerTarget === 'start' ? 'bg-primary text-white shadow-md' : 'text-gray-300'}`}
              >시작 시간</button>
              <button 
                onClick={() => setTimePickerTarget('end')}
                className={`px-6 py-2 rounded-full font-bold transition-all ${timePickerTarget === 'end' ? 'bg-primary text-white shadow-md' : 'text-gray-300'}`}
              >종료 시간</button>
            </div>
            
            <div className="flex items-center gap-4 mb-8">
              {/* Period Selector */}
              <div className="flex flex-col gap-2">
                {['AM', 'PM'].map(p => (
                  <button 
                    key={p}
                    onClick={() => setTempTime(prev => ({ ...prev, period: p }))}
                    className={`w-14 py-3 rounded-2xl font-bold transition-all ${tempTime.period === p ? 'bg-primary text-white' : 'bg-gray-50 text-gray-400'}`}
                  >{p === 'AM' ? '오전' : '오후'}</button>
                ))}
              </div>
              
              {/* Hour & Minute Pickers */}
              <div className="flex items-center bg-gray-50 rounded-[32px] p-2 gap-2">
                <div className="flex flex-wrap justify-center w-36 gap-2 p-2 overflow-y-auto max-h-48 no-scrollbar">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
                    <button 
                      key={h}
                      onClick={() => setTempTime(prev => ({ ...prev, hour: h }))}
                      className={`size-10 rounded-full font-bold flex items-center justify-center transition-all ${tempTime.hour === h ? 'bg-primary text-white scale-110 shadow-sm' : 'text-gray-400'}`}
                    >{h}</button>
                  ))}
                </div>
                <div className="w-px h-24 bg-gray-200" />
                <div className="flex flex-wrap justify-center w-36 gap-2 p-2 overflow-y-auto max-h-48 no-scrollbar">
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(m => (
                    <button 
                      key={m}
                      onClick={() => setTempTime(prev => ({ ...prev, minute: m }))}
                      className={`size-10 rounded-full font-bold flex items-center justify-center transition-all ${tempTime.minute === m ? 'bg-primary text-white scale-110 shadow-sm' : 'text-gray-400'}`}
                    >{m.toString().padStart(2, '0')}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full">
              <button onClick={() => setShowTimePicker(false)} className="py-4 rounded-[28px] bg-gray-100 text-[#AFA1A4] font-bold">취소</button>
              <button onClick={handleTimeConfirm} className="py-4 rounded-[28px] bg-primary text-white font-bold shadow-lg shadow-primary/20">확인</button>
            </div>
          </div>
        </div>
      )}

      {/* Reminder Custom Picker Modal */}
      {showReminderPicker && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="absolute inset-0 z-0" onClick={() => setShowReminderPicker(false)} />
          <div className="relative w-full max-w-sm bg-white rounded-[40px] shadow-2xl p-6 pb-10 flex flex-col items-center animate-in slide-in-from-bottom-10 duration-300">
            <div className="w-12 h-1.5 bg-gray-100 rounded-full mb-6" />
            <h3 className="text-xl font-bold text-[#594A4E] mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary filled">notifications_active</span>
              알림 설정
            </h3>
            <div className="w-full space-y-2">
              {reminderOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setReminder(opt.value);
                    setShowReminderPicker(false);
                  }}
                  className={`w-full py-4 px-6 rounded-[24px] flex items-center justify-between transition-all ${
                    reminder === opt.value 
                    ? 'bg-primary/10 text-primary border border-primary/20' 
                    : 'bg-gray-50 text-[#AFA1A4] border border-transparent'
                  }`}
                >
                  <span className="font-bold text-lg">{opt.label}</span>
                  {reminder === opt.value && (
                    <span className="material-symbols-outlined filled text-primary">check_circle</span>
                  )}
                </button>
              ))}
            </div>
            <button onClick={() => setShowReminderPicker(false)} className="mt-6 w-full py-4 text-gray-400 font-bold text-lg hover:bg-gray-50 rounded-[24px]">닫기</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddSchedule;
