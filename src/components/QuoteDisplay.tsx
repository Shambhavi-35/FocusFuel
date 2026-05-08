import React, { useState, useEffect } from 'react';
import { Quote as QuoteIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Your mind is for having ideas, not holding them.", author: "David Allen" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
  { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
  { text: "Simple can be harder than complex: You have to work hard to get your thinking clean to make it simple.", author: "Steve Jobs" }
];

export const QuoteDisplay: React.FC = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % QUOTES.length);
    }, 15000); // Change every 15s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl relative">
      <QuoteIcon size={20} className="text-emerald-500 absolute -top-3 -left-2 bg-[#09090b] px-1" />
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-gray-300 italic text-sm leading-relaxed">
            "{QUOTES[index].text}"
          </p>
          <p className="text-gray-500 text-xs mt-3 font-medium">
            — {QUOTES[index].author}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
