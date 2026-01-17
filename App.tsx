
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Editor from './pages/Editor';
import Gallery from './pages/Gallery';
import AddSchedule from './pages/AddSchedule';
import BottomNav from './components/BottomNav';
import { Schedule, DiaryEntry } from './types';
import { MOCK_SCHEDULES } from './constants';

const App: React.FC = () => {
  const [schedules, setSchedules] = useState<Schedule[]>(MOCK_SCHEDULES as Schedule[]);
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  // 사용자가 요청한 클래식한 갈색 곰돌이 이미지로 초기 이미지 변경
  const [mascotImage, setMascotImage] = useState<string>('https://cdn-icons-png.flaticon.com/512/3069/3069172.png');
  
  // 오늘 날짜를 YYYY-MM-DD 형식으로 초기화
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const addSchedule = (s: Schedule) => setSchedules([...schedules, s]);
  const addEntry = (e: DiaryEntry) => {
    // Check if entry for this date already exists
    const existingIndex = entries.findIndex(entry => entry.date === e.date);
    if (existingIndex > -1) {
      const newEntries = [...entries];
      newEntries[existingIndex] = e;
      setEntries(newEntries);
    } else {
      setEntries([e, ...entries]);
    }
  };

  return (
    <HashRouter>
      <div className="max-w-md mx-auto h-screen bg-background-light shadow-2xl overflow-hidden flex flex-col relative border-x border-gray-100">
        <Routes>
          <Route 
            path="/" 
            element={
              <Home 
                schedules={schedules} 
                entries={entries} 
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
                mascotImage={mascotImage}
                onMascotChange={setMascotImage}
              />
            } 
          />
          <Route 
            path="/add-schedule" 
            element={<AddSchedule onAdd={addSchedule} defaultDate={selectedDate} />} 
          />
          <Route path="/editor/:date" element={<Editor onSave={addEntry} />} />
          <Route path="/gallery" element={<Gallery entries={entries} />} />
          <Route path="/settings" element={<div className="p-10 text-center">Settings coming soon!</div>} />
        </Routes>
        <NavWrapper />
      </div>
    </HashRouter>
  );
};

const NavWrapper = () => {
  const location = useLocation();
  const hideNav = location.pathname.includes('/editor') || location.pathname.includes('/add-schedule');
  if (hideNav) return null;
  return <BottomNav />;
};

export default App;
