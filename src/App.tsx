import React, { useEffect, useState } from 'react';
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  where,
  orderBy 
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tractor, 
  Settings, 
  MapPin, 
  Clock, 
  User as UserIcon, 
  LogOut, 
  Zap, 
  X,
  LayoutGrid,
  Map as MapIcon,
  Upload,
  Image as ImageIcon,
  Trash2,
  Plus,
  Minimize2,
  Maximize2,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Check,
  Star,
  Activity,
  Search,
  MessageSquare,
  Send,
  Sun,
  Moon,
  AlertTriangle,
  Flag,
  Mail,
  Lock,
} from 'lucide-react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday,
  addMonths,
  subMonths 
} from 'date-fns';
import { 
  APIProvider, 
  Map, 
  AdvancedMarker, 
  Pin, 
  InfoWindow,
  useAdvancedMarkerRef 
} from '@vis.gl/react-google-maps';
import { 
  db, 
  auth, 
  signIn, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from './lib/firebase';
import { handleFirestoreError } from './lib/errorUtils';
import { 
  Machine, 
  RentalRequest, 
  OperationType, 
  Message, 
  Conversation, 
  IssueReport,
  UserProfile 
} from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const LoginScreen = ({ onGoogleLogin }: { onGoogleLogin: () => void }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message.replace('Firebase:', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex items-center justify-center overflow-hidden font-mono p-4">
      <div className="scanline opacity-20" />
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_50%,#2d5a27,transparent_70%)]" />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md p-8 md:p-10 bg-black border border-slate-800 shadow-[0_0_50px_rgba(45,90,39,0.2)] rounded-3xl relative z-10 crt-flicker overflow-y-auto max-h-[95vh]"
      >
        <div className="text-center mb-8">
          <motion.div 
            animate={{ rotateY: [0, 360] }}
            transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
            className="inline-block p-4 bg-classic-green/10 rounded-full mb-4 border border-classic-green/20"
          >
            <Tractor size={40} className="text-classic-green" />
          </motion.div>
          <h1 className="text-3xl font-black text-white italic tracking-tighter mb-1 glitch-text" data-text="FARMSHARE_V1.0">
            FARMSHARE_V1.0
          </h1>
          <p className="text-slate-500 text-[9px] uppercase font-bold tracking-[0.3em]">Agricultural Protocol // {isSignUp ? 'REGISTER' : 'AUTHORIZE'}</p>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Identity_Name</label>
                <div className="relative">
                  <UserIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                  <input 
                    required
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="ENTER_NAME"
                    className="w-full bg-slate-900/50 border border-slate-800 rounded-xl p-3 pl-10 text-xs text-white focus:outline-none focus:border-classic-green transition-colors"
                  />
                </div>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Network_Address (Email)</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                <input 
                  required
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="USER@NETWORK.PROTOCOL"
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-xl p-3 pl-10 text-xs text-white focus:outline-none focus:border-classic-green transition-colors"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Access_Key (Password)</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
                <input 
                  required
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-xl p-3 pl-10 text-xs text-white focus:outline-none focus:border-classic-green transition-colors"
                />
              </div>
            </div>

            {error && (
              <p className="text-[10px] text-red-500 font-bold uppercase tracking-wider text-center">{error}</p>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-classic-green text-white font-black uppercase text-xs tracking-[0.2em] rounded-xl hover:bg-green-700 transition-all shadow-[0_0_20px_rgba(45,90,39,0.2)] active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? 'PROCESSING...' : (isSignUp ? 'ESTABLISH_UPLINK' : 'INITIATE_SESSION')}
            </button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-900"></div>
            </div>
            <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest">
              <span className="bg-black px-2 text-slate-600">Alternative_Node</span>
            </div>
          </div>

          <button 
            onClick={onGoogleLogin}
            className="w-full py-3 bg-white/5 border border-slate-800 text-white font-black uppercase text-[10px] tracking-[0.2em] rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
          >
            <Zap size={14} className="text-yellow-500" /> GOOGLE_AUTHENTICATION
          </button>

          <button 
            onClick={() => setIsSignUp(!isSignUp)}
            className="w-full text-[10px] text-slate-500 font-bold uppercase tracking-widest hover:text-classic-green transition-colors"
          >
            {isSignUp ? 'ALREADY_HAVE_NODE? LOGIN' : 'NEW_IDENTIFIER? REGISTER'}
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-900 flex justify-between items-center text-[9px] text-slate-700 font-bold">
          <span>Uptime: 99.998%</span>
          <span>Region: AP_SOUTH_1</span>
        </div>
      </motion.div>
    </div>
  );
};

const LogoutTransition = () => (
  <div className="fixed inset-0 z-[110] bg-slate-950 flex items-center justify-center overflow-hidden font-mono">
     <div className="scanline opacity-10" />
     <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="text-center space-y-8"
     >
       <div className="text-fuchsia-500 animate-pulse">
         <LogOut size={64} className="mx-auto" />
       </div>
       <div className="space-y-2">
         <h2 className="text-2xl font-black text-white italic glitch-text" data-text="SESSION_TERMINATED">SESSION_TERMINATED</h2>
         <p className="text-slate-500 text-[10px] uppercase tracking-widest leading-loose">Cleaning temporary cache...<br/>Wiping operational memory...<br/>Connection Closed Safely.</p>
       </div>
     </motion.div>
  </div>
);

const ChatView = ({ 
  user, 
  conversation, 
  onClose 
}: { 
  user: User; 
  conversation: Conversation; 
  onClose: () => void 
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'messages'),
      where('conversationId', '==', conversation.id),
      where('participants', 'array-contains', user.uid),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(data);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'messages'));
    return () => unsub();
  }, [conversation.id]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const { collection: firestoreCol, addDoc, serverTimestamp, doc, updateDoc } = await import('firebase/firestore');
      await addDoc(firestoreCol(db, 'messages'), {
        conversationId: conversation.id,
        senderId: user.uid,
        participants: conversation.participants,
        text: newMessage,
        createdAt: serverTimestamp()
      });
      await updateDoc(doc(db, 'conversations', conversation.id), {
        lastMessage: newMessage,
        lastUpdatedAt: serverTimestamp()
      });
      setNewMessage('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'messages');
    }
  };

  const otherParticipantName = Object.entries(conversation.participantNames || {})
    .find(([uid]) => uid !== user.uid)?.[1] || 'User';

  return (
    <div className="flex flex-col h-[500px] bg-slate-900 text-slate-100 font-mono overflow-hidden rounded-2xl shadow-2xl border border-slate-700">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-classic-green animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 truncate max-w-[200px]">Comms: {otherParticipantName}</span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.length === 0 && (
          <div className="text-center py-20 text-slate-600 text-xs italic">
            [ SECURE CHANNEL OPEN ]<br/>No logs found.
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn("flex flex-col", m.senderId === user.uid ? "items-end" : "items-start")}>
            <div className={cn(
              "max-w-[85%] p-3 rounded-xl text-xs border leading-relaxed",
              m.senderId === user.uid 
                ? "bg-classic-green/10 border-classic-green/30 text-classic-green" 
                : "bg-slate-800 border-slate-700 text-slate-300"
            )}>
              {m.text}
            </div>
            <div className="text-[8px] text-slate-600 mt-1 uppercase font-black tracking-tighter">
              {m.createdAt?.toMillis ? format(new Date(m.createdAt.toMillis()), 'HH:mm') : 'Syncing...'}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="p-4 border-t border-slate-700 bg-slate-900 flex gap-2">
        <input 
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="ENTER MESSAGE..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-[10px] font-black focus:outline-none focus:border-classic-green transition-all"
        />
        <button type="submit" className="p-2 bg-classic-green text-white rounded-lg hover:bg-green-800 transition-all shadow-md">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

