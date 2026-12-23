import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Footer } from './Footer.tsx';
import { Navbar } from './Navbar.tsx';
import { FloatingChatbotWidget } from './ChatbotWidget.tsx';
import { CINEMATIC_EASE, ScrollProgressBar } from './motion/MotionPrimitives.tsx';

export function PublicLayout() {
  const location = useLocation();
  const hideFloatingChat = location.pathname === '/chat';
  const hasFullBleedHero =
    location.pathname === '/' || location.pathname === '/services';

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#070D19] dark:bg-[#050914] dark:text-[#F1F5F9]">
      <ScrollProgressBar />
      <Navbar />
      <main className={`flex-1 ${hasFullBleedHero ? '' : 'pt-16'}`}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.32, ease: CINEMATIC_EASE }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      {hideFloatingChat ? null : <FloatingChatbotWidget />}
    </div>
  );
}
