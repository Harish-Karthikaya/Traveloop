import Sidebar from './Sidebar';
import Topbar from './Topbar';
import TraveloopChatbot from '../chatbot/TraveloopChatbot';

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar />
      <Topbar />
      <main className="lg:ml-60 pt-16 min-h-screen">
        <div className="p-6 w-full">
          {children}
        </div>
      </main>
      <TraveloopChatbot />
    </div>
  );
}