const MachineCalendar = ({ machineId, user }: { machineId: string, user: User }) => {
  const [busyDates, setBusyDates] = useState<Map<string, string>>(new Map());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    const q = query(
      collection(db, 'requests'),
      where('machineId', '==', machineId),
      where('status', '==', 'accepted')
    );
    
    const unsub = onSnapshot(q, (snapshot) => {
      const dates = new Map<string, string>();
      snapshot.docs.forEach(doc => {
        const data = doc.data() as RentalRequest;
        const dateStr = format(new Date(data.startDate), 'yyyy-MM-dd');
        dates.set(dateStr, data.requesterId);
      });
      setBusyDates(dates);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'requests'));

    return () => unsub();
  }, [machineId]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Availability Calendar</h4>
        <div className="flex gap-2">
          <button 
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-1 text-slate-400 hover:text-slate-600"
          >
            <ChevronRight size={16} className="rotate-180" />
          </button>
          <span className="text-sm font-bold text-slate-700 min-w-[100px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </span>
          <button 
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-1 text-slate-400 hover:text-slate-600"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
          <div key={day} className="text-[10px] font-black text-slate-300 text-center py-1">
            {day}
          </div>
        ))}
        {calendarDays.map((day: Date, idx: number) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const requesterId = busyDates.get(dateKey);
          const isBusy = !!requesterId;
          const isMyBooking = requesterId === user.uid;
          const isCurrentMonth = isSameMonth(day, monthStart);
          
          return (
            <div 
              key={idx}
              className={cn(
                "h-8 flex items-center justify-center text-xs font-bold rounded-md transition-all relative overflow-hidden",
                !isCurrentMonth ? "opacity-20" : "opacity-100",
                isToday(day) && "bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-400 dark:ring-slate-500",
                isBusy && (isMyBooking ? "bg-classic-green text-white shadow-[0_0_10px_rgba(34,197,94,0.5)]" : "bg-red-50 dark:bg-red-900/20 text-red-500 ring-1 ring-red-100 dark:ring-red-900/30"),
                !isBusy && isCurrentMonth && "hover:bg-green-50 dark:hover:bg-classic-green/10 hover:text-classic-green cursor-pointer",
                isCurrentMonth && !isBusy && "text-slate-600 dark:text-slate-300"
              )}
            >
              {format(day, 'd')}
              {isBusy && !isMyBooking && (
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-red-400" />
              )}
              {isMyBooking && (
                <div className="absolute top-0 right-0 p-0.5">
                  <Star size={6} className="fill-white text-white" />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-[9px] uppercase font-black tracking-widest text-slate-400 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-red-400" /> Booked
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-classic-green shadow-[0_0_5px_rgba(34,197,94,0.8)]" /> Your Booking
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700" /> Available
        </div>
      </div>
    </div>
  );
};

const AppWrapper = ({ children, darkMode }: { children: React.ReactNode; darkMode: boolean }) => (
  <div className={cn("relative min-h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans transition-colors duration-500", darkMode && "dark")}>
    <div className="relative z-10 min-h-screen overflow-y-auto px-4 py-8 md:px-12 flex flex-col items-center">
      <div className="w-full max-w-6xl">
        {children}
      </div>
    </div>
  </div>
);

const AppCard = ({ children, className, title }: { children: React.ReactNode; className?: string; title?: string; key?: string }) => (
  <div className={cn("standard-card p-6 relative mb-8", className)}>
    {title && (
      <div className="absolute -top-3 left-4 bg-slate-50 px-2 text-classic-green font-bold uppercase tracking-widest text-xs border border-classic-green/20 rounded">
        {title}
      </div>
    )}
    {children}
  </div>
);

const MarkerWithInfoWindow = ({ machine, onSelect }: { machine: Machine; onSelect: (m: Machine) => void; key?: string }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoWindowShown, setInfoWindowShown] = useState(false);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={machine.location}
        onClick={() => setInfoWindowShown(true)}
      >
        <Pin 
          background={machine.isAvailable ? "#2d5a27" : "#94a3b8"} 
          glyphColor="#fff" 
          borderColor={machine.isAvailable ? "#1e3a1a" : "#64748b"}
        />
      </AdvancedMarker>

      {infoWindowShown && (
        <InfoWindow
          anchor={marker}
          onCloseClick={() => setInfoWindowShown(false)}
        >
          <div className="p-2 min-w-[200px] font-sans">
            <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-1 mb-2">{machine.name}</h3>
            <div className="text-xs space-y-1 mb-3">
              <p className="font-semibold text-classic-green">₹{machine.hourlyRate}/hr</p>
              <p className="text-slate-500 uppercase text-[10px]">{machine.type} • Condition: {machine.condition}/5</p>
              <p className="text-slate-400 italic">Owner: {machine.ownerName}</p>
            </div>
            <button 
              onClick={() => {
                onSelect(machine);
                setInfoWindowShown(false);
              }}
              className="w-full py-1.5 bg-classic-green text-white text-xs font-bold rounded hover:bg-green-800 transition-colors flex items-center justify-center gap-1"
            >
              Details <ChevronRight size={12} />
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const MapView = ({ machines, userLocation, onSelectMachine }: { 
  machines: Machine[]; 
  userLocation: {lat: number, lng: number} | null;
  onSelectMachine: (m: Machine) => void;
}) => {
  if (!hasValidKey) {
    return (
      <div className="standard-card p-12 text-center bg-white border-2 border-dashed border-slate-200">
        <div className="max-w-md mx-auto space-y-6">
          <div className="p-4 bg-orange-50 text-orange-600 rounded-lg inline-block">
            <Settings size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Google Maps API Key Required</h2>
          <div className="text-sm text-slate-500 text-left space-y-4">
            <p><strong>Step 1:</strong> <a href="https://console.cloud.google.com/google/maps-apis/start" target="_blank" rel="noopener" className="text-classic-green underline font-bold">Get an API Key</a></p>
            <p><strong>Step 2:</strong> Add your key as a secret in AI Studio:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Open <strong>Settings</strong> (⚙️ gear icon, top-right)</li>
              <li>Select <strong>Secrets</strong></li>
              <li>Add <code>GOOGLE_MAPS_PLATFORM_KEY</code> as the name</li>
              <li>Paste your key as the value</li>
              <li>App will rebuild automatically</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="standard-card overflow-hidden h-[600px] relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={userLocation || { lat: 12.97, lng: 77.59 }}
          defaultZoom={12}
          mapId="APP_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
          gestureHandling="greedy"
          disableDefaultUI={false}
        >
          {machines.map(m => (
            <MarkerWithInfoWindow 
              key={m.id} 
              machine={m} 
              onSelect={onSelectMachine} 
            />
          ))}
          {userLocation && (
            <AdvancedMarker position={userLocation}>
              <div className="relative">
                <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse" />
                <div className="absolute -top-1 -left-1 w-6 h-6 bg-blue-500 rounded-full opacity-20 animate-ping" />
              </div>
            </AdvancedMarker>
          )}
        </Map>
      </APIProvider>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<RentalRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<RentalRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'browse' | 'register' | 'profile'>('browse');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [maxDistance, setMaxDistance] = useState<number>(50);
  const [sortBy, setSortBy] = useState<'price' | 'condition' | 'distance'>('distance');
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [bookingDuration, setBookingDuration] = useState(4);
  const [bookingDate, setBookingDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [bookingTime, setBookingTime] = useState(format(new Date(), "HH:mm"));
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [contactingOwner, setContactingOwner] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportData, setReportData] = useState<Partial<IssueReport>>({
    type: 'bug',
    description: '',
  });
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileFormData, setProfileFormData] = useState<Partial<UserProfile>>({});
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [newMachine, setNewMachine] = useState({
    name: '',
    type: 'Tractor' as Machine['type'],
    hourlyRate: 500,
    imageUrls: [''],
    serviceIntervalHours: 100 // Default maintenance every 100 hours
  });

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      setUserProfile(null);
      return;
    }

    const fetchProfile = async () => {
      try {
        const { doc: firestoreDoc, getDoc, setDoc, serverTimestamp } = await import('firebase/firestore');
        const profileRef = firestoreDoc(db, 'users', user.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
          const data = profileSnap.data();
          setUserProfile({ id: profileSnap.id, ...data } as UserProfile);
          setProfileFormData({ ...data } as UserProfile);
        } else {
          // Auto-create basic profile
          const newProfile: Partial<UserProfile> = {
            userId: user.uid,
            displayName: user.displayName || 'Farmer',
            email: user.email || '',
            photoURL: user.photoURL || '',
            bio: 'FarmShare community member',
            location: 'Unknown',
            farmerType: 'Both',
            joinedAt: serverTimestamp()
          };
          await setDoc(profileRef, newProfile);
          setUserProfile({ id: user.uid, ...newProfile, joinedAt: new Date() } as UserProfile);
          setProfileFormData({ ...newProfile } as UserProfile);
        }
      } catch (err) {
        console.error("Error fetching/syncing profile:", err);
      }
    };

    fetchProfile();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const qMachines = query(collection(db, 'machines'));
    const unsubMachines = onSnapshot(qMachines, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Machine));
      setMachines(data);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'machines'));

    const qIncoming = query(
      collection(db, 'requests'),
      where('ownerId', '==', user.uid)
    );
    const unsubIncoming = onSnapshot(qIncoming, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RentalRequest));
      setIncomingRequests(data);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'requests'));

    const qOutgoing = query(
      collection(db, 'requests'),
      where('requesterId', '==', user.uid)
    );
    const unsubOutgoing = onSnapshot(qOutgoing, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as RentalRequest));
      setOutgoingRequests(data);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'requests'));

    const qConversations = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', user.uid)
    );
    const unsubConversations = onSnapshot(qConversations, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Conversation));
      setConversations(data);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'conversations'));

    return () => {
      unsubMachines();
      unsubIncoming();
      unsubOutgoing();
      unsubConversations();
    };
  }, [user]);

  const calculateDistance = (loc1: {lat: number, lng: number}, loc2: {lat: number, lng: number}) => {
    const d = Math.sqrt(Math.pow(loc1.lat - loc2.lat, 2) + Math.pow(loc1.lng - loc2.lng, 2)) * 111; 
    return d.toFixed(1);
  };

  const handleCreateRequest = async () => {
    if (!user || !selectedMachine) return;
    try {
      const path = 'requests';
      const startDateTime = `${bookingDate}T${bookingTime}:00`;
      await addDoc(collection(db, path), {
        machineId: selectedMachine.id,
        requesterId: user.uid,
        requesterName: user.displayName || 'Anonymous Farmer',
        ownerId: selectedMachine.ownerId,
        startDate: startDateTime,
        durationHours: bookingDuration,
        totalCost: selectedMachine.hourlyRate * bookingDuration,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setBookingConfirmed(true);
      // Wait a moment then close
      setTimeout(() => {
        if (bookingConfirmed) { // Only if still on confirmation screen
          setSelectedMachine(null);
          setBookingConfirmed(false);
          setActiveTab('profile');
        }
      }, 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'requests');
    }
  };

  useEffect(() => {
    if (!user || outgoingRequests.length === 0) return;

    // Find machines where the user is an active renter with an accepted request
    const activeRentals = outgoingRequests.filter(r => r.status === 'accepted');
    if (activeRentals.length === 0) return;

    let watchId: number;

    const startTracking = async () => {
      const { doc: firestoreDoc, updateDoc } = await import('firebase/firestore');

      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const newLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          
          // Update all machines currently rented by this user
          activeRentals.forEach(async (rental) => {
            try {
              await updateDoc(firestoreDoc(db, 'machines', rental.machineId), {
                location: newLocation
              });
            } catch (err) {
              // Silently fail to avoid spamming the console during movement
              console.error("Tracking update failed", err);
            }
          });
        },
        (err) => console.error("Geolocation error:", err),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    };

    startTracking();

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [user, outgoingRequests]);

  const handleRegisterMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      const { imageUrls, ...rest } = newMachine;
      const validImages = imageUrls.filter(url => url.trim() !== '');
      const displayImage = validImages.length > 0 ? validImages[0] : 'https://images.unsplash.com/photo-1592919016383-747657ad0889?auto=format&fit=crop&q=80&w=400';
      
      await addDoc(collection(db, 'machines'), {
        ...rest,
        condition: 5,
        lastServiceDate: format(new Date(), "yyyy-MM-dd"),
        totalUsageHours: 0,
        ownerId: user.uid,
        ownerName: user.displayName,
        location: userLocation || { lat: 12.97, lng: 77.59 },
        isAvailable: true,
        image: displayImage,
        images: validImages.length > 0 ? validImages : [displayImage]
      });
      setNewMachine({ name: '', type: 'Tractor', hourlyRate: 500, imageUrls: [''], serviceIntervalHours: 100 });
      setActiveTab('browse');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'machines');
    }
  };

  const handleUpdateRequestStatus = async (requestId: string, status: 'accepted' | 'declined') => {
    try {
      const { doc: firestoreDoc, updateDoc } = await import('firebase/firestore');
      await updateDoc(firestoreDoc(db, 'requests', requestId), { status });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'requests');
    }
  };

  const seedData = async () => {
    if (!user || machines.length > 0) return;
    const displayImage = 'https://images.unsplash.com/photo-1592919016383-747657ad0889?auto=format&fit=crop&q=80&w=400';
    // Set current user as owner to satisfy security rules (data.ownerId == request.auth.uid)
    const initialMachines = [
      { 
        name: "John Deere 5050D", 
        type: "Tractor", 
        hourlyRate: 500, 
        condition: 4.8, 
        lastServiceDate: "2024-01-10", 
        totalUsageHours: 95,
        serviceIntervalHours: 100,
        ownerId: user.uid, 
        ownerName: user.displayName, 
        location: { lat: 12.9716, lng: 77.5946 }, 
        isAvailable: true, 
        image: displayImage,
        images: [displayImage, 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&q=80&w=400']
      },
      { 
        name: "Mahindra Arjun 555", 
        type: "Tractor", 
        hourlyRate: 450, 
        condition: 4.5, 
        lastServiceDate: "2024-02-15", 
        totalUsageHours: 20,
        serviceIntervalHours: 150,
        ownerId: user.uid, 
        ownerName: "Ramesh P. (Demo)", 
        location: { lat: 12.9800, lng: 77.6000 }, 
        isAvailable: true, 
        image: 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&q=80&w=400',
        images: ['https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&q=80&w=400']
      },
      { 
        name: "Kubota DC-68G", 
        type: "Harvester", 
        hourlyRate: 1500, 
        condition: 4.2, 
        lastServiceDate: "2024-03-01", 
        totalUsageHours: 198,
        serviceIntervalHours: 200,
        ownerId: user.uid, 
        ownerName: "Suresh K. (Demo)", 
        location: { lat: 13.0000, lng: 77.6500 }, 
        isAvailable: true, 
        image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=400',
        images: ['https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=400']
      },
    ];
    try {
      for (const m of initialMachines) {
        await addDoc(collection(db, 'machines'), m);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'machines');
    }
  };

  const startChat = async (ownerId: string, ownerName: string, machineId?: string) => {
    if (!user) return;
    if (ownerId === user.uid) return;

    let conv = conversations.find(c => c.participants.includes(ownerId) && c.participants.includes(user.uid));
    
    if (!conv) {
      try {
        const { collection: firestoreCol, addDoc, serverTimestamp } = await import('firebase/firestore');
        const docRef = await addDoc(firestoreCol(db, 'conversations'), {
          participants: [user.uid, ownerId],
          participantNames: {
            [user.uid]: user.displayName || 'User',
            [ownerId]: ownerName
          },
          lastUpdatedAt: serverTimestamp(),
          machineId: machineId || null
        });
        conv = {
          id: docRef.id,
          participants: [user.uid, ownerId],
          participantNames: {
            [user.uid]: user.displayName || 'User',
            [ownerId]: ownerName
          },
          lastUpdatedAt: new Date(),
          machineId: machineId || null
        } as Conversation;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'conversations');
        return;
      }
    }
    
    setActiveConversation(conv);
    setShowChat(true);
    setSelectedMachine(null);
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reportData.description?.trim()) return;

    setIsSubmittingReport(true);
    try {
      const { collection: firestoreCol, addDoc, serverTimestamp } = await import('firebase/firestore');
      await addDoc(firestoreCol(db, 'reports'), {
        reporterId: user.uid,
        reporterEmail: user.email || 'unknown',
        type: reportData.type,
        description: reportData.description,
        status: 'open',
        createdAt: serverTimestamp()
      });
      setReportData({ type: 'bug', description: '' });
      setShowReportModal(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reports');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const resetService = async (machineId: string) => {
    try {
      const { doc: firestoreDoc, updateDoc } = await import('firebase/firestore');
      await updateDoc(firestoreDoc(db, 'machines', machineId), {
        totalUsageHours: 0,
        lastServiceDate: format(new Date(), "yyyy-MM-dd")
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'machines');
    }
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profileFormData) return;

    try {
      const { doc: firestoreDoc, updateDoc } = await import('firebase/firestore');
      const profileRef = firestoreDoc(db, 'users', user.uid);
      await updateDoc(profileRef, {
        displayName: profileFormData.displayName,
        bio: profileFormData.bio,
        location: profileFormData.location,
        farmerType: profileFormData.farmerType
      });
      setUserProfile(prev => prev ? { ...prev, ...profileFormData } : null);
      setIsEditingProfile(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users');
    }
  };

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    setTimeout(async () => {
      await signOut();
      setIsLoggingOut(false);
    }, 2000);
  };

  if (loading) {
    return (
      <AppWrapper darkMode={darkMode}>
        <div className="flex items-center justify-center min-h-[80vh] font-mono text-classic-green animate-pulse">
          <Activity className="mr-2 animate-spin" size={24} />
          <span className="font-black uppercase tracking-[0.2em]">[ SYSTEM LOADING... ]</span>
        </div>
      </AppWrapper>
    );
  }

  if (!user) {
    return (
      <AppWrapper darkMode={darkMode}>
        <LoginScreen onGoogleLogin={signIn} />
      </AppWrapper>
    );
  }

  return (
    <AppWrapper darkMode={darkMode}>
      <AnimatePresence>
        {isLoggingOut && <LogoutTransition key="logout-transition" />}
      </AnimatePresence>

      {/* Maintenance Alerts */}
      {user && machines.filter(m => m.ownerId === user.uid && m.totalUsageHours >= m.serviceIntervalHours * 0.8).length > 0 && (
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-lg"
        >
          <div className="bg-red-500 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-4 border border-red-400">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Settings className="animate-spin" size={20} />
              </div>
              <div>
                <div className="font-black text-[10px] uppercase tracking-widest opacity-80">Maintenance Alert</div>
                <div className="text-sm font-bold">
                  {machines.filter(m => m.ownerId === user.uid && m.totalUsageHours >= m.serviceIntervalHours).length > 0 
                    ? "Critical: Servers overdue for maintenance!" 
                    : "Maintenance warning: Fleet approaching service interval (80% usage)."}
                </div>
              </div>
            </div>
            <button 
              onClick={() => setActiveTab('profile')}
              className="bg-white text-red-500 px-4 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-red-50 transition-all shadow-sm shrink-0"
            >
              Fleet
            </button>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-12 border-b-2 border-slate-200 pb-6 gap-4 w-full">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-classic-green rounded-lg">
            <Tractor size={32} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Namma-Yantra</h1>
            <div className="flex gap-4 text-xs font-medium text-slate-500 uppercase mt-1">
              <span className="flex items-center gap-1"><Zap size={12} className="text-classic-orange" /> Network Active</span>
              <span className="flex items-center gap-1"><UserIcon size={12} /> {user.displayName}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button 
            onClick={() => setActiveTab('browse')}
            className={cn("px-5 py-2.5 font-semibold rounded-lg transition-all", activeTab === 'browse' ? "bg-classic-green text-white shadow-md shadow-green-900/20" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50")}
          >
            Browse
          </button>
          <button 
            onClick={() => setActiveTab('register')}
            className={cn("px-5 py-2.5 font-semibold rounded-lg transition-all", activeTab === 'register' ? "bg-classic-orange text-white shadow-md shadow-orange-900/20" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50")}
          >
            List Machine
          </button>
          <button 
            onClick={() => setActiveTab('profile')}
            className={cn("px-5 py-2.5 font-semibold rounded-lg transition-all", activeTab === 'profile' ? "bg-classic-green text-white shadow-md shadow-green-900/20" : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800")}
          >
            Profile
          </button>

          <div className="h-10 w-[2px] bg-slate-200 dark:bg-slate-800 mx-1 hidden md:block" />

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-classic-green rounded-lg transition-all"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button 
            onClick={() => setShowReportModal(true)}
            className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 rounded-lg transition-all"
            title="Report Issue"
          >
            <Flag size={20} />
          </button>

          <button onClick={handleSignOut} className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 hover:border-red-100 rounded-lg transition-all">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="space-y-8 w-full">
        {activeTab === 'browse' && (
          <div className="space-y-6">
            {/* Filters Section */}
            <div className="standard-card p-6 space-y-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text"
                    placeholder="Search machine model..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-classic-green/20 focus:border-classic-green transition-all"
                  />
                </div>
                <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 self-start">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      "flex items-center gap-2 px-6 py-1.5 rounded-md font-bold text-sm transition-all",
                      viewMode === 'grid' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <LayoutGrid size={16} />
                    Grid
                  </button>
                  <button 
                    onClick={() => setViewMode('map')}
                    className={cn(
                      "flex items-center gap-2 px-6 py-1.5 rounded-md font-bold text-sm transition-all",
                      viewMode === 'map' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <MapIcon size={16} />
                    Map
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-slate-100">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Machine Type</label>
                  <select 
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none"
                  >
                    <option value="All">All Types</option>
                    {['Tractor', 'Harvester', 'Sprayer', 'Plow', 'Seeder'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Max hourly rate: ₹{maxPrice}</label>
                  <input 
                    type="range" 
                    min="100" 
                    max="5000" 
                    step="100"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-classic-green h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Max Distance: {maxDistance}km</label>
                  <input 
                    type="range" 
                    min="5" 
                    max="200" 
                    step="5"
                    value={maxDistance}
                    onChange={(e) => setMaxDistance(Number(e.target.value))}
                    className="w-full accent-classic-green h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox"
                      checked={onlyAvailable}
                      onChange={(e) => setOnlyAvailable(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-300 text-classic-green focus:ring-classic-green cursor-pointer"
                    />
                    <span className="text-sm font-bold text-slate-600 group-hover:text-classic-green transition-colors">Available Only</span>
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Sort By</label>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none"
                  >
                    <option value="distance">Distance (Nearest First)</option>
                    <option value="price">Price (Lowest First)</option>
                    <option value="condition">Rating (Highest First)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {(() => {
                const filteredMachines = machines.filter(m => {
                  const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase());
                  const matchesType = filterType === 'All' || m.type === filterType;
                  const matchesPrice = m.hourlyRate <= maxPrice;
                  const matchesAvailability = !onlyAvailable || m.isAvailable;
                  const distance = userLocation ? Number(calculateDistance(userLocation, m.location)) : 0;
                  const matchesDistance = !userLocation || distance <= maxDistance;
                  
                  return matchesSearch && matchesType && matchesPrice && matchesAvailability && matchesDistance;
                }).sort((a, b) => {
                  if (sortBy === 'price') return a.hourlyRate - b.hourlyRate;
                  if (sortBy === 'condition') return b.condition - a.condition;
                  if (sortBy === 'distance' && userLocation) {
                    const distA = Number(calculateDistance(userLocation, a.location));
                    const distB = Number(calculateDistance(userLocation, b.location));
                    return distA - distB;
                  }
                  return 0;
                });

                if (viewMode === 'grid') {
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
                      {filteredMachines.length === 0 && (
                        <div className="col-span-full py-20 text-center">
                          <div className="mb-6 inline-block p-4 bg-slate-100 rounded-full text-slate-400">
                            <Search size={48} />
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 mb-2">No machinery matches your filters</h3>
                          <p className="text-slate-500">Try adjusting your search criteria or price range.</p>
                        </div>
                      )}
                      {filteredMachines.map((m) => (
                        <motion.div 
                          key={m.id}
                          layoutId={m.id}
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          whileHover={{ y: -4 }}
                          className="standard-card bg-white group cursor-pointer overflow-hidden flex flex-col hover:border-classic-green transition-colors"
                          onClick={() => {
                            setSelectedMachine(m);
                            setSelectedImageIndex(0);
                            setBookingConfirmed(false);
                            setBookingDate(format(new Date(), "yyyy-MM-dd"));
                            setBookingTime(format(new Date(), "HH:mm"));
                          }}
                        >
                          <div className="relative h-56 w-full overflow-hidden">
                            <img 
                              src={m.image} 
                              alt={m.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                            />
                            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur px-3 py-1 text-classic-green font-bold text-lg rounded shadow-sm">
                              ₹{m.hourlyRate}/hr
                            </div>
                            {m.images && m.images.length > 1 && (
                              <div className="absolute top-4 left-4 bg-black/40 backdrop-blur px-2 py-1 text-white font-black text-[8px] uppercase tracking-widest rounded flex items-center gap-1">
                                <LayoutGrid size={8} /> {m.images.length} PHOTOS
                              </div>
                            )}
                            <div className="absolute bottom-4 left-4">
                              <span className="bg-classic-green text-white text-[10px] uppercase font-black px-2 py-1 rounded shadow-sm">
                                {m.type}
                              </span>
                            </div>
                          </div>
                          <div className="p-5 border-t border-slate-100">
                            <div className="flex justify-between items-start mb-3">
                              <h3 className="text-xl font-bold text-slate-900 group-hover:text-classic-green transition-colors">{m.name}</h3>
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm font-medium mb-4">
                              <div className="flex items-center gap-1.5 text-slate-500">
                                <Settings size={14} className="text-slate-400" />
                                Condition: {m.condition}/5
                              </div>
                              {userLocation && (
                                <div className="flex items-center gap-1.5 text-classic-green font-bold">
                                  <MapPin size={14} />
                                  {calculateDistance(userLocation, m.location)} km away
                                </div>
                              )}
                            </div>
                            <div className="flex justify-between items-center text-xs border-t border-slate-50 pt-4">
                              <div className="flex items-center gap-1.5 text-slate-400">
                                <UserIcon size={12} />
                                {m.ownerName}
                              </div>
                              {m.ownerId === user.uid && (
                                <span className="bg-orange-50 text-orange-600 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                                  Yours
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  );
                }

                return (
                  <MapView 
                    machines={filteredMachines} 
                    userLocation={userLocation} 
                    onSelectMachine={setSelectedMachine} 
                  />
                );
              })()}
            </div>
          </div>
        )}

        {activeTab === 'register' && (
          <AppCard title="List Your Machinery">
            <form onSubmit={handleRegisterMachine} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700">Machine Model Name</label>
                    <input 
                      required
                      value={newMachine.name}
                      onChange={e => setNewMachine({...newMachine, name: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-classic-green/20 focus:border-classic-green"
                      placeholder="e.g. John Deere 5050D"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700">Category</label>
                    <select 
                      value={newMachine.type}
                      onChange={e => setNewMachine({...newMachine, type: e.target.value as Machine['type']})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-classic-green/20 focus:border-classic-green"
                    >
                      {['Tractor', 'Harvester', 'Sprayer', 'Plow', 'Seeder'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700">Hourly Rate (₹)</label>
                      <input 
                        type="number"
                        required
                        value={newMachine.hourlyRate}
                        onChange={e => setNewMachine({...newMachine, hourlyRate: Number(e.target.value)})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-classic-green/20 focus:border-classic-green"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700">Service Every (Hrs)</label>
                      <input 
                        type="number"
                        required
                        value={newMachine.serviceIntervalHours}
                        onChange={e => setNewMachine({...newMachine, serviceIntervalHours: Number(e.target.value)})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-classic-green/20 focus:border-classic-green"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-black uppercase text-slate-400 tracking-widest font-mono">Machinery_Images ({newMachine.imageUrls.filter(u => u !== '').length}/5)</label>
                      <span className="text-[10px] text-slate-500 font-bold">DRAG & DROP OR PICK FILES</span>
                    </div>
                    
                    <div className="grid grid-cols-5 gap-3">
                      {[0, 1, 2, 3, 4].map((index) => {
                        const url = newMachine.imageUrls[index];
                        return (
                          <div key={index} className="relative aspect-square">
                            {url ? (
                              <div className="w-full h-full rounded-xl overflow-hidden border-2 border-slate-200 group relative">
                                <img src={url} className="w-full h-full object-cover" alt={`Machine ${index +1}`} />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <button 
                                    type="button"
                                    onClick={() => {
                                      const nextImages = [...newMachine.imageUrls];
                                      nextImages[index] = '';
                                      setNewMachine({ ...newMachine, imageUrls: nextImages.filter(u => u !== '').concat(['']).slice(0, 5) });
                                    }}
                                    className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <label className={cn(
                                "w-full h-full rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 cursor-pointer transition-all",
                                index === newMachine.imageUrls.filter(u => u !== '').length ? "hover:border-classic-green hover:text-classic-green hover:bg-green-50" : "opacity-50 cursor-not-allowed"
                              )}>
                                <input 
                                  type="file" 
                                  accept="image/*"
                                  className="hidden"
                                  disabled={index !== newMachine.imageUrls.filter(u => u !== '').length}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                        const result = reader.result as string;
                                        const nextImages = [...newMachine.imageUrls];
                                        nextImages[index] = result;
                                        if (nextImages.length < 5 && !nextImages.includes('')) {
                                          nextImages.push('');
                                        }
                                        setNewMachine({ ...newMachine, imageUrls: nextImages.slice(0, 5) });
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                                {index === newMachine.imageUrls.filter(u => u !== '').length ? (
                                  <>
                                    <Upload size={20} className="mb-1" />
                                    <span className="text-[10px] font-black tracking-tighter">ADD</span>
                                  </>
                                ) : (
                                  <Lock size={16} />
                                )}
                              </label>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div 
                      className="w-full h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:border-classic-green hover:text-classic-green hover:bg-green-50 transition-all cursor-pointer group"
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const files = Array.from(e.dataTransfer.files).filter(f => (f as File).type.startsWith('image/')).slice(0, 5 - newMachine.imageUrls.filter(u => u !== '').length);
                        
                        files.forEach(file => {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            const result = reader.result as string;
                            setNewMachine(prev => {
                              const activeImages = prev.imageUrls.filter(u => u !== '');
                              if (activeImages.length >= 5) return prev;
                              const nextImages = [...activeImages, result];
                              if (nextImages.length < 5) nextImages.push('');
                              return { ...prev, imageUrls: nextImages.slice(0, 5) };
                            });
                          };
                          reader.readAsDataURL(file as File);
                        });
                      }}
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = 'image/*';
                        input.multiple = true;
                        input.onchange = (e) => {
                          const files = Array.from((e.target as HTMLInputElement).files || []).filter(f => (f as File).type.startsWith('image/')).slice(0, 5 - newMachine.imageUrls.filter(u => u !== '').length);
                          files.forEach(file => {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              const result = reader.result as string;
                              setNewMachine(prev => {
                                const activeImages = prev.imageUrls.filter(u => u !== '');
                                if (activeImages.length >= 5) return prev;
                                const nextImages = [...activeImages, result];
                                if (nextImages.length < 5) nextImages.push('');
                                return { ...prev, imageUrls: nextImages.slice(0, 5) };
                              });
                            };
                            reader.readAsDataURL(file as File);
                          });
                        };
                        input.click();
                      }}
                    >
                      <div className="flex flex-col items-center gap-2 group-hover:scale-110 transition-transform">
                        <Upload size={32} />
                        <div className="text-center">
                          <p className="text-[10px] font-black uppercase tracking-widest">Bulk_Upload_Node</p>
                          <p className="text-[9px] font-medium opacity-60">Drag images here or click to select</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <button 
                type="submit"
                className="w-full py-4 bg-classic-green text-white font-bold text-lg rounded-xl hover:bg-green-800 transition-all shadow-md active:scale-95"
              >
                Publish Listing
              </button>
            </form>
          </AppCard>
        )}

        {activeTab === 'profile' && userProfile && (
          <div className="space-y-12 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Profile Header & Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 standard-card p-8 flex flex-col items-center text-center space-y-4">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center border-4 border-white shadow-xl overflow-hidden group relative">
                  {userProfile.photoURL ? (
                    <img src={userProfile.photoURL} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon size={48} className="text-slate-300" />
                  )}
                </div>
                {!isEditingProfile ? (
                  <div className="space-y-2 w-full">
                    <h2 className="text-2xl font-bold text-slate-900">{userProfile.displayName}</h2>
                    <p className="text-sm text-slate-500">{userProfile.email}</p>
                    {userProfile.bio && <p className="text-xs text-slate-400 italic px-4">"{userProfile.bio}"</p>}
                    <div className="flex flex-wrap justify-center gap-2 pt-2">
                       <span className="bg-green-50 text-classic-green px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-100">
                        {userProfile.farmerType || 'Farmer'}
                      </span>
                      {userProfile.location && (
                        <span className="bg-slate-50 text-slate-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-100">
                          {userProfile.location}
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={() => {
                        setProfileFormData({ ...userProfile });
                        setIsEditingProfile(true);
                      }}
                      className="mt-4 w-full py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:border-classic-green hover:text-classic-green transition-all"
                    >
                      Edit Profile
                    </button>
                  </div>
                ) : (
                  <form onSubmit={updateProfile} className="w-full space-y-4 text-left">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400">Display Name</label>
                      <input 
                        value={profileFormData.displayName || ''}
                        onChange={e => setProfileFormData({...profileFormData, displayName: e.target.value})}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm focus:border-classic-green outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-slate-400">Bio</label>
                      <textarea 
                        value={profileFormData.bio || ''}
                        onChange={e => setProfileFormData({...profileFormData, bio: e.target.value})}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm h-20 focus:border-classic-green outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-slate-400">Location</label>
                        <input 
                          value={profileFormData.location || ''}
                          onChange={e => setProfileFormData({...profileFormData, location: e.target.value})}
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm focus:border-classic-green outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase text-slate-400">Type</label>
                        <select 
                          value={profileFormData.farmerType || 'Both'}
                          onChange={e => setProfileFormData({...profileFormData, farmerType: e.target.value as any})}
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm focus:border-classic-green outline-none"
                        >
                          <option value="Owner">Owner</option>
                          <option value="Renter">Renter</option>
                          <option value="Both">Both</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button type="submit" className="flex-1 py-2 bg-classic-green text-white text-xs font-bold rounded-lg transition-all shadow-sm">Save</button>
                      <button type="button" onClick={() => setIsEditingProfile(false)} className="flex-1 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg transition-all">Cancel</button>
                    </div>
                  </form>
                )}
              </div>

              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { label: 'Listed Machinery', value: machines.filter(m => m.ownerId === user.uid).length, icon: Tractor, color: 'text-classic-green' },
                  { label: 'Total Rentals', value: outgoingRequests.length, icon: Clock, color: 'text-blue-500' },
                  { label: 'Incoming Requests', value: incomingRequests.filter(r => r.status === 'pending').length, icon: UserIcon, color: 'text-classic-orange' }
                ].map((stat, i) => (
                  <div key={i} className="standard-card p-6 flex flex-col justify-between hover:border-slate-300 transition-all cursor-default">
                    <stat.icon className={cn("mb-4", stat.color)} size={28} />
                    <div>
                      <div className="text-3xl font-black text-slate-900">{stat.value}</div>
                      <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* My Machinery */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Your Fleet</h3>
                <div className="h-px flex-1 bg-slate-200" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {machines.filter(m => m.ownerId === user.uid).length === 0 ? (
                  <div className="col-span-full py-12 text-center bg-white rounded-xl border border-slate-100 border-dashed">
                    <p className="text-slate-400 italic">No machinery listed yet</p>
                  </div>
                ) : (
                  machines.filter(m => m.ownerId === user.uid).map(m => (
                    <div key={m.id} className="standard-card bg-white overflow-hidden border border-slate-100 group">
                      <div className="h-40 relative">
                        <img src={m.image} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-all" />
                        <div className="absolute top-3 left-3">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[10px] font-black uppercase",
                            m.isAvailable ? "bg-classic-green text-white" : "bg-red-500 text-white"
                          )}>
                            {m.isAvailable ? 'Active' : 'Busy'}
                          </span>
                        </div>
                      </div>
                        <div className="p-4 flex flex-col gap-3">
                          <div className="flex justify-between items-center">
                            <div>
                              <h4 className="font-bold text-slate-900">{m.name}</h4>
                              <p className="text-xs text-slate-400 uppercase">{m.type} • ₹{m.hourlyRate}/hr</p>
                            </div>
                            <button 
                              onClick={() => {
                                setSelectedMachine(m);
                                setSelectedImageIndex(0);
                                setBookingConfirmed(false);
                                setBookingDate(format(new Date(), "yyyy-MM-dd"));
                                setBookingTime(format(new Date(), "HH:mm"));
                              }}
                              className="p-2 text-slate-400 hover:text-classic-green hover:bg-green-50 rounded-lg transition-all"
                            >
                              <Settings size={20} />
                            </button>
                          </div>
                          
                          {/* Maintenance Status */}
                          <div className="pt-3 border-t border-slate-50 space-y-2">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                              <span className="text-slate-400">Maintenance Status</span>
                              <span className={cn(
                                m.totalUsageHours >= m.serviceIntervalHours ? "text-red-500" : "text-classic-green"
                              )}>
                                {m.totalUsageHours} / {m.serviceIntervalHours} Hrs
                              </span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className={cn(
                                  "h-full transition-all duration-1000",
                                  m.totalUsageHours >= m.serviceIntervalHours ? "bg-red-500" : 
                                  m.totalUsageHours >= m.serviceIntervalHours * 0.8 ? "bg-orange-500" : 
                                  "bg-classic-green"
                                )}
                                style={{ width: `${Math.min(100, (m.totalUsageHours / m.serviceIntervalHours) * 100)}%` }}
                              />
                            </div>

                            {m.totalUsageHours >= m.serviceIntervalHours * 0.8 && (
                              <div className="flex flex-col gap-2">
                                <div className={cn(
                                  "flex items-center gap-1.5 animate-pulse",
                                  m.totalUsageHours >= m.serviceIntervalHours ? "text-red-500" : "text-orange-500"
                                )}>
                                  {m.totalUsageHours >= m.serviceIntervalHours ? <Activity size={10} /> : <AlertTriangle size={10} />}
                                  <span className="text-[10px] font-bold uppercase">
                                    {m.totalUsageHours >= m.serviceIntervalHours ? "Service Overdue" : "Service Required Soon"}
                                  </span>
                                </div>
                                <button 
                                  onClick={() => {
                                    if (confirm("Reset usage hours and mark as serviced?")) {
                                      resetService(m.id);
                                    }
                                  }}
                                  className="w-full py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                                >
                                  <Zap size={10} /> Mark as Serviced
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Conversations Section */}
            {conversations.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <MessageSquare size={16} className="text-classic-green" /> Recent Comms
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {conversations.map((c) => {
                    const otherName = Object.entries(c.participantNames || {})
                      .find(([uid]) => uid !== user.uid)?.[1] || 'User';
                    return (
                      <button 
                        key={c.id} 
                        onClick={() => {
                          setActiveConversation(c);
                          setShowChat(true);
                        }}
                        className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-classic-green transition-all text-left flex items-center gap-3 group"
                      >
                        <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 group-hover:text-classic-green group-hover:bg-green-50 transition-colors">
                          <UserIcon size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-slate-900 truncate">{otherName}</div>
                          <div className="text-[10px] text-slate-400 truncate">{c.lastMessage || 'Start a conversation'}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Requests & History Tabbed Container */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
              {/* Incoming Requests */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <Zap size={16} className="text-classic-orange" /> Incoming Requests
                  </h3>
                  <div className="bg-classic-orange/10 text-classic-orange px-2 py-0.5 rounded text-[10px] font-bold">
                    {incomingRequests.filter(r => r.status === 'pending').length} Action Required
                  </div>
                </div>

                <div className="space-y-4">
                  {incomingRequests.length === 0 ? (
                    <div className="p-8 text-center bg-white rounded-xl border border-slate-100 border-dashed text-slate-400 italic text-xs">
                      No requests received yet.
                    </div>
                  ) : (
                    incomingRequests.map((r) => (
                      <div key={r.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col gap-4">
                        <div className="flex justify-between items-start">
                          <div className="flex gap-3">
                            <div className="p-2 bg-slate-50 rounded-lg h-fit">
                              <UserIcon size={18} className="text-slate-400" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{r.requesterName}</div>
                              <div className="text-xs text-slate-500 uppercase font-medium">Requested {machines.find(m => m.id === r.machineId)?.name}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-slate-900">₹{r.totalCost}</div>
                            <div className="text-[10px] text-slate-400 uppercase font-black">{r.durationHours} Hours</div>
                          </div>
                        </div>
                        
                        {r.status === 'pending' ? (
                          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-50">
                            <button 
                              onClick={() => handleUpdateRequestStatus(r.id, 'accepted')}
                              className="py-2 bg-classic-green text-white text-xs font-bold rounded-lg hover:bg-green-800 transition-all"
                            >
                              Accept
                            </button>
                            <button 
                              onClick={() => handleUpdateRequestStatus(r.id, 'declined')}
                              className="py-2 bg-white border border-slate-200 text-slate-500 text-xs font-bold rounded-lg hover:bg-slate-50 transition-all"
                            >
                              Decline
                            </button>
                          </div>
                        ) : (
                          <div className={cn(
                            "py-2 text-center text-xs font-bold uppercase rounded-lg border",
                            r.status === 'accepted' ? "border-green-100 bg-green-50 text-green-700" : "border-red-100 bg-red-50 text-red-700"
                          )}>
                            {r.status}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Your Rentals / History */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={16} className="text-blue-500" /> Your Bookings
                  </h3>
                </div>

                <div className="space-y-4">
                  {outgoingRequests.length === 0 ? (
                    <div className="p-8 text-center bg-white rounded-xl border border-slate-100 border-dashed text-slate-400 italic text-xs">
                      You haven't rented any machinery yet.
                    </div>
                  ) : (
                    outgoingRequests.map((r) => (
                      <div key={r.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between gap-4">
                        <div className="flex gap-3">
                          <div className="p-2 bg-slate-50 rounded-lg h-fit">
                            <Tractor size={18} className="text-blue-500" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">
                              {machines.find(m => m.id === r.machineId)?.name || 'Machine'}
                            </div>
                            <div className="text-xs text-slate-500 flex gap-2">
                              <span>₹{r.totalCost}</span>
                              <span>•</span>
                              <span>{format(new Date(r.startDate), 'MMM dd')}</span>
                            </div>
                          </div>
                        </div>
                        <div className={cn(
                          "px-3 py-1 text-[10px] font-black uppercase rounded-full border",
                          r.status === 'pending' ? "border-amber-100 bg-amber-50 text-amber-600" :
                          r.status === 'accepted' ? "border-green-100 bg-green-50 text-green-700" :
                          "border-red-100 bg-red-50 text-red-700"
                        )}>
                          {r.status}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Account Security Settings */}
              <div className="space-y-6 pt-12">
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200" />
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Account Security</h3>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>
                
                <div className="max-w-2xl mx-auto w-full pb-12">
                  <AppCard>
                    <div className="p-6 space-y-6">
                      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-slate-100 p-3 rounded-xl">
                            <Lock size={20} className="text-slate-600" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900">Session Management</div>
                            <div className="text-[10px] text-slate-400 uppercase font-black">Logged in as {user.email}</div>
                          </div>
                        </div>
                        <button 
                          onClick={handleSignOut}
                          className="w-full md:w-auto px-6 py-2 bg-red-50 text-red-600 font-black uppercase text-[10px] tracking-widest rounded-lg border border-red-100 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                        >
                          TERMINATE_SESSION
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                           <div className="flex items-center gap-2 text-slate-500">
                             <Activity size={14} />
                             <span className="text-[10px] font-black uppercase tracking-wider">Identity Verification</span>
                           </div>
                           <p className="text-xs text-slate-600 font-bold">Your node identification is verified across the machinery grid.</p>
                         </div>
                         <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                           <div className="flex items-center gap-2 text-slate-500">
                             <Settings size={14} />
                             <span className="text-[10px] font-black uppercase tracking-wider">Auth_Provider</span>
                           </div>
                           <p className="text-xs text-slate-600 font-bold uppercase tracking-tighter truncate">PROVIDER: {user.providerData[0]?.providerId || 'SYSTEM_AUTH'}</p>
                         </div>
                      </div>
                    </div>
                  </AppCard>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Booking Modal */}
      <AnimatePresence>
        {selectedMachine && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => {
                setSelectedMachine(null);
                setContactingOwner(false);
                setBookingConfirmed(false);
              }}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="absolute top-4 right-4 z-10">
                <button 
                  onClick={() => {
                    setSelectedMachine(null);
                    setContactingOwner(false);
                    setBookingConfirmed(false);
                  }} 
                  className="bg-white/80 dark:bg-slate-800/80 backdrop-blur p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all shadow-sm"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto">
                <div className="h-64 md:h-auto relative overflow-hidden bg-slate-100">
                  <AnimatePresence mode="wait">
                    <motion.img 
                      key={selectedImageIndex}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      src={selectedMachine.images?.[selectedImageIndex] || selectedMachine.image} 
                      className="w-full h-full object-cover"
                      alt="Preview"
                    />
                  </AnimatePresence>
                  
                  {selectedMachine.images && selectedMachine.images.length > 1 && (
                    <>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImageIndex(prev => (prev > 0 ? prev - 1 : selectedMachine.images!.length - 1));
                        }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/20 hover:bg-white/40 backdrop-blur rounded-full text-white transition-all"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImageIndex(prev => (prev < selectedMachine.images!.length - 1 ? prev + 1 : 0));
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/20 hover:bg-white/40 backdrop-blur rounded-full text-white transition-all"
                      >
                        <ChevronRight size={20} />
                      </button>
                      
                  <div className="absolute inset-x-0 bottom-12 flex justify-center gap-2 px-4 overflow-x-auto pb-2 scrollbar-hide">
                    {selectedMachine.images?.map((img, i) => (
                      <button 
                        key={i}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImageIndex(i);
                        }}
                        className={cn(
                          "w-12 h-12 rounded-lg border-2 overflow-hidden transition-all shrink-0",
                          selectedImageIndex === i ? "border-classic-green ring-2 ring-classic-green/20 scale-110" : "border-white/50 hover:border-white opacity-60 hover:opacity-100"
                        )}
                      >
                        <img src={img} className="w-full h-full object-cover" alt={`Thumb ${i}`} />
                      </button>
                    ))}
                  </div>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {selectedMachine.images?.map((_, i) => (
                      <div 
                        key={i}
                        className={cn(
                          "w-1.5 h-1.5 rounded-full transition-all",
                          selectedImageIndex === i ? "bg-white w-4" : "bg-white/50"
                        )}
                      />
                    ))}
                  </div>
                    </>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
                    <span className="text-white/80 font-bold text-xs uppercase tracking-widest mb-1">Owner</span>
                    <h3 className="text-white text-xl font-bold">{selectedMachine.ownerName}</h3>
                  </div>
                </div>
                
                <div className="p-8 space-y-8 bg-white dark:bg-slate-900 transition-colors duration-500">
                  {bookingConfirmed ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center space-y-6 py-12"
                    >
                      <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 animate-bounce">
                        <Check size={40} />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 dark:text-white italic">Transmission_Received</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-xs font-mono uppercase tracking-[0.2em]">Rental Request Protocol Initiated</p>
                      </div>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl w-full text-left space-y-2 font-mono">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-400 uppercase">Machine</span>
                          <span className="text-slate-700 dark:text-slate-300 font-bold">{selectedMachine.name}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-400 uppercase">Start_Log</span>
                          <span className="text-slate-700 dark:text-slate-300 font-bold">{format(new Date(`${bookingDate}T${bookingTime}`), 'MMM dd, HH:mm')}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-400 uppercase">Duration</span>
                          <span className="text-slate-700 dark:text-slate-300 font-bold">{bookingDuration} Hrs</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedMachine(null);
                          setBookingConfirmed(false);
                          setActiveTab('profile');
                        }}
                        className="w-full py-4 bg-classic-green text-white font-black uppercase text-xs tracking-[0.3em] rounded-2xl shadow-lg"
                      >
                        CLOSE TERMINAL
                      </button>
                    </motion.div>
                  ) : (
                    <>
                      <div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 leading-tight">{selectedMachine.name}</h2>
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                          {selectedMachine.type}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-6 pb-6 border-b border-slate-100 dark:border-slate-800 font-mono">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Rate</label>
                          <div className="text-3xl font-black text-classic-green">₹{selectedMachine.hourlyRate}<span className="text-sm font-medium text-slate-400">/hr</span></div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Rating</label>
                          <div className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Star size={18} className="text-green-500 fill-green-500" />
                            {selectedMachine.condition}/5
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Last Service</label>
                          <div className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Calendar size={14} className="text-slate-400" />
                            {selectedMachine.lastServiceDate ? format(new Date(selectedMachine.lastServiceDate), 'MMM dd, yyyy') : 'N/A'}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Ops_Status</label>
                          <div className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Activity size={14} className="text-classic-green" />
                            {selectedMachine.isAvailable ? 'STABLE' : 'MAINT_REQ'}
                          </div>
                        </div>
                      </div>

                      <div className="pb-6 border-b border-slate-100 dark:border-slate-800">
                        <MachineCalendar machineId={selectedMachine.id} user={user} />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Target_Date</label>
                          <input 
                            type="date"
                            value={bookingDate}
                            min={format(new Date(), "yyyy-MM-dd")}
                            onChange={(e) => setBookingDate(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-classic-green"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Target_Time</label>
                          <input 
                            type="time"
                            value={bookingTime}
                            onChange={(e) => setBookingTime(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-classic-green"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Booking Duration (Hrs)</label>
                          <div className="flex items-center gap-3">
                            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                              <button 
                                onClick={() => setBookingDuration(prev => Math.max(1, prev - 1))}
                                className="w-10 h-10 flex items-center justify-center font-bold text-lg text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all"
                              >
                                -
                              </button>
                              <div className="w-12 h-10 flex items-center justify-center font-black text-slate-900 dark:text-white">
                                {bookingDuration}
                              </div>
                              <button 
                                onClick={() => setBookingDuration(prev => Math.min(168, prev + 1))}
                                className="w-10 h-10 flex items-center justify-center font-bold text-lg text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all"
                              >
                                +
                              </button>
                            </div>
                            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                              {[1, 4, 8, 24].map((d) => (
                                <button 
                                  key={d}
                                  onClick={() => setBookingDuration(d)}
                                  className={cn("px-3 py-2 border rounded-lg font-bold text-xs whitespace-nowrap transition-all", bookingDuration === d ? "bg-classic-green text-white border-classic-green shadow-md" : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300")}
                                >
                                  {d}h
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 flex justify-between items-center font-mono">
                          <div>
                            <div className="text-[10px] uppercase font-black text-slate-400 tracking-wider underline decoration-classic-green decoration-2">Total Estimated</div>
                            <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">₹{selectedMachine.hourlyRate * bookingDuration}</div>
                          </div>
                          <Tractor className="text-slate-200" size={32} />
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <button 
                          disabled={selectedMachine.ownerId === user.uid}
                          onClick={handleCreateRequest}
                          className={cn(
                            "w-full py-4 font-bold text-lg rounded-xl transition-all shadow-md active:scale-95",
                            selectedMachine.ownerId === user.uid 
                              ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none"
                              : "bg-classic-green text-white hover:bg-green-800"
                          )}
                        >
                          {selectedMachine.ownerId === user.uid ? 'Manage Your Item' : 'Send Rental Request'}
                        </button>
                        
                        <button 
                          onClick={() => startChat(selectedMachine.ownerId, selectedMachine.ownerName, selectedMachine.id)}
                          className="w-full py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center gap-2 transition-all shadow-sm"
                        >
                          <MessageSquare size={18} className="text-classic-green" />
                          Chat with Owner
                        </button>
                        
                        {contactingOwner && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-[10px] text-center text-slate-400 italic"
                          >
                            Privacy protected. A direct message prompt has been queued for {selectedMachine.ownerName}.
                          </motion.p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Chat Trigger */}
      {conversations.length > 0 && !showChat && (
        <motion.button 
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => setShowChat(true)}
          className="fixed bottom-8 right-8 z-40 p-4 bg-slate-900 text-white rounded-full shadow-2xl hover:bg-slate-800 transition-all border border-slate-700 active:scale-95"
        >
          <MessageSquare size={24} className="text-classic-green" />
        </motion.button>
      )}

      {/* Messaging Modal */}
      <AnimatePresence>
        {showChat && (
          <div className="fixed bottom-0 right-0 md:bottom-8 md:right-8 z-50 w-full md:w-[400px] p-4">
            <motion.div 
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.95 }}
            >
              {!activeConversation ? (
                <div className="bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col h-[500px]">
                  <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Communication Terminal</span>
                    <button onClick={() => setShowChat(false)} className="text-slate-400 hover:text-white"><X size={18} /></button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-950">
                    {conversations.map((c) => {
                      const otherName = Object.entries(c.participantNames || {})
                        .find(([uid]) => uid !== user.uid)?.[1] || 'User';
                      return (
                        <button 
                          key={c.id}
                          onClick={() => setActiveConversation(c)}
                          className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-classic-green transition-all text-left flex items-center gap-3"
                        >
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-500">
                            <UserIcon size={16} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-200 truncate">{otherName}</div>
                            <div className="text-[9px] text-slate-500 truncate">{c.lastMessage || 'No message'}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <ChatView 
                  user={user} 
                  conversation={activeConversation} 
                  onClose={() => setActiveConversation(null)} 
                />
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Report Issue Modal */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReportModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border-2 border-red-500/20"
            >
              <div className="p-6 bg-red-500 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <AlertTriangle size={24} className="animate-pulse" />
                  <h3 className="font-black uppercase tracking-widest text-sm">Issue_Reporting_Terminal</h3>
                </div>
                <button onClick={() => setShowReportModal(false)} className="hover:rotate-90 transition-transform">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={submitReport} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Classification</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['bug', 'feature', 'ux', 'other'].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setReportData({ ...reportData, type: type as IssueReport['type'] })}
                          className={cn(
                            "py-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                            reportData.type === type 
                              ? "bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/20" 
                              : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 hover:border-red-500/50"
                          )}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Description_Log</label>
                    <textarea 
                      required
                      value={reportData.description}
                      onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                      placeholder="DESCRIBE THE SYSTEM ANOMALY..."
                      className="w-full h-32 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl p-4 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-red-500 transition-all resize-none"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isSubmittingReport}
                  className={cn(
                    "w-full py-4 bg-slate-900 dark:bg-red-500 text-white font-black uppercase text-xs tracking-[0.4em] rounded-2xl transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3",
                    isSubmittingReport ? "opacity-50 cursor-not-allowed" : "hover:bg-red-600"
                  )}
                >
                  {isSubmittingReport ? (
                    <>
                      <Activity size={16} className="animate-spin" /> SYNCHRONIZING...
                    </>
                  ) : (
                    <>
                      <Send size={16} /> TRANSMIT REPORT
                    </>
                  )}
                </button>

                <div className="text-center">
                  <span className="text-[8px] font-black uppercase tracking-tighter text-slate-400 opacity-50">
                    ID: {user.uid} // TIMESTAMP: {new Date().toISOString()}
                  </span>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppWrapper>
  );
}
