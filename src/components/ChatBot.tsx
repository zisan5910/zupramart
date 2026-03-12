import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettings, useProducts, useCategories } from '@/hooks/useFirestoreData';

function ChatBotButton({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const location = useLocation();
  const hiddenPaths = ['/product/', '/cart'];
  const shouldHide = hiddenPaths.some(p => location.pathname.startsWith(p));
  if (shouldHide) return null;
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={() => setOpen(!open)}
      className="fixed bottom-20 right-4 w-12 h-12 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center z-50 lg:bottom-6"
    >
      {open ? <X size={20} /> : <MessageCircle size={20} />}
    </motion.button>
  );
}

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  quickReplies?: string[];
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const { settings } = useSettings();
  const { products } = useProducts();
  const { categories } = useCategories();

  const getGreeting = () => ({
    text: `আসসালামু আলাইকুম! ${settings.appName} এ স্বাগতম! আমি আপনাকে কিভাবে সাহায্য করতে পারি?`,
    quickReplies: ['🛍️ প্রোডাক্ট খুঁজুন', '📦 অর্ডার ট্র্যাক', '💰 পেমেন্ট', '🚚 ডেলিভারি', '↩️ রিটার্ন পলিসি', '📞 যোগাযোগ', '📂 ক্যাটাগরি', '🏷️ অফার'],
  });

  const getResponse = (input: string): { text: string; quickReplies?: string[] } => {
    const lower = input.toLowerCase();

    // Product search
    if (lower.includes('প্রোডাক্ট') || lower.includes('product') || lower.includes('খুঁজ') || lower.includes('search') || lower.includes('পণ্য')) {
      const matchedProducts = products.filter(p =>
        p.name.toLowerCase().includes(lower) || p.tags?.some(t => lower.includes(t.toLowerCase()))
      ).slice(0, 3);
      if (matchedProducts.length > 0) {
        const list = matchedProducts.map(p => `• ${p.name} — ৳${p.price}`).join('\n');
        return { text: `আপনার জন্য কিছু প্রোডাক্ট পেয়েছি:\n\n${list}\n\nবিস্তারিত দেখতে প্রোডাক্টের নাম সার্চ করুন।`, quickReplies: ['📂 ক্যাটাগরি', '💰 পেমেন্ট', '📞 যোগাযোগ'] };
      }
      return { text: `আমাদের কাছে ${products.length}+ প্রোডাক্ট রয়েছে। হোমপেজে বা সার্চ পেজে আপনার পছন্দের পণ্য খুঁজুন!`, quickReplies: ['📂 ক্যাটাগরি', '🏷️ অফার', '📞 যোগাযোগ'] };
    }

    // Category
    if (lower.includes('ক্যাটাগরি') || lower.includes('category') || lower.includes('বিভাগ')) {
      const catList = categories.slice(0, 6).map(c => `• ${c.icon} ${c.name}`).join('\n');
      return { text: `আমাদের ক্যাটাগরি সমূহ:\n\n${catList}\n\nযেকোনো ক্যাটাগরিতে ক্লিক করে প্রোডাক্ট দেখুন!`, quickReplies: ['🛍️ প্রোডাক্ট খুঁজুন', '💰 পেমেন্ট', '📞 যোগাযোগ'] };
    }

    // Order
    if (lower.includes('order') || lower.includes('অর্ডার') || lower.includes('track') || lower.includes('ট্র্যাক')) {
      return { text: 'আপনার অর্ডার ট্র্যাক করতে Profile > My Orders এ যান। সেখানে আপনার সকল অর্ডারের বিস্তারিত স্ট্যাটাস দেখতে পারবেন।\n\nঅর্ডার সাধারণত ৩-৫ কার্যদিবসের মধ্যে ডেলিভারি হয়।', quickReplies: ['↩️ রিটার্ন পলিসি', '💰 পেমেন্ট', '📞 যোগাযোগ'] };
    }

    // Return
    if (lower.includes('return') || lower.includes('রিটার্ন') || lower.includes('refund') || lower.includes('রিফান্ড') || lower.includes('ফেরত')) {
      return { text: '↩️ রিটার্ন পলিসি:\n\n• পণ্য পাওয়ার ৭ দিনের মধ্যে রিটার্ন করতে পারবেন\n• পণ্য অবশ্যই অব্যবহৃত ও অরিজিনাল প্যাকেজিংসহ থাকতে হবে\n• রিটার্ন করতে Support পেজে যোগাযোগ করুন\n• রিফান্ড ৩-৫ কার্যদিবসে প্রক্রিয়া করা হয়', quickReplies: ['📦 অর্ডার ট্র্যাক', '💰 পেমেন্ট', '📞 যোগাযোগ'] };
    }

    // Payment
    if (lower.includes('payment') || lower.includes('পেমেন্ট') || lower.includes('pay') || lower.includes('bkash') || lower.includes('বিকাশ') || lower.includes('nagad') || lower.includes('নগদ') || lower.includes('cod')) {
      let paymentInfo = '💰 পেমেন্ট মাধ্যম:\n\n• ক্যাশ অন ডেলিভারি (COD) — পণ্য হাতে পেয়ে পেমেন্ট করুন';
      if (settings.bkashNumber) paymentInfo += `\n• bKash — ${settings.bkashNumber}`;
      if (settings.nagadNumber) paymentInfo += `\n• Nagad — ${settings.nagadNumber}`;
      paymentInfo += '\n\nমোবাইল ব্যাংকিংয়ে পেমেন্ট করলে ট্রানজেকশন আইডি অবশ্যই দিন।';
      return { text: paymentInfo, quickReplies: ['📦 অর্ডার ট্র্যাক', '🚚 ডেলিভারি', '📞 যোগাযোগ'] };
    }

    // Delivery
    if (lower.includes('delivery') || lower.includes('ডেলিভারি') || lower.includes('shipping') || lower.includes('শিপিং') || lower.includes('কবে পাবো')) {
      let deliveryInfo = '🚚 ডেলিভারি তথ্য:\n\n• সাধারণ ডেলিভারি: ৩-৫ কার্যদিবস\n• এক্সপ্রেস ডেলিভারি: ১-২ দিন';
      if (settings.deliveryAreas?.length > 0) {
        deliveryInfo += '\n\n📍 ডেলিভারি এরিয়া ও চার্জ:';
        settings.deliveryAreas.forEach(area => {
          deliveryInfo += `\n• ${area.name} — ৳${area.charge}`;
        });
      } else {
        deliveryInfo += `\n\nডেলিভারি চার্জ: ৳${settings.deliveryCharge || 60}`;
      }
      return { text: deliveryInfo, quickReplies: ['📦 অর্ডার ট্র্যাক', '💰 পেমেন্ট', '📞 যোগাযোগ'] };
    }

    // Contact
    if (lower.includes('contact') || lower.includes('যোগাযোগ') || lower.includes('phone') || lower.includes('ফোন') || lower.includes('whatsapp') || lower.includes('হোয়াটসঅ্যাপ')) {
      let contactInfo = '📞 যোগাযোগ:';
      if (settings.phone) contactInfo += `\n• ফোন: ${settings.phone}`;
      if (settings.whatsapp) contactInfo += `\n• WhatsApp: ${settings.whatsapp}`;
      if (settings.email) contactInfo += `\n• ইমেইল: ${settings.email}`;
      if (settings.location) contactInfo += `\n• ঠিকানা: ${settings.location}`;
      contactInfo += '\n\nবিস্তারিত সাহায্যের জন্য Support পেজ ভিজিট করুন।';
      return { text: contactInfo, quickReplies: ['📦 অর্ডার ট্র্যাক', '💰 পেমেন্ট', '↩️ রিটার্ন পলিসি'] };
    }

    // Offer / Discount
    if (lower.includes('offer') || lower.includes('অফার') || lower.includes('discount') || lower.includes('ডিসকাউন্ট') || lower.includes('ছাড়')) {
      const featuredProducts = products.filter(p => p.featured || (p.originalPrice && p.originalPrice > p.price)).slice(0, 3);
      if (featuredProducts.length > 0) {
        const list = featuredProducts.map(p => {
          const disc = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
          return `• ${p.name} — ৳${p.price} ${disc > 0 ? `(${disc}% ছাড়!)` : ''}`;
        }).join('\n');
        return { text: `🏷️ চলমান অফার:\n\n${list}\n\nআরও অফার দেখতে হোমপেজ ভিজিট করুন!`, quickReplies: ['🛍️ প্রোডাক্ট খুঁজুন', '💰 পেমেন্ট', '📞 যোগাযোগ'] };
      }
      return { text: 'বর্তমানে বিশেষ অফার চলছে! হোমপেজে দেখুন।', quickReplies: ['🛍️ প্রোডাক্ট খুঁজুন', '📞 যোগাযোগ'] };
    }

    // About app
    if (lower.includes('about') || lower.includes('সম্পর্কে') || lower.includes('app') || lower.includes('অ্যাপ') || lower.includes('কি')) {
      return { text: `${settings.appName} হলো আপনার বিশ্বস্ত অনলাইন শপিং প্ল্যাটফর্ম। আমাদের কাছে ${products.length}+ প্রোডাক্ট এবং ${categories.length}+ ক্যাটাগরি রয়েছে।\n\n✨ বিশেষ সুবিধা:\n• ক্যাশ অন ডেলিভারি\n• ৭ দিনের রিটার্ন পলিসি\n• লয়ালটি পয়েন্ট সিস্টেম\n• রেফারেল বোনাস`, quickReplies: ['🛍️ প্রোডাক্ট খুঁজুন', '📂 ক্যাটাগরি', '💰 পেমেন্ট'] };
    }

    // Greeting
    if (lower.includes('hi') || lower.includes('hello') || lower.includes('হ্যালো') || lower.includes('আসসালামু') || lower.includes('সালাম') || lower.includes('hey')) {
      return getGreeting();
    }

    // Loyalty / Points
    if (lower.includes('point') || lower.includes('পয়েন্ট') || lower.includes('loyalty') || lower.includes('লয়ালটি') || lower.includes('reward') || lower.includes('রিওয়ার্ড')) {
      return { text: `⭐ লয়ালটি পয়েন্ট সিস্টেম:\n\n• প্রতি অর্ডারে পয়েন্ট পান\n• ${settings.pointsPerTaka || 10} পয়েন্ট = ৳1 ডিসকাউন্ট\n• রেফারেল করলে ৫০ পয়েন্ট বোনাস\n• Profile > Rewards থেকে কুপন তৈরি করুন`, quickReplies: ['📦 অর্ডার ট্র্যাক', '💰 পেমেন্ট', '📞 যোগাযোগ'] };
    }

    // How to order
    if (lower.includes('কিভাবে') || lower.includes('how') || lower.includes('অর্ডার কর') || lower.includes('কেনা')) {
      return { text: '🛒 অর্ডার করার নিয়ম:\n\n১. পছন্দের প্রোডাক্ট সিলেক্ট করুন\n২. সাইজ/কালার বেছে নিন\n৩. "Add to Cart" বা "Buy Now" ক্লিক করুন\n৪. শিপিং তথ্য দিন\n৫. পেমেন্ট মেথড সিলেক্ট করুন\n৬. অর্ডার কনফার্ম করুন!', quickReplies: ['💰 পেমেন্ট', '🚚 ডেলিভারি', '📞 যোগাযোগ'] };
    }

    return {
      text: 'দুঃখিত, আমি ঠিক বুঝতে পারিনি। নিচের অপশনগুলো থেকে বেছে নিন অথবা সরাসরি আমাদের সাপোর্ট টিমের সাথে যোগাযোগ করুন।',
      quickReplies: ['🛍️ প্রোডাক্ট খুঁজুন', '📦 অর্ডার ট্র্যাক', '💰 পেমেন্ট', '🚚 ডেলিভারি', '↩️ রিটার্ন পলিসি', '📞 যোগাযোগ'],
    };
  };

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Reset greeting when settings load
  useEffect(() => {
    const g = getGreeting();
    setMessages([{ id: '0', text: g.text, isBot: true, quickReplies: g.quickReplies }]);
  }, [settings.appName]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, typing]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), text, isBot: false };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const resp = getResponse(text);
      const botMsg: Message = { id: (Date.now() + 1).toString(), text: resp.text, isBot: true, quickReplies: resp.quickReplies };
      setMessages(prev => [...prev, botMsg]);
      setTyping(false);
    }, 800 + Math.random() * 400);
  };

  function linkify(text: string) {
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {i > 0 && <br />}
        {line}
      </span>
    ));
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-4 w-80 h-[28rem] bg-card border border-border rounded-2xl shadow-xl z-50 flex flex-col overflow-hidden"
          >
            <div className="bg-primary text-primary-foreground p-3 flex items-center justify-between">
              <div className="flex items-center gap-2"><Bot size={18} /><span className="font-semibold text-sm">{settings.appName} Support</span></div>
              <button onClick={() => setOpen(false)}><X size={16} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[85%] ${msg.isBot ? 'order-2' : ''}`}>
                    <div className={`px-3 py-2 rounded-2xl text-sm ${msg.isBot ? 'bg-muted text-foreground rounded-bl-sm' : 'bg-primary text-primary-foreground rounded-br-sm'}`}>
                      {linkify(msg.text)}
                    </div>
                    {msg.quickReplies && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {msg.quickReplies.map(qr => (
                          <button key={qr} onClick={() => sendMessage(qr)} className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full hover:bg-primary/20 transition-colors">
                            {qr}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-muted px-4 py-2 rounded-2xl rounded-bl-sm flex gap-1">
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
            <form onSubmit={e => { e.preventDefault(); sendMessage(input); }} className="p-2 border-t border-border flex gap-2">
              <Input value={input} onChange={e => setInput(e.target.value)} placeholder="মেসেজ লিখুন..." className="h-9 text-sm" />
              <Button type="submit" size="icon" className="h-9 w-9 shrink-0"><Send size={14} /></Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <ChatBotButton open={open} setOpen={setOpen} />
    </>
  );
}
